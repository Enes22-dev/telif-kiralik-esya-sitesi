import { prisma } from "./prisma";
import { TUM_DILLER } from "./i18n";
import type { Dil } from "./translations";
import {
  yasalMetinler,
  type YasalAnahtar,
  type YasalBolum,
  type YasalMetin,
} from "./yasal-metinler";

/**
 * Panelden düzenlenen yasal metinler.
 *
 * Panelde kaydedilen metin veritabanında tutuluyor; kaydı olmayan sayfa/dil
 * için lib/yasal-metinler.ts içindeki varsayılan metin gösteriliyor.
 */

export const YASAL_ANAHTARLAR: YasalAnahtar[] = [
  "impressum",
  "kvkk",
  "gdpr",
  "gizlilik",
  "agb",
  "caymaHakki",
];

/** Sitedeki adresi; kayıttan sonra sayfayı yenilemek için */
export const YASAL_YOLLAR: Record<YasalAnahtar, string> = {
  impressum: "/impressum",
  kvkk: "/kvkk",
  gdpr: "/gdpr",
  gizlilik: "/gizlilik",
  agb: "/agb",
  caymaHakki: "/cayma-hakki",
};

const SINIR = {
  giris: 3000,
  sonGuncelleme: 60,
  bolum: 60,
  baslik: 300,
  paragrafSayisi: 40,
  paragraf: 8000,
  maddeSayisi: 80,
  madde: 2000,
};

export function yasalAnahtarMi(deger: unknown): deger is YasalAnahtar {
  return typeof deger === "string" && (YASAL_ANAHTARLAR as string[]).includes(deger);
}

export function dilMi(deger: unknown): deger is Dil {
  return typeof deger === "string" && (TUM_DILLER as string[]).includes(deger);
}

/** Metin listesini okur: boş satırlar atılır, metin olmayan veya uzun değer varsa null. */
function metinListesi(deger: unknown, adet: number, uzunluk: number): string[] | null {
  if (deger === undefined || deger === null) return [];
  if (!Array.isArray(deger) || deger.length > adet) return null;
  if (!deger.every((m) => typeof m === "string" && m.length <= uzunluk)) return null;
  return (deger as string[]).map((m) => m.trim()).filter(Boolean);
}

/**
 * Panelden gelen (veya veritabanında saklanan) metni doğrulayıp normalize eder.
 * Geçersizse hata mesajı döner.
 */
export function yasalMetinOku(deger: unknown): { metin: YasalMetin } | { hata: string } {
  if (!deger || typeof deger !== "object") return { hata: "Geçersiz metin." };
  const { giris, sonGuncelleme, bolumler } = deger as Record<string, unknown>;

  if (typeof giris !== "string" || giris.length > SINIR.giris) {
    return { hata: `Giriş metni en fazla ${SINIR.giris} karakter olabilir.` };
  }
  if (typeof sonGuncelleme !== "string" || sonGuncelleme.length > SINIR.sonGuncelleme) {
    return { hata: "Son güncelleme tarihi geçersiz." };
  }
  if (!Array.isArray(bolumler) || bolumler.length > SINIR.bolum) {
    return { hata: `En fazla ${SINIR.bolum} bölüm eklenebilir.` };
  }

  const temizBolumler: YasalBolum[] = [];
  for (const bolum of bolumler) {
    if (!bolum || typeof bolum !== "object") return { hata: "Geçersiz bölüm." };
    const { baslik, paragraflar, maddeler } = bolum as Record<string, unknown>;

    if (typeof baslik !== "string" || baslik.length > SINIR.baslik) {
      return { hata: `Bölüm başlığı en fazla ${SINIR.baslik} karakter olabilir.` };
    }
    const p = metinListesi(paragraflar, SINIR.paragrafSayisi, SINIR.paragraf);
    const m = metinListesi(maddeler, SINIR.maddeSayisi, SINIR.madde);
    if (!p || !m) return { hata: `"${baslik.trim() || "Başlıksız"}" bölümünde çok uzun metin var.` };

    // Tamamen boş bölüm kaydedilmiyor
    if (!baslik.trim() && !p.length && !m.length) continue;
    if (!baslik.trim()) return { hata: "Her bölümün bir başlığı olmalı." };

    temizBolumler.push({
      baslik: baslik.trim(),
      ...(p.length ? { paragraflar: p } : {}),
      ...(m.length ? { maddeler: m } : {}),
    });
  }

  if (!giris.trim() && !temizBolumler.length) return { hata: "Metin boş olamaz." };

  return {
    metin: { giris: giris.trim(), sonGuncelleme: sonGuncelleme.trim(), bolumler: temizBolumler },
  };
}

/** Sitede gösterilecek metin: panelde kaydedilmişse o, yoksa varsayılan. */
export async function yasalMetinGetir(anahtar: YasalAnahtar, dil: Dil): Promise<YasalMetin> {
  const kayit = await prisma.yasalMetinKaydi.findUnique({
    where: { anahtar_dil: { anahtar, dil } },
  });
  if (!kayit) return yasalMetinler[anahtar][dil];

  // Saklanan JSON bozuksa sayfa çökmesin, varsayılan metin gösterilsin
  const okunan = yasalMetinOku(kayit.icerik);
  return "metin" in okunan ? okunan.metin : yasalMetinler[anahtar][dil];
}

export type PaneldekiYasalMetin = { metin: YasalMetin; ozel: boolean };

/** Panel için tüm sayfaların tüm dillerdeki metni; `ozel` panelden değiştirildi mi */
export async function tumYasalMetinler(): Promise<
  Record<YasalAnahtar, Record<Dil, PaneldekiYasalMetin>>
> {
  const kayitlar = await prisma.yasalMetinKaydi.findMany();

  const sonuc = {} as Record<YasalAnahtar, Record<Dil, PaneldekiYasalMetin>>;
  for (const anahtar of YASAL_ANAHTARLAR) {
    sonuc[anahtar] = {} as Record<Dil, PaneldekiYasalMetin>;
    for (const dil of TUM_DILLER) {
      const kayit = kayitlar.find((k) => k.anahtar === anahtar && k.dil === dil);
      const okunan = kayit ? yasalMetinOku(kayit.icerik) : null;
      sonuc[anahtar][dil] =
        okunan && "metin" in okunan
          ? { metin: okunan.metin, ozel: true }
          : { metin: yasalMetinler[anahtar][dil], ozel: false };
    }
  }
  return sonuc;
}
