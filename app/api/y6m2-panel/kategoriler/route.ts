import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import { kategoriVerisiOku } from "@/lib/kategori-dogrula";
import { slugOlustur } from "@/lib/panel-dogrula";

// Yeni kategori ekle
export async function POST(request: Request) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const sonuc = kategoriVerisiOku((await request.json().catch(() => null)) ?? {});
    if ("hata" in sonuc) return NextResponse.json({ hata: sonuc.hata }, { status: 400 });

    // Slug benzersiz olmalı - aynı isimde kategori varsa sonuna sayı ekliyoruz
    const temelSlug = slugOlustur(sonuc.veri.ad) || "kategori";
    let slug = temelSlug;
    let sayac = 1;
    while (await prisma.kategori.findUnique({ where: { slug } })) {
      slug = `${temelSlug}-${sayac++}`;
    }

    // `ikon` eski tasarımdan kalan zorunlu sütun; yeni kategoriler genel ikonla açılıyor
    const kategori = await prisma.kategori.create({
      data: { ...sonuc.veri, slug, ikon: "Package" },
    });

    revalidatePath("/");
    return NextResponse.json({ basarili: true, id: kategori.id });
  } catch (hata) {
    console.error("Kategori ekleme hatası:", hata);
    return NextResponse.json({ hata: "Kategori eklenemedi." }, { status: 500 });
  }
}
