import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { HREFLANG, TUM_DILLER, VARSAYILAN_DIL, yerelYol } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import type { Dil } from "@/lib/translations";

// Sitemap her istekte veritabanına bakıyor; build anında donmasın diye dinamik.
export const dynamic = "force-dynamic";
export const revalidate = 3600;

// Yasal metinler koda gömülü olduğu için tarihleri elle tutuluyor.
// Bilerek new Date() kullanılmıyor: her deploy'da lastmod değişirse arama
// motorları bu alanı ciddiye almayı bırakır.
const YASAL_GUNCELLEME = new Date("2026-08-19T00:00:00.000Z");

type SabitSayfa = {
  yol: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
};

// ⚠️ Yeni bir herkese açık sayfa eklendiğinde buraya da eklenmeli.
// Bilerek DIŞARIDA bırakılanlar:
//   /sepet                 → işlevsel sayfa, indekslenmesi istenmiyor (noindex)
//   /siparis/[id]/karar    → tokenli özel bağlantı (noindex)
//   /y6m2-panel, /api      → yönetim ve servis yolları
const YASAL_SAYFALAR: SabitSayfa[] = [
  { yol: "/impressum", changeFrequency: "yearly", priority: 0.3 },
  { yol: "/kvkk", changeFrequency: "yearly", priority: 0.3 },
  { yol: "/gdpr", changeFrequency: "yearly", priority: 0.3 },
  { yol: "/gizlilik", changeFrequency: "yearly", priority: 0.3 },
  { yol: "/agb", changeFrequency: "yearly", priority: 0.3 },
  { yol: "/cayma-hakki", changeFrequency: "yearly", priority: 0.3 },
];

/**
 * Bir yolun üç dildeki kaydını üretir ve her kayda diğer dilleri alternate
 * olarak ekler. Google dil sürümlerini ancak bu bağla eşleştirebiliyor.
 */
/** Kök adres "https://telif-kiralik-esya-sitesi.example/" değil "https://telif-kiralik-esya-sitesi.example" olsun: canonical
 *  etiketi de sondaki eğik çizgi olmadan üretiliyor, ikisi birebir eşleşmeli. */
function tamAdres(dil: Dil, yol: string): string {
  const yerel = yerelYol(dil, yol);
  return `${SITE_URL}${yerel === "/" ? "" : yerel}`;
}

function dilKayitlari(
  yol: string,
  lastModified: Date,
  changeFrequency: SabitSayfa["changeFrequency"],
  priority: number
): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {};
  for (const d of TUM_DILLER) languages[HREFLANG[d]] = tamAdres(d, yol);
  languages["x-default"] = tamAdres(VARSAYILAN_DIL, yol);

  return TUM_DILLER.map((dil: Dil) => ({
    url: tamAdres(dil, yol),
    lastModified,
    changeFrequency,
    // Türkçe ana sürüm; çeviriler bir tık altta kalsın
    priority: dil === VARSAYILAN_DIL ? priority : Math.round(priority * 90) / 100,
    alternates: { languages },
  }));
}

/** İçerik tabloları (veritabanı erişilemezse boş liste ve null tarihler). */
async function icerik() {
  try {
    const [urunler, referanslar] = await Promise.all([
      prisma.urun.findMany({
        where: { aktif: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.referans.findMany({
        where: { aktif: true },
        orderBy: { updatedAt: "desc" },
        select: { id: true, updatedAt: true },
      }),
    ]);

    return { urunler, referanslar };
  } catch {
    // Veritabanı geçici olarak erişilemezse sitemap tamamen boş dönmesin.
    return {
      urunler: [] as { slug: string; updatedAt: Date }[],
      referanslar: [] as { id: string; updatedAt: Date }[],
    };
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { urunler, referanslar } = await icerik();
  const referansTarihi = referanslar[0]?.updatedAt ?? null;
  const yedekTarih = new Date();

  const urunTarihi = urunler[0]?.updatedAt ?? yedekTarih;

  // Filtreli mağaza adresleri (?kategori=...) bilerek yok: canonical'ları /magaza.
  // Eski /led-ekran/[id] adresleri de yok: /referanslar/[id]'ye kalıcı yönleniyorlar.
  return [
    ...dilKayitlari("/", urunTarihi, "weekly", 1),
    ...dilKayitlari("/magaza", urunTarihi, "weekly", 0.9),
    ...dilKayitlari("/led-ekran", referansTarihi ?? yedekTarih, "monthly", 0.9),
    ...dilKayitlari("/referanslar", referansTarihi ?? yedekTarih, "monthly", 0.8),
    ...referanslar.flatMap((r) =>
      dilKayitlari(`/referanslar/${r.id}`, r.updatedAt, "monthly", 0.6)
    ),
    ...dilKayitlari("/iletisim", YASAL_GUNCELLEME, "monthly", 0.8),
    ...urunler.flatMap((u) =>
      dilKayitlari(`/urun/${u.slug}`, u.updatedAt, "weekly", 0.7)
    ),
    ...YASAL_SAYFALAR.flatMap((s) =>
      dilKayitlari(s.yol, YASAL_GUNCELLEME, s.changeFrequency, s.priority)
    ),
  ];
}
