"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLanguage } from "./language-context";

type ParaContextType = {
  /** Seçili dile göre gösterilecek para birimi */
  paraBirimi: "TRY" | "EUR";
  /** Güncel EUR/TRY kuru. 0 = kur alınamadı (bu durumda EUR gösterilir) */
  kur: number;
  /** EUR tutarını seçili para biriminde biçimlenmiş metne çevirir */
  fiyat: (euroTutari: number) => string;
  /** Tutarı her zaman EUR olarak biçimler (TL gösterimin yanında referans için) */
  euroYaz: (euroTutari: number) => string;
};

const ParaContext = createContext<ParaContextType | undefined>(undefined);

function bicimle(tutar: number, dil: string, birim: "TRY" | "EUR") {
  // Tam sayılar "110 €", kesirliler her zaman iki haneli: "2.231,90 ₺" (",9" değil)
  const kurus = Number.isInteger(Math.round(tutar * 100) / 100) ? 0 : 2;
  const yerel = dil === "eng" ? "en-GB" : dil === "ger" ? "de-DE" : "tr-TR";
  return new Intl.NumberFormat(yerel, {
    style: "currency",
    currency: birim,
    minimumFractionDigits: kurus,
    maximumFractionDigits: 2,
  }).format(tutar);
}

export function ParaProvider({ children }: { children: ReactNode }) {
  const { dil } = useLanguage();
  const [kur, setKur] = useState(0);

  // Kuru bir kez çekiyoruz; sunucu tarafında zaten 1 saat önbelleklendiği için
  // dil değiştikçe tekrar istek atmaya gerek yok.
  useEffect(() => {
    let iptal = false;
    fetch("/api/kur")
      .then((y) => (y.ok ? y.json() : null))
      .then((veri) => {
        const gelen = Number(veri?.kur);
        if (!iptal && Number.isFinite(gelen) && gelen > 0) setKur(gelen);
      })
      .catch(() => {
        // Kur alınamazsa EUR göstermeye devam ediyoruz
      });
    return () => {
      iptal = true;
    };
  }, []);

  // TR seçiliyken TL gösteriyoruz; kur bilinmiyorsa EUR'a düşüyoruz ki
  // kullanıcıya asla yanlış bir tutar gösterilmesin.
  const paraBirimi: "TRY" | "EUR" = dil === "tr" && kur > 0 ? "TRY" : "EUR";

  const fiyat = (euroTutari: number) =>
    paraBirimi === "TRY"
      ? bicimle(euroTutari * kur, dil, "TRY")
      : bicimle(euroTutari, dil, "EUR");

  const euroYaz = (euroTutari: number) => bicimle(euroTutari, dil, "EUR");

  return (
    <ParaContext.Provider value={{ paraBirimi, kur, fiyat, euroYaz }}>
      {children}
    </ParaContext.Provider>
  );
}

export function usePara() {
  const context = useContext(ParaContext);
  if (!context) throw new Error("usePara, ParaProvider içinde kullanılmalı");
  return context;
}
