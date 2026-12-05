import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import IletisimBaslik from "@/components/IletisimBaslik";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  return dil ? sayfaMetadata("/iletisim", dil) : {};
}

// Ürün sayfasındaki "Teklif Al" bağlantısı ?urun=<ürün adı> ile geliyor; form o ürünle açılıyor
export default async function IletisimPage({
  searchParams,
}: {
  searchParams: Promise<{ urun?: string | string[] }>;
}) {
  const { urun } = await searchParams;
  const ilkUrun = typeof urun === "string" ? urun.slice(0, 200) : "";

  return (
    <div className="bg-zemin min-h-screen px-6 py-16 md:py-24">
      <div className="max-w-3xl mx-auto">
        <IletisimBaslik />
        <ContactForm ilkUrun={ilkUrun} />
      </div>
    </div>
  );
}
