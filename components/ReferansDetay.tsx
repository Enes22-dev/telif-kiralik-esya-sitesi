"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { hizmetEtiketi } from "@/lib/hizmet-turleri";
import type { ReferansItem } from "@/lib/referans-veri";

export default function ReferansDetay({ referans }: { referans: ReferansItem }) {
  const { dil, t, yol } = useLanguage();
  const [secilenResim, setSecilenResim] = useState(0);

  const cevir = (tr: string, eng: string | null, ger: string | null) =>
    dil === "eng" ? eng || tr : dil === "ger" ? ger || tr : tr;

  const yerel = dil === "eng" ? "en-GB" : dil === "ger" ? "de-DE" : "tr-TR";
  const tarih = new Date(`${referans.tarih}T00:00:00Z`).toLocaleDateString(yerel, {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const buyukResim = referans.resimler[secilenResim] ?? referans.resimler[0];

  return (
    <section className="bg-yuzey px-4 sm:px-6 py-10 md:py-16">
      <div className="max-w-4xl mx-auto">
        <Link
          href={yol("/referanslar")}
          className="inline-flex items-center gap-2 text-sm font-medium text-metin/60 hover:text-vurgu transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.led.tumReferanslar}
        </Link>

        {/* Üstte fotoğraflar */}
        {buyukResim && (
          <div className="mb-8 md:mb-10">
            <div className="aspect-video bg-zemin border border-cizgi rounded-lg overflow-hidden">
              {/* Galeride fotoğrafın tamamı görünsün: kırpılmıyor */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={buyukResim.url}
                alt={buyukResim.altMetin}
                className="w-full h-full object-contain"
              />
            </div>

            {referans.resimler.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3 mt-3">
                {referans.resimler.map((resim, i) => (
                  <button
                    key={resim.id}
                    type="button"
                    onClick={() => setSecilenResim(i)}
                    aria-label={`${i + 1} / ${referans.resimler.length}`}
                    aria-pressed={i === secilenResim}
                    className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                      i === secilenResim
                        ? "border-vurgu"
                        : "border-cizgi opacity-60 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resim.url}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Altta referansın detayları */}
        <p className="text-[11px] uppercase tracking-wider text-etiket font-semibold mb-3">
          {t.led.detayBaslik}
        </p>
        <h1 className="text-3xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-5">
          {cevir(referans.baslik, referans.baslikEng, referans.baslikGer)}
        </h1>

        <div className="flex flex-wrap items-center gap-2.5 mb-7">
          {/* Yapıldığı tarih */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cizgi bg-white/5 px-4 py-2">
            <CalendarDays className="w-4 h-4 text-etiket" />
            <span className="text-metin/50 text-sm">{t.led.tarih}:</span>
            <span className="text-metin text-sm font-medium">{tarih}</span>
          </div>

          {/* Panelde işaretlenen hizmet türleri */}
          {referans.hizmetTurleri.map((tur) => (
            <span
              key={tur}
              title={t.referans.hizmetler}
              className="rounded-full border border-vurgu/40 bg-vurgu/10 px-4 py-2 text-sm text-vurgu"
            >
              {hizmetEtiketi(t, tur)}
            </span>
          ))}
        </div>

        {/* Site sahibinin girdiği etkinlik metni */}
        <p className="text-metin/70 text-base leading-relaxed whitespace-pre-wrap border-t border-cizgi pt-7">
          {cevir(referans.metin, referans.metinEng, referans.metinGer)}
        </p>
      </div>
    </section>
  );
}
