import { prisma } from "./prisma";
import { kararTokenOlustur } from "./siparis-token";
import {
  htmlKacir,
  bildirimAdresi,
  resendIstemcisi,
  gondericiAdresi,
  siteAdresi,
  mailKabugu,
  mailDili,
  yasalMailBlogu,
} from "./mail";

/**
 * Sipariş e-postaları (mağaza sahibine onay/red maili, müşteriye talep özeti).
 *
 * Gönderim siparişin kaydından ayrı: sipariş önce kaydediliyor, mailler sonra
 * gönderiliyor. Gönderilemeyen mail siparişte "gönderilmedi" olarak kalıyor ve
 * şu durumlarda tekrar deneniyor:
 * - sipariş isteğinden birkaç saniye sonra (app/api/siparis/route.ts, `after`)
 * - sonraki her siparişte ve panel her açıldığında (bekleyenleri gönder)
 * - zamanlanmış görevde (app/api/cron/siparis-mailleri/route.ts)
 *
 * Mailler veritabanındaki kayıttan üretiliyor; günler sonra yapılan denemede de
 * içerik sipariş anındakiyle aynı.
 */

// Müşteriye gönderilen "talebiniz alındı" mailinin üç dildeki metinleri
const MUSTERI_METINLERI = {
  tr: {
    konu: "Talebiniz alındı",
    merhaba: (ad: string) => `Merhaba ${ad},`,
    baslik: "Kiralama talebiniz bize ulaştı",
    metin:
      "Talebinizi aldık. Onaylandığı ya da reddedildiği anda bu e-posta adresine bilgi göndereceğiz. Aşağıdaki koşullar siparişinize uygulanır; bu e-postayı saklamanızı öneririz.",
    ozet: "Talep özeti",
    siparisNo: "Talep no",
    kurulum: "Kurulum tarihi",
    teslim: "Geri teslim tarihi",
    sure: "Süre",
    gun: "gün",
    toplam: "Genel toplam",
    yerel: "tr-TR",
  },
  eng: {
    konu: "We have received your request",
    merhaba: (ad: string) => `Hello ${ad},`,
    baslik: "Your rental request has reached us",
    metin:
      "We have received your request. As soon as it is approved or declined we will write to this e-mail address. The terms below apply to your order; we recommend keeping this e-mail.",
    ozet: "Request summary",
    siparisNo: "Request no",
    kurulum: "Setup date",
    teslim: "Return date",
    sure: "Duration",
    gun: "days",
    toplam: "Grand total",
    yerel: "en-GB",
  },
  ger: {
    konu: "Ihre Anfrage ist eingegangen",
    merhaba: (ad: string) => `Hallo ${ad},`,
    baslik: "Ihre Mietanfrage ist bei uns eingegangen",
    metin:
      "Wir haben Ihre Anfrage erhalten. Sobald sie bestätigt oder abgelehnt wurde, schreiben wir an diese E-Mail-Adresse. Für Ihre Bestellung gelten die nachstehenden Bedingungen; wir empfehlen, diese E-Mail aufzubewahren.",
    ozet: "Übersicht der Anfrage",
    siparisNo: "Anfragenr.",
    kurulum: "Aufbaudatum",
    teslim: "Rückgabedatum",
    sure: "Dauer",
    gun: "Tage",
    toplam: "Gesamtsumme",
    yerel: "de-DE",
  },
} as const;

/** Bir deneme bu süreden uzun sürerse kilit kendiliğinden düşer */
const KILIT_MS = 2 * 60 * 1000;
/** Bu kadar denemeden sonra vazgeçiliyor (sipariş kaydı yine duruyor) */
export const EN_FAZLA_DENEME = 10;
/** Bundan eski siparişler için artık mail denenmiyor */
const EN_ESKI_MS = 7 * 24 * 60 * 60 * 1000;

type SiparisKaydi = NonNullable<Awaited<ReturnType<typeof siparisGetir>>>;

function siparisGetir(id: string) {
  return prisma.siparis.findUnique({ where: { id }, include: { urunler: true } });
}

function hataMetni(hata: unknown): string {
  const metin =
    hata && typeof hata === "object" && "message" in hata ? String(hata.message) : String(hata);
  return metin.slice(0, 500);
}

