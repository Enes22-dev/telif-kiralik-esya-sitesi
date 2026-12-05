-- Yalnızca yeni tablo ekler; mevcut tablolar ve veriler değişmez.

-- CreateTable
CREATE TABLE "admin_oturumlari" (
    "id" TEXT NOT NULL,
    "sonGecerlilik" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_oturumlari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kullanilmis_kodlar" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kullanilmis_kodlar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admin_oturumlari_sonGecerlilik_idx" ON "admin_oturumlari"("sonGecerlilik");

-- Diğer tablolarla aynı: Supabase'in herkese açık API'si üzerinden erişilemesin.
-- Uygulama veritabanına sunucudan (Prisma, tablo sahibi) bağlandığı için politika gerekmiyor.
ALTER TABLE "admin_oturumlari" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "kullanilmis_kodlar" ENABLE ROW LEVEL SECURITY;

-- Prisma'nın kendi migration tablosu da API'ye kapalı olsun (Supabase güvenlik uyarısı).
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
