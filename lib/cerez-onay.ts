"use client";

import { useEffect, useState } from "react";

/**
 * Çerez onayı tek kaynaktan yönetiliyor.
 *
 * "gerekli" -> sadece sitenin çalışması için zorunlu çerezler (sepet, oturum).
 * "kabul"   -> ölçümleme (Google Analytics) de serbest.
 *
 * Karar localStorage'da tutuluyor; kayıt yoksa hiçbir ölçümleme yüklenmiyor
 * ve banner gösteriliyor. Karar değiştiğinde sayfa yenilenmeden GA'nın
 * yüklenip kaldırılabilmesi için bir pencere olayı yayınlanıyor.
 */

export type CerezKarari = "kabul" | "gerekli";

export const CEREZ_ANAHTARI = "massent_cerez_onay";

/**
 * Banner YALNIZCA onay gerektiren bir şey yüklenecekse gösteriliyor.
 *
 * Ölçüm kimliği tanımlı değilken site sadece zorunlu depolamayı kullanıyor
 * (sepet + panel oturumu), üçüncü tarafa hiçbir istek gitmiyor. Bu durumda
 * onay istemek hukuken gerekmiyor, o yüzden banner hiç render edilmiyor.
 * .env dosyasına NEXT_PUBLIC_GA_ID yazıldığı anda banner kendiliğinden geri gelir.
 */
export const OLCUMLEME_ACIK = Boolean(process.env.NEXT_PUBLIC_GA_ID);

const DEGISIM_OLAYI = "massent:cerez-degisti";
const PANEL_OLAYI = "massent:cerez-panel-ac";

/** Kayıtlı kararı verir; kayıt yoksa veya bozuksa null. */
export function kararOku(): CerezKarari | null {
  if (typeof window === "undefined") return null;
  try {
    const deger = window.localStorage.getItem(CEREZ_ANAHTARI);
    return deger === "kabul" || deger === "gerekli" ? deger : null;
  } catch {
    // localStorage kapalıysa (gizli sekme kısıtları) onay yok sayılır.
    return null;
  }
}

/** Kararı kaydeder, reddedildiyse GA çerezlerini de siler. */
export function kararKaydet(karar: CerezKarari) {
  const onceki = kararOku();

  try {
    window.localStorage.setItem(CEREZ_ANAHTARI, karar);
  } catch {
    // Yazılamasa bile karar bu sayfa oturumu boyunca geçerli olsun.
  }

  if (karar === "gerekli") {
    olcumlemeCerezleriniSil();

    // Daha önce kabul edilmişse gtag zaten sayfaya yüklenmiş durumda;
    // <Script> etiketini kaldırmak onu bellekten silmiyor. Ölçümlemenin
    // gerçekten durması için sayfa temiz bir şekilde yeniden yükleniyor.
    if (onceki === "kabul") {
      window.location.reload();
      return;
    }
  }

  window.dispatchEvent(new Event(DEGISIM_OLAYI));
}

/** Footer'daki "Çerez ayarları" bağlantısı banner'ı yeniden açmak için kullanır. */
export function cerezPaneliAc() {
  window.dispatchEvent(new Event(PANEL_OLAYI));
}

export function cerezPaneliDinle(geriCagir: () => void) {
  window.addEventListener(PANEL_OLAYI, geriCagir);
  return () => window.removeEventListener(PANEL_OLAYI, geriCagir);
}

/**
 * Daha önce kabul edilip sonra vazgeçilmişse tarayıcıda kalan _ga/_gid
 * çerezlerini temizler. Çerezler üst alan adına da yazıldığı için
 * alan adı varyantlarının hepsi deneniyor.
 */
function olcumlemeCerezleriniSil() {
  const parcalar = window.location.hostname.split(".");
  const alanAdlari = [undefined as string | undefined];
  for (let i = 0; i < parcalar.length - 1; i++) {
    alanAdlari.push(`.${parcalar.slice(i).join(".")}`);
  }

  for (const cerez of document.cookie.split(";")) {
    const ad = cerez.split("=")[0]?.trim();
    if (!ad || !(ad.startsWith("_ga") || ad === "_gid")) continue;

    for (const alanAdi of alanAdlari) {
      document.cookie =
        `${ad}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/` +
        (alanAdi ? `; domain=${alanAdi}` : "");
    }
  }
}

/**
 * Kararı bileşenlere verir.
 * undefined = henüz okunmadı (sunucu render'ı ve ilk istemci render'ı).
 * Böylece hem hydration uyuşmazlığı olmuyor, hem de karar okunmadan
 * ne banner ne de GA ekrana geliyor.
 */
export function useCerezKarari(): CerezKarari | null | undefined {
  const [karar, setKarar] = useState<CerezKarari | null | undefined>(undefined);

  useEffect(() => {
    const guncelle = () => setKarar(kararOku());
    guncelle();
    window.addEventListener(DEGISIM_OLAYI, guncelle);
    // Başka sekmede verilen karar bu sekmeye de yansısın
    window.addEventListener("storage", guncelle);
    return () => {
      window.removeEventListener(DEGISIM_OLAYI, guncelle);
      window.removeEventListener("storage", guncelle);
    };
  }, []);

  return karar;
}
