// Referans formundan gelen veriyi doğrulayıp normalize eder.
// Ekleme (POST) ve güncelleme (PATCH) uçları aynı kuralları kullansın diye ortak dosyada.

import { hizmetTuruMu, LED_TURU } from "./hizmet-turleri";
import { resimAdresiGecerliMi } from "./panel-dogrula";

/** Aynı anda sabitlenebilecek referans sayısı */
export const SABIT_SINIRI = 4;

/** Ana sayfadaki referans alanında gösterilebilecek kayıt sayısı */
export const ANASAYFA_REFERANS_SINIRI = 4;

export function referansVerisiOku(govde: Record<string, unknown>) {
  const baslik = String(govde.baslik ?? "").trim();
  const metin = String(govde.metin ?? "").trim();
  const tarihMetni = String(govde.tarih ?? "");

  if (!baslik || !metin) return { hata: "Başlık ve metin zorunludur." } as const;
  if (baslik.length > 200) return { hata: "Başlık en fazla 200 karakter olabilir." } as const;
  if (metin.length > 5000) return { hata: "Metin en fazla 5000 karakter olabilir." } as const;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarihMetni)) return { hata: "Geçerli bir tarih seçin." } as const;

  const tarih = new Date(`${tarihMetni}T00:00:00.000Z`);
  if (!Number.isFinite(tarih.getTime())) return { hata: "Geçerli bir tarih seçin." } as const;

  const bosaCevir = (deger: unknown, maks: number) => {
    const icerik = String(deger ?? "").trim();
    return icerik ? icerik.slice(0, maks) : null;
  };

  // Sadece http(s) adreslerini kabul ediyoruz (javascript: gibi şemalara karşı)
  const resimler = Array.isArray(govde.resimler)
    ? govde.resimler
        .filter(resimAdresiGecerliMi)
        .map((url) => url.trim())
        .slice(0, 12)
    : [];

  // Yalnızca tanımlı hizmet türleri saklanıyor; bilinmeyen değerler atılıyor
  const hizmetTurleri = Array.isArray(govde.hizmetTurleri)
    ? [...new Set(govde.hizmetTurleri.filter(hizmetTuruMu))]
    : [];

  const sira = Number(govde.sira);

  return {
    veri: {
      baslik,
      baslikEng: bosaCevir(govde.baslikEng, 200),
      baslikGer: bosaCevir(govde.baslikGer, 200),
      metin,
      metinEng: bosaCevir(govde.metinEng, 5000),
      metinGer: bosaCevir(govde.metinGer, 5000),
      tarih,
      aktif: govde.aktif !== false,
      sabit: govde.sabit === true,
      anasayfada: govde.anasayfada === true,
      // LED türü olmayan bir kayıt "yalnızca LED sayfasında" olamaz: hiçbir yerde görünmezdi
      sadeceLed: govde.sadeceLed === true && hizmetTurleri.includes(LED_TURU),
      hizmetTurleri,
      sira: Number.isFinite(sira) ? Math.trunc(sira) : 0,
    },
    resimler,
  } as const;
}
