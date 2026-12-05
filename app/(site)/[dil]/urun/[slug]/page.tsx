import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import UrunDetay from "@/components/UrunDetay";
import { dilCoz } from "@/lib/i18n";
import { MARKA, SITE_URL, alternatifler, ogLocale } from "@/lib/seo";
import { yerelMetin } from "@/lib/anasayfa-ayar";
import type { Dil } from "@/lib/translations";

export const dynamic = "force-dynamic";

/** Ürün adı ve açıklamasını seçili dilde verir; çeviri girilmemişse Türkçesi. */
function yerelUrunMetni(
  dil: Dil,
  urun: {
    ad: string;
    adEng: string | null;
    adGer: string | null;
    aciklama: string;
    aciklamaEng: string | null;
    aciklamaGer: string | null;
  }
) {
  return {
    ad: yerelMetin(dil, urun.ad, urun.adEng, urun.adGer) ?? urun.ad,
    aciklama: yerelMetin(dil, urun.aciklama, urun.aciklamaEng, urun.aciklamaGer) ?? urun.aciklama,
  };
}

/** Sayfa hem metadata hem gövde için aynı kaydı kullanıyor. */
async function urunGetir(slug: string) {
  return prisma.urun.findFirst({
    where: { slug, aktif: true },
    include: {
      kategori: true,
      resimler: { orderBy: { sira: "asc" } },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string; slug: string }>;
}): Promise<Metadata> {
  const { dil: dilKodu, slug } = await params;
  const dil = dilCoz(dilKodu);
  if (!dil) return {};

  const urun = await urunGetir(slug);
  if (!urun) return { title: `${MARKA}`, robots: { index: false, follow: true } };

  // Panelden özel SEO metni girilmişse o kullanılıyor, yoksa ürünün kendi bilgisi.
  // SEO metni yalnızca Türkçe tutuluyor; diğer dillerde ürünün çevirisinden üretiliyor.
  const metin = yerelUrunMetni(dil, urun);
  const turkce = dil === "tr";
  const baslik = (turkce && urun.metaBaslik?.trim()) || `${metin.ad} Kiralama`;
  const aciklama =
    (turkce && urun.metaAciklama?.trim()) || metin.aciklama.replace(/\s+/g, " ").slice(0, 160);
  const tamBaslik = `${baslik} | ${MARKA}`;
  const yol = `/urun/${urun.slug}`;

  return {
    title: tamBaslik,
    description: aciklama,
    alternates: alternatifler(dil, yol),
    openGraph: {
      type: "website",
      siteName: MARKA,
      locale: ogLocale(dil),
      url: yol,
      title: tamBaslik,
      description: aciklama,
      images: urun.resimler.length ? [{ url: urun.resimler[0].url }] : undefined,
    },
  };
}

export default async function UrunPage({
  params,
}: {
  params: Promise<{ dil: string; slug: string }>;
}) {
  const { dil: dilKodu, slug } = await params;
  const urun = await urunGetir(slug);
  if (!urun) notFound();

  const metin = yerelUrunMetni(dilCoz(dilKodu) ?? "tr", urun);

  const gunlukFiyat = urun.gunlukFiyat.toString();

  // Google'ın ürünü zengin sonuç olarak gösterebilmesi için yapısal veri.
  const yapisalVeri = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: metin.ad,
    description: metin.aciklama,
    category: urun.kategori.ad,
    image: urun.resimler.map((r) => r.url),
    url: `${SITE_URL}/urun/${urun.slug}`,
    brand: { "@type": "Brand", name: MARKA },
    offers: {
      "@type": "Offer",
      price: gunlukFiyat,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/urun/${urun.slug}`,
    },
  };

  // JSON.stringify "<", ">" ve satır ayırıcılarını kaçırmaz; ürün adı gibi
  // yönetici girdisi bir </script> içerirse etiketten kaçıp XSS'e dönüşebilir.
  // Bu karakterleri güvenli Unicode kaçışlarına çeviriyoruz.
  // DİKKAT: çift ters eğik çizgi şart. Tek çizgiyle yazılan kaçış JS'te zaten
  // "<" karakterinin kendisi olduğundan değiştirme hiçbir şey yapmıyordu.
  const jsonLd = JSON.stringify(yapisalVeri)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <UrunDetay
        urun={{
          id: urun.id,
          ad: metin.ad,
          slug: urun.slug,
          aciklama: metin.aciklama,
          gunlukFiyat,
          kategoriAd: urun.kategori.ad,
          kategoriAdEng: urun.kategori.adEng,
          kategoriAdGer: urun.kategori.adGer,
          resimler: urun.resimler.map((r) => ({
            id: r.id,
            url: r.url,
            altMetin: r.altMetin,
          })),
        }}
      />
    </>
  );
}
