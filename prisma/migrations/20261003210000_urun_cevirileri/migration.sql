-- Yalnızca yeni sütun ekler; mevcut satırlar ve veriler değişmez.

-- AlterTable
ALTER TABLE "urunler" ADD COLUMN "adEng" TEXT,
ADD COLUMN "adGer" TEXT,
ADD COLUMN "aciklamaEng" TEXT,
ADD COLUMN "aciklamaGer" TEXT;
