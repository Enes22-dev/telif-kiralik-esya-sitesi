"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { translations, type Dil, type Ceviri } from "./translations";
import { dilsizYol, yerelYol } from "./i18n";

type LanguageContextType = {
  dil: Dil;
  dilDegistir: (yeniDil: Dil) => void;
  /** Site içi bir yolu aktif dilin adresine çevirir: "/sepet" -> "/de/sepet" */
  yol: (hedef: string) => string;
  t: Ceviri;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * Dil artık localStorage'dan değil adresten geliyor. Böylece sunucu da hangi
 * dilde render edeceğini biliyor; arama motorları her dili ayrı adreste görüyor.
 */
export function LanguageProvider({ dil, children }: { dil: Dil; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const dilDegistir = (yeniDil: Dil) => {
    if (yeniDil === dil) return;
    // Aynı sayfanın diğer dildeki adresine geç
    router.push(yerelYol(yeniDil, dilsizYol(pathname)));
  };

  const yol = (hedef: string) => yerelYol(dil, hedef);

  return (
    <LanguageContext.Provider value={{ dil, dilDegistir, yol, t: translations[dil] as Ceviri }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage, LanguageProvider içinde kullanılmalı");
  return context;
}
