import type { Metadata } from "next";
import type { Dil } from "./translations";
import { HREFLANG, TUM_DILLER, VARSAYILAN_DIL, yerelYol } from "./i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://telif-kiralik-esya-sitesi.example").replace(
  /\/+$/,
  ""
);

export const MARKA = "(Telif)-Kiralik-Eşya-Sitesi";

type SeoMetni = { baslik: string; aciklama: string };

/**
 * Sayfa başlıkları ve açıklamaları. Arayüz çevirileri translations.ts'de;
 * burası sadece arama motorlarına giden metinler — ikisi ayrı tutuluyor ki
 * başlık uzunluğu/anahtar kelime düzenlemesi arayüzü bozmasın.
 */
export const SAYFA_SEO = {
  "/": {
    tr: {
      baslik: "Etkinlik Ekipmanı ve Mobilya Kiralama",
      aciklama:
        "Masa, sandalye, sahne, aydınlatma ve LED ekran dahil etkinlik ekipmanlarını günlük kiralayın. Kurulum ve söküm bizden.",
    },
    eng: {
      baslik: "Event Equipment and Furniture Rental",
      aciklama:
        "Rent tables, chairs, staging, lighting and LED screens by the day. Setup and teardown included.",
    },
    ger: {
      baslik: "Eventausstattung und Möbel mieten",
      aciklama:
        "Tische, Stühle, Bühnen, Licht und LED-Wände tageweise mieten. Auf- und Abbau übernehmen wir.",
    },
  },
  "/led-ekran": {
    tr: {
      baslik: "LED Ekran Kiralama",
      aciklama:
        "Konser, lansman, düğün ve kurumsal etkinlikler için her ölçüde LED ekran kiralama. Kurulumdan sökümüne kadar tüm süreç bizde.",
    },
    eng: {
      baslik: "LED Screen Rental",
      aciklama:
        "LED walls in any size for concerts, launches, weddings and corporate events. We handle everything from setup to teardown.",
    },
    ger: {
      baslik: "LED-Wand mieten",
      aciklama:
        "LED-Wände in jeder Größe für Konzerte, Produktlaunches, Hochzeiten und Firmenevents. Auf- und Abbau inklusive.",
    },
  },
  "/magaza": {
    tr: {
      baslik: "Kiralık Ekipmanlar",
      aciklama:
        "Etkinliğiniz için kiralık masa, sandalye, koltuk ve ekipmanları inceleyin, sepete ekleyip teklif talebi gönderin.",
    },
    eng: {
      baslik: "Rental Equipment",
      aciklama:
        "Browse rental tables, chairs, sofas and equipment for your event, add them to your cart and send a quote request.",
    },
    ger: {
      baslik: "Mietausstattung",
      aciklama:
        "Tische, Stühle, Sofas und Ausstattung für Ihr Event ansehen, in den Warenkorb legen und ein Angebot anfragen.",
    },
  },
  "/referanslar": {
    tr: {
      baslik: "Referanslarımız",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi'ın gerçekleştirdiği etkinlik ve kurulumlardan örnekler.",
    },
    eng: {
      baslik: "Our References",
      aciklama: "Examples of events and installations delivered by (Telif)-Kiralik-Eşya-Sitesi.",
    },
    ger: {
      baslik: "Unsere Referenzen",
      aciklama: "Beispiele für Events und Aufbauten, die (Telif)-Kiralik-Eşya-Sitesi umgesetzt hat.",
    },
  },
  "/iletisim": {
    tr: {
      baslik: "Teklif ve Stok Talebi",
      aciklama:
        "Etkinlik ekipmanı kiralama için fiyat teklifi alın; ürünlerin müsaitliğini ve adedini sorun.",
    },
    eng: {
      baslik: "Quote and Availability Request",
      aciklama: "Get a quote for event equipment rental and ask about availability and quantities.",
    },
    ger: {
      baslik: "Angebots- und Verfügbarkeitsanfrage",
      aciklama:
        "Fordern Sie ein Angebot für Eventmöbel und -technik an und fragen Sie Verfügbarkeit und Stückzahl an.",
    },
  },
  "/sepet": {
    tr: {
      baslik: "Sepetiniz",
      aciklama: "Kiralamak istediğiniz ürünleri gözden geçirin ve siparişinizi tamamlayın.",
    },
    eng: {
      baslik: "Your Cart",
      aciklama: "Review the items you want to rent and complete your request.",
    },
    ger: {
      baslik: "Ihr Warenkorb",
      aciklama: "Prüfen Sie Ihre Mietartikel und schließen Sie Ihre Anfrage ab.",
    },
  },
  "/impressum": {
    tr: { baslik: "Impressum", aciklama: "(Telif)-Kiralik-Eşya-Sitesi — Impressum / künye bilgileri." },
    eng: { baslik: "Imprint", aciklama: "(Telif)-Kiralik-Eşya-Sitesi — legal notice and company details." },
    ger: { baslik: "Impressum", aciklama: "(Telif)-Kiralik-Eşya-Sitesi — Impressum und Anbieterkennzeichnung." },
  },
  "/kvkk": {
    tr: {
      baslik: "KVKK Aydınlatma Metni",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — 6698 sayılı KVKK kapsamında aydınlatma metni.",
    },
    eng: {
      baslik: "KVKK Privacy Notice",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — privacy notice under Turkish data protection law no. 6698.",
    },
    ger: {
      baslik: "KVKK-Datenschutzhinweis",
      aciklama:
        "(Telif)-Kiralik-Eşya-Sitesi — Datenschutzhinweis nach dem türkischen Datenschutzgesetz Nr. 6698.",
    },
  },
  "/gdpr": {
    tr: {
      baslik: "GDPR / DSGVO",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — GDPR (DSGVO) kapsamındaki veri sahibi hakları.",
    },
    eng: {
      baslik: "GDPR",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — your rights as a data subject under the GDPR.",
    },
    ger: {
      baslik: "DSGVO",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — Ihre Betroffenenrechte nach der DSGVO.",
    },
  },
  "/gizlilik": {
    tr: {
      baslik: "Gizlilik Politikası",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — gizlilik politikası ve veri koruma bilgilendirmesi.",
    },
    eng: {
      baslik: "Privacy Policy",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — privacy policy and data protection information.",
    },
    ger: {
      baslik: "Datenschutzerklärung",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — Datenschutzerklärung und Informationen zum Datenschutz.",
    },
  },
  "/agb": {
    tr: {
      baslik: "AGB / Genel Şartlar",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — genel kiralama şartları (AGB).",
    },
    eng: {
      baslik: "Terms and Conditions",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — general terms and conditions of rental.",
    },
    ger: {
      baslik: "AGB",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — Allgemeine Geschäftsbedingungen für die Vermietung.",
    },
  },
  "/cayma-hakki": {
    tr: {
      baslik: "Cayma Hakkı",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — cayma hakkı (Widerrufsrecht) bilgilendirmesi.",
    },
    eng: {
      baslik: "Right of Withdrawal",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — information on your right of withdrawal.",
    },
    ger: {
      baslik: "Widerrufsrecht",
      aciklama: "(Telif)-Kiralik-Eşya-Sitesi — Widerrufsbelehrung.",
    },
  },
} as const satisfies Record<string, Record<Dil, SeoMetni>>;

