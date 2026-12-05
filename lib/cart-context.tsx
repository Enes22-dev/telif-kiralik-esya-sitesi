"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type SepetUrunu = {
  id: string;
  ad: string;
  fiyat: number;
  adet: number;
  resimUrl?: string | null;
};

type CartContextType = {
  sepetUrunleri: SepetUrunu[];
  sepeteEkle: (urun: Omit<SepetUrunu, "adet">, adet?: number) => void;
  adetArttir: (id: string) => void;
  adetAzalt: (id: string) => void;
  urunKaldir: (id: string) => void;
  sepetiBosalt: () => void;
  toplamTutar: number;
  toplamAdet: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const DEPO_ANAHTARI = "massent-sepet";

/**
 * Sepet yalnızca kullanıcının kendi tarayıcısında (localStorage) tutuluyor;
 * sunucuda sepet kaydı yok ve sepeti okuyan hiçbir uç nokta bulunmuyor.
 * Bu yüzden hiç kimse -kimlik tahmin etse bile- başka birinin sepetine erişemez.
 *
 * Yine de depodan okunan veriye güvenmiyoruz: eklenti/konsol üzerinden bozulmuş
 * veya elle değiştirilmiş kayıtlar arayüzü kırmasın diye temizleyip alıyoruz.
 * Fiyatlar zaten sipariş anında sunucuda veritabanından yeniden hesaplanıyor,
 * dolayısıyla buradaki fiyatı değiştirmek sipariş tutarını etkilemez.
 */
function sepetiTemizle(ham: unknown): SepetUrunu[] {
  if (!Array.isArray(ham)) return [];

  const gorulen = new Set<string>();
  const temiz: SepetUrunu[] = [];

  for (const satir of ham.slice(0, 100)) {
    if (!satir || typeof satir !== "object") continue;
    const { id, ad, fiyat, adet, resimUrl } = satir as Record<string, unknown>;

    if (typeof id !== "string" || !id || gorulen.has(id)) continue;
    if (typeof ad !== "string") continue;

    const sayiFiyat = Number(fiyat);
    const sayiAdet = Math.floor(Number(adet));
    if (!Number.isFinite(sayiFiyat) || sayiFiyat < 0) continue;
    if (!Number.isFinite(sayiAdet) || sayiAdet < 1) continue;

    gorulen.add(id);
    temiz.push({
      id,
      ad: ad.slice(0, 200),
      fiyat: sayiFiyat,
      adet: Math.min(9999, sayiAdet),
      // javascript: gibi şemaların <img src> üzerinden çalışmasını engelliyoruz
      resimUrl: typeof resimUrl === "string" && /^https?:\/\//i.test(resimUrl) ? resimUrl : null,
    });
  }

  return temiz;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [sepetUrunleri, setSepetUrunleri] = useState<SepetUrunu[]>([]);
  const [yuklendi, setYuklendi] = useState(false);

  // İlk yüklemede localStorage'dan sepeti geri yükle
  useEffect(() => {
    try {
      const kayitli = localStorage.getItem(DEPO_ANAHTARI);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (kayitli) setSepetUrunleri(sepetiTemizle(JSON.parse(kayitli)));
    } catch {
      // Bozuk veri varsa sessizce boş sepetle devam et
    }
    setYuklendi(true);
  }, []);

  // Sepet her değiştiğinde localStorage'a yaz
  // (yuklendi kontrolü: ilk render'da boş sepeti kaydedip mevcut veriyi silmeyi önlüyor)
  useEffect(() => {
    if (yuklendi) {
      localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(sepetUrunleri));
    }
  }, [sepetUrunleri, yuklendi]);

  const sepeteEkle = (urun: Omit<SepetUrunu, "adet">, adet = 1) => {
    setSepetUrunleri((prev) => {
      const mevcut = prev.find((u) => u.id === urun.id);
      if (mevcut) {
        return prev.map((u) => (u.id === urun.id ? { ...u, adet: u.adet + adet } : u));
      }
      return [...prev, { ...urun, adet }];
    });
  };

  const adetArttir = (id: string) => {
    setSepetUrunleri((prev) => prev.map((u) => (u.id === id ? { ...u, adet: u.adet + 1 } : u)));
  };

  const adetAzalt = (id: string) => {
    setSepetUrunleri((prev) =>
      prev.map((u) => (u.id === id && u.adet > 1 ? { ...u, adet: u.adet - 1 } : u))
    );
  };

  const urunKaldir = (id: string) => {
    setSepetUrunleri((prev) => prev.filter((u) => u.id !== id));
  };

  // Sipariş başarıyla gönderildikten sonra çağrılıyor
  const sepetiBosalt = () => setSepetUrunleri([]);

  const toplamTutar = sepetUrunleri.reduce((t, u) => t + u.fiyat * u.adet, 0);
  const toplamAdet = sepetUrunleri.reduce((t, u) => t + u.adet, 0);

  return (
    <CartContext.Provider
      value={{
        sepetUrunleri,
        sepeteEkle,
        adetArttir,
        adetAzalt,
        urunKaldir,
        sepetiBosalt,
        toplamTutar,
        toplamAdet,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart, CartProvider içinde kullanılmalı");
  return context;
}