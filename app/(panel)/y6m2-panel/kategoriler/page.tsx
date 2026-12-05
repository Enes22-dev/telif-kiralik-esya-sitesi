import { prisma } from "@/lib/prisma";
import KategoriYonetimi from "@/components/admin/KategoriYonetimi";

export const dynamic = "force-dynamic";

export default async function KategorilerPaneli() {
  const kategoriler = await prisma.kategori.findMany({
    orderBy: { sira: "asc" },
    include: { _count: { select: { urunler: true } } },
  });

  return (
    <KategoriYonetimi
      kategoriler={kategoriler.map((k) => ({
        id: k.id,
        ad: k.ad,
        adEng: k.adEng,
        adGer: k.adGer,
        slug: k.slug,
        sira: k.sira,
        kapakUrl: k.kapakUrl,
        anasayfadaGoster: k.anasayfadaGoster,
        urunSayisi: k._count.urunler,
      }))}
    />
  );
}
