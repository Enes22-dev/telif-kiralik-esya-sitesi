import { hizmetTuruMu, type HizmetTuru } from "./hizmet-turleri";

/** Sitede gösterilen referans kaydı (istemci bileşenlerine giden biçim) */
export type ReferansItem = {
  id: string;
  baslik: string;
  baslikEng: string | null;
  baslikGer: string | null;
  metin: string;
  metinEng: string | null;
  metinGer: string | null;
  /** ISO "YYYY-MM-DD" */
  tarih: string;
  /** LED Ekran sayfasının üstündeki geçişli alanda gösteriliyor */
  sabit: boolean;
  hizmetTurleri: HizmetTuru[];
  resimler: { id: string; url: string; altMetin: string }[];
};

type ReferansKaydi = {
  id: string;
  baslik: string;
  baslikEng: string | null;
  baslikGer: string | null;
  metin: string;
  metinEng: string | null;
  metinGer: string | null;
  tarih: Date;
  sabit: boolean;
  hizmetTurleri: string[];
  resimler: { id: string; url: string; altMetin: string }[];
};

/**
 * Veritabanı kaydını siteye gidecek biçime çevirir. Yalnızca gösterilen alanlar
 * aktarılıyor; sıra, yayın durumu gibi panel alanları istemciye gitmiyor.
 */
export function referansCevir(r: ReferansKaydi): ReferansItem {
  return {
    id: r.id,
    baslik: r.baslik,
    baslikEng: r.baslikEng,
    baslikGer: r.baslikGer,
    metin: r.metin,
    metinEng: r.metinEng,
    metinGer: r.metinGer,
    // Saat bilgisi arayüzde kullanılmıyor; tarayıcı saat dilimi kaydırmasın diye ISO gün olarak gönderiyoruz
    tarih: r.tarih.toISOString().slice(0, 10),
    sabit: r.sabit,
    hizmetTurleri: r.hizmetTurleri.filter(hizmetTuruMu),
    resimler: r.resimler.map((resim) => ({
      id: resim.id,
      url: resim.url,
      altMetin: resim.altMetin,
    })),
  };
}
