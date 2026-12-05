-- Yalnızca yeni tablo ekler; mevcut tablolar ve veriler değişmez.

-- CreateTable
CREATE TABLE "yasal_metinler" (
    "anahtar" TEXT NOT NULL,
    "dil" TEXT NOT NULL,
    "icerik" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "yasal_metinler_pkey" PRIMARY KEY ("anahtar","dil")
);

-- Diğer tablolarla aynı: Supabase'in herkese açık API'si üzerinden erişilemesin.
-- Uygulama veritabanına sunucudan (Prisma) bağlandığı için politika gerekmiyor.
ALTER TABLE "yasal_metinler" ENABLE ROW LEVEL SECURITY;
