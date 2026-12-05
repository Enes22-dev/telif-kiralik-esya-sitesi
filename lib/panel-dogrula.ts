// Panelden gelen ürün/kategori verisi için ortak doğrulama yardımcıları.

/** Bir üründe tutulabilecek en fazla resim sayısı */
export const URUN_RESIM_SINIRI = 8;

const ADRES_UZUNLUK_SINIRI = 2048;

/** Sadece http(s) adresleri (javascript:, data: gibi şemalara karşı). */
export function resimAdresiGecerliMi(deger: unknown): deger is string {
  if (typeof deger !== "string") return false;
  const adres = deger.trim();
  if (!adres || adres.length > ADRES_UZUNLUK_SINIRI) return false;
  try {
    const { protocol } = new URL(adres);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Resim adresi listesini okur. Liste değilse, sınırı aşıyorsa veya içinde
 * geçersiz bir adres varsa null döner; çağıran taraf isteği reddeder.
 */
export function resimListesiOku(deger: unknown, sinir = URUN_RESIM_SINIRI): string[] | null {
  if (!Array.isArray(deger) || deger.length > sinir) return null;
  if (!deger.every(resimAdresiGecerliMi)) return null;
  // Aynı adres iki kez gelirse tek kayıt tutuluyor
  return [...new Set(deger.map((adres) => adres.trim()))];
}

/** Türkçe karakterleri temizleyip URL dostu slug üretir */
export function slugOlustur(metin: string): string {
  return metin
    .toLowerCase()
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function urunResimAltMetni(urunAdi: string, sira: number): string {
  const temel = `${urunAdi} - (Telif)-Kiralik-Eşya-Sitesi kiralık ürün`;
  return sira === 0 ? temel : `${temel} (${sira + 1})`;
}

/**
 * Ürün adı/açıklamasının İngilizce ve Almanca çevirilerini okur. Boş bırakılan
 * çeviri null olarak saklanıyor; sitede o dilde Türkçe metin gösteriliyor.
 * Yalnızca gövdede gelen alanlar döner (PATCH'te gönderilmeyen alan değişmesin).
 * Metin olmayan değer veya sınırı aşan uzunlukta null döner; istek reddedilir.
 */
export function urunCevirileriOku(
  govde: Record<string, unknown>
): Partial<Record<"adEng" | "adGer" | "aciklamaEng" | "aciklamaGer", string | null>> | null {
  const alanlar = { adEng: 200, adGer: 200, aciklamaEng: 5000, aciklamaGer: 5000 } as const;
  const sonuc: Partial<Record<keyof typeof alanlar, string | null>> = {};

  for (const [alan, sinir] of Object.entries(alanlar) as [keyof typeof alanlar, number][]) {
    const deger = govde[alan];
    if (deger === undefined) continue;
    if (deger !== null && typeof deger !== "string") return null;
    const icerik = deger?.trim() ?? "";
    if (icerik.length > sinir) return null;
    sonuc[alan] = icerik || null;
  }
  return sonuc;
}
