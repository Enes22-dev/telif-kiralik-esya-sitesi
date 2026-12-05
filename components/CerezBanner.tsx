"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import {
  cerezPaneliDinle,
  kararKaydet,
  OLCUMLEME_ACIK,
  useCerezKarari,
} from "@/lib/cerez-onay";

/**
 * Çerez onay banner'ı.
 *
 * Karar verilmemişse görünür; "Sadece gerekli" veya "Tümünü kabul et"
 * seçildiğinde kapanır ve seçim localStorage'a yazılır. Footer'daki
 * "Çerez ayarları" bağlantısı banner'ı yeniden açar.
 */
export default function CerezBanner() {
  const { t, yol } = useLanguage();
  const karar = useCerezKarari();
  const [yenidenAcik, setYenidenAcik] = useState(false);

  useEffect(() => cerezPaneliDinle(() => setYenidenAcik(true)), []);

  // karar === undefined: localStorage henüz okunmadı, hiçbir şey gösterme
  const gorunur = karar === null || yenidenAcik;
  if (!OLCUMLEME_ACIK || karar === undefined || !gorunur) return null;

  const sec = (secim: "kabul" | "gerekli") => {
    kararKaydet(secim);
    setYenidenAcik(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={t.cerez.baslik}
      className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6"
    >
      <div className="max-w-4xl mx-auto rounded-lg border border-cizgi bg-yuzey/95 backdrop-blur-md shadow-2xl shadow-black/40">
        {/* Üstte ince turuncu accent çizgisi - footer ile aynı dil */}
        <div className="h-px rounded-t-2xl bg-linear-to-r from-transparent via-vurgu/50 to-transparent" />

        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-5">
          <div className="flex-1">
            <h2 className="text-metin font-semibold mb-2">{t.cerez.baslik}</h2>
            <p className="text-sm leading-relaxed text-metin/60">
              {t.cerez.aciklama}{" "}
              <Link
                href={yol("/gizlilik")}
                className="text-vurgu hover:underline underline-offset-4"
              >
                {t.cerez.gizlilik}
              </Link>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 lg:shrink-0">
            <button
              type="button"
              onClick={() => sec("gerekli")}
              className="px-5 py-2.5 rounded-md text-sm font-medium text-metin/80 border border-cizgi hover:text-metin hover:border-vurgu/50 transition-colors"
            >
              {t.cerez.gerekli}
            </button>
            <button
              type="button"
              onClick={() => sec("kabul")}
              className="px-5 py-2.5 rounded-md text-sm font-semibold bg-vurgu text-zemin hover:bg-vurgu-acik transition-colors"
            >
              {t.cerez.kabul}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
