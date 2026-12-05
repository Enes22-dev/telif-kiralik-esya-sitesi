-- CreateEnum
CREATE TYPE "SiparisDurumu" AS ENUM ('BEKLIYOR', 'ONAYLANDI', 'REDDEDILDI');

-- CreateTable
CREATE TABLE "siparisler" (
    "id" TEXT NOT NULL,
    "adSoyad" TEXT NOT NULL,
    "telefon" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "adres" TEXT NOT NULL,
    "not" TEXT,
    "kurulumTarihi" DATE NOT NULL,
    "teslimTarihi" DATE NOT NULL,
    "gunSayisi" INTEGER NOT NULL,
    "gunlukToplamEur" DECIMAL(10,2) NOT NULL,
    "genelToplamEur" DECIMAL(10,2) NOT NULL,
    "paraBirimi" TEXT NOT NULL DEFAULT 'EUR',
    "kurEurTry" DECIMAL(12,4),
    "genelToplamTry" DECIMAL(14,2),
    "dil" TEXT NOT NULL DEFAULT 'tr',
    "durum" "SiparisDurumu" NOT NULL DEFAULT 'BEKLIYOR',
    "kararTarihi" TIMESTAMP(3),
    "ipOzeti" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siparisler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siparis_urunleri" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "adet" INTEGER NOT NULL,
    "birimFiyatEur" DECIMAL(10,2) NOT NULL,
    "siparisId" TEXT NOT NULL,

    CONSTRAINT "siparis_urunleri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referanslar" (
    "id" TEXT NOT NULL,
    "baslik" TEXT NOT NULL,
    "baslikEng" TEXT,
    "baslikGer" TEXT,
    "metin" TEXT NOT NULL,
    "metinEng" TEXT,
    "metinGer" TEXT,
    "tarih" DATE NOT NULL,
    "sira" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referanslar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referans_resimleri" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "altMetin" TEXT NOT NULL,
    "sira" INTEGER NOT NULL DEFAULT 0,
    "referansId" TEXT NOT NULL,

    CONSTRAINT "referans_resimleri_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "siparisler_durum_createdAt_idx" ON "siparisler"("durum", "createdAt");

-- CreateIndex
CREATE INDEX "referanslar_aktif_sira_idx" ON "referanslar"("aktif", "sira");

-- AddForeignKey
ALTER TABLE "siparis_urunleri" ADD CONSTRAINT "siparis_urunleri_siparisId_fkey" FOREIGN KEY ("siparisId") REFERENCES "siparisler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referans_resimleri" ADD CONSTRAINT "referans_resimleri_referansId_fkey" FOREIGN KEY ("referansId") REFERENCES "referanslar"("id") ON DELETE CASCADE ON UPDATE CASCADE;
