-- Yalnızca yeni sütun ekler; mevcut satırlar ve veriler değişmez.
-- true ise referans yalnızca LED Ekran sayfasında gösterilir, /referanslar listesinde çıkmaz.

-- AlterTable
ALTER TABLE "referanslar" ADD COLUMN "sadeceLed" BOOLEAN NOT NULL DEFAULT false;
