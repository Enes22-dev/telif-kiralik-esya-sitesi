-- Yalnızca yeni sütun ekler; mevcut satırlar ve veriler değişmez.
-- Ana sayfadaki "Kiralama Çözümleri" kartlarının (görsel, başlık, açıklama) panelden yönetimi için.

-- AlterTable
ALTER TABLE "anasayfa_ayarlari" ADD COLUMN "cozumKartlari" JSONB;
