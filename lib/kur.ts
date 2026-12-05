// EUR -> TRY güncel kuru.
//
// Ürün fiyatları veritabanında EUR olarak tutuluyor. Site TR dilindeyken
// tutarlar güncel kurla TL'ye çevrilip gösteriliyor ve sipariş o tutar
// üzerinden alınıyor.
//
// Kaynak: Frankfurter (Avrupa Merkez Bankası günlük kurları, anahtar gerektirmez).
// Servise her istekte gidilmiyor; kur bellekte 1 saat önbelleğe alınıyor.

const ONBELLEK_MS = 60 * 60 * 1000; // 1 saat
const ZAMAN_ASIMI_MS = 5_000;

let onbellek: { kur: number; zaman: number } | null = null;

/**
 * Güncel EUR/TRY kurunu döndürür.
 * Servise ulaşılamazsa sırasıyla: eski önbellek -> EUR_TRY_YEDEK_KUR -> 0.
 * 0 dönmesi "kur bilinmiyor" demektir; bu durumda arayüz EUR göstermeye devam eder.
 */
export async function euroTlKuru(): Promise<number> {
  if (onbellek && Date.now() - onbellek.zaman < ONBELLEK_MS) return onbellek.kur;

  try {
    const yanit = await fetch("https://api.frankfurter.app/latest?from=EUR&to=TRY", {
      cache: "no-store",
      signal: AbortSignal.timeout(ZAMAN_ASIMI_MS),
    });

    if (yanit.ok) {
      const veri = await yanit.json();
      const kur = Number(veri?.rates?.TRY);
      if (Number.isFinite(kur) && kur > 0) {
        onbellek = { kur, zaman: Date.now() };
        return kur;
      }
    }
    console.error("Kur servisi beklenmedik yanıt döndü:", yanit.status);
  } catch (hata) {
    console.error("Kur alınamadı:", hata);
  }

  // Süresi geçmiş de olsa elimizdeki son kur, hiç kur olmamasından iyidir
  if (onbellek) return onbellek.kur;

  const yedek = Number(process.env.EUR_TRY_YEDEK_KUR);
  return Number.isFinite(yedek) && yedek > 0 ? yedek : 0;
}
