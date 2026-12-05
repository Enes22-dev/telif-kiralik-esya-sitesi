"use client";

import Link from "next/link";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { taslakMi, type YasalAnahtar, type YasalMetin } from "@/lib/yasal-metinler";

export type { YasalAnahtar };

/**
 * Yasal sayfaların ortak iskeleti.
 *
 * Metin sayfa dosyasında veritabanından okunup veriliyor (panelden düzenlenebilir;
 * kayıt yoksa lib/yasal-metinler.ts içindeki varsayılan). Bu bileşen yalnızca biçimlendirir.
 */
export default function YasalSayfa({ anahtar, metin }: { anahtar: YasalAnahtar; metin: YasalMetin }) {
  const { t, yol } = useLanguage();

  return (
    <section className="bg-zemin px-6 py-16 md:py-24 min-h-[70vh]">
      <div className="max-w-3xl mx-auto">
        <Link
          href={yol("/")}
          className="inline-flex items-center gap-2 text-sm text-metin/50 hover:text-vurgu transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.nav.anasayfa}
        </Link>

        <h1 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-5">{t.footer[anahtar]}</h1>
        {metin.giris && <p className="text-metin/60 leading-relaxed mb-10">{metin.giris}</p>}

        {/* Köşeli parantezli alanlar doldurulunca bu kutu kendiliğinden kaybolur */}
        {taslakMi(metin) && (
          <div className="flex items-start gap-4 bg-vurgu/10 border border-vurgu/40 rounded-lg p-5 md:p-6 mb-12">
            <TriangleAlert className="w-5 h-5 text-vurgu shrink-0 mt-0.5" />
            <div>
              <p className="text-metin font-semibold mb-1.5">{t.yasal.taslakBaslik}</p>
              <p className="text-metin/60 text-sm leading-relaxed">{t.yasal.taslakAciklama}</p>
            </div>
          </div>
        )}

        <div className="space-y-10">
          {/* Panelde aynı başlık/metin iki kez girilebildiği için anahtar olarak sıra kullanılıyor */}
          {metin.bolumler.map((bolum, i) => (
            <div key={i}>
              <h2 className="text-lg md:text-xl font-semibold text-metin mb-4">
                {bolum.baslik}
              </h2>

              {bolum.paragraflar?.map((paragraf, j) => (
                <p
                  key={j}
                  className="text-metin/60 text-sm md:text-[15px] leading-relaxed mb-3 last:mb-0"
                >
                  {paragraf}
                </p>
              ))}

              {bolum.maddeler && (
                <ul className="mt-4 space-y-2">
                  {bolum.maddeler.map((madde, j) => (
                    <li
                      key={j}
                      className="flex gap-3 text-metin/60 text-sm md:text-[15px] leading-relaxed"
                    >
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-vurgu shrink-0" />
                      <span>{madde}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {metin.sonGuncelleme && (
          <p className="mt-14 pt-6 border-t border-cizgi text-xs text-metin/40">
            {t.yasal.sonGuncelleme}: {metin.sonGuncelleme}
          </p>
        )}
      </div>
    </section>
  );
}
