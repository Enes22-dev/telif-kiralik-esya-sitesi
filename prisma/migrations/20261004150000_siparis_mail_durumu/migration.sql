-- Yeni sütunlar ekler. Mevcut siparişlerin e-postaları zaten gönderilmiş sayılıyor
-- (aşağıdaki UPDATE), böylece yeniden deneme eski siparişler için mail atmıyor.

-- AlterTable
ALTER TABLE "siparisler" ADD COLUMN "istekAnahtari" TEXT,
ADD COLUMN "sahipMailiTarihi" TIMESTAMP(3),
ADD COLUMN "musteriMailiTarihi" TIMESTAMP(3),
ADD COLUMN "mailDenemeSayisi" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "sonMailDenemesi" TIMESTAMP(3),
ADD COLUMN "sonMailHatasi" TEXT,
ADD COLUMN "mailKilidi" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "siparisler_istekAnahtari_key" ON "siparisler"("istekAnahtari");

-- Mevcut siparişler: mailler gönderilmiş kabul ediliyor
UPDATE "siparisler" SET "sahipMailiTarihi" = "createdAt", "musteriMailiTarihi" = "createdAt";
