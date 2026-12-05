"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/language-context";

/**
 * Mağaza eskiden ana sayfanın "#magaza" bölümüydü. Adresin "#" sonrası
 * sunucuya gönderilmediği için yönlendirme tarayıcıda yapılıyor: eski
 * bağlantıyla gelen ziyaretçi yeni mağaza sayfasına ulaşıyor.
 */
export default function EskiMagazaBaglantisi() {
  const router = useRouter();
  const { yol } = useLanguage();

  useEffect(() => {
    if (window.location.hash === "#magaza") router.replace(yol("/magaza"));
    // Yalnızca sayfa ilk açıldığında bakılıyor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