export type SeoYolu = keyof typeof SAYFA_SEO;

/**
 * canonical + hreflang. Her dil sürümü diğerlerini işaret etmezse Google
 * bunları ayrı sayfalar sanıp birbirinin kopyası olarak değerlendirir.
 */
export function alternatifler(dil: Dil, yol: string): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const d of TUM_DILLER) languages[HREFLANG[d]] = yerelYol(d, yol);
  languages["x-default"] = yerelYol(VARSAYILAN_DIL, yol);

  return { canonical: yerelYol(dil, yol), languages };
}

/** Sayfa metadata'sını tek yerden üretir. */
export function sayfaMetadata(yol: SeoYolu, dil: Dil): Metadata {
  const { baslik, aciklama } = SAYFA_SEO[yol][dil];
  const tamBaslik = yol === "/" ? `${MARKA} | ${baslik}` : `${baslik} | ${MARKA}`;

  return {
    title: tamBaslik,
    description: aciklama,
    alternates: alternatifler(dil, yol),
    openGraph: {
      type: "website",
      siteName: MARKA,
      locale: ogLocale(dil),
      url: yerelYol(dil, yol),
      title: tamBaslik,
      description: aciklama,
    },
  };
}

export function ogLocale(dil: Dil): string {
  return dil === "eng" ? "en_US" : dil === "ger" ? "de_DE" : "tr_TR";
}
