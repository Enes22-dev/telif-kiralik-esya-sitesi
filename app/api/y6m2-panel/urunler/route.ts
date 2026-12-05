import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import { resimListesiOku, slugOlustur, urunCevirileriOku, urunResimAltMetni } from "@/lib/panel-dogrula";

// Ürün listele
export async function GET(request: Request) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const urunler = await prisma.urun.findMany({
      include: { kategori: true, resimler: { orderBy: { sira: "asc" } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      urunler.map((u) => ({
        id: u.id,
        ad: u.ad,
        adEng: u.adEng,
        adGer: u.adGer,
        slug: u.slug,
        aciklama: u.aciklama,
        aciklamaEng: u.aciklamaEng,
        aciklamaGer: u.aciklamaGer,
        gunlukFiyat: u.gunlukFiyat.toString(),
        aktif: u.aktif,
        oneCikan: u.oneCikan,
        kategoriId: u.kategoriId,
        kategoriAd: u.kategori.ad,
        resimler: u.resimler.map((r) => r.url),
      }))
    );
  } catch (hata) {
    console.error("Ürün listeleme hatası:", hata);
    return NextResponse.json({ hata: "Ürünler getirilemedi." }, { status: 500 });
  }
}

// Yeni ürün ekle
export async function POST(request: Request) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const govde = (await request.json().catch(() => null)) ?? {};
    const { ad, aciklama, gunlukFiyat, kategoriId, resimler, oneCikan } = govde;

    // Tür kontrolü: JSON'da metin yerine nesne/dizi gelirse Prisma'ya ulaşmasın
    if (typeof ad !== "string" || typeof aciklama !== "string" || typeof kategoriId !== "string") {
      return NextResponse.json({ hata: "Ad, açıklama ve kategori zorunludur." }, { status: 400 });
    }

    if (!ad.trim() || !aciklama.trim() || !kategoriId) {
      return NextResponse.json({ hata: "Ad, açıklama ve kategori zorunludur." }, { status: 400 });
    }

    if (ad.length > 200 || aciklama.length > 5000) {
      return NextResponse.json({ hata: "Ad veya açıklama çok uzun." }, { status: 400 });
    }

    const ceviriler = urunCevirileriOku(govde);
    if (!ceviriler) {
      return NextResponse.json({ hata: "Çeviri metinleri geçersiz veya çok uzun." }, { status: 400 });
    }

    const fiyat = parseFloat(gunlukFiyat);
    if (!Number.isFinite(fiyat) || fiyat < 0) {
      return NextResponse.json({ hata: "Geçerli bir fiyat girin." }, { status: 400 });
    }

    const resimListesi = resimListesiOku(resimler ?? []);
    if (!resimListesi) {
      return NextResponse.json({ hata: "Geçersiz resim adresi." }, { status: 400 });
    }

    if (!(await prisma.kategori.findUnique({ where: { id: kategoriId }, select: { id: true } }))) {
      return NextResponse.json({ hata: "Kategori bulunamadı." }, { status: 400 });
    }

    // Slug benzersiz olmalı - aynı isimde ürün varsa sonuna sayı ekliyoruz
    const temelSlug = slugOlustur(ad) || "urun";
    let slug = temelSlug;
    let sayac = 1;
    while (await prisma.urun.findUnique({ where: { slug } })) {
      slug = `${temelSlug}-${sayac++}`;
    }

    const urun = await prisma.urun.create({
      data: {
        ad: ad.trim(),
        slug,
        aciklama: aciklama.trim(),
        ...ceviriler,
        gunlukFiyat: fiyat,
        kategoriId,
        oneCikan: oneCikan === true,
        metaBaslik: `${ad.trim()} | (Telif)-Kiralik-Eşya-Sitesi`,
        metaAciklama: aciklama.trim().slice(0, 160),
        resimler: {
          create: resimListesi.map((url, i) => ({
            url,
            altMetin: urunResimAltMetni(ad.trim(), i),
            sira: i,
          })),
        },
      },
    });

    // Ana sayfa dinamik olsa da istemci router cache'i eski içeriği gösterebiliyor;
    // bu olmadan yeni ürün mağazada hemen görünmüyor.
    revalidatePath("/");

    return NextResponse.json({ basarili: true, urun });
  } catch (hata) {
    console.error("Ürün ekleme hatası:", hata);
    return NextResponse.json({ hata: "Ürün eklenemedi." }, { status: 500 });
  }
}
