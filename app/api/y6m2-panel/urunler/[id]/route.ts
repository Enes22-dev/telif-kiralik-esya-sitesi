import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import { resimListesiOku, urunCevirileriOku, urunResimAltMetni } from "@/lib/panel-dogrula";

// Ürün güncelle
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const { id } = await params;
    const govde = (await request.json().catch(() => null)) ?? {};
    const { ad, aciklama, gunlukFiyat, kategoriId, aktif, oneCikan, resimler } = govde;

    // Güncellemeden ÖNCE kontrol ediliyor ki hata durumunda kayıt yarım değişmesin.
    const resimListesi = resimler === undefined ? undefined : resimListesiOku(resimler);
    if (resimListesi === null) {
      return NextResponse.json({ hata: "Geçersiz resim adresi." }, { status: 400 });
    }

    // Tür kontrolü: JSON'da metin yerine nesne/dizi gelirse Prisma'ya ulaşmasın
    if (
      [ad, aciklama, kategoriId].some((d) => d !== undefined && d !== null && typeof d !== "string")
    ) {
      return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
    }

    if ((ad?.length ?? 0) > 200 || (aciklama?.length ?? 0) > 5000) {
      return NextResponse.json({ hata: "Ad veya açıklama çok uzun." }, { status: 400 });
    }

    const ceviriler = urunCevirileriOku(govde);
    if (!ceviriler) {
      return NextResponse.json({ hata: "Çeviri metinleri geçersiz veya çok uzun." }, { status: 400 });
    }

    const mevcut = await prisma.urun.findUnique({ where: { id }, select: { ad: true } });
    if (!mevcut) return NextResponse.json({ hata: "Ürün bulunamadı." }, { status: 404 });

    const veri: Record<string, unknown> = { ...ceviriler };
    if (ad?.trim()) veri.ad = ad.trim();
    if (aciklama?.trim()) veri.aciklama = aciklama.trim();
    if (typeof aktif === "boolean") veri.aktif = aktif;
    if (typeof oneCikan === "boolean") veri.oneCikan = oneCikan;

    if (kategoriId) {
      if (!(await prisma.kategori.findUnique({ where: { id: kategoriId }, select: { id: true } }))) {
        return NextResponse.json({ hata: "Kategori bulunamadı." }, { status: 400 });
      }
      veri.kategoriId = kategoriId;
    }

    if (gunlukFiyat !== undefined) {
      const fiyat = parseFloat(gunlukFiyat);
      if (!Number.isFinite(fiyat) || fiyat < 0) {
        return NextResponse.json({ hata: "Geçerli bir fiyat girin." }, { status: 400 });
      }
      veri.gunlukFiyat = fiyat;
    }

    const urunAdi = typeof veri.ad === "string" ? veri.ad : mevcut.ad;

    // Resim listesi gönderildiyse baştan yazılıyor; sıralama da böylece korunuyor.
    // Tek transaction: silme başarılı olup ekleme yarıda kalırsa ürün resimsiz kalmasın.
    await prisma.$transaction([
      ...(resimListesi ? [prisma.urunResim.deleteMany({ where: { urunId: id } })] : []),
      prisma.urun.update({
        where: { id },
        data: {
          ...veri,
          ...(resimListesi && {
            resimler: {
              create: resimListesi.map((url, i) => ({
                url,
                altMetin: urunResimAltMetni(urunAdi, i),
                sira: i,
              })),
            },
          }),
        },
      }),
    ]);

    revalidatePath("/");
    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Ürün güncelleme hatası:", hata);
    return NextResponse.json({ hata: "Ürün güncellenemedi." }, { status: 500 });
  }
}

// Ürün sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const { id } = await params;
    // resimler onDelete: Cascade ile otomatik siliniyor (schema.prisma'da tanımlı)
    await prisma.urun.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Ürün silme hatası:", hata);
    return NextResponse.json({ hata: "Ürün silinemedi." }, { status: 500 });
  }
}
