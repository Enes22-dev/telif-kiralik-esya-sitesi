"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Minus, Plus, Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useLanguage } from "@/lib/language-context";
import { usePara } from "@/lib/para-context";

export type UrunDetayVerisi = {
  id: string;
  ad: string;
  slug: string;
  aciklama: string;
  gunlukFiyat: string;
  kategoriAd: string;
  kategoriAdEng: string | null;
  kategoriAdGer: string | null;
  resimler: { id: string; url: string; altMetin: string }[];
};

export default function UrunDetay({ urun }: { urun: UrunDetayVerisi }) {
  const { sepeteEkle } = useCart();
  const { dil, t, yol } = useLanguage();
  const { fiyat } = usePara();

  const [adet, setAdet] = useState(1);
  const [aktifResim, setAktifResim] = useState(0);
  const [eklendi, setEklendi] = useState(false);

  const kategoriAdi =
    dil === "eng"
      ? urun.kategoriAdEng ?? urun.kategoriAd
      : dil === "ger"
        ? urun.kategoriAdGer ?? urun.kategoriAd
        : urun.kategoriAd;

  const kapak = urun.resimler[aktifResim] ?? urun.resimler[0] ?? null;

  const sepeteEklendi = () => {
    sepeteEkle(
      {
        id: urun.id,
        ad: urun.ad,
        fiyat: parseFloat(urun.gunlukFiyat),
        resimUrl: urun.resimler[0]?.url ?? null,
      },
      adet
    );
    setEklendi(true);
    setTimeout(() => setEklendi(false), 2500);
  };

  return (
    <div className="bg-linear-to-b from-zemin to-yuzey min-h-screen px-6 py-10 md:py-16">
      <div className="max-w-6xl mx-auto">
        {/* Kırıntı menü: hem kullanıcıya hem arama motorlarına sayfanın yerini gösteriyor */}
        <nav aria-label="breadcrumb" className="flex items-center gap-2 text-xs text-metin/50 mb-8">
          <Link href={yol("/")} className="hover:text-vurgu transition-colors">
            {t.nav.anasayfa}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href={yol("/magaza")} className="hover:text-vurgu transition-colors">
            {t.nav.magaza}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-metin/80 truncate">{urun.ad}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
          {/* Görseller */}
          <div>
            <div className="aspect-square bg-gorsel border border-cizgi rounded-lg overflow-hidden">
              {kapak && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={kapak.url}
                  alt={kapak.altMetin || urun.ad}
                  className="w-full h-full object-contain p-4"
                />
              )}
            </div>

            {urun.resimler.length > 1 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {urun.resimler.map((resim, i) => (
                  <button
                    key={resim.id}
                    type="button"
                    onClick={() => setAktifResim(i)}
                    aria-label={resim.altMetin || urun.ad}
                    aria-pressed={i === aktifResim}
                    className={`w-20 h-20 rounded-md overflow-hidden bg-gorsel border-2 transition-colors ${
                      i === aktifResim
                        ? "border-vurgu"
                        : "border-cizgi hover:border-vurgu/60"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resim.url}
                      alt={resim.altMetin || urun.ad}
                      loading="lazy"
                      className="w-full h-full object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bilgiler */}
          <div>
            <p className="text-[11px] uppercase tracking-wider text-etiket font-semibold mb-2">
              {kategoriAdi}
            </p>
            <h1 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-5">{urun.ad}</h1>

            <p className="text-2xl font-bold text-vurgu mb-7">
              {fiyat(parseFloat(urun.gunlukFiyat))}{" "}
              <span className="text-sm text-metin/50 font-normal">/ {t.shop.gun}</span>
            </p>

            <p className="text-metin/65 leading-relaxed whitespace-pre-line mb-9">
              {urun.aciklama}
            </p>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm text-metin/70">{t.shop.adet}</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAdet((p) => Math.max(1, p - 1))}
                  aria-label="-"
                  className="w-9 h-9 rounded-full border border-cizgi flex items-center justify-center text-metin hover:border-vurgu transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-metin font-medium w-6 text-center">{adet}</span>
                <button
                  type="button"
                  onClick={() => setAdet((p) => p + 1)}
                  aria-label="+"
                  className="w-9 h-9 rounded-full border border-cizgi flex items-center justify-center text-metin hover:border-vurgu transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={sepeteEklendi}
              className={`w-full sm:w-auto sm:px-12 flex items-center justify-center gap-2.5 text-zemin font-semibold py-3.5 rounded-md transition-colors ${
                eklendi ? "bg-basari" : "bg-vurgu"
              }`}
            >
              {eklendi ? (
                <Check key="eklendi" className="w-4 h-4 animate-eklendi" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              {eklendi ? t.shop.eklendi : t.shop.sepeteEkle}
            </button>

            <div className="mt-8 pt-8 border-t border-cizgi flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href={yol("/magaza")} className="text-metin/60 hover:text-vurgu transition-colors">
                {t.sepet.magazayaGit}
              </Link>
              <Link
                href={`${yol("/iletisim")}?urun=${encodeURIComponent(urun.ad)}`}
                className="text-metin/60 hover:text-vurgu transition-colors"
              >
                {t.hero.teklifAl}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
