import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import LedEkran from "@/components/LedEkran";
import LedTanitim from "@/components/LedTanitim";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";
import { anasayfaAyariGetir, yerelMetin } from "@/lib/anasayfa-ayar";
import { LED_TURU } from "@/lib/hizmet-turleri";
import { referansCevir } from "@/lib/referans-veri";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  return dil ? sayfaMetadata("/led-ekran", dil) : {};
}


export const dynamic = "force-dynamic";

export default async function LedEkranPage({ params }: { params: Promise<{ dil: string }> }) {
  const dil = dilCoz((await params).dil) ?? "tr";

  // Genel referans kayıtlarından yalnızca LED ekranla ilişkilendirilmiş, yayındaki işler
  const [referanslar, ayar] = await Promise.all([
    prisma.referans.findMany({
      where: { aktif: true, hizmetTurleri: { has: LED_TURU } },
      include: { resimler: { orderBy: { sira: "asc" } } },
      orderBy: [{ sira: "asc" }, { tarih: "desc" }],
    }),
    anasayfaAyariGetir(),
  ]);

  // Tanıtım görseli panelden; seçilmediyse ilk LED referansının kapağı
  const yedekGorsel = referanslar.find((r) => r.resimler.length > 0)?.resimler[0];

  return (
    <>
      <LedTanitim
        gorselUrl={ayar.ledGorselUrl ?? yedekGorsel?.url ?? null}
        gorselAlt={ayar.ledGorselUrl ? "" : yedekGorsel?.altMetin ?? ""}
        baslik={yerelMetin(dil, ayar.ledBaslik, ayar.ledBaslikEng, ayar.ledBaslikGer)}
        metin={yerelMetin(dil, ayar.ledMetin, ayar.ledMetinEng, ayar.ledMetinGer)}
      />
      <LedEkran referanslar={referanslar.map(referansCevir)} />
    </>
  );
}
