import { prisma } from "@/lib/prisma";
import UrunYonetimi from "@/components/admin/UrunYonetimi";

export const dynamic = "force-dynamic";

export default async function UrunlerPaneli() {
  // Ürün formundaki kategori seçimi için
  const kategoriler = await prisma.kategori.findMany({
    orderBy: { sira: "asc" },
    select: { id: true, ad: true, slug: true },
  });

  return <UrunYonetimi kategoriler={kategoriler} />;
}
