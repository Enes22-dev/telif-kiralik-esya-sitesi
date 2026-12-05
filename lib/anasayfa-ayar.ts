import { prisma } from "./prisma";
import { resimAdresiGecerliMi } from "./panel-dogrula";
import type { Dil } from "./translations";

/** Ayarlar tek satırda tutuluyor */
export const ANASAYFA_AYAR_ID = "anasayfa";

const METIN_ALANLARI = [
  ["heroBaslik", 120],
  ["heroBaslikEng", 120],
  ["heroBaslikGer", 120],
  ["heroAciklama", 300],
  ["heroAciklamaEng", 300],
  ["heroAciklamaGer", 300],
  ["ledBaslik", 120],
  ["ledBaslikEng", 120],
  ["ledBaslikGer", 120],
  ["ledMetin", 600],
  ["ledMetinEng", 600],
  ["ledMetinGer", 600],
] as const;

const GORSEL_ALANLARI = ["heroGorselUrl", "ledGorselUrl"] as const;

type MetinAlani = (typeof METIN_ALANLARI)[number][0];
type GorselAlani = (typeof GORSEL_ALANLARI)[number];

/** Ana sayfadaki "Kiralama Çözümleri" bölümünde her zaman bu kadar kart var */
export const COZUM_KARTI_SAYISI = 3;

const COZUM_METIN_ALANLARI = [
  ["baslik", 80],
  ["baslikEng", 80],
  ["baslikGer", 80],
  ["aciklama", 200],
  ["aciklamaEng", 200],
  ["aciklamaGer", 200],
] as const;

type CozumMetinAlani = (typeof COZUM_METIN_ALANLARI)[number][0];

/** Bir "Kiralama Çözümleri" kartı; boş alanlar sitedeki varsayılanlara düşer */
export type CozumKarti = Record<CozumMetinAlani | "gorselUrl", string | null>;

const BOS_COZUM_KARTI: CozumKarti = {
  gorselUrl: null,
  baslik: null,
  baslikEng: null,
  baslikGer: null,
  aciklama: null,
  aciklamaEng: null,
  aciklamaGer: null,
};

export type AnasayfaAyarVerisi = Record<MetinAlani | GorselAlani, string | null> & {
  cozumKartlari: CozumKarti[];
};

const bosKartlar = () => Array.from({ length: COZUM_KARTI_SAYISI }, () => ({ ...BOS_COZUM_KARTI }));

export const BOS_ANASAYFA_AYARI: AnasayfaAyarVerisi = {
  heroGorselUrl: null,
  heroBaslik: null,
  heroBaslikEng: null,
  heroBaslikGer: null,
  heroAciklama: null,
  heroAciklamaEng: null,
  heroAciklamaGer: null,
  ledGorselUrl: null,
  ledBaslik: null,
  ledBaslikEng: null,
  ledBaslikGer: null,
  ledMetin: null,
  ledMetinEng: null,
  ledMetinGer: null,
  cozumKartlari: bosKartlar(),
};

/**
 * Kart listesini (panelden gelen istek ya da veritabanındaki JSON) okur.
 * Her iki kaynak da biçimi garanti etmediği için alan alan denetleniyor;
 * liste her zaman tam COZUM_KARTI_SAYISI kart olarak döner.
 */
function cozumKartlariOku(deger: unknown): { kartlar: CozumKarti[] } | { hata: string } {
  const kartlar = bosKartlar();
  if (deger === undefined || deger === null) return { kartlar };
  if (!Array.isArray(deger) || deger.length > COZUM_KARTI_SAYISI) return { hata: "Geçersiz istek." };

  for (const [i, ham] of deger.entries()) {
    if (typeof ham !== "object" || ham === null || Array.isArray(ham)) return { hata: "Geçersiz istek." };
    const girdi = ham as Record<string, unknown>;

    for (const [alan, sinir] of COZUM_METIN_ALANLARI) {
      const metin = girdi[alan];
      if (metin === undefined || metin === null || metin === "") continue;
      if (typeof metin !== "string") return { hata: "Geçersiz istek." };
      if (metin.trim().length > sinir) {
        return { hata: `Kart metinlerinden biri çok uzun (en fazla ${sinir} karakter).` };
      }
      kartlar[i][alan] = metin.trim() || null;
    }

    const gorsel = girdi.gorselUrl;
    if (gorsel !== undefined && gorsel !== null && gorsel !== "") {
      if (!resimAdresiGecerliMi(gorsel)) return { hata: "Geçersiz resim adresi." };
      kartlar[i].gorselUrl = gorsel.trim();
    }
  }

  return { kartlar };
}

/** Kayıt henüz oluşturulmadıysa varsayılanlar döner. */
export async function anasayfaAyariGetir(): Promise<AnasayfaAyarVerisi> {
  const kayit = await prisma.anasayfaAyar.findUnique({ where: { id: ANASAYFA_AYAR_ID } });
  if (!kayit) return BOS_ANASAYFA_AYARI;

  const veri = { ...BOS_ANASAYFA_AYARI };
  for (const [alan] of METIN_ALANLARI) veri[alan] = kayit[alan];
  for (const alan of GORSEL_ALANLARI) veri[alan] = kayit[alan];

  // Saklanan JSON bozuksa sayfa çökmesin, varsayılan kartlar gösterilsin
  const okunan = cozumKartlariOku(kayit.cozumKartlari);
  veri.cozumKartlari = "kartlar" in okunan ? okunan.kartlar : bosKartlar();

  return veri;
}

/** Seçili dildeki metni verir; çeviri girilmemişse Türkçesine düşer. */
export function yerelMetin(
  dil: Dil,
  tr: string | null,
  eng: string | null,
  ger: string | null
): string | null {
  return (dil === "eng" ? eng : dil === "ger" ? ger : null) || tr || null;
}

/** Panelden gelen ayar verisini doğrulayıp normalize eder. */
export function anasayfaAyariOku(govde: Record<string, unknown>) {
  const veri = { ...BOS_ANASAYFA_AYARI };

  for (const [alan, sinir] of METIN_ALANLARI) {
    const deger = govde[alan];
    if (deger === undefined || deger === null || deger === "") continue;
    if (typeof deger !== "string") return { hata: "Geçersiz istek." } as const;
    if (deger.trim().length > sinir) {
      return { hata: `Metinlerden biri çok uzun (en fazla ${sinir} karakter).` } as const;
    }
    veri[alan] = deger.trim() || null;
  }

  for (const alan of GORSEL_ALANLARI) {
    const deger = govde[alan];
    if (deger === undefined || deger === null || deger === "") continue;
    if (!resimAdresiGecerliMi(deger)) return { hata: "Geçersiz resim adresi." } as const;
    veri[alan] = deger.trim();
  }

  const okunan = cozumKartlariOku(govde.cozumKartlari);
  if ("hata" in okunan) return { hata: okunan.hata } as const;
  veri.cozumKartlari = okunan.kartlar;

  return { veri } as const;
}
