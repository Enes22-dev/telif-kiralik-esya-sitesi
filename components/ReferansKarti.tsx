"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, ImageOff } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { hizmetEtiketi } from "@/lib/hizmet-turleri";
import type { ReferansItem } from "@/lib/referans-veri";

/** Referans listelerinde (ana sayfa, /referanslar) kullanılan proje kartı. */
export default function ReferansKarti({
  referans,
  aciklamaGoster = false,
}: {
  referans: ReferansItem;
  aciklamaGoster?: boolean;
}) {
  const { dil, t, yol } = useLanguage();

  const cevir = (tr: string, eng: string | null, ger: string | null) =>
    dil === "eng" ? eng || tr : dil === "ger" ? ger || tr : tr;

  const yerel = dil === "eng" ? "en-GB" : dil === "ger" ? "de-DE" : "tr-TR";
  const tarih = new Date(`${referans.tarih}T00:00:00Z`).toLocaleDateString(yerel, {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });

  const kapak = referans.resimler[0];

  return (
    <Link
      href={yol(`/referanslar/${referans.id}`)}
      className="group flex flex-col h-full text-left bg-yuzey border border-cizgi rounded-lg overflow-hidden hover:border-vurgu/60 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40 transition-all duration-300"
    >
      <div className="relative aspect-video bg-zemin overflow-hidden flex items-center justify-center">
        {kapak ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={kapak.url}
            alt={kapak.altMetin}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <ImageOff className="w-8 h-8 text-metin/20" aria-hidden />
        )}
        <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-zemin/80 border border-cizgi flex items-center justify-center text-metin/80 group-hover:bg-vurgu group-hover:border-vurgu group-hover:text-zemin transition-colors">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      <div className="flex flex-col grow p-4 sm:p-5">
        <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-etiket font-semibold mb-2">
          <CalendarDays className="w-3.5 h-3.5 shrink-0" />
          {tarih}
        </p>
        <h3 className="text-metin font-semibold text-base sm:text-lg leading-snug line-clamp-2 group-hover:text-vurgu transition-colors">
          {cevir(referans.baslik, referans.baslikEng, referans.baslikGer)}
        </h3>
        {aciklamaGoster && (
          <p className="text-metin/60 text-sm leading-relaxed line-clamp-2 mt-2">
            {cevir(referans.metin, referans.metinEng, referans.metinGer)}
          </p>
        )}
        {referans.hizmetTurleri.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto pt-4">
            {referans.hizmetTurleri.map((tur) => (
              <span
                key={tur}
                className="text-[11px] text-metin/70 border border-cizgi rounded-full px-2.5 py-0.5"
              >
                {hizmetEtiketi(t, tur)}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
