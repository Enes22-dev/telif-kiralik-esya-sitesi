import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import { referansVerisiOku, SABIT_SINIRI, ANASAYFA_REFERANS_SINIRI } from "@/lib/referans-dogrula";

// Referanslar ana sayfada, /referanslar'da ve LED Ekran sayfasında gösteriliyor
function referansSayfalariniTazele() {
  revalidatePath("/");
  revalidatePath("/referanslar");
  revalidatePath("/led-ekran");
}


// Referans güncelle
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const { id } = await params;
    const sonuc = referansVerisiOku((await request.json().catch(() => null)) ?? {});
    if ("hata" in sonuc) return NextResponse.json({ hata: sonuc.hata }, { status: 400 });

    const mevcut = await prisma.referans.findUnique({ where: { id }, select: { id: true } });
    if (!mevcut) return NextResponse.json({ hata: "Referans bulunamadı." }, { status: 404 });

    // Sınır, bu kaydın kendisi sayılmadan kontrol ediliyor
    if (
      sonuc.veri.sabit &&
      (await prisma.referans.count({ where: { sabit: true, id: { not: id } } })) >= SABIT_SINIRI
    ) {
      return NextResponse.json(
        { hata: `En fazla ${SABIT_SINIRI} referans sabitlenebilir.` },
        { status: 400 }
      );
    }

    if (
      sonuc.veri.anasayfada &&
      (await prisma.referans.count({ where: { anasayfada: true, id: { not: id } } })) >= ANASAYFA_REFERANS_SINIRI
    ) {
      return NextResponse.json(
        { hata: `Ana sayfada en fazla ${ANASAYFA_REFERANS_SINIRI} referans gösterilebilir.` },
        { status: 400 }
      );
    }

    // Resimleri tek tek eşleştirmek yerine baştan yazıyoruz; sıralama da böylece korunuyor
    await prisma.$transaction([
      prisma.referansResim.deleteMany({ where: { referansId: id } }),
      prisma.referans.update({
        where: { id },
        data: {
          ...sonuc.veri,
          resimler: {
            create: sonuc.resimler.map((url, i) => ({
              url,
              altMetin: `${sonuc.veri.baslik} - (Telif)-Kiralik-Eşya-Sitesi referansı`,
              sira: i,
            })),
          },
        },
      }),
    ]);

    referansSayfalariniTazele();

    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Referans güncelleme hatası:", hata);
    return NextResponse.json({ hata: "Referans güncellenemedi." }, { status: 500 });
  }
}

// Referans sil
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const { id } = await params;

    const mevcut = await prisma.referans.findUnique({ where: { id }, select: { id: true } });
    if (!mevcut) return NextResponse.json({ hata: "Referans bulunamadı." }, { status: 404 });

    // Resimler onDelete: Cascade ile birlikte siliniyor
    await prisma.referans.delete({ where: { id } });

    referansSayfalariniTazele();

    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Referans silme hatası:", hata);
    return NextResponse.json({ hata: "Referans silinemedi." }, { status: 500 });
  }
}
