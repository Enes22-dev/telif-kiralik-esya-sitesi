"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingCart, Check, ImageOff } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useLanguage } from "@/lib/language-context";
import { usePara } from "@/lib/para-context";

export type UrunItem = {
  id: string;
  ad: string;
  slug: string;
  aciklama: string;
  gunlukFiyat: string;
  kategoriSlug: string;
  kategoriAd: string;
  kategoriAdEng: string | null;
  kategoriAdGer: string | null;
  resimUrl: string | null;
  resimAlt: string;
  /** Panelde öne çıkarılan ürünler mağazada "Önerilen" sıralamasında başta gelir */
  oneCikan?: boolean;
};

/**
 * Mağaza ve "Öne çıkan ürünler" bölümlerinin ortak ürün kartı.
 * `onAc` verilirse karta tıklamak hızlı önizlemeyi açar; verilmezse görsel ve
 * başlık doğrudan ürün sayfasına gider.
 */
export default function UrunKarti({
  urun,
  onAc,
  onEklendi,
}: {
  urun: UrunItem;
  onAc?: () => void;
  onEklendi?: (urun: UrunItem) => void;
}) {
  const { sepeteEkle } = useCart();
  const { dil, t, yol } = useLanguage();
  const { fiyat } = usePara();
  // Hızlı ekle butonu kısa süre yeşil tik göstersin
  const [eklendi, setEklendi] = useState(false);

  const kategoriAdi =
    dil === "eng"
      ? urun.kategoriAdEng ?? urun.kategoriAd
      : dil === "ger"
        ? urun.kategoriAdGer ?? urun.kategoriAd
        : urun.kategoriAd;

  const detayYolu = yol(`/urun/${urun.slug}`);

  const hizliSepeteEkle = () => {
    sepeteEkle({
      id: urun.id,
      ad: urun.ad,
      fiyat: parseFloat(urun.gunlukFiyat),
      resimUrl: urun.resimUrl,
    });
    onEklendi?.(urun);
    setEklendi(true);
    setTimeout(() => setEklendi(false), 1400);
  };

  // Fotoğrafın tamamı görünsün diye object-contain: ürünün kenarları kesilmiyor,
  // görsel esnetilmiyor. Alan 4:3: yatay çekilmiş fotoğraflar kare kutuda ince
  // bir şerit gibi kalıyordu, bu oranda kutuyu çok daha iyi dolduruyorlar.
  const gorsel = (
    <div className="aspect-4/3 bg-gorsel overflow-hidden flex items-center justify-center">
      {urun.resimUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={urun.resimUrl}
          alt={urun.resimAlt}
          loading="lazy"
          className="w-full h-full object-contain p-1.5 sm:p-2 group-hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <ImageOff className="w-8 h-8 text-zemin/20" aria-hidden />
      )}
    </div>
  );

  return (
    <div
      {...(onAc && {
        onClick: onAc,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onAc();
          }
        },
        role: "button",
        tabIndex: 0,
        "aria-label": urun.ad,
      })}
      className={`group flex flex-col h-full bg-yuzey border border-cizgi rounded-md sm:rounded-lg overflow-hidden hover:border-vurgu/70 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50 transition-all duration-300 ${
        onAc ? "cursor-pointer active:-translate-y-0 active:brightness-95 active:duration-75" : ""
      }`}
    >
      {onAc ? (
        gorsel
      ) : (
        <Link href={detayYolu} tabIndex={-1} aria-hidden>
          {gorsel}
        </Link>
      )}

      <div className="flex flex-col flex-1 p-3 sm:p-4">
        <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-etiket font-semibold mb-1 sm:mb-1.5 truncate">
          {kategoriAdi}
        </p>
        {/* Başlık gerçek bir bağlantı: tarayan botlar ürün sayfalarına
            buradan ulaşıyor, karta tıklayan kullanıcı ise hızlı
            önizleme panelini görmeye devam ediyor. Sabit yükseklikler
            kartların aynı hizada kalmasını sağlıyor. */}
        <h3 className="mb-1 line-clamp-2 leading-snug min-h-[2.75em] text-xs sm:text-sm">
          <Link
            href={detayYolu}
            onClick={(e) => e.stopPropagation()}
            className="text-metin font-semibold hover:text-vurgu transition-colors"
          >
            {urun.ad}
          </Link>
        </h3>
        <p className="text-metin/55 text-[11px] sm:text-xs leading-relaxed mb-2 sm:mb-3 line-clamp-2 min-h-[3.25em]">
          {urun.aciklama}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="min-w-0 text-metin font-semibold text-xs sm:text-sm">
            {fiyat(parseFloat(urun.gunlukFiyat))}{" "}
            <span className="text-metin/50 font-normal text-[10px] sm:text-xs">/ {t.shop.gun}</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              hizliSepeteEkle();
            }}
            aria-label={`${urun.ad}: ${t.shop.sepeteEkle}`}
            className={`shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full text-zemin flex items-center justify-center transition-colors ${
              eklendi ? "bg-basari" : "bg-vurgu"
            }`}
          >
            {eklendi ? (
              <Check className="w-4 h-4 animate-eklendi" />
            ) : (
              <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
