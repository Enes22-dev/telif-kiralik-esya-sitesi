import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ReferansListesi from "@/components/ReferansListesi";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";
import { referansCevir } from "@/lib/referans-veri";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  return dil ? sayfaMetadata("/referanslar", dil) : {};
}

export const dynamic = "force-dynamic";

export default async function ReferanslarPage() {
  // Yalnızca yayındaki kayıtlar: gizli/taslak referanslar hiçbir herkese açık sorguda dönmüyor.
  // "Yalnızca LED Ekran sayfasında" işaretlenenler de bu genel listede yer almıyor.
  const referanslar = await prisma.referans.findMany({
    where: { aktif: true, sadeceLed: false },
    include: { resimler: { orderBy: { sira: "asc" } } },
    orderBy: [{ sira: "asc" }, { tarih: "desc" }],
  });

  return <ReferansListesi referanslar={referanslar.map(referansCevir)} />;
}
