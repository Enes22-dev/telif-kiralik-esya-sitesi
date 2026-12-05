import { Resend } from "resend";

/** Kullanıcı girdisi maile HTML olarak gömüldüğü için kaçırılması gerekiyor */
export function htmlKacir(metin: string): string {
  return String(metin)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sunucu tarafı e-posta kontrolü. Boşluk ve @ dışında adreste işi olmayan
 * < > " ' ( ) , ; : \ karakterlerini de reddediyor; böylece "a@b.co<script>"
 * gibi girdiler maile veya Reply-To başlığına hiç ulaşmıyor.
 */
export function epostaGecerli(adres: string): boolean {
  return adres.length <= 254 && /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[^\s@<>"'(),;:\\]+$/.test(adres);
}

export function resendIstemcisi(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

/**
 * Bildirim maillerinin gideceği adres. Resend, test gönderimlerinde alıcıyı
 * hesap adresiyle büyük/küçük harf duyarlı karşılaştırıyor ("iletisim@ornek.example"
 * reddedilip "metin.mass@..." kabul ediliyor); bu yüzden küçük harfe çevriliyor.
 */
export function bildirimAdresi(): string | undefined {
  return process.env.CONTACT_EMAIL?.trim().toLowerCase() || undefined;
}

export function gondericiAdresi(): string {
  return process.env.CONTACT_FROM ?? "(Telif)-Kiralik-Eşya-Sitesi <onboarding@resend.dev>";
}

/**
 * Maildeki bağlantıların mutlak URL'i için sitenin adresi.
 * Vercel'de otomatik gelen VERCEL_PROJECT_PRODUCTION_URL yedek olarak kullanılıyor.
 */
export function siteAdresi(): string {
  const acik = process.env.SITE_URL?.replace(/\/+$/, "");
  if (acik) return acik;

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

/** Maillerde ortak kullanılan dış kabuk */
export function mailKabugu(icerik: string): string {
  return `
    <div style="background:#f4f4f5;padding:24px 12px;">
      <div style="font-family:Helvetica,Arial,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px 26px;color:#1c1c1c;">
        <div style="font-size:20px;font-weight:700;margin-bottom:20px;">
          <span style="color:#A8843F;">Mass</span><span style="color:#8a8a8a;">entertainment</span>
        </div>
        ${icerik}
      </div>
    </div>
  `;
}

/** Sipariş maillerinde kullanılan dil kodu (veritabanındaki Siparis.dil ile aynı) */
export type MailDili = "tr" | "eng" | "ger";

export function mailDili(deger: unknown): MailDili {
  return deger === "eng" || deger === "ger" ? deger : "tr";
}

/** İptal süresi: kurulum tarihine bu kadar gün kala sipariş bağlayıcı olur. */
export const IPTAL_SINIRI_GUN = 3;

const YASAL_BLOK_METINLERI = {
  tr: {
    baslik: "Sözleşme, iptal ve cayma hakkı",
    sozlesme:
      "Kiralama sözleşmesi, talebinizi onayladığımızı bildiren e-postayı gönderdiğimiz anda kurulur. Formu göndermeniz tek başına sözleşme kurmaz.",
    iptal:
      "Kurulum tarihine 3 günden (72 saat) fazla varken iptal ücretsizdir. Son 3 gün içinde yapılan iptallerde ekip, araç ve ekipman planlaması bu tarihe göre yapıldığından kira bedelinin tamamı tahakkuk eder. Daha düşük bir zararın oluştuğunu ispat etme hakkınız saklıdır.",
    cayma:
      "Ekipman belirli bir tarih için kiralandığından, bu sözleşme mesafeli sözleşmelerdeki 14 günlük cayma hakkının istisnası kapsamındadır (Almanya: BGB § 312g/2 Nr. 9; Türkiye: Mesafeli Sözleşmeler Yönetmeliği m. 15/1-g). Bu nedenle 14 günlük cayma hakkı bulunmamakta, iptaller yukarıdaki koşullara tabidir.",
    baglantilar: "Ayrıntılar:",
    agb: "Genel Şartlar",
    caymaSayfa: "Cayma Hakkı",
    agbYol: "/agb",
    caymaYol: "/cayma-hakki",
  },
  eng: {
    baslik: "Contract, cancellation and right of withdrawal",
    sozlesme:
      "The rental contract is concluded at the moment we send you the e-mail confirming your request. Submitting the form alone does not conclude a contract.",
    iptal:
      "Cancellation is free of charge as long as more than 3 days (72 hours) remain until the set-up date. For cancellations within the last 3 days the full rental price becomes due, because crew, vehicles and equipment are scheduled for that date. You remain entitled to prove that the actual loss was lower.",
    cayma:
      "As the equipment is rented for a specific date, this contract falls under the exception to the 14-day right of withdrawal for distance contracts (Germany: Sec. 312g(2) no. 9 BGB; Türkiye: Art. 15(1)(g) of the Distance Contracts Regulation). There is therefore no 14-day right of withdrawal and cancellations follow the terms above.",
    baglantilar: "Details:",
    agb: "General Terms",
    caymaSayfa: "Right of Withdrawal",
    agbYol: "/en/agb",
    caymaYol: "/en/cayma-hakki",
  },
  ger: {
    baslik: "Vertrag, Stornierung und Widerrufsrecht",
    sozlesme:
      "Der Mietvertrag kommt in dem Moment zustande, in dem wir Ihnen die Bestätigung Ihrer Anfrage per E-Mail senden. Das Absenden des Formulars allein begründet noch keinen Vertrag.",
    iptal:
      "Solange mehr als 3 Tage (72 Stunden) bis zum Aufbautag verbleiben, ist die Stornierung kostenfrei. Bei Stornierungen innerhalb der letzten 3 Tage wird der volle Mietpreis fällig, da Personal, Fahrzeuge und Ausrüstung für diesen Termin eingeplant sind. Der Nachweis eines geringeren Schadens bleibt Ihnen vorbehalten.",
    cayma:
      "Da die Ausrüstung für einen bestimmten Termin gemietet wird, fällt dieser Vertrag unter die Ausnahme vom 14-tägigen Widerrufsrecht bei Fernabsatzverträgen (Deutschland: § 312g Abs. 2 Nr. 9 BGB; Türkei: Art. 15 Abs. 1 lit. g Fernabsatzverordnung). Ein 14-tägiges Widerrufsrecht besteht daher nicht; für Stornierungen gelten die oben genannten Bedingungen.",
    baglantilar: "Einzelheiten:",
    agb: "AGB",
    caymaSayfa: "Widerrufsrecht",
    agbYol: "/de/agb",
    caymaYol: "/de/cayma-hakki",
  },
} as const;

/**
 * Sipariş maillerinin altına eklenen sözleşme, iptal ve cayma hakkı
 * bilgilendirmesi. Hem "talebiniz alındı" hem de onay mailinde kullanılıyor;
 * böylece müşteri koşulları kalıcı bir metin (e-posta) olarak da almış oluyor.
 */
export function yasalMailBlogu(dil: MailDili): string {
  const m = YASAL_BLOK_METINLERI[dil];
  const site = siteAdresi();

  return `
    <div style="margin-top:26px;padding:16px 18px;background:#faf7f4;border:1px solid #eadfd4;border-radius:12px;">
      <h3 style="margin:0 0 10px;font-size:14px;color:#1c1c1c;">${m.baslik}</h3>
      <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#555;">${m.sozlesme}</p>
      <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#555;"><strong>${m.iptal}</strong></p>
      <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#555;">${m.cayma}</p>
      <p style="margin:0;font-size:13px;color:#555;">
        ${m.baglantilar}
        <a href="${site}${m.agbYol}" style="color:#A8843F;">${m.agb}</a> ·
        <a href="${site}${m.caymaYol}" style="color:#A8843F;">${m.caymaSayfa}</a>
      </p>
    </div>
  `;
}

