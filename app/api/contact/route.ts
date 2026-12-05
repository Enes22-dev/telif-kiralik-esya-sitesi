import { NextResponse } from "next/server";
import { Resend } from "resend";
import { istemciIp } from "@/lib/istemci-ip";
import { bildirimAdresi, epostaGecerli, gondericiAdresi, htmlKacir } from "@/lib/mail";
import { kotaAyir } from "@/lib/giris-denemesi";
import { ipOzetle } from "@/lib/siparis-token";

const resend = new Resend(process.env.RESEND_API_KEY);

// Basit rate limiting - aynı IP'den 1 dakikada en fazla 3 istek
const istekKayitlari = new Map<string, number[]>();
const LIMIT = 3;
const PENCERE_MS = 60_000;

// Tüm sunucu örnekleri için ortak sınır: aynı IP'den saatte en fazla 10 mesaj
const SAATLIK_LIMIT = 10;
const SAATLIK_PENCERE_MS = 60 * 60 * 1000;

function rateLimitAsildi(ip: string): boolean {
  const simdi = Date.now();
  const kayitlar = istekKayitlari.get(ip) ?? [];
  const guncelKayitlar = kayitlar.filter((zaman) => simdi - zaman < PENCERE_MS);

  if (guncelKayitlar.length >= LIMIT) return true;

  guncelKayitlar.push(simdi);
  // Tablo sınırsız büyüyüp belleği şişirmesin: en eski kaydı at (Map ekleme sırasını korur)
  if (!istekKayitlari.has(ip) && istekKayitlari.size >= 10_000) istekKayitlari.delete(istekKayitlari.keys().next().value!);
  istekKayitlari.set(ip, guncelKayitlar);
  return false;
}

/** "YYYY-MM-DD" biçiminde ve takvimde gerçekten olan bir gün mü */
function tarihGecerli(deger: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deger)) return false;
  const d = new Date(`${deger}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === deger;
}

/** "2026-09-12" -> "12.09.2026" */
function tarihGoster(deger: string): string {
  const [yil, ay, gun] = deger.split("-");
  return `${gun}.${ay}.${yil}`;
}

export async function POST(request: Request) {
  try {
    const alici = bildirimAdresi();
    if (!process.env.RESEND_API_KEY || !alici) {
      console.error("Eksik ortam değişkeni: RESEND_API_KEY veya CONTACT_EMAIL tanımlı değil.");
      return NextResponse.json({ hata: "Mesaj gönderilemedi." }, { status: 500 });
    }

    const ip = istemciIp(request);
    if (rateLimitAsildi(ip)) {
      return NextResponse.json(
        { hata: "Çok fazla istek gönderdiniz. Lütfen biraz bekleyin." },
        { status: 429 }
      );
    }

    // Teklif ve stok talebi: ürün, adet, tarih ve konum ayrı alanlarda geliyor
    const govde = await request.json().catch(() => null);
    const metinAl = (alan: string) => (typeof govde?.[alan] === "string" ? govde[alan].trim() : "");
    const email = metinAl("email");
    const urunAdi = metinAl("urunAdi");
    const tarih = metinAl("tarih");
    const bitisTarihi = metinAl("bitisTarihi");
    const konum = metinAl("konum");
    const detay = metinAl("detay");
    const adet = Number(govde?.adet);

    // Sunucu tarafı doğrulama - frontend doğrulamasına güvenmiyoruz
    if (!email || !urunAdi || !tarih || !konum) {
      return NextResponse.json({ hata: "Zorunlu alanları doldurun." }, { status: 400 });
    }

    const emailGecerli = epostaGecerli(email);
    if (!emailGecerli) {
      return NextResponse.json({ hata: "Geçersiz e-posta adresi." }, { status: 400 });
    }

    if (!Number.isInteger(adet) || adet < 1 || adet > 100_000) {
      return NextResponse.json({ hata: "Geçersiz adet." }, { status: 400 });
    }

    // Saat dilimi farkıyla bugünü seçen ziyaretçi reddedilmesin diye bir gün tolerans var
    const dun = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (!tarihGecerli(tarih) || tarih < dun) {
      return NextResponse.json({ hata: "Geçersiz tarih." }, { status: 400 });
    }
    if (bitisTarihi && (!tarihGecerli(bitisTarihi) || bitisTarihi < tarih)) {
      return NextResponse.json({ hata: "Geçersiz bitiş tarihi." }, { status: 400 });
    }

    if (detay.length > 5000 || urunAdi.length > 200 || konum.length > 200) {
      return NextResponse.json({ hata: "Mesaj çok uzun." }, { status: 400 });
    }

    const tarihYazisi = bitisTarihi && bitisTarihi !== tarih
      ? `${tarihGoster(tarih)} – ${tarihGoster(bitisTarihi)}`
      : tarihGoster(tarih);

    // Konu satırına satır sonu karışmasın (başlık enjeksiyonuna karşı)
    const konu = `[Teklif/Stok] ${urunAdi} · ${adet} adet · ${tarihYazisi}`.replace(/[\r\n]+/g, " ");

    const gonderimTarihi = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });

    // Bellekteki sayaç sunucusuz ortamda her örnekte ayrı tutulduğu için kolayca
    // aşılıyor; gelen kutusunu ve mail kotasını korumak için asıl sınır veritabanında.
    // Hak mail gönderilmeden ÖNCE ayrılıyor: aynı anda gelen istekler sayacı birlikte
    // okuyup sınırı aşamıyor (bkz. kotaAyir). Gönderim başarısız olursa hak iade ediliyor.
    const kota = await kotaAyir(`iletisim:${await ipOzetle(ip)}`, SAATLIK_LIMIT, SAATLIK_PENCERE_MS);
    if (!kota.izin) {
      return NextResponse.json(
        { hata: "Çok fazla istek gönderdiniz. Lütfen daha sonra tekrar deneyin." },
        { status: 429 }
      );
    }

    const { data, error } = await resend.emails.send({
      from: gondericiAdresi(),
      to: alici,
      replyTo: email,
      subject: konu,
      html: `
        <div style="font-family: sans-serif; max-width: 600px;">
          <h2 style="color: #A8843F;">Yeni Teklif ve Stok Talebi</h2>
          <p><strong>Gönderen:</strong> ${htmlKacir(email)}</p>
          <p><strong>Ürün(ler):</strong> ${htmlKacir(urunAdi)}</p>
          <p><strong>Adet:</strong> ${adet}</p>
          <p><strong>Etkinlik tarihi:</strong> ${tarihYazisi}</p>
          <p><strong>Etkinlik konumu:</strong> ${htmlKacir(konum)}</p>
          <p><strong>Gönderim zamanı:</strong> ${gonderimTarihi}</p>
          ${detay ? `
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
          <p><strong>Ek bilgi:</strong></p>
          <p style="white-space: pre-wrap;">${htmlKacir(detay)}</p>` : ""}
        </div>
      `,
    }).catch(async (hata) => {
      await kota.geriAl();
      throw hata;
    });

    // Resend SDK'sı API hatalarında exception fırlatmaz, error alanını döndürür.
    // Bu kontrol olmadan başarısız gönderimler "başarılı" görünür.
    if (error) {
      console.error("Resend gönderim hatası:", error);
      await kota.geriAl();
      return NextResponse.json({ hata: "Mesaj gönderilemedi." }, { status: 502 });
    }

    console.log("Teklif/stok talebi maili gönderildi:", data?.id);
    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("İletişim formu hatası:", hata);
    return NextResponse.json({ hata: "Mesaj gönderilemedi." }, { status: 500 });
  }
}