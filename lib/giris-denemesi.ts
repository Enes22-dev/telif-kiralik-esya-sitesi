import { prisma } from "./prisma";

/**
 * Admin girişindeki denemeleri veritabanında sayar.
 *
 * Route'lardaki bellek içi sayaçlar sunucusuz ortamda her örnek için ayrı
 * tutuluyor; saldırgan istekleri farklı örneklere dağıtarak onları aşabilir.
 * Buradaki sayım tüm örnekler için ortak olduğundan asıl sınır bu.
 */

const TEMIZLIK_MS = 24 * 60 * 60 * 1000;

/** Anahtar için son `pencereMs` içindeki kayıt sayısı */
export async function denemeSayisi(anahtar: string, pencereMs: number): Promise<number> {
  return prisma.girisDenemesi.count({
    where: { anahtar, createdAt: { gte: new Date(Date.now() - pencereMs) } },
  });
}

export async function denemeKaydet(anahtar: string): Promise<void> {
  await prisma.girisDenemesi.create({ data: { anahtar } });

  // Tablo büyümesin: ara sıra bir günden eski kayıtları siliyoruz
  if (Math.random() < 0.05) {
    await prisma.girisDenemesi
      .deleteMany({ where: { createdAt: { lt: new Date(Date.now() - TEMIZLIK_MS) } } })
      .catch((e) => console.error("Deneme kayıtları temizlenemedi:", e));
  }
}

export type KotaAyrimi = {
  /** Sınır içindeyse true; false ise ayrılan hak zaten geri alınmış olur */
  izin: boolean;
  /** Ayrılan hakkı iade eder (ör. gönderim başarısız olduysa, şifre doğruysa) */
  geriAl: () => Promise<void>;
};

/**
 * Sınırlı bir hak için ATOMİK yer ayırır: önce kayıt eklenir, sonra sayılır.
 *
 * "Önce say, sonra kaydet" eşzamanlı isteklerde yarışa açık: aynı anda gelen
 * istekler sayacı aynı anda okuyup hepsi sınırın altında görebilir. Burada her
 * istek kendi kaydını ekledikten sonra sayıyor. Kayıtlar eklendikleri sırayla
 * görünür olduğundan n'inci istek en az n kayıt görür; bu yüzden sınırı aşan
 * istek, kaç sunucu örneğinde çalışırsa çalışsın, mutlaka reddedilir.
 */
export async function kotaAyir(anahtar: string, limit: number, pencereMs: number): Promise<KotaAyrimi> {
  const kayit = await prisma.girisDenemesi.create({ data: { anahtar }, select: { id: true } });
  const geriAl = async () => {
    await prisma.girisDenemesi.deleteMany({ where: { id: kayit.id } });
  };

  const sayi = await denemeSayisi(anahtar, pencereMs);
  if (sayi > limit) {
    // Reddedilen istek hakkı tüketmesin; izin almış kayıtlar yerinde kaldığı
    // için bu silme sınırın aşılmasına yol açmaz.
    await geriAl();
    return { izin: false, geriAl: async () => {} };
  }
  return { izin: true, geriAl };
}
