// Kategori kapak görseli kuralları: 4:3 yatay, tam 800×600 piksel, WebP, en fazla 2 MB.
// Hem panel (yüklemeden önce uyarı) hem sunucu (asıl denetim) buradan okuyor.

export const KAPAK_GENISLIK = 800;
export const KAPAK_YUKSEKLIK = 600;
export const KAPAK_MAKS_BOYUT = 2 * 1024 * 1024; // 2 MB
export const KAPAK_TIPI = "image/webp";
/** Kapaklar depoda bu klasörde tutulur; kategori kaydı yalnızca buradaki adresleri kabul eder */
export const KAPAK_KLASORU = "kategoriler";

export const KAPAK_KURALI = `Kapak görseli ${KAPAK_GENISLIK}×${KAPAK_YUKSEKLIK} piksel (4:3 yatay) WebP olmalı, en fazla 2 MB.`;

/**
 * WebP dosyasının piksel boyutunu başlığından okur; tanınmayan/bozuk dosyada null.
 * Üç WebP türü de destekleniyor: kayıplı (VP8), kayıpsız (VP8L), genişletilmiş (VP8X).
 */
export function webpBoyutu(b: Uint8Array): { genislik: number; yukseklik: number } | null {
  const ascii = (bas: number, bit: number) => String.fromCharCode(...b.subarray(bas, bit));
  if (b.length < 30 || ascii(0, 4) !== "RIFF" || ascii(8, 12) !== "WEBP") return null;

  switch (ascii(12, 16)) {
    case "VP8 ":
      // Kare başlığı: 3 bayt etiket, 3 bayt başlangıç kodu (9d 01 2a), sonra 14'er bit en/boy
      if (b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return null;
      return {
        genislik: (b[26] | (b[27] << 8)) & 0x3fff,
        yukseklik: (b[28] | (b[29] << 8)) & 0x3fff,
      };
    case "VP8L":
      // 0x2f imzasından sonra 14 bit (en - 1), 14 bit (boy - 1)
      if (b[20] !== 0x2f) return null;
      return {
        genislik: 1 + (b[21] | ((b[22] & 0x3f) << 8)),
        yukseklik: 1 + ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10)),
      };
    case "VP8X":
      // Tuval boyutu: 24'er bit (en - 1), (boy - 1)
      return {
        genislik: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)),
        yukseklik: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)),
      };
    default:
      return null;
  }
}
