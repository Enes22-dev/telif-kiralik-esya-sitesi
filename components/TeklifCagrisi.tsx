"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

/** Sayfa sonundaki teklif/iletişim çağrısı. */
export default function TeklifCagrisi() {
  const { t, yol } = useLanguage();

  return (
    <section className="bg-zemin px-4 sm:px-6 md:px-8 pb-14 md:pb-20">
      <div className="max-w-6xl mx-auto bg-yuzey border border-cizgi rounded-lg px-6 py-10 md:px-12 md:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-3xl md:text-4xl font-display font-normal tracking-[-0.01em] text-metin text-balance mb-2">
            {t.ana.ctaBaslik}
          </h2>
          <p className="text-metin/65">{t.ana.ctaAciklama}</p>
        </div>
        <div className="flex flex-col min-[420px]:flex-row gap-3 shrink-0">
          <Link
            href={yol("/iletisim")}
            className="inline-flex items-center justify-center gap-2 bg-vurgu text-zemin font-semibold px-7 py-3.5 rounded-md"
          >
            {t.hero.teklifAl}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href={yol("/magaza")}
            className="inline-flex items-center justify-center border border-cizgi text-metin font-semibold px-7 py-3.5 rounded-md"
          >
            {t.hero.urunleriIncele}
          </Link>
        </div>
      </div>
    </section>
  );
}
