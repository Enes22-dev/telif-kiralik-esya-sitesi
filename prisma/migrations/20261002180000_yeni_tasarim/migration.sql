-- Yalnızca yeni sütun ekler; mevcut satırlar ve veriler değişmez.

-- AlterTable
ALTER TABLE "kategoriler" ADD COLUMN "kapakUrl" TEXT,
ADD COLUMN "anasayfadaGoster" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "urunler" ADD COLUMN "oneCikan" BOOLEAN NOT NULL DEFAULT false;
