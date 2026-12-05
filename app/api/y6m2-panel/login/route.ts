import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  kodUret,
  kodTokenOlustur,
  sabitZamanliEsit,
  KOD_COOKIE_ADI,
  KOD_GECERLILIK_MS,
} from "@/lib/admin-auth";
import { istemciIp } from "@/lib/istemci-ip";
import { bildirimAdresi, gondericiAdresi } from "@/lib/mail";
import { kotaAyir } from "@/lib/giris-denemesi";
import { ipOzetle } from "@/lib/siparis-token";

const resend = new Resend(process.env.RESEND_API_KEY);

// Kaba kuvvet saldırısına karşı basit rate limit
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

/** 1. adım: şifre doğrulanır, e-postaya 6 haneli kod gönderilir. Oturum HENÜZ açılmaz. */
export async function POST(request: Request) {
  const ip = istemciIp(request);

  if (limitAsildi(ip)) {
    return NextResponse.json(
      { hata: "Çok fazla başarısız deneme. 15 dakika sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    console.error("Eksik ortam değişkeni: ADMIN_PASSWORD veya ADMIN_SESSION_SECRET tanımlı değil.");
    return NextResponse.json({ hata: "Sunucu yapılandırması eksik." }, { status: 500 });
  }

  const { sifre } = (await request.json().catch(() => null)) ?? {};

  // Tüm sunucu örnekleri için ortak sınır: bu IP'den 15 dakikada 5 hatalı şifre.
  // Hak şifre kontrol edilmeden ÖNCE ayrılıyor; aynı anda gönderilen çok sayıda
  // tahmin de sınırı aşamıyor (bkz. kotaAyir). Şifre doğruysa hak iade ediliyor.
  const deneme = await kotaAyir(`sifre:${await ipOzetle(ip)}`, LIMIT, PENCERE_MS);
  if (!deneme.izin) {
    return NextResponse.json(
      { hata: "Çok fazla başarısız deneme. 15 dakika sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  // Sabit zamanlı karşılaştırma: `!==` girilen şifrenin ilk kaç karakterinin
  // doğru olduğunu yanıt süresinden sızdırabilir.
  if (typeof sifre !== "string" || !sabitZamanliEsit(sifre, process.env.ADMIN_PASSWORD)) {
    // Ayrılan hak yerinde kalıyor: hatalı deneme olarak sayılıyor
    return NextResponse.json({ hata: "Şifre hatalı." }, { status: 401 });
  }
  await deneme.geriAl();

  const alici = process.env.ADMIN_2FA_EMAIL?.trim().toLowerCase() || bildirimAdresi();
  if (!process.env.RESEND_API_KEY || !alici) {
    console.error("2FA için RESEND_API_KEY ve ADMIN_2FA_EMAIL/CONTACT_EMAIL gerekli.");
    return NextResponse.json({ hata: "Doğrulama kodu gönderilemedi." }, { status: 500 });
  }

  const kod = kodUret();

  const { error } = await resend.emails.send({
    from: gondericiAdresi(),
    to: alici,
    subject: `Admin giriş kodunuz: ${kod}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;">
        <h2 style="color:#A8843F;">Admin Paneli Giriş Kodu</h2>
        <p>Giriş yapmak için aşağıdaki kodu kullanın:</p>
        <p style="font-size:34px;font-weight:bold;letter-spacing:10px;
                  background:#f5f5f5;padding:18px;text-align:center;border-radius:10px;">
          ${kod}
        </p>
        <p style="color:#666;font-size:13px;">
          Bu kod 5 dakika geçerlidir. Bu girişi siz başlatmadıysanız
          admin şifrenizi derhal değiştirin.
        </p>
      </div>
    `,
  });

  // Resend SDK'sı API hatalarında exception fırlatmaz, error alanını döndürür.
  if (error) {
    console.error("2FA kodu gönderilemedi:", error);
    return NextResponse.json({ hata: "Doğrulama kodu gönderilemedi." }, { status: 502 });
  }

  const kodToken = await kodTokenOlustur(kod, process.env.ADMIN_SESSION_SECRET);

  // Kodun kendisi değil, imzalı özeti çereze yazılıyor
  const yanit = NextResponse.json({ kodGerekli: true });
  yanit.cookies.set(KOD_COOKIE_ADI, kodToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: KOD_GECERLILIK_MS / 1000,
    path: "/",
  });

  return yanit;
}
