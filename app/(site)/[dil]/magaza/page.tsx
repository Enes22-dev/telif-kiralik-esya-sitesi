import { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import MagazaSayfasi from "@/components/MagazaSayfasi";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";
import { yerelMetin } from "@/lib/anasayfa-ayar";

// Filtreli adresler (?kategori=..., ?q=...) ayrı sayfa olarak indekslenmesin diye
// canonical her zaman filtresiz /magaza adresini gösteriyor (sayfaMetadata üretiyor).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  return dil ? sayfaMetadata("/magaza", dil) : {};
}

export const dynamic = "force-dynamic";

export default async function MagazaPage({ params }: { params: Promise<{ dil: string }> }) {
  const dil = dilCoz((await params).dil) ?? "tr";

  const [kategoriler, urunler] = await Promise.all([
    prisma.kategori.findMany({ orderBy: { sira: "asc" } }),
    prisma.urun.findMany({
      where: { aktif: true },
      include: { kategori: true, resimler: { orderBy: { sira: "asc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    // Filtre durumu adres çubuğundan okunuyor (useSearchParams), bu yüzden Suspense sınırı gerekli
    <Suspense>
      <MagazaSayfasi
        urunler={urunler.map((u) => ({
          id: u.id,
          ad: yerelMetin(dil, u.ad, u.adEng, u.adGer) ?? u.ad,
          slug: u.slug,
          aciklama: yerelMetin(dil, u.aciklama, u.aciklamaEng, u.aciklamaGer) ?? u.aciklama,
          gunlukFiyat: u.gunlukFiyat.toString(),
          kategoriSlug: u.kategori.slug,
          kategoriAd: u.kategori.ad,
          kategoriAdEng: u.kategori.adEng,
          kategoriAdGer: u.kategori.adGer,
          resimUrl: u.resimler[0]?.url ?? null,
          resimAlt: u.resimler[0]?.altMetin ?? u.ad,
          oneCikan: u.oneCikan,
        }))}
        kategoriler={kategoriler.map((k) => ({
          id: k.id,
          ad: k.ad,
          adEng: k.adEng,
          adGer: k.adGer,
          slug: k.slug,
        }))}
      />
    </Suspense>
  );
}
