"use client";

import { useLanguage } from "@/lib/language-context";

export default function KiralamaAdimlari() {
  const { t } = useLanguage();

  const adimlar = [
    { baslik: t.adimlar.a1Baslik, aciklama: t.adimlar.a1Aciklama },
    { baslik: t.adimlar.a2Baslik, aciklama: t.adimlar.a2Aciklama },
    { baslik: t.adimlar.a3Baslik, aciklama: t.adimlar.a3Aciklama },
  ];

  return (
    <section id="nasil-kiralanir" className="bg-yuzey/40 border-y border-cizgi/60 px-4 sm:px-6 md:px-8 py-16 md:py-24 scroll-mt-16">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 md:mb-10">
          <h2 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-3">{t.adimlar.baslik}</h2>
          <p className="text-metin/60">{t.adimlar.aciklama}</p>
        </div>

        {/* Kart ve ikon yok: büyük serif numaralar, üstte ince çizgiyle ayrılan sütunlar */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-8">
          {adimlar.map((adim, i) => (
            <li key={adim.baslik} className="flex md:block gap-5 border-t border-cizgi pt-6 md:pt-8">
              <span className="font-display text-5xl md:text-6xl leading-none text-vurgu md:mb-6 block shrink-0 w-14 md:w-auto">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-lg font-medium text-metin mb-1.5">{adim.baslik}</h3>
                <p className="text-metin/60 text-sm leading-relaxed">{adim.aciklama}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
