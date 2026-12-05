"use client";

import { useLanguage } from "@/lib/language-context";

export default function IletisimBaslik() {
  const { t } = useLanguage();

  return (
    <div className="mb-10 md:mb-12">
      <h1 className="text-4xl md:text-6xl font-display font-normal tracking-[-0.01em] text-metin mb-4">{t.contact.baslik}</h1>
      <p className="text-metin/60 text-base md:text-lg">{t.contact.altBaslik}</p>
    </div>
  );
}