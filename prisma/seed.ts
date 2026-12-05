import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const kategoriler = [
  { ad: "Sandalye", adEng: "Chairs", adGer: "Stühle", slug: "sandalye", ikon: "Armchair", sira: 1 },
  { ad: "Bar Taburesi", adEng: "Bar Stools", adGer: "Barhocker", slug: "bar-taburesi", ikon: "Armchair", sira: 2 },
  { ad: "Koltuk", adEng: "Sofas", adGer: "Sofas", slug: "koltuk", ikon: "Sofa", sira: 3 },
  { ad: "Masa", adEng: "Tables", adGer: "Tische", slug: "masa", ikon: "Table", sira: 4 },
  { ad: "Mutfak Eşyası", adEng: "Kitchen Equipment", adGer: "Küchenausstattung", slug: "mutfak-esyasi", ikon: "ChefHat", sira: 5 },
  { ad: "Etkinlik Modülü", adEng: "Event Modules", adGer: "Event-Module", slug: "etkinlik-modulu", ikon: "Blocks", sira: 6 },
  { ad: "Sunum Sistemi", adEng: "Presentation Systems", adGer: "Präsentationssysteme", slug: "sunum-sistemi", ikon: "Projector", sira: 7 },
  { ad: "Dolaplar", adEng: "Cabinets", adGer: "Schränke", slug: "dolaplar", ikon: "Archive", sira: 8 },
];

function slugOlustur(metin: string): string {
  return metin
    .toLowerCase()
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  console.log("Seed başlıyor...");

  // 1. Kategoriler
  const olusturulanKategoriler = [];
  for (const kategori of kategoriler) {
    const olusturulan = await prisma.kategori.upsert({
      where: { slug: kategori.slug },
      update: {
        ad: kategori.ad,
        adEng: kategori.adEng,
        adGer: kategori.adGer,
        ikon: kategori.ikon,
        sira: kategori.sira,
      },
      create: kategori,
    });
    olusturulanKategoriler.push(olusturulan);
  }
  console.log(`${olusturulanKategoriler.length} kategori oluşturuldu/güncellendi.`);

  // 2. Test ürünleri
  const testUrunleri = [
    { ad: "Test Ürün - Profesyonel Projeksiyon", kategoriSlug: "sunum-sistemi", aciklama: "Etkinlik, toplantı ve organizasyonlar için profesyonel projeksiyon cihazı." },
    { ad: "Test Ürün - Gold Bar Taburesi", kategoriSlug: "bar-taburesi", aciklama: "Özel davetler ve organizasyonlar için modern gold bar taburesi." },
    { ad: "Test Ürün - Yuvarlak Masa", kategoriSlug: "masa", aciklama: "8 kişilik yuvarlak davet masası, düğün ve kurumsal etkinlikler için." },
    { ad: "Test Ürün - Tiffany Sandalye", kategoriSlug: "sandalye", aciklama: "Klasik tasarımlı Tiffany sandalye, düğün ve özel davetler için." },
    { ad: "Test Ürün - Deri Koltuk", kategoriSlug: "koltuk", aciklama: "Lounge alanları için konforlu deri koltuk." },
  ];

  for (const urun of testUrunleri) {
    const kategori = olusturulanKategoriler.find((k) => k.slug === urun.kategoriSlug);
    if (!kategori) continue;

    const slug = slugOlustur(urun.ad.replace("Test Ürün - ", ""));
    const rastgeleFiyat = Math.floor(Math.random() * (200 - 15 + 1)) + 15;
    const rastgeleKiralanmaSayisi = Math.floor(Math.random() * 100);

    await prisma.urun.upsert({
      where: { slug },
      update: {},
      create: {
        ad: urun.ad,
        slug,
        aciklama: urun.aciklama,
        gunlukFiyat: rastgeleFiyat,
        kiralanmaSayisi: rastgeleKiralanmaSayisi,
        kategoriId: kategori.id,
        metaBaslik: `${urun.ad} | (Telif)-Kiralik-Eşya-Sitesi`,
        metaAciklama: urun.aciklama.slice(0, 160),
      },
    });
  }
  console.log(`${testUrunleri.length} test ürünü oluşturuldu.`);

  console.log("Seed tamamlandı.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });