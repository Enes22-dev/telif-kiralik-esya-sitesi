-- Yalnızca ekleme yapar; mevcut satırlar silinmez, mevcut sütunlar değişmez.

-- AlterTable
ALTER TABLE "referanslar" ADD COLUMN "hizmetTurleri" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "anasayfada" BOOLEAN NOT NULL DEFAULT false;

-- Bugüne kadarki referansların hepsi "LED Ekran Referansları" olarak girildi:
-- LED ekran sayfasında görünmeye devam etsinler diye o hizmet türüyle işaretleniyor.
-- Sabitlenmiş olanlar ana sayfadaki referans alanında da gösteriliyor.
UPDATE "referanslar" SET "hizmetTurleri" = ARRAY['led-ekran']::TEXT[], "anasayfada" = "sabit";

-- CreateTable
CREATE TABLE "anasayfa_ayarlari" (
    "id" TEXT NOT NULL,
    "heroGorselUrl" TEXT,
    "heroBaslik" TEXT,
    "heroBaslikEng" TEXT,
    "heroBaslikGer" TEXT,
    "heroAciklama" TEXT,
    "heroAciklamaEng" TEXT,
    "heroAciklamaGer" TEXT,
    "ledGorselUrl" TEXT,
    "ledBaslik" TEXT,
    "ledBaslikEng" TEXT,
    "ledBaslikGer" TEXT,
    "ledMetin" TEXT,
    "ledMetinEng" TEXT,
    "ledMetinGer" TEXT,
    "ledGoster" BOOLEAN NOT NULL DEFAULT true,
    "referansGoster" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anasayfa_ayarlari_pkey" PRIMARY KEY ("id")
);

-- Diğer tablolarla aynı: Supabase'in herkese açık API'si üzerinden erişilemesin.
-- Uygulama veritabanına sunucudan (Prisma) bağlandığı için politika gerekmiyor.
ALTER TABLE "anasayfa_ayarlari" ENABLE ROW LEVEL SECURITY;
