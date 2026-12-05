import { prisma } from "./prisma";
import { GECERLILIK_MS, hmacImzala, sabitZamanliEsit } from "./admin-auth";

/**
 * Sunucu tarafında tutulan, iptal edilebilir admin oturumları.
 *
 * Çerez: `<rastgele anahtar>.<son geçerlilik>.<imza>`
 * - İmza sunucu gizli anahtarıyla atılıyor ve admin şifresinin parmak izini de
 *   kapsıyor: ADMIN_PASSWORD değişince eski çerezlerin hepsi geçersiz oluyor.
 * - Oturum ayrıca `admin_oturumlari` tablosunda kayıtlı olmalı. Çıkışta kayıt
 *   siliniyor; çerezin daha önce ele geçirilmiş bir kopyası da o anda işe yaramıyor.
 * - Tabloda anahtarın kendisi değil SHA-256 özeti tutuluyor.
 *
 * Proxy (Node.js ortamı) ve panel API'leri bu dosyayı kullanıyor.
 */

const TEMIZLIK_ORANI = 0.05;

function gizliAnahtar(): string | null {
  return process.env.ADMIN_SESSION_SECRET || null;
}

async function sha256(metin: string): Promise<string> {
  const ozet = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(metin));
  return Array.from(new Uint8Array(ozet))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Admin şifresinin parmak izi; şifre değişince imzalar tutmaz */
async function sifreParmakIzi(anahtar: string): Promise<string> {
  return hmacImzala(`sifre:${process.env.ADMIN_PASSWORD ?? ""}`, anahtar);
}

async function imzala(oturumAnahtari: string, sonGecerlilik: number, anahtar: string) {
  return hmacImzala(`${oturumAnahtari}.${sonGecerlilik}.${await sifreParmakIzi(anahtar)}`, anahtar);
}

/** Çerezdeki token'ı çözer; imza veya süre tutmazsa null */
async function tokenCoz(token: string | undefined) {
  const anahtar = gizliAnahtar();
  if (!token || !anahtar) return null;

  const parcalar = token.split(".");
  if (parcalar.length !== 3) return null;
  const [oturumAnahtari, veri, imza] = parcalar;

  const sonGecerlilik = Number(veri);
  if (!/^[0-9a-f]{64}$/.test(oturumAnahtari) || !Number.isFinite(sonGecerlilik)) return null;
  if (Date.now() > sonGecerlilik) return null;

  const beklenen = await imzala(oturumAnahtari, sonGecerlilik, anahtar);
  if (!sabitZamanliEsit(imza, beklenen)) return null;

  return { kayitId: await sha256(oturumAnahtari) };
}

/** 2FA başarılı olunca çağrılır: oturumu veritabanına kaydedip çerez değerini döner */
export async function oturumAc(): Promise<string> {
  const anahtar = gizliAnahtar();
  if (!anahtar) throw new Error("ADMIN_SESSION_SECRET tanımlı değil.");

  const rastgele = new Uint8Array(32);
  crypto.getRandomValues(rastgele);
  const oturumAnahtari = Array.from(rastgele, (b) => b.toString(16).padStart(2, "0")).join("");
  const sonGecerlilik = Date.now() + GECERLILIK_MS;

  await prisma.adminOturum.create({
    data: { id: await sha256(oturumAnahtari), sonGecerlilik: new Date(sonGecerlilik) },
  });

  // Tablo büyümesin: ara sıra süresi dolmuş oturumları siliyoruz
  if (Math.random() < TEMIZLIK_ORANI) {
    await prisma.adminOturum
      .deleteMany({ where: { sonGecerlilik: { lt: new Date() } } })
      .catch((e) => console.error("Eski oturumlar temizlenemedi:", e));
  }

  return `${oturumAnahtari}.${sonGecerlilik}.${await imzala(oturumAnahtari, sonGecerlilik, anahtar)}`;
}

/** Her korumalı istekte: imza, süre ve veritabanı kaydı birlikte kontrol ediliyor */
export async function oturumGecerli(token: string | undefined): Promise<boolean> {
  const cozulen = await tokenCoz(token);
  if (!cozulen) return false;

  const kayit = await prisma.adminOturum.findUnique({
    where: { id: cozulen.kayitId },
    select: { sonGecerlilik: true },
  });
  return !!kayit && kayit.sonGecerlilik.getTime() > Date.now();
}

/** Çıkış: oturum kaydı silinir, çerezin kopyaları da geçersiz olur */
export async function oturumKapat(token: string | undefined): Promise<void> {
  const cozulen = await tokenCoz(token);
  if (!cozulen) return;
  await prisma.adminOturum.deleteMany({ where: { id: cozulen.kayitId } });
}
