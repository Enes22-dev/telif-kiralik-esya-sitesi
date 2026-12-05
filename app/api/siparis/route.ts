import { NextResponse, after } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { euroTlKuru } from "@/lib/kur";
import { ipOzetle } from "@/lib/siparis-token";
import { epostaGecerli, bildirimAdresi, resendIstemcisi } from "@/lib/mail";
import { istemciIp } from "@/lib/istemci-ip";
import { kotaAyir } from "@/lib/giris-denemesi";
import { siparisMailleriniGonder, bekleyenSiparisMailleriniGonder } from "@/lib/siparis-mail";

// Basit rate limiting - aynı IP'den 1 dakikada en fazla 3 sipariş
const istekKayitlari = new Map<string, number[]>();
const LIMIT = 3;
const PENCERE_MS = 60_000;

function rateLimitAsildi(ip: string): boolean {
  const simdi = Date.now();
  const guncel = (istekKayitlari.get(ip) ?? []).filter((z) => simdi - z < PENCERE_MS);
  if (guncel.length >= LIMIT) return true;
  guncel.push(simdi);
  // Tablo sınırsız büyüyüp belleği şişirmesin: en eski kaydı at (Map ekleme sırasını korur)
  if (!istekKayitlari.has(ip) && istekKayitlari.size >= 10_000) istekKayitlari.delete(istekKayitlari.keys().next().value!);
  istekKayitlari.set(ip, guncel);
  return false;
}

/** "YYYY-MM-DD" -> gün başlangıcına sabitlenmiş UTC tarihi. Geçersizse null. */
function tarihOku(deger: unknown): Date | null {
  if (typeof deger !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(deger)) return null;
  const tarih = new Date(`${deger}T00:00:00.000Z`);
  if (!Number.isFinite(tarih.getTime())) return null;
  // Takvimde olmayan gün (ör. 2027-02-30) Date'te sessizce 2 Mart'a kayıyor;
  // geri yazınca aynı gün çıkmıyorsa reddediyoruz.
  return tarih.toISOString().slice(0, 10) === deger ? tarih : null;
}

/** Bir üründen tek siparişte istenebilecek en fazla adet */
const URUN_ADET_SINIRI = 9999;

const GUN_MS = 86_400_000;

/**
 * Aynı istek anahtarıyla kaydedilmiş sipariş varsa başarılı yanıtı döner.
 * Anahtar başka bir e-posta adresiyle kullanılmışsa sipariş bilgisi verilmiyor.
 */
async function oncekiSiparis(istekAnahtari: string, email: string) {
  const onceki = await prisma.siparis.findUnique({
    where: { istekAnahtari },
    select: { id: true, email: true },
  });
  if (!onceki) return null;
  if (onceki.email !== email.trim().toLowerCase()) {
    return NextResponse.json({ hata: "Geçersiz istek." }, { status: 409 });
  }
  // Önceki denemede mail gidememiş olabilir; tekrar dene
  after(() => siparisMailleriniGonder(onceki.id));
  return NextResponse.json({ basarili: true, siparisNo: onceki.id });
}

