"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { HIZMET_TURLERI, hizmetEtiketi, type HizmetTuru } from "@/lib/hizmet-turleri";
import type { ReferansItem } from "@/lib/referans-veri";
import ReferansKarti from "./ReferansKarti";

/** /referanslar sayfası: işletmenin tüm işleri, hizmet türüne göre süzülebilir. */
export default function ReferansListesi({ referanslar }: { referanslar: ReferansItem[] }) {
  const { t } = useLanguage();
  const [aktifTur, setAktifTur] = useState<HizmetTuru | null>(null);

  // Filtreler veriden geliyor: yalnızca en az bir referansı olan hizmet türleri.
  // Tek tür varsa (ya da hiç yoksa) filtre arayüzü gereksiz, gösterilmiyor.
  const mevcutTurler = HIZMET_TURLERI.filter((tur) =>
    referanslar.some((r) => r.hizmetTurleri.includes(tur))
  );
  const filtreGoster = mevcutTurler.length > 1;

  const gorunenler =
    aktifTur && filtreGoster ? referanslar.filter((r) => r.hizmetTurleri.includes(aktifTur)) : referanslar;

  const filtreButonStili = (secili: boolean) =>
    `px-5 py-2.5 rounded-md text-sm font-medium border transition-colors whitespace-nowrap ${
      secili
        ? "bg-vurgu border-vurgu text-zemin"
        : "bg-transparent border-cizgi text-metin/70 hover:border-vurgu hover:text-metin"
    }`;

  return (
    <section className="bg-linear-to-b from-zemin to-yuzey px-4 sm:px-6 md:px-8 py-10 md:py-16 min-h-[60vh]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 md:mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-3">{t.referans.baslik}</h1>
          <p className="text-metin/60 max-w-2xl">{t.referans.aciklama}</p>
        </div>

        {filtreGoster && (
          <div className="flex flex-wrap gap-2.5 mb-8">
            <button
              type="button"
              onClick={() => setAktifTur(null)}
              aria-pressed={aktifTur === null}
              className={filtreButonStili(aktifTur === null)}
            >
              {t.referans.tumu}
            </button>
            {mevcutTurler.map((tur) => (
              <button
                key={tur}
                type="button"
                onClick={() => setAktifTur(tur)}
                aria-pressed={aktifTur === tur}
                className={filtreButonStili(aktifTur === tur)}
              >
                {hizmetEtiketi(t, tur)}
              </button>
            ))}
          </div>
        )}

        {gorunenler.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-cizgi rounded-lg">
            <p className="text-metin/45 text-sm">{t.led.bos}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {gorunenler.map((referans) => (
              <ReferansKarti key={referans.id} referans={referans} aciklamaGoster />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
