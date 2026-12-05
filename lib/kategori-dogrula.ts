import { KAPAK_KLASORU, KAPAK_KURALI } from "./kategori-kapak";
import { BUCKET } from "./supabase-storage";

/**
 * Kapak adresi, yükleme ucunun kategori kapakları için kullandığı klasörü
 * göstermeli. O klasöre yalnızca 800×600 WebP (en fazla 2 MB) dosyalar
 * yazılabildiği için, kural yükleme ucu atlanarak (elle adres göndererek) aşılamıyor.
 */
function kategoriKapagiAdresiMi(adres: string): boolean {
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
  if (!supabase) return false;
  try {
    const url = new URL(adres);
    return (
      url.origin === new URL(supabase).origin &&
      new RegExp(`^/storage/v1/object/public/${BUCKET}/${KAPAK_KLASORU}/[0-9a-f-]{36}\\.webp$`).test(
        url.pathname
      )
    );
  } catch {
    return false;
  }
}

// Kategori formundan gelen veriyi doğrulayıp normalize eder.
// Ekleme (POST) ve güncelleme (PATCH) uçları aynı kuralları kullansın diye ortak dosyada.
export function kategoriVerisiOku(govde: Record<string, unknown>) {
  const metin = (deger: unknown) => (typeof deger === "string" ? deger.trim() : "");

  const ad = metin(govde.ad);
  if (!ad) return { hata: "Kategori adı zorunludur." } as const;
  if (ad.length > 80) return { hata: "Kategori adı en fazla 80 karakter olabilir." } as const;

  const kapak = govde.kapakUrl;
  const kapakBos = kapak === undefined || kapak === null || kapak === "";
  if (!kapakBos && (typeof kapak !== "string" || !kategoriKapagiAdresiMi(kapak.trim()))) {
    return { hata: KAPAK_KURALI } as const;
  }

  const sira = Number(govde.sira);

  return {
    veri: {
      ad,
      adEng: metin(govde.adEng).slice(0, 80) || null,
      adGer: metin(govde.adGer).slice(0, 80) || null,
      kapakUrl: kapakBos ? null : (kapak as string).trim(),
      anasayfadaGoster: govde.anasayfadaGoster !== false,
      sira: Number.isFinite(sira) ? Math.max(-9999, Math.min(9999, Math.trunc(sira))) : 0,
    },
  } as const;
}
