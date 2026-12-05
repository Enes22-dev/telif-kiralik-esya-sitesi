-- CreateTable
CREATE TABLE "giris_denemeleri" (
    "id" TEXT NOT NULL,
    "anahtar" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "giris_denemeleri_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "giris_denemeleri_anahtar_createdAt_idx" ON "giris_denemeleri"("anahtar", "createdAt");

-- Derinlemesine savunma: Supabase tabloları REST API (anon/authenticated) üzerinden
-- de sunabiliyor. Uygulama tablo sahibi "postgres" rolüyle bağlandığı için RLS'ten
-- etkilenmiyor; politika tanımlanmadığından diğer roller hiçbir satırı göremiyor.
ALTER TABLE "kategoriler" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "urunler" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "urun_resimleri" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "siparisler" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "siparis_urunleri" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "referanslar" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "referans_resimleri" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "giris_denemeleri" ENABLE ROW LEVEL SECURITY;
