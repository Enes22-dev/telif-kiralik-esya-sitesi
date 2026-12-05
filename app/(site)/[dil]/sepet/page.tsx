import type { Metadata } from "next";
import SepetSayfasi from "@/components/SepetSayfasi";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  if (!dil) return {};

  return {
    ...sayfaMetadata("/sepet", dil),
    // İşlevsel sayfa: arama sonuçlarında yeri yok, ama içindeki linkler izlensin.
    robots: { index: false, follow: true },
  };
}

export default function SepetPage() {
  return <SepetSayfasi />;
}
