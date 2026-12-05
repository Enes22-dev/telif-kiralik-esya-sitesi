import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import {
  kodDogrula,
  COOKIE_ADI,
  GECERLILIK_MS,
  KOD_COOKIE_ADI,
  KOD_GECERLILIK_MS,
} from "@/lib/admin-auth";
import { oturumAc } from "@/lib/admin-oturum";
import { prisma } from "@/lib/prisma";
import { istemciIp } from "@/lib/istemci-ip";
import { kotaAyir } from "@/lib/giris-denemesi";
import { ipOzetle } from "@/lib/siparis-token";

const KULLANILMIS_KOD_TEMIZLIK_MS = 24 * 60 * 60 * 1000;

const KOD_BASINA_LIMIT = 5;

// 6 haneli kod tahmin edilebilir olduğu için deneme sayısını sıkı tutuyoruz
const denemeler = new Map<string, number[]>();
const LIMIT = 5;
const PENCERE_MS = 15 * 60 * 1000;

function limitAsildi(ip: string): boolean {
  const simdi = Date.now();
  const kayitlar = (denemeler.get(ip) ?? []).filter((z) => simdi - z < PENCERE_MS);
  if (kayitlar.length >= LIMIT) return true;
  kayitlar.push(simdi);
  // Tablo sınırsız büyüyüp belleği şişirmesin: en eski kaydı at (Map ekleme sırasını korur)
  if (!denemeler.has(ip) && denemeler.size >= 10_000) denemeler.delete(denemeler.keys().next().value!);
  denemeler.set(ip, kayitlar);
  return false;
}

/** 2. adım: e-postaya gönderilen kod doğrulanır ve oturum açılır. */
export async function POST(request: Request) {
  const ip = istemciIp(request);

  if (limitAsildi(ip)) {
    return NextResponse.json(
      { hata: "Çok fazla hatalı kod denemesi. 15 dakika sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  if (!process.env.ADMIN_SESSION_SECRET) {
    console.error("Eksik ortam değişkeni: ADMIN_SESSION_SECRET tanımlı değil.");
    return NextResponse.json({ hata: "Sunucu yapılandırması eksik." }, { status: 500 });
  }

  const { kod } = (await request.json().catch(() => null)) ?? {};

  // Şifre adımını atlayıp doğrudan buraya gelinirse çerez olmaz
  const kodToken = request.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${KOD_COOKIE_ADI}=`))
    ?.slice(KOD_COOKIE_ADI.length + 1);

  if (!kodToken) {
    return NextResponse.json(
      { hata: "Doğrulama süresi doldu. Lütfen baştan giriş yapın.", bastanBasla: true },
      { status: 401 }
    );
  }

  // Sınırlar veritabanında, tüm sunucu örnekleri için ortak. Deneme hakkı kod
  // kontrol edilmeden ÖNCE ayrılıyor (bkz. kotaAyir); böylece aynı anda gönderilen
  // çok sayıda tahmin de sınırı aşamıyor.
  // - Her kod en fazla KOD_BASINA_LIMIT kez denenebilir; sonra yanar ve yeni kod
  //   için şifre adımına (yeni bir mail) dönmek gerekir. 6 haneli kodu IP
  //   değiştirerek taramak bu yüzden mümkün olmuyor.
  // - Aynı IP'den 15 dakikada en fazla LIMIT * 2 kod denemesi.
  const kodKimligi = kodToken.split(".").pop() ?? "";
  const [kodHakki, ipHakki] = await Promise.all([
    kotaAyir(`kod:${kodKimligi}`, KOD_BASINA_LIMIT, KOD_GECERLILIK_MS),
    kotaAyir(`kod-ip:${await ipOzetle(ip)}`, LIMIT * 2, PENCERE_MS),
  ]);

  if (!kodHakki.izin || !ipHakki.izin) {
    await Promise.all([kodHakki.geriAl(), ipHakki.geriAl()]);
    const yanit = NextResponse.json(
      { hata: "Bu kod artık geçersiz. Lütfen baştan giriş yapın.", bastanBasla: true },
      { status: 401 }
    );
    yanit.cookies.set(KOD_COOKIE_ADI, "", { maxAge: 0, path: "/" });
    return yanit;
  }

  const gecerli = await kodDogrula(kodToken, String(kod ?? ""), process.env.ADMIN_SESSION_SECRET);
  if (!gecerli) {
    // Ayrılan haklar yerinde kalıyor: hatalı deneme olarak sayılıyorlar
    return NextResponse.json({ hata: "Kod hatalı veya süresi dolmuş." }, { status: 401 });
  }

  // Tek kullanımlık: kod kimliği birincil anahtar olarak ekleniyor. Aynı kodla
  // eşzamanlı gelen ikinci istek bu eklemede hata alıyor; "kullanılmış mı" kontrolü
  // ile "kullanıldı" kaydı ayrı adımlar olmadığı için arada yarış yok.
  try {
    await prisma.kullanilmisKod.create({ data: { id: kodKimligi } });
  } catch (hata) {
    if (hata instanceof Prisma.PrismaClientKnownRequestError && hata.code === "P2002") {
      const yanit = NextResponse.json(
        { hata: "Bu kod artık geçersiz. Lütfen baştan giriş yapın.", bastanBasla: true },
        { status: 401 }
      );
      yanit.cookies.set(KOD_COOKIE_ADI, "", { maxAge: 0, path: "/" });
      return yanit;
    }
    throw hata;
  }

  // Başarılı giriş IP'nin hatalı deneme hakkından düşmesin
  await ipHakki.geriAl();

  // Tablo büyümesin: ara sıra bir günden eski kayıtları siliyoruz
  if (Math.random() < 0.05) {
    await prisma.kullanilmisKod
      .deleteMany({ where: { createdAt: { lt: new Date(Date.now() - KULLANILMIS_KOD_TEMIZLIK_MS) } } })
      .catch((e) => console.error("Kullanılmış kodlar temizlenemedi:", e));
  }

  const oturumToken = await oturumAc();

  const yanit = NextResponse.json({ basarili: true });
  yanit.cookies.set(COOKIE_ADI, oturumToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: GECERLILIK_MS / 1000,
    path: "/",
  });

  // Kod tek kullanımlık - doğrulandıktan sonra çerezi siliyoruz
  yanit.cookies.set(KOD_COOKIE_ADI, "", { maxAge: 0, path: "/" });

  return yanit;
}
