import type { Dil } from "./translations";

/**
 * URL tabanlı çok dillilik.
 *
 * Türkçe kök dizinde kalıyor (/kvkk), diğer diller ön ekli (/en/kvkk, /de/kvkk).
 * Bunun sebebi: site şu ana kadar Türkçe adreslerle indekslendi, ön ek eklemek
 * tüm mevcut adresleri değiştirir ve arama sıralamasını sıfırlardı.
 */

/** Çeviri sözlüğündeki kod ("eng"/"ger") ile URL kodu ("en"/"de") aynı değil. */
export const DIL_KODLARI = {
  tr: "tr",
  eng: "en",
  ger: "de",
} as const satisfies Record<Dil, string>;

/** hreflang etiketinde kullanılan dil kodu. */
export const HREFLANG = DIL_KODLARI;

export type YolKodu = (typeof DIL_KODLARI)[Dil];

export const VARSAYILAN_DIL: Dil = "tr";
export const TUM_DILLER: Dil[] = ["tr", "eng", "ger"];
export const TUM_YOL_KODLARI: YolKodu[] = ["tr", "en", "de"];

const YOLDAN_DILE: Record<string, Dil> = { tr: "tr", en: "eng", de: "ger" };

/** URL'deki dil kodunu çeviri koduna çevirir; tanımadığı kod için null. */
export function dilCoz(yolKodu: string | undefined): Dil | null {
  if (!yolKodu) return null;
  return YOLDAN_DILE[yolKodu.toLowerCase()] ?? null;
}

/** Çeviri kodundan URL kodunu verir. */
export function yolKodu(dil: Dil): YolKodu {
  return DIL_KODLARI[dil];
}

/**
 * Site içi bir yolu seçili dilin adresine çevirir.
 * yerelYol("ger", "/sepet")    -> "/de/sepet"
 * yerelYol("tr",  "/sepet")    -> "/sepet"
 * yerelYol("eng", "/#magaza")  -> "/en#magaza"
 */
export function yerelYol(dil: Dil, yol: string): string {
  const [yolKismi, ...kalan] = yol.split("#");
  const parca = kalan.length ? `#${kalan.join("#")}` : "";

  if (dil === VARSAYILAN_DIL) return `${yolKismi || "/"}${parca}`;

  // "/" için "/en/" değil "/en" üretiliyor (sondaki eğik çizgi çift kayıt yaratır)
  const govde = yolKismi === "/" ? "" : yolKismi;
  return `/${yolKodu(dil)}${govde}${parca}`;
}

/**
 * Adresin başındaki dil ön ekini atar; dil değiştirirken aynı sayfada
 * kalabilmek için gerekiyor. "/de/kvkk" -> "/kvkk", "/kvkk" -> "/kvkk"
 */
export function dilsizYol(pathname: string): string {
  const parcalar = pathname.split("/").filter(Boolean);
  if (parcalar.length && dilCoz(parcalar[0])) {
    const kalan = parcalar.slice(1).join("/");
    return kalan ? `/${kalan}` : "/";
  }
  return pathname || "/";
}
