import type { Metadata } from "next";
import YasalSayfa from "@/components/YasalSayfa";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";
import { yasalMetinGetir } from "@/lib/yasal-metin-veri";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  return dil ? sayfaMetadata("/cayma-hakki", dil) : {};
}

// Metin panelden değiştirilebildiği için her istekte veritabanından okunuyor
export const dynamic = "force-dynamic";

export default async function CaymaHakkiPage({ params }: { params: Promise<{ dil: string }> }) {
  const dil = dilCoz((await params).dil) ?? "tr";
  return <YasalSayfa anahtar="caymaHakki" metin={await yasalMetinGetir("caymaHakki", dil)} />;
}