export async function POST(request: Request) {
  try {
    const resend = resendIstemcisi();
    if (!resend || !bildirimAdresi() || !process.env.ADMIN_SESSION_SECRET) {
      console.error("Eksik ortam değişkeni: RESEND_API_KEY, CONTACT_EMAIL veya ADMIN_SESSION_SECRET.");
      return NextResponse.json({ hata: "Sipariş gönderilemedi." }, { status: 500 });
    }

    const ip = istemciIp(request);
    if (rateLimitAsildi(ip)) {
      return NextResponse.json(
        { hata: "Çok fazla istek gönderdiniz. Lütfen biraz bekleyin." },
        { status: 429 }
      );
    }

    const govde = await request.json().catch(() => null);
    if (!govde || typeof govde !== "object") {
      return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
    }
    const { adSoyad, telefon, email, kurulum, teslim, adres, not, dil, urunler, sartlar, istekAnahtari } =
      govde;

    // Tekrar koruması: tarayıcı her gönderim için rastgele bir anahtar üretiyor ve
    // aynı formu tekrar gönderirken aynısını kullanıyor (bkz. SepetSayfasi).
    if (istekAnahtari !== undefined && (typeof istekAnahtari !== "string" || !/^[A-Za-z0-9-]{16,64}$/.test(istekAnahtari))) {
      return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
    }

    // --- Sunucu tarafı doğrulama (frontend doğrulamasına güvenmiyoruz) ---
    const metinMi = (d: unknown): d is string => typeof d === "string" && d.trim() !== "";
    if (
      !metinMi(adSoyad) || !metinMi(telefon) || !metinMi(email) || !metinMi(adres) ||
      (not !== undefined && not !== null && typeof not !== "string")
    ) {
      return NextResponse.json({ hata: "Zorunlu alanlar eksik." }, { status: 400 });
    }
    if (typeof email !== "string" || !epostaGecerli(email.trim())) {
      return NextResponse.json({ hata: "Geçersiz e-posta adresi." }, { status: 400 });
    }
    if (!/^[+\d][\d\s()-]{6,}$/.test(telefon.trim())) {
      return NextResponse.json({ hata: "Geçersiz telefon numarası." }, { status: 400 });
    }

    // Şartların onayı zorunlu; istemci tarafındaki kutucuğa güvenmiyoruz.
    if (sartlar !== true) {
      return NextResponse.json(
        { hata: "Siparişi gönderebilmek için şartları onaylamanız gerekiyor." },
        { status: 400 }
      );
    }
    // Ad soyad, formda yazılan (doğrulanmamış) adrese giden "talebiniz alındı"
    // mailinde selamlamaya giriyor. Bağlantı içerebilseydi, form bizim alan
    // adımızdan herhangi birine oltalama maili atmak için kullanılabilirdi.
    if (/:\/\/|www\.|[@<>]|[a-z0-9-]\.[a-z]{2,}/i.test(adSoyad)) {
      return NextResponse.json(
        { hata: "Ad soyad alanında bağlantı veya e-posta adresi kullanılamaz." },
        { status: 400 }
      );
    }
    if (adSoyad.length > 100 || telefon.length > 40 || email.length > 200 || adres.length > 1000 || (not ?? "").length > 2000) {
      return NextResponse.json({ hata: "Girilen bilgiler çok uzun." }, { status: 400 });
    }

    const kurulumTarihi = tarihOku(kurulum);
    const teslimTarihi = tarihOku(teslim);
    if (!kurulumTarihi || !teslimTarihi) {
      return NextResponse.json({ hata: "Geçersiz tarih." }, { status: 400 });
    }
    if (teslimTarihi.getTime() < kurulumTarihi.getTime()) {
      return NextResponse.json(
        { hata: "Geri teslim tarihi kurulum tarihinden önce olamaz." },
        { status: 400 }
      );
    }
    // Geçmişe sipariş verilemez (bugünün başlangıcına göre)
    const bugun = new Date();
    bugun.setUTCHours(0, 0, 0, 0);
    if (kurulumTarihi.getTime() < bugun.getTime()) {
      return NextResponse.json({ hata: "Kurulum tarihi geçmiş bir gün olamaz." }, { status: 400 });
    }

    // Kurulum gününden geri teslim gününe kadar geçen süre; aynı gün = 1 gün
    const gunSayisi = Math.max(
      1,
      Math.round((teslimTarihi.getTime() - kurulumTarihi.getTime()) / GUN_MS)
    );

    // --- Sepet: fiyatları İSTEMCİDEN ALMIYORUZ, veritabanından okuyoruz ---
    if (!Array.isArray(urunler) || urunler.length === 0) {
      return NextResponse.json({ hata: "Sepetiniz boş." }, { status: 400 });
    }

    const istenen = new Map<string, number>();
    for (const satir of urunler.slice(0, 100)) {
      const id = String(satir?.id ?? "");
      const adet = Math.floor(Number(satir?.adet));
      if (!id || !Number.isFinite(adet) || adet < 1 || adet > URUN_ADET_SINIRI) {
        return NextResponse.json({ hata: "Sepette geçersiz bir satır var." }, { status: 400 });
      }
      // Aynı ürün birden fazla satırda gelirse adetler toplanıyor; toplam da sınırı aşmamalı
      const toplamAdet = (istenen.get(id) ?? 0) + adet;
      if (toplamAdet > URUN_ADET_SINIRI) {
        return NextResponse.json({ hata: "Sepette geçersiz bir satır var." }, { status: 400 });
      }
      istenen.set(id, toplamAdet);
    }

    const dbUrunleri = await prisma.urun.findMany({
      where: { id: { in: [...istenen.keys()] }, aktif: true },
      select: { id: true, ad: true, gunlukFiyat: true },
    });

    if (dbUrunleri.length !== istenen.size) {
      return NextResponse.json(
        { hata: "Sepetinizdeki bazı ürünler artık mevcut değil. Lütfen sepetinizi güncelleyin." },
        { status: 409 }
      );
    }

    const satirlar = dbUrunleri.map((u) => ({
      ad: u.ad,
      adet: istenen.get(u.id)!,
      birimFiyatEur: Number(u.gunlukFiyat),
    }));

    const gunlukToplamEur = satirlar.reduce((t, s) => t + s.birimFiyatEur * s.adet, 0);
    const genelToplamEur = Math.round(gunlukToplamEur * gunSayisi * 100) / 100;

    // --- Para birimi: TR ise güncel kurla TL, diğer dillerde EUR ---
    const secilenDil = dil === "eng" || dil === "ger" ? dil : "tr";
    const kur = secilenDil === "tr" ? await euroTlKuru() : 0;
    const trIle = secilenDil === "tr" && kur > 0;
    const genelToplamTry = trIle ? Math.round(genelToplamEur * kur * 100) / 100 : null;

    // --- Tekrar gönderim ---
    // Aynı anahtarla sipariş zaten kaydedildiyse (ör. yanıt müşteriye ulaşmadan
    // bağlantı koptu) yenisi açılmıyor, mevcut kayıt dönüyor.
    if (istekAnahtari) {
      const onceki = await oncekiSiparis(istekAnahtari, email);
      if (onceki) return onceki;
    }

    // --- Kalıcı kötüye kullanım sınırı ---
    // Bellekteki rate limit sunucusuz ortamda her örnekte ayrı sayılıyor ve
    // kolayca aşılıyor. Her sipariş müşterinin yazdığı adrese otomatik mail
    // gönderdiği için, sınırsız istek başkalarının adresine spam atmaya
    // dönüşebilir. Bu yüzden saatlik sınır veritabanında tutuluyor: IP başına 5,
    // e-posta adresi başına 3 sipariş. Hak sipariş kaydedilmeden ÖNCE ayrılıyor;
    // aynı anda gelen istekler sınırı birlikte aşamıyor (bkz. kotaAyir).
    // E-posta adresi sayaç tablosuna açık yazılmıyor, özeti kullanılıyor.
    const ipOzeti = await ipOzetle(ip);
    const SAAT_MS = 60 * 60 * 1000;
    const [ipHakki, epostaHakki] = await Promise.all([
      kotaAyir(`siparis-ip:${ipOzeti}`, 5, SAAT_MS),
      kotaAyir(`siparis-eposta:${await ipOzetle(`eposta:${email.trim().toLowerCase()}`)}`, 3, SAAT_MS),
    ]);
    if (!ipHakki.izin || !epostaHakki.izin) {
      await Promise.all([ipHakki.geriAl(), epostaHakki.geriAl()]);
      return NextResponse.json(
        { hata: "Kısa sürede çok fazla sipariş gönderildi. Lütfen daha sonra tekrar deneyin." },
        { status: 429 }
      );
    }

    const siparis = await prisma.siparis.create({
      data: {
        adSoyad: adSoyad.trim(),
        telefon: telefon.trim(),
        email: email.trim().toLowerCase(),
        adres: adres.trim(),
        not: not?.trim() || null,
        kurulumTarihi,
        teslimTarihi,
        gunSayisi,
        gunlukToplamEur,
        genelToplamEur,
        paraBirimi: trIle ? "TRY" : "EUR",
        kurEurTry: trIle ? kur : null,
        genelToplamTry,
        dil: secilenDil,
        ipOzeti,
        istekAnahtari: istekAnahtari ?? null,
        urunler: { create: satirlar },
      },
    }).catch(async (hata) => {
      await Promise.all([ipHakki.geriAl(), epostaHakki.geriAl()]);
      // Aynı anahtarla eşzamanlı ikinci istek: benzersiz anahtar ikinci kaydı engelliyor
      if (istekAnahtari && hata instanceof Prisma.PrismaClientKnownRequestError && hata.code === "P2002") {
        return null;
      }
      throw hata;
    });
    if (!siparis) {
      return (
        (await oncekiSiparis(istekAnahtari, email)) ??
        NextResponse.json({ hata: "Sipariş gönderilemedi." }, { status: 500 })
      );
    }

    // --- E-postalar ---
    // Sipariş kaydedildi; mail gitmese bile sipariş geçerli. Müşteriye hata
    // döndürmüyoruz (tekrar denerse ikinci sipariş açardı). Gönderilemeyen mail
    // birkaç saniye sonra arka planda, ayrıca sonraki siparişlerde, panel
    // açıldığında ve zamanlanmış görevde tekrar deneniyor (lib/siparis-mail.ts).
    const gonderildi = await siparisMailleriniGonder(siparis.id);
    after(async () => {
      if (!gonderildi) {
        await new Promise((r) => setTimeout(r, 8000));
        await siparisMailleriniGonder(siparis.id);
      }
      // Daha önce maili gidememiş başka siparişler varsa onları da dene
      await bekleyenSiparisMailleriniGonder(3);
    });

    return NextResponse.json({ basarili: true, siparisNo: siparis.id });
  } catch (hata) {
    console.error("Sipariş hatası:", hata);
    return NextResponse.json({ hata: "Sipariş gönderilemedi." }, { status: 500 });
  }
}
