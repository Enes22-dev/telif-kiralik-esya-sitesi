"use client";

import { useRef, useState } from "react";
import { Armchair, Coffee, MonitorPlay, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export type CozumKartiVerisi = {
  /** Panelden girilen metin; null ise çeviri dosyasındaki varsayılan kullanılır */
  baslik: string | null;
  aciklama: string | null;
  gorselUrl: string | null;
  /** true ise görsel ürün fotoğrafıdır: kırpılmadan, açık zeminde gösterilir */
  urunGorseli: boolean;
};

const YEDEK_IKONLAR = [Armchair, Coffee, MonitorPlay];

/**
 * Hizmet kapsamını anlatan üç bilgi kartı. Kartlar bilerek tıklanabilir değil:
 * bağlantı ya da tıklanabilirlik hissi veren hover yok. Ürünlere yönlendirme
 * görevi aşağıdaki kategori kartlarında.
 *
 * Mobilde tek kart görünür; parmakla kaydırılır veya oklarla geçilir. İlk kartta
 * yalnızca sağ, son kartta yalnızca sol ok çıkar. sm'den itibaren üç sütun, ok yok.
 */
export default function KiralamaCozumleri({ kartlar }: { kartlar: CozumKartiVerisi[] }) {
  const { t } = useLanguage();

  const seritRef = useRef<HTMLDivElement>(null);
  // Mobilde ekranda olan kartın sırası; parmakla kaydırınca da güncelleniyor
  const [sira, setSira] = useState(0);

  // Kaydırma konumuna en yakın kartı bulur
  const siraGuncelle = () => {
    const serit = seritRef.current;
    if (!serit) return;
    const bosluk = parseFloat(getComputedStyle(serit).paddingLeft);
    let enYakin = 0;
    [...serit.children].forEach((kart, i) => {
      const fark = Math.abs((kart as HTMLElement).offsetLeft - bosluk - serit.scrollLeft);
      const enIyi = Math.abs((serit.children[enYakin] as HTMLElement).offsetLeft - bosluk - serit.scrollLeft);
      if (fark < enIyi) enYakin = i;
    });
    setSira(enYakin);
  };

  const kartaGit = (hedef: number) => {
    const serit = seritRef.current;
    const kart = serit?.children[hedef] as HTMLElement | undefined;
    if (!serit || !kart) return;
    const bosluk = parseFloat(getComputedStyle(serit).paddingLeft);
    serit.scrollTo({ left: kart.offsetLeft - bosluk, behavior: "smooth" });
    setSira(hedef);
  };

  const varsayilanlar = [
    { baslik: t.cozum.k1Baslik, aciklama: t.cozum.k1Aciklama },
    { baslik: t.cozum.k2Baslik, aciklama: t.cozum.k2Aciklama },
    { baslik: t.cozum.k3Baslik, aciklama: t.cozum.k3Aciklama },
  ];

  return (
    <section className="bg-zemin px-4 sm:px-6 md:px-8 py-14 md:py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 md:mb-10">
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-etiket font-medium mb-4 before:block before:w-8 before:h-px before:bg-vurgu">{t.cozum.etiket}</p>
          <h2 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin text-balance">
            {t.cozum.baslik}
          </h2>
        </div>

        <div className="relative">
          {/* Mobilde tek kart görünür, parmakla veya oklarla kaydırılır; sm'den itibaren üç sütun.
              Kenar boşluğu kaydırma alanına taşındı ki kartlar ekran kenarına kadar kaysın. */}
          <div
            ref={seritRef}
            onScroll={siraGuncelle}
            className="relative flex sm:grid sm:grid-cols-3 gap-8 sm:gap-4 md:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-4 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {varsayilanlar.map((varsayilan, i) => {
              const kart = kartlar[i];
              const baslik = kart?.baslik ?? varsayilan.baslik;
              const Ikon = YEDEK_IKONLAR[i];

              return (
                <div
                  key={i}
                  className="flex flex-col w-full shrink-0 snap-start sm:w-auto min-w-0 bg-yuzey border border-cizgi rounded-md sm:rounded-lg overflow-hidden"
                >
                  <div
                    className={`relative aspect-4/3 overflow-hidden ${
                      kart?.gorselUrl && kart.urunGorseli ? "bg-gorsel" : "bg-zemin"
                    }`}
                  >
                    {kart?.gorselUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={kart.gorselUrl}
                        alt={baslik}
                        loading="lazy"
                        className={`absolute inset-0 w-full h-full ${kart.urunGorseli ? "object-contain p-2 sm:p-4" : "object-cover"}`}
                      />
                    ) : (
                      // Henüz görsel yok: kırık resim yerine marka renklerinde yer tutucu
                      <div className="absolute inset-0 zemin-parilti flex items-center justify-center">
                        <Ikon className="w-8 h-8 sm:w-12 sm:h-12 text-vurgu/35" aria-hidden />
                      </div>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 md:p-6">
                    <h3 className="text-base md:text-lg font-semibold text-metin leading-snug wrap-break-word hyphens-auto mb-1 sm:mb-1.5">
                      {baslik}
                    </h3>
                    <p className="text-metin/65 text-sm leading-snug sm:leading-relaxed wrap-break-word hyphens-auto">
                      {kart?.aciklama ?? varsayilan.aciklama}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Oklar yalnızca mobilde; görselin ortası hizasında (kart genişliği ekran - 2rem, görsel 4:3) */}
          {sira > 0 && (
            <button
              type="button"
              onClick={() => kartaGit(sira - 1)}
              aria-label={t.cozum.onceki}
              className="sm:hidden absolute left-2 top-[calc((100vw-2rem)*0.375)] -translate-y-1/2 w-10 h-10 rounded-full bg-zemin/80 backdrop-blur-sm border border-cizgi text-metin flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {sira < varsayilanlar.length - 1 && (
            <button
              type="button"
              onClick={() => kartaGit(sira + 1)}
              aria-label={t.cozum.sonraki}
              className="sm:hidden absolute right-2 top-[calc((100vw-2rem)*0.375)] -translate-y-1/2 w-10 h-10 rounded-full bg-zemin/80 backdrop-blur-sm border border-cizgi text-metin flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
