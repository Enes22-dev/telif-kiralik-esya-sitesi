import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { kararTokenGecerliMi, type SiparisIslemi } from "@/lib/siparis-token";
import {
  htmlKacir,
  bildirimAdresi,
  resendIstemcisi,
  gondericiAdresi,
  mailKabugu,
  mailDili,
  yasalMailBlogu,
} from "@/lib/mail";

// Müşteriye gidecek bildirimin üç dildeki metinleri
const METINLER = {
  tr: {
    onayKonu: "Siparişiniz onaylandı",
    redKonu: "Siparişiniz reddedildi",
    merhaba: (ad: string) => `Merhaba ${ad},`,
    onayBaslik: "Siparişiniz onaylandı 🎉",
    onayMetin:
      "Siparişiniz onaylandı. Yakın zamanda e-posta üzerinden veya telefonla sizinle iletişime geçilecektir.",
    redBaslik: "Siparişiniz reddedildi",
    redMetin:
      "Maalesef siparişiniz reddedildi. Sorularınız için bize dilediğiniz zaman ulaşabilirsiniz.",
    ozet: "Sipariş özeti",
    siparisNo: "Sipariş no",
    kurulum: "Kurulum tarihi",
    teslim: "Geri teslim tarihi",
    sure: "Süre",
    gun: "gün",
    toplam: "Genel toplam",
    yerel: "tr-TR",
  },
  eng: {
    onayKonu: "Your order has been approved",
    redKonu: "Your order has been declined",
    merhaba: (ad: string) => `Hello ${ad},`,
    onayBaslik: "Your order has been approved 🎉",
    onayMetin:
      "Your order has been approved. We will contact you shortly by email or by phone.",
    redBaslik: "Your order has been declined",
    redMetin:
      "Unfortunately your order has been declined. Feel free to contact us if you have any questions.",
    ozet: "Order summary",
    siparisNo: "Order no",
    kurulum: "Setup date",
    teslim: "Return date",
    sure: "Duration",
    gun: "days",
    toplam: "Grand total",
    yerel: "en-GB",
  },
  ger: {
    onayKonu: "Ihre Bestellung wurde bestätigt",
    redKonu: "Ihre Bestellung wurde abgelehnt",
    merhaba: (ad: string) => `Hallo ${ad},`,
    onayBaslik: "Ihre Bestellung wurde bestätigt 🎉",
    onayMetin:
      "Ihre Bestellung wurde bestätigt. Wir werden uns in Kürze per E-Mail oder telefonisch bei Ihnen melden.",
    redBaslik: "Ihre Bestellung wurde abgelehnt",
    redMetin:
      "Leider wurde Ihre Bestellung abgelehnt. Bei Fragen können Sie uns jederzeit kontaktieren.",
    ozet: "Bestellübersicht",
    siparisNo: "Bestellnr.",
    kurulum: "Aufbaudatum",
    teslim: "Rückgabedatum",
    sure: "Dauer",
    gun: "Tage",
    toplam: "Gesamtsumme",
    yerel: "de-DE",
  },
} as const;

