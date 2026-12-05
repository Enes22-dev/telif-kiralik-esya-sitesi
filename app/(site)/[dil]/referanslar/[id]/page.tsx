import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ReferansDetay from "@/components/ReferansDetay";
import { dilCoz } from "@/lib/i18n";
import { MARKA, alternatifler, ogLocale } from "@/lib/seo";
import { referansCevir } from "@/lib/referans-veri";

export const dynamic = "force-dynamic";

/** Sayfa hem metadata hem gövde için aynı kaydı kullanıyor. Gizli kayıtlar bulunamadı sayılır. */
async function referansGetir(id: string) {
  return prisma.referans.findFirst({
    where: { id, aktif: true },
    include: { resimler: { orderBy: { sira: "asc" } } },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string; id: string }>;
}): Promise<Metadata> {
  const { dil: dilKodu, id } = await params;
  const dil = dilCoz(dilKodu);
  if (!dil) return {};

  const referans = await referansGetir(id);
  if (!referans) return { title: `${MARKA}`, robots: { index: false, follow: true } };

  const baslik =
    (dil === "eng" ? referans.baslikEng : dil === "ger" ? referans.baslikGer : null) ||
    referans.baslik;
  const metin =
    (dil === "eng" ? referans.metinEng : dil === "ger" ? referans.metinGer : null) ||
    referans.metin;
  const aciklama = metin.replace(/\s+/g, " ").slice(0, 160);
  const tamBaslik = `${baslik} | ${MARKA}`;
  const yol = `/referanslar/${referans.id}`;

  return {
    title: tamBaslik,
    description: aciklama,
    alternates: alternatifler(dil, yol),
    openGraph: {
      type: "article",
      siteName: MARKA,
      locale: ogLocale(dil),
      url: yol,
      title: tamBaslik,
      description: aciklama,
      images: referans.resimler.length ? [{ url: referans.resimler[0].url }] : undefined,
    },
  };
}

export default async function ReferansPage({
  params,
}: {
  params: Promise<{ dil: string; id: string }>;
}) {
  const { id } = await params;
  const referans = await referansGetir(id);
  if (!referans) notFound();

  return <ReferansDetay referans={referansCevir(referans)} />;
}
