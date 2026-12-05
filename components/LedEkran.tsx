"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Pin } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import type { ReferansItem } from "@/lib/referans-veri";

/**
 * LED Ekran sayfasının uygulamalar bölümü. Buraya yalnızca "led-ekran" hizmet
 * türüyle işaretlenmiş referanslar geliyor (süzme sunucuda yapılıyor).
 */
export default function LedEkran({ referanslar }: { referanslar: ReferansItem[] }) {
  const { dil, t, yol } = useLanguage();

  const sabitler = referanslar.filter((r) => r.sabit);
  const digerleri = referanslar.filter((r) => !r.sabit);

  const [aktifSabit, setAktifSabit] = useState(0);
  const [duraklatildi, setDuraklatildi] = useState(false);

  // Parmakla kaydırmanın başladığı yatay konum
  const dokunmaX = useRef<number | null>(null);

  // Sabitlenenler 3 saniyede bir kendiliğinden geçiyor. aktifSabit bağımlılıkta
  // olduğu için okla/noktayla elle geçildiğinde süre baştan başlıyor.
  useEffect(() => {
    if (sabitler.length < 2 || duraklatildi) return;
    const zamanlayici = setTimeout(
      () => setAktifSabit((i) => (i + 1) % sabitler.length),
      3000
    );
    return () => clearTimeout(zamanlayici);
  }, [aktifSabit, duraklatildi, sabitler.length]);

  const sabiteGit = (i: number) =>
    setAktifSabit((i + sabitler.length) % sabitler.length);

  const cevir = (tr: string, eng: string | null, ger: string | null) =>
    dil === "eng" ? eng || tr : dil === "ger" ? ger || tr : tr;

  const yerel = dil === "eng" ? "en-GB" : dil === "ger" ? "de-DE" : "tr-TR";
  const tarihYaz = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(yerel, {
      timeZone: "UTC",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const okStil =
    "w-10 h-10 rounded-full bg-zemin/80 border border-cizgi flex items-center justify-center text-metin/80 hover:bg-vurgu hover:border-vurgu hover:text-zemin active:scale-95 transition-all";

  return (
    <section id="referanslar" className="bg-yuzey px-4 sm:px-6 py-10 md:py-20 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-normal tracking-[-0.01em] text-metin mb-1.5">{t.referans.ledBaslik}</h2>
            <p className="text-metin/55 text-sm sm:text-base">{t.referans.ledAciklama}</p>
          </div>
          <Link
            href={yol("/referanslar")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-vurgu hover:text-vurgu-acik"
          >
            {t.ana.refTumu}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {referanslar.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-cizgi rounded-lg">
            <p className="text-metin/45 text-sm">{t.led.bos}</p>
          </div>
        ) : (
          <>
            {/* Sabitlenenler: oklarla, noktalarla ya da parmakla kaydırarak geçilebiliyor; kendiliğinden de dönüyor */}
            {sabitler.length > 0 && (
              <div
                className="mb-6 sm:mb-10 overflow-hidden rounded-lg border border-vurgu/40 bg-white/5 backdrop-blur-sm"
                onMouseEnter={() => setDuraklatildi(true)}
                onMouseLeave={() => setDuraklatildi(false)}
                onFocus={() => setDuraklatildi(true)}
                onBlur={() => setDuraklatildi(false)}
                onTouchStart={(e) => {
                  dokunmaX.current = e.touches[0].clientX;
                  setDuraklatildi(true);
                }}
                onTouchEnd={(e) => {
                  const fark = e.changedTouches[0].clientX - (dokunmaX.current ?? 0);
                  if (dokunmaX.current !== null && Math.abs(fark) > 40) {
                    sabiteGit(aktifSabit + (fark < 0 ? 1 : -1));
                  }
                  dokunmaX.current = null;
                  setDuraklatildi(false);
                }}
              >
                <div
                  className="flex touch-pan-y transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${aktifSabit * 100}%)` }}
                >
                  {sabitler.map((referans, i) => {
                    const kapak = referans.resimler[0];
                    const gorunur = i === aktifSabit;

                    return (
                      <a
                        key={referans.id}
                        href={yol(`/referanslar/${referans.id}`)}
                        target="_blank"
                        rel="noopener"
                        aria-hidden={!gorunur}
                        tabIndex={gorunur ? 0 : -1}
                        className="group grid md:grid-cols-5 w-full shrink-0 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-vurgu"
                      >
                        <div className="relative md:col-span-3 aspect-video bg-zemin overflow-hidden">
                          {kapak && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={kapak.url}
                              alt={kapak.altMetin}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-zemin/85 border border-vurgu/50 px-3 py-1 text-[11px] uppercase tracking-wider text-vurgu font-semibold">
                            <Pin className="w-3 h-3 shrink-0" />
                            {t.led.oneCikan}
                          </span>
                        </div>
                        <div className="md:col-span-2 flex flex-col justify-center p-4 sm:p-8">
                          <p className="flex items-center gap-1.5 text-xs text-etiket font-semibold mb-2">
                            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                            {tarihYaz(referans.tarih)}
                          </p>
                          <h3 className="text-metin font-bold text-xl sm:text-2xl leading-snug mb-2 group-hover:text-vurgu transition-colors">
                            {cevir(referans.baslik, referans.baslikEng, referans.baslikGer)}
                          </h3>
                          <p className="text-metin/65 text-sm leading-relaxed line-clamp-2 md:line-clamp-4 mb-4 sm:mb-5">
                            {cevir(referans.metin, referans.metinEng, referans.metinGer)}
                          </p>
                          <span className="inline-flex items-center justify-center gap-1.5 self-stretch sm:self-start rounded-md border border-vurgu/40 bg-vurgu/10 px-4 py-2.5 sm:py-2 text-vurgu text-sm font-medium group-hover:bg-vurgu group-hover:text-zemin transition-colors">
                            {t.led.detay}
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>

                {sabitler.length > 1 && (
                  <div className="flex items-center justify-between gap-3 border-t border-cizgi px-3 py-2.5 sm:px-4">
                    <button
                      type="button"
                      onClick={() => sabiteGit(aktifSabit - 1)}
                      aria-label={t.led.onceki}
                      className={okStil}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <div className="flex items-center">
                      {sabitler.map((referans, i) => (
                        // Nokta küçük görünse de dokunma alanı geniş tutuluyor
                        <button
                          key={referans.id}
                          type="button"
                          onClick={() => sabiteGit(i)}
                          aria-label={`${i + 1} / ${sabitler.length}`}
                          aria-current={i === aktifSabit}
                          className="group/nokta px-1.5 py-3"
                        >
                          <span
                            className={`block h-2 rounded-full transition-all ${
                              i === aktifSabit
                                ? "w-7 bg-vurgu"
                                : "w-2 bg-metin/30 group-hover/nokta:bg-metin/60"
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => sabiteGit(aktifSabit + 1)}
                      aria-label={t.led.sonraki}
                      className={okStil}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {digerleri.map((referans) => {
                const baslik = cevir(referans.baslik, referans.baslikEng, referans.baslikGer);
                const kapak = referans.resimler[0];

                return (
                  // Kartın tamamı bağlantı: detay sayfası yeni sekmede açılıyor,
                  // ziyaretçi listede kaldığı yeri kaybetmiyor
                  <a
                    key={referans.id}
                    href={yol(`/referanslar/${referans.id}`)}
                    target="_blank"
                    rel="noopener"
                    className="group flex flex-col text-left bg-white/5 backdrop-blur-sm border border-cizgi rounded-lg overflow-hidden cursor-pointer hover:border-vurgu/60 hover:-translate-y-1 hover:shadow-xl hover:shadow-vurgu/10 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vurgu transition-all duration-300"
                  >
                    <div className="relative aspect-video bg-zemin overflow-hidden">
                      {kapak && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={kapak.url}
                          alt={kapak.altMetin}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-zemin/80 border border-cizgi flex items-center justify-center text-metin/80 group-hover:bg-vurgu group-hover:border-vurgu group-hover:text-zemin transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="flex flex-col grow p-4 sm:p-5">
                      <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-etiket font-semibold mb-2">
                        <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                        {tarihYaz(referans.tarih)}
                      </p>
                      <h3 className="text-metin font-semibold text-base sm:text-lg leading-snug mb-4 group-hover:text-vurgu transition-colors">
                        {baslik}
                      </h3>
                      <span className="mt-auto self-start inline-flex items-center gap-1.5 rounded-full border border-vurgu/40 bg-vurgu/10 px-4 py-2 text-vurgu text-sm font-medium group-hover:bg-vurgu group-hover:text-zemin transition-colors">
                        {t.led.detay}
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
