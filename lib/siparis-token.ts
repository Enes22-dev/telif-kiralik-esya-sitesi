// Sipariş onay/red bağlantılarının güvenliği.
//
// Mağaza sahibine giden maildeki "Onayla" / "Reddet" butonları, sipariş
// kimliğini içeren bir bağlantıya gidiyor. Sipariş kimliği tahmin edilebilir
// olmasa da tek başına yetki vermemeli; bu yüzden her bağlantı sunucu gizli
// anahtarıyla imzalanıyor. İmzasız veya oynanmış bir bağlantı kabul edilmiyor.
//
// Aynı mekanizma müşterinin kendi siparişini görüntülemesi için de kullanılıyor:
// sipariş kaydına yalnızca imzalı bağlantıyı elinde tutan erişebiliyor, dolayısıyla
// kimse başkasının siparişine (veya sepetine) ulaşamıyor.

import { hmacImzala, sabitZamanliEsit } from "./admin-auth";

export type SiparisIslemi = "onayla" | "reddet";

const GECERLILIK_MS = 30 * 24 * 60 * 60 * 1000; // 30 gün

function gizliAnahtar(): string {
  const anahtar = process.env.ADMIN_SESSION_SECRET;
  if (!anahtar) throw new Error("ADMIN_SESSION_SECRET tanımlı değil.");
  return anahtar;
}

/** Mail bağlantısına gömülecek imzalı token'ı üretir */
export async function kararTokenOlustur(
  siparisId: string,
  islem: SiparisIslemi
): Promise<string> {
  const sonGecerlilik = Date.now() + GECERLILIK_MS;
  const govde = `${siparisId}|${islem}|${sonGecerlilik}`;
  const imza = await hmacImzala(govde, gizliAnahtar());
  return `${sonGecerlilik}.${imza}`;
}

/** Gelen token gerçekten bu sipariş ve bu işlem için mi üretilmiş */
export async function kararTokenGecerliMi(
  token: unknown,
  siparisId: string,
  islem: SiparisIslemi
): Promise<boolean> {
  // Adreste ?t=a&t=b (dizi) ya da JSON gövdesinde sayı/nesne gelebilir
  if (typeof token !== "string" || !token) return false;

  const [veri, imza] = token.split(".");
  if (!veri || !imza) return false;

  const sonGecerlilik = Number(veri);
  if (!Number.isFinite(sonGecerlilik) || Date.now() > sonGecerlilik) return false;

  const beklenen = await hmacImzala(`${siparisId}|${islem}|${sonGecerlilik}`, gizliAnahtar());
  return sabitZamanliEsit(imza, beklenen);
}

/**
 * IP adresini ham haliyle saklamıyoruz; kötüye kullanım incelemesi için
 * yalnızca geri döndürülemeyen HMAC özetini tutuyoruz (KVKK/GDPR açısından
 * kişisel veriyi gereksiz yere saklamamak için).
 */
export async function ipOzetle(ip: string): Promise<string> {
  return (await hmacImzala(`ip:${ip}`, gizliAnahtar())).slice(0, 32);
}
