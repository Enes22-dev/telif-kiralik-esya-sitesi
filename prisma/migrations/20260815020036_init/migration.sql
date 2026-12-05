-- CreateTable
CREATE TABLE "kategoriler" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "adEng" TEXT,
    "adGer" TEXT,
    "slug" TEXT NOT NULL,
    "ikon" TEXT NOT NULL,
    "sira" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kategoriler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urunler" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "aciklama" TEXT NOT NULL,
    "gunlukFiyat" DECIMAL(10,2) NOT NULL,
    "kiralanmaSayisi" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "metaBaslik" TEXT,
    "metaAciklama" TEXT,
    "kategoriId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "urunler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urun_resimleri" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "altMetin" TEXT NOT NULL,
    "sira" INTEGER NOT NULL DEFAULT 0,
    "urunId" TEXT NOT NULL,

    CONSTRAINT "urun_resimleri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referanslar" (
    "id" TEXT NOT NULL,
    "baslik" TEXT NOT NULL,
    "aciklama" TEXT NOT NULL,
    "resim" TEXT NOT NULL,
    "altMetin" TEXT NOT NULL,
    "sira" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "referanslar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kategoriler_slug_key" ON "kategoriler"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "urunler_slug_key" ON "urunler"("slug");

-- AddForeignKey
ALTER TABLE "urunler" ADD CONSTRAINT "urunler_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES "kategoriler"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urun_resimleri" ADD CONSTRAINT "urun_resimleri_urunId_fkey" FOREIGN KEY ("urunId") REFERENCES "urunler"("id") ON DELETE CASCADE ON UPDATE CASCADE;
