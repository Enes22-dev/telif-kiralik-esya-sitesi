import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import type { YasalAnahtar } from "@/lib/yasal-metinler";
import { YASAL_YOLLAR, dilMi, yasalAnahtarMi, yasalMetinOku } from "@/lib/yasal-metin-veri";

function sayfayiYenile(anahtar: YasalAnahtar) {
  // Türkçe adresler de proxy ile /[dil] ağacına yönleniyor; tüm diller tek seferde yenileniyor
  revalidatePath(`/(site)/[dil]${YASAL_YOLLAR[anahtar]}`, "page");
}

// Yasal metni kaydet (sayfa + dil başına tek kayıt: yoksa oluşturulur, varsa güncellenir)
export async function PUT(request: Request) {
  try {
    if (!(await oturumGecerliMi(request))) {
      return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
    }

    const { anahtar, dil, metin } = (await request.json().catch(() => null)) ?? {};
    if (!yasalAnahtarMi(anahtar) || !dilMi(dil)) {
      return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
    }

    const sonuc = yasalMetinOku(metin);
    if ("hata" in sonuc) return NextResponse.json({ hata: sonuc.hata }, { status: 400 });

    await prisma.yasalMetinKaydi.upsert({
      where: { anahtar_dil: { anahtar, dil } },
      create: { anahtar, dil, icerik: sonuc.metin },
      update: { icerik: sonuc.metin },
    });

    sayfayiYenile(anahtar);
    return NextResponse.json({ basarili: true, metin: sonuc.metin });
  } catch (hata) {
    console.error("Yasal metin kaydetme hatası:", hata);
    return NextResponse.json({ hata: "Metin kaydedilemedi." }, { status: 500 });
  }
}

// Panelden yapılan değişikliği sil: sayfa varsayılan metne döner
export async function DELETE(request: Request) {
  try {
    if (!(await oturumGecerliMi(request))) {
      return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
    }

    const { anahtar, dil } = (await request.json().catch(() => null)) ?? {};
    if (!yasalAnahtarMi(anahtar) || !dilMi(dil)) {
      return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
    }

    await prisma.yasalMetinKaydi.deleteMany({ where: { anahtar, dil } });

    sayfayiYenile(anahtar);
    return NextResponse.json({ basarili: true });
  } catch (hata) {
    console.error("Yasal metin sıfırlama hatası:", hata);
    return NextResponse.json({ hata: "Metin sıfırlanamadı." }, { status: 500 });
  }
}
