"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

/**
 * Açılış alanı. Görsel ve metinler panelden (Ana Sayfa Ayarları) geliyor;
 * boş bırakılanlar çeviri dosyasındaki varsayılanlara düşüyor.
 */
export default function Hero({
  gorselUrl,
  gorselAlt,
  baslik,
  aciklama,
}: {
  gorselUrl: string | null;
  gorselAlt: string;
  baslik: string | null;
  aciklama: string | null;
}) {
  const { t, yol } = useLanguage();
  const gorselRef = useRef<HTMLImageElement>(null);
  const [gorselHatasi, setGorselHatasi] = useState(false);

  // Görsel, sayfa etkileşimli hale gelmeden önce hata verdiyse onError kaçmış olur
  useEffect(() => {
    const img = gorselRef.current;
    if (img && img.complete && img.naturalWidth === 0) setGorselHatasi(true);
  }, []);

  const gorselVar = Boolean(gorselUrl) && !gorselHatasi;

  return (
    // Görsel yüklenmezse düz siyah bir boşluk kalmasın diye zeminde altın parıltı var
    <section className="relative isolate overflow-hidden zemin-parilti border-b border-cizgi/60">
      {gorselVar && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={gorselRef}
            src={gorselUrl!}
            alt={gorselAlt}
            fetchPriority="high"
            onError={() => setGorselHatasi(true)}
            className="absolute inset-0 -z-20 w-full h-full object-cover"
          />
          {/* Metin okunabilsin ama fotoğraf da görünsün: koyuluk metnin olduğu sol tarafta */}
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-zemin/90 via-zemin/55 to-zemin/10" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-linear-to-t from-zemin/80 to-transparent" />
        </>
      )}

      <div
        className={`max-w-6xl mx-auto px-4 sm:px-6 md:px-8 ${
          gorselVar ? "py-20 sm:py-28 md:py-36" : "py-14 sm:py-20 md:py-24"
        }`}
      >
        <div className="max-w-2xl">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-normal tracking-[-0.01em] text-metin leading-[1.02] text-balance mb-6">
            {baslik ?? t.hero.baslik}
          </h1>
          <p className="text-lg md:text-xl text-metin/85 leading-relaxed mb-9">
            {aciklama ?? t.hero.aciklama}
          </p>

          <div className="flex flex-col min-[420px]:flex-row gap-3">
            <Link
              href={yol("/magaza")}
              className="inline-flex items-center justify-center gap-2 bg-vurgu text-zemin font-semibold px-7 py-3.5 rounded-md"
            >
              {t.hero.urunleriIncele}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={yol("/iletisim")}
              className="inline-flex items-center justify-center border border-metin/40 bg-zemin/40 backdrop-blur-sm text-metin font-semibold px-7 py-3.5 rounded-md hover:border-vurgu hover:text-vurgu"
            >
              {t.hero.teklifAl}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
