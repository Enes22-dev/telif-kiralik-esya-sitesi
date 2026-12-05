"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

/**
 * LED Ekran sayfasının üstündeki fotoğraflı hizmet tanıtımı.
 * Görsel ve metin panelden geliyor; boşsa mevcut site metnine düşüyor.
 */
export default function LedTanitim({
  gorselUrl,
  gorselAlt,
  baslik,
  metin,
}: {
  gorselUrl: string | null;
  gorselAlt: string;
  baslik: string | null;
  metin: string | null;
}) {
  const { t, yol } = useLanguage();

  return (
    <section className="zemin-parilti px-4 sm:px-6 md:px-8 py-14 md:py-20">
      <div
        className={`max-w-6xl mx-auto grid gap-8 md:gap-12 items-center ${
          gorselUrl ? "md:grid-cols-2" : ""
        }`}
      >
        {gorselUrl && (
          <div className="aspect-video rounded-lg overflow-hidden border border-cizgi bg-zemin md:order-last">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gorselUrl} alt={gorselAlt} className="w-full h-full object-cover" />
          </div>
        )}

        <div className={gorselUrl ? "" : "max-w-2xl"}>
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-etiket font-medium mb-4 before:block before:w-8 before:h-px before:bg-vurgu">{t.led.ustBaslik}</p>
          <h1 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin text-balance mb-4">
            {baslik ?? t.ana.ledBaslik}
          </h1>
          <p className="text-metin/70 leading-relaxed whitespace-pre-line mb-7">{metin ?? t.led.aciklama}</p>

          <Link
            href={yol("/iletisim")}
            className="inline-flex items-center justify-center gap-2 bg-vurgu text-zemin font-semibold px-7 py-3.5 rounded-md"
          >
            {t.hero.teklifAl}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
