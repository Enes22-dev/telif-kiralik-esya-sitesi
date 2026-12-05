"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export type KategoriKarti = {
  id: string;
  ad: string;
  adEng: string | null;
  adGer: string | null;
  slug: string;
  /** Panelde seçilen kapak; yoksa kategorideki bir ürünün fotoğrafı */
  kapakUrl: string | null;
  /** true ise görsel ürün fotoğrafıdır: kırpılmadan, açık zeminde gösterilir */
  urunGorseli: boolean;
};

/** Ana sayfadaki fotoğraflı kategori kartları; kart, mağazayı o kategori seçili açar. */
export default function KategoriVitrini({ kategoriler }: { kategoriler: KategoriKarti[] }) {
  const { dil, t, yol } = useLanguage();

  if (kategoriler.length === 0) return null;

  const kategoriAdi = (k: KategoriKarti) =>
    dil === "eng" ? k.adEng ?? k.ad : dil === "ger" ? k.adGer ?? k.ad : k.ad;

  return (
    <section id="kategoriler" className="bg-zemin px-4 sm:px-6 md:px-8 py-14 md:py-20 scroll-mt-16">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 md:mb-10">
          <div>
            <h2 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin text-balance mb-3">
              {t.ana.kategoriBaslik}
            </h2>
            <p className="text-metin/60">{t.ana.kategoriAciklama}</p>
          </div>
          <Link
            href={yol("/magaza")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-vurgu hover:text-vurgu-acik"
          >
            {t.ana.tumEkipmanlar}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {kategoriler.map((kategori) => {
            const ad = kategoriAdi(kategori);
            return (
              <Link
                key={kategori.id}
                href={yol(`/magaza?kategori=${encodeURIComponent(kategori.slug)}`)}
                className="group flex flex-col rounded-md sm:rounded-lg overflow-hidden border border-cizgi bg-yuzey hover:border-vurgu/70"
              >
                <div
                  className={`relative aspect-4/3 overflow-hidden ${
                    kategori.kapakUrl && kategori.urunGorseli ? "bg-gorsel" : "bg-zemin"
                  }`}
                >
                  {kategori.kapakUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={kategori.kapakUrl}
                      alt=""
                      loading="lazy"
                      className={`w-full h-full group-hover:scale-105 transition-transform duration-500 ${
                        kategori.urunGorseli ? "object-contain p-3" : "object-cover"
                      }`}
                    />
                  ) : (
                    // Görseli olmayan kategori: tekrar eden ikon yerine adın baş harfi
                    <div className="absolute inset-0 zemin-parilti flex items-center justify-center">
                      <span className="text-6xl font-bold text-vurgu/25 select-none" aria-hidden>
                        {ad.charAt(0).toLocaleUpperCase(dil === "tr" ? "tr-TR" : undefined)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
                  <div className="min-w-0">
                    <h3 className="text-metin font-semibold text-sm sm:text-base leading-snug truncate group-hover:text-vurgu transition-colors">
                      {ad}
                    </h3>
                    <p className="text-metin/55 text-[11px] sm:text-xs mt-0.5">{t.ana.urunleriGor}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-vurgu shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
