import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import { kategoriVerisiOku } from "@/lib/kategori-dogrula";

// Kategori güncelle. Slug bilerek değişmiyor: ürün ilişkileri ve mağaza filtresi ona bağlı.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const { id } = await params;
    const sonuc = kategoriVerisiOku((await request.json().catch(() => null)) ?? {});
    if ("hata" in sonuc) return NextResponse.json({ hata: sonuc.hata }, { status: 400 });

    const mevcut = await prisma.kategori.findUnique({ where: { id }, select: { id: true } });
    if (!mevcut) return NextResponse.json({ hata: "Kategori bulunamadı." }, { status: 404 });

    await prisma.kategori.update({ where: { id }, data: sonuc.veri });

    revalidatePath("/");
    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Kategori güncelleme hatası:", hata);
    return NextResponse.json({ hata: "Kategori güncellenemedi." }, { status: 500 });
  }
}

// Kategori sil. Ürünler kategoriye zorunlu bağlı olduğundan yalnızca boş kategori silinebiliyor;
// ürünü olan kategoride önce ürünler başka kategoriye taşınmalı veya silinmeli.
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await oturumGecerliMi(request))) {
      return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
    }
    const { id } = await params;

    // Kontrol ve silme tek sorguda: arada kategoriye ürün eklenirse silinmez
    const { count } = await prisma.kategori.deleteMany({ where: { id, urunler: { none: {} } } });

    if (count === 0) {
      const mevcut = await prisma.kategori.findUnique({
        where: { id },
        select: { _count: { select: { urunler: true } } },
      });
      if (!mevcut) return NextResponse.json({ hata: "Kategori bulunamadı." }, { status: 404 });
      return NextResponse.json(
        {
          hata: `Bu kategoride ${mevcut._count.urunler} ürün var. Önce ürünleri başka bir kategoriye taşıyın veya silin.`,
        },
        { status: 409 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Kategori silme hatası:", hata);
    return NextResponse.json({ hata: "Kategori silinemedi." }, { status: 500 });
  }
}
