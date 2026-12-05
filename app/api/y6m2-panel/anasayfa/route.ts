import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import { ANASAYFA_AYAR_ID, anasayfaAyariOku } from "@/lib/anasayfa-ayar";

// Ana sayfa ayarlarını kaydet (tek satır: yoksa oluşturulur, varsa güncellenir)
export async function PUT(request: Request) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const sonuc = anasayfaAyariOku((await request.json().catch(() => null)) ?? {});
    if ("hata" in sonuc) return NextResponse.json({ hata: sonuc.hata }, { status: 400 });

    await prisma.anasayfaAyar.upsert({
      where: { id: ANASAYFA_AYAR_ID },
      create: { id: ANASAYFA_AYAR_ID, ...sonuc.veri },
      update: sonuc.veri,
    });

    // LED tanıtım görseli/metni LED Ekran sayfasında da kullanılıyor
    revalidatePath("/");
    revalidatePath("/led-ekran");

    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Ana sayfa ayarı kaydetme hatası:", hata);
    return NextResponse.json({ hata: "Ayarlar kaydedilemedi." }, { status: 500 });
  }
}