async function sahipMailiGonder(s: SiparisKaydi) {
  const resend = resendIstemcisi();
  const alici = bildirimAdresi();
  if (!resend || !alici) throw new Error("RESEND_API_KEY veya CONTACT_EMAIL tanımlı değil.");

  const site = siteAdresi();
  const onayUrl = `${site}/siparis/${s.id}/karar?islem=onayla&t=${await kararTokenOlustur(s.id, "onayla")}`;
  const redUrl = `${site}/siparis/${s.id}/karar?islem=reddet&t=${await kararTokenOlustur(s.id, "reddet")}`;

  const tarihYaz = (d: Date) =>
    d.toLocaleDateString("tr-TR", { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" });
  const euro = (n: number) =>
    `${n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

  const gunlukToplamEur = Number(s.gunlukToplamEur);
  const genelToplamEur = Number(s.genelToplamEur);
  const genelToplamTry = s.genelToplamTry === null ? null : Number(s.genelToplamTry);
  const kur = s.kurEurTry === null ? 0 : Number(s.kurEurTry);

  const urunSatirlari = s.urunler
    .map((u) => {
      const birim = Number(u.birimFiyatEur);
      return `
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #eee;">${htmlKacir(u.ad)}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:center;">${u.adet}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:right;">${euro(birim)}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:right;">${euro(birim * u.adet)}</td>
          </tr>`;
    })
    .join("");

  const { error } = await resend.emails.send({
    from: gondericiAdresi(),
    to: alici,
    replyTo: s.email,
    subject: `[Yeni Sipariş] ${s.adSoyad} — ${euro(genelToplamEur)}`.replace(/[\r\n]+/g, " "),
    html: mailKabugu(`
        <h2 style="margin:0 0 4px;font-size:19px;">Yeni Kiralama Siparişi</h2>
        <p style="color:#777;font-size:13px;margin:0 0 20px;">
          Sipariş no: ${s.id} · ${s.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}
        </p>

        <div style="background:#fff8f2;border:1px solid #f0d9c4;border-radius:12px;padding:18px;margin-bottom:22px;">
          <p style="margin:0 0 14px;font-size:14px;">
            Bu siparişi onaylamanız veya reddetmeniz bekleniyor. Kararınız müşteriye
            otomatik olarak e-posta ile bildirilecek.
          </p>
          <a href="${onayUrl}" style="display:inline-block;background:#2e7d4f;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:999px;margin-right:10px;">
            ✓ Siparişi Onayla
          </a>
          <a href="${redUrl}" style="display:inline-block;background:#c0392b;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:999px;">
            ✕ Siparişi Reddet
          </a>
        </div>

        <h3 style="margin:0 0 8px;font-size:15px;">Sipariş Veren</h3>
        <p style="margin:4px 0;"><strong>Ad Soyad:</strong> ${htmlKacir(s.adSoyad)}</p>
        <p style="margin:4px 0;"><strong>Telefon:</strong> ${htmlKacir(s.telefon)}</p>
        <p style="margin:4px 0;"><strong>E-posta:</strong> ${htmlKacir(s.email)}</p>
        <p style="margin:4px 0;"><strong>Şartlar:</strong> Genel Şartlar, cayma hakkı
          bilgilendirmesi ve gizlilik politikası sipariş anında onaylandı.</p>
        <p style="margin:4px 0;"><strong>Teslimat adresi:</strong><br/>
          <span style="white-space:pre-wrap;">${htmlKacir(s.adres)}</span></p>

        <h3 style="margin:20px 0 8px;font-size:15px;">Kiralama Süresi</h3>
        <p style="margin:4px 0;">
          Kurulum: <strong>${tarihYaz(s.kurulumTarihi)}</strong><br/>
          Geri teslim: <strong>${tarihYaz(s.teslimTarihi)}</strong><br/>
          Toplam: <strong>${s.gunSayisi} gün</strong>
        </p>

        <h3 style="margin:20px 0 8px;font-size:15px;">Ürünler</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background:#f5f5f5;">
              <th style="padding:10px 12px;text-align:left;">Ürün</th>
              <th style="padding:10px 12px;text-align:center;">Adet</th>
              <th style="padding:10px 12px;text-align:right;">Günlük</th>
              <th style="padding:10px 12px;text-align:right;">Ara Toplam</th>
            </tr>
          </thead>
          <tbody>${urunSatirlari}</tbody>
        </table>

        <table style="width:100%;margin-top:16px;font-size:14px;">
          <tr>
            <td style="padding:4px 12px;">Günlük toplam</td>
            <td style="padding:4px 12px;text-align:right;">${euro(gunlukToplamEur)}</td>
          </tr>
          <tr>
            <td style="padding:4px 12px;">Gün sayısı</td>
            <td style="padding:4px 12px;text-align:right;">${s.gunSayisi}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;font-size:16px;"><strong>Genel Toplam</strong></td>
            <td style="padding:10px 12px;text-align:right;font-size:16px;color:#A8843F;">
              <strong>${euro(genelToplamEur)}</strong>
            </td>
          </tr>
          ${
            genelToplamTry !== null
              ? `<tr>
                   <td style="padding:0 12px 10px;color:#777;font-size:13px;">Müşteriye TL olarak gösterildi (1 € = ${kur.toFixed(2)} ₺)</td>
                   <td style="padding:0 12px 10px;text-align:right;color:#777;font-size:13px;">
                     ${genelToplamTry.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                   </td>
                 </tr>`
              : ""
          }
        </table>

        ${
          s.not
            ? `<h3 style="margin:20px 0 8px;font-size:15px;">Müşteri Notu</h3>
               <p style="white-space:pre-wrap;">${htmlKacir(s.not)}</p>`
            : ""
        }
      `),
  });

  // Resend SDK'sı API hatalarında exception fırlatmaz, error alanını döndürür.
  if (error) throw new Error(`Sahip maili: ${error.message ?? JSON.stringify(error)}`);
}

async function musteriMailiGonder(s: SiparisKaydi) {
  const resend = resendIstemcisi();
  if (!resend) throw new Error("RESEND_API_KEY tanımlı değil.");

  const md = mailDili(s.dil);
  const mm = MUSTERI_METINLERI[md];

  const musteriTarih = (d: Date) =>
    d.toLocaleDateString(mm.yerel, { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" });

  const musteriToplam =
    s.genelToplamTry !== null
      ? `${Number(s.genelToplamTry).toLocaleString(mm.yerel, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`
      : `${Number(s.genelToplamEur).toLocaleString(mm.yerel, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

  const musteriUrunleri = s.urunler
    .map(
      (u) =>
        `<tr>
             <td style="padding:8px 12px;border-bottom:1px solid #eee;">${htmlKacir(u.ad)}</td>
             <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right;">× ${u.adet}</td>
           </tr>`
    )
    .join("");

  const { error } = await resend.emails.send({
    from: gondericiAdresi(),
    to: s.email,
    replyTo: bildirimAdresi(),
    subject: `${mm.konu} — ${s.id}`,
    html: mailKabugu(
      `
        <h2 style="margin:0 0 14px;font-size:19px;">${mm.baslik}</h2>
        <p style="margin:0 0 6px;font-size:15px;">${htmlKacir(mm.merhaba(s.adSoyad))}</p>
        <p style="margin:0 0 22px;font-size:15px;line-height:1.6;">${mm.metin}</p>

        <h3 style="margin:0 0 8px;font-size:15px;">${mm.ozet}</h3>
        <p style="margin:4px 0;font-size:14px;color:#555;">${mm.siparisNo}: ${htmlKacir(s.id)}</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px;">
          <tbody>${musteriUrunleri}</tbody>
        </table>
        <table style="width:100%;font-size:14px;margin-top:12px;">
          <tr><td style="padding:3px 12px;">${mm.kurulum}</td>
              <td style="padding:3px 12px;text-align:right;">${musteriTarih(s.kurulumTarihi)}</td></tr>
          <tr><td style="padding:3px 12px;">${mm.teslim}</td>
              <td style="padding:3px 12px;text-align:right;">${musteriTarih(s.teslimTarihi)}</td></tr>
          <tr><td style="padding:3px 12px;">${mm.sure}</td>
              <td style="padding:3px 12px;text-align:right;">${s.gunSayisi} ${mm.gun}</td></tr>
          <tr><td style="padding:10px 12px;font-size:16px;"><strong>${mm.toplam}</strong></td>
              <td style="padding:10px 12px;text-align:right;font-size:16px;color:#A8843F;"><strong>${musteriToplam}</strong></td></tr>
        </table>
      ` + yasalMailBlogu(md)
    ),
  });

  if (error) throw new Error(`Müşteri maili: ${error.message ?? JSON.stringify(error)}`);
}

/**
 * Siparişin henüz gönderilmemiş maillerini gönderir. Hiçbir zaman hata
 * fırlatmaz; sonuç siparişin kaydına yazılıyor. Tüm mailler gittiyse true.
 */
export async function siparisMailleriniGonder(siparisId: string): Promise<boolean> {
  const simdi = new Date();

  // Kilit: aynı siparişin maillerini iki deneme aynı anda göndermesin (aynı mail
  // iki kez gitmesin). Koşullu güncelleme atomik; kilidi yalnızca biri alabiliyor.
  const kilit = await prisma.siparis.updateMany({
    where: {
      id: siparisId,
      OR: [{ sahipMailiTarihi: null }, { musteriMailiTarihi: null }],
      AND: [{ OR: [{ mailKilidi: null }, { mailKilidi: { lt: simdi } }] }],
    },
    data: {
      mailKilidi: new Date(simdi.getTime() + KILIT_MS),
      sonMailDenemesi: simdi,
      mailDenemeSayisi: { increment: 1 },
    },
  });
  if (kilit.count === 0) return false;

  const hatalar: string[] = [];
  try {
    const s = await siparisGetir(siparisId);
    if (!s) return false;

    if (!s.sahipMailiTarihi) {
      try {
        await sahipMailiGonder(s);
        await prisma.siparis.update({ where: { id: s.id }, data: { sahipMailiTarihi: new Date() } });
      } catch (hata) {
        hatalar.push(hataMetni(hata));
      }
    }

    if (!s.musteriMailiTarihi) {
      try {
        await musteriMailiGonder(s);
        await prisma.siparis.update({ where: { id: s.id }, data: { musteriMailiTarihi: new Date() } });
      } catch (hata) {
        hatalar.push(hataMetni(hata));
      }
    }
  } catch (hata) {
    hatalar.push(hataMetni(hata));
  } finally {
    await prisma.siparis
      .update({
        where: { id: siparisId },
        data: { mailKilidi: null, sonMailHatasi: hatalar.length ? hatalar.join(" | ").slice(0, 1000) : null },
      })
      .catch((e) => console.error("Sipariş mail kilidi kaldırılamadı:", e));
  }

  if (hatalar.length) console.error(`Sipariş ${siparisId} maili gönderilemedi:`, hatalar.join(" | "));
  return hatalar.length === 0;
}

/**
 * Maili eksik kalmış siparişleri tekrar dener. Denemeler arası bekleme her
 * denemede uzuyor (5 dk, 10 dk, 15 dk ...); EN_FAZLA_DENEME'den sonra ve 7 günden
 * eski siparişlerde vazgeçiliyor. Hata fırlatmaz.
 */
export async function bekleyenSiparisMailleriniGonder(enFazla = 5): Promise<number> {
  try {
    const simdi = Date.now();
    const adaylar = await prisma.siparis.findMany({
      where: {
        OR: [{ sahipMailiTarihi: null }, { musteriMailiTarihi: null }],
        // gt 0: yalnızca bu sistemin en az bir kez denediği siparişler. Eski kodun
        // kaydettiği (maillerini kendisi göndermiş) siparişler tekrar gönderilmiyor.
        mailDenemeSayisi: { gt: 0, lt: EN_FAZLA_DENEME },
        createdAt: { gte: new Date(simdi - EN_ESKI_MS) },
      },
      select: { id: true, mailDenemeSayisi: true, sonMailDenemesi: true },
      orderBy: { createdAt: "asc" },
      take: 50,
    });

    const zamaniGelen = adaylar
      .filter(
        (s) =>
          !s.sonMailDenemesi ||
          s.sonMailDenemesi.getTime() < simdi - s.mailDenemeSayisi * 5 * 60 * 1000
      )
      .slice(0, enFazla);

    let gonderilen = 0;
    for (const s of zamaniGelen) {
      if (await siparisMailleriniGonder(s.id)) gonderilen++;
    }
    return gonderilen;
  } catch (hata) {
    console.error("Bekleyen sipariş mailleri gönderilemedi:", hata);
    return 0;
  }
}
