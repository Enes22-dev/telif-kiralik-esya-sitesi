import type { Ceviri } from "./translations";

/**
 * Bir referansın ilişkilendirilebileceği hizmet türleri. Veritabanında anahtar
 * saklanıyor, görünen ad çeviri dosyasından geliyor. Yeni bir hizmet türü
 * eklemek için buraya anahtar, translations.ts'e etiket eklemek yeterli.
 */
export const HIZMET_TURLERI = ["mobilya-ekipman", "led-ekran"] as const;

export type HizmetTuru = (typeof HIZMET_TURLERI)[number];

export const LED_TURU: HizmetTuru = "led-ekran";

export function hizmetTuruMu(deger: unknown): deger is HizmetTuru {
  return typeof deger === "string" && (HIZMET_TURLERI as readonly string[]).includes(deger);
}

export function hizmetEtiketi(t: Ceviri, tur: HizmetTuru): string {
  return tur === "led-ekran" ? t.referans.turLed : t.referans.turMobilya;
}

/** Panelde gösterilen Türkçe adlar */
export const HIZMET_PANEL_ADLARI: Record<HizmetTuru, string> = {
  "mobilya-ekipman": "Mobilya ve ekipman",
  "led-ekran": "LED ekran",
};