export async function POST(request: Request) {
  try {
    const { siparisId, islem, token } = (await request.json().catch(() => null)) ?? {};

    if (typeof siparisId !== "string" || (islem !== "onayla" && islem !== "reddet")) {
      return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
    }

    // Yetki tamamen imzalı token'a dayanıyor; sipariş kimliğini bilmek yetmiyor.
    if (!(await kararTokenGecerliMi(token, siparisId, islem as SiparisIslemi))) {
      return NextResponse.json({ hata: "Bağlantı geçersiz veya süresi dolmuş." }, { status: 403 });
    }

    const yeniDurum = islem === "onayla" ? "ONAYLANDI" : "REDDEDILDI";

    // updateMany + durum filtresi: karar yalnızca bir kez verilebilir (yarış koşulu güvenli).
    const sonuc = await prisma.siparis.updateMany({
      where: { id: siparisId, durum: "BEKLIYOR" },
      data: { durum: yeniDurum, kararTarihi: new Date() },
    });

    if (sonuc.count === 0) {
      const mevcut = await prisma.siparis.findUnique({
        where: { id: siparisId },
        select: { durum: true },
      });
      if (!mevcut) return NextResponse.json({ hata: "Sipariş bulunamadı." }, { status: 404 });
      return NextResponse.json(
        { hata: "Bu sipariş için karar zaten verilmiş.", durum: mevcut.durum },
        { status: 409 }
      );
    }

    const siparis = await prisma.siparis.findUniqueOrThrow({
      where: { id: siparisId },
      include: { urunler: true },
    });

    // --- Müşteriye bilgilendirme maili ---
    const resend = resendIstemcisi();
    if (!resend) {
      console.error("RESEND_API_KEY tanımlı değil; müşteriye bildirim gönderilemedi.");
      return NextResponse.json({ basarili: true, durum: yeniDurum, mailGitti: false });
    }

    const m = METINLER[(siparis.dil as keyof typeof METINLER) in METINLER ? (siparis.dil as keyof typeof METINLER) : "tr"];
    const onaylandi = yeniDurum === "ONAYLANDI";

    const tarihYaz = (d: Date) =>
      d.toLocaleDateString(m.yerel, { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" });

    const toplamYaz =
      siparis.paraBirimi === "TRY" && siparis.genelToplamTry
        ? `${Number(siparis.genelToplamTry).toLocaleString(m.yerel, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`
        : `${Number(siparis.genelToplamEur).toLocaleString(m.yerel, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

    const urunListesi = siparis.urunler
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
      to: siparis.email,
      replyTo: bildirimAdresi(),
      subject: onaylandi ? m.onayKonu : m.redKonu,
      html: mailKabugu(`
        <h2 style="margin:0 0 14px;font-size:19px;color:${onaylandi ? "#2e7d4f" : "#c0392b"};">
          ${onaylandi ? m.onayBaslik : m.redBaslik}
        </h2>
        <p style="margin:0 0 6px;font-size:15px;">${htmlKacir(m.merhaba(siparis.adSoyad))}</p>
        <p style="margin:0 0 22px;font-size:15px;line-height:1.6;">
          ${onaylandi ? m.onayMetin : m.redMetin}
        </p>

        <h3 style="margin:0 0 8px;font-size:15px;">${m.ozet}</h3>
        <p style="margin:4px 0;font-size:14px;color:#555;">${m.siparisNo}: ${htmlKacir(siparis.id)}</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px;">
          <tbody>${urunListesi}</tbody>
        </table>
        <table style="width:100%;font-size:14px;margin-top:12px;">
          <tr><td style="padding:3px 12px;">${m.kurulum}</td>
              <td style="padding:3px 12px;text-align:right;">${tarihYaz(siparis.kurulumTarihi)}</td></tr>
          <tr><td style="padding:3px 12px;">${m.teslim}</td>
              <td style="padding:3px 12px;text-align:right;">${tarihYaz(siparis.teslimTarihi)}</td></tr>
          <tr><td style="padding:3px 12px;">${m.sure}</td>
              <td style="padding:3px 12px;text-align:right;">${siparis.gunSayisi} ${m.gun}</td></tr>
          <tr><td style="padding:10px 12px;font-size:16px;"><strong>${m.toplam}</strong></td>
              <td style="padding:10px 12px;text-align:right;font-size:16px;color:#A8843F;"><strong>${toplamYaz}</strong></td></tr>
        </table>
      ` + (onaylandi ? yasalMailBlogu(mailDili(siparis.dil)) : "")),
    });

    if (error) {
      console.error("Müşteri bildirim maili gönderilemedi:", error);
      return NextResponse.json({
        basarili: true,
        durum: yeniDurum,
        mailGitti: false,
        // Sebebi panelde görünsün: en sık karşılaşılan durum, doğrulanmış bir
        // gönderici alan adı tanımlanmadığı için Resend'in müşteri adresine
        // göndermeyi reddetmesi (CONTACT_FROM ayarlanmamış).
        mailHatasi: error.message ?? "Bilinmeyen hata",
      });
    }

    return NextResponse.json({ basarili: true, durum: yeniDurum, mailGitti: true });
  } catch (hata) {
    console.error("Sipariş kararı hatası:", hata);
    return NextResponse.json({ hata: "İşlem tamamlanamadı." }, { status: 500 });
  }
}
