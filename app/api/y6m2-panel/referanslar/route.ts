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


// Referansları listele
export async function GET(request: Request) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const referanslar = await prisma.referans.findMany({
      include: { resimler: { orderBy: { sira: "asc" } } },
      orderBy: [{ sira: "asc" }, { tarih: "desc" }],
    });

    return NextResponse.json(
      referanslar.map((r) => ({
        id: r.id,
        baslik: r.baslik,
        baslikEng: r.baslikEng,
        baslikGer: r.baslikGer,
        metin: r.metin,
        metinEng: r.metinEng,
        metinGer: r.metinGer,
        tarih: r.tarih.toISOString().slice(0, 10),
        sira: r.sira,
        aktif: r.aktif,
        sabit: r.sabit,
        anasayfada: r.anasayfada,
        sadeceLed: r.sadeceLed,
        hizmetTurleri: r.hizmetTurleri,
        resimler: r.resimler.map((resim) => resim.url),
      }))
    );
  } catch (hata) {
    console.error("Referans listeleme hatası:", hata);
    return NextResponse.json({ hata: "Referanslar getirilemedi." }, { status: 500 });
  }
}

// Yeni referans ekle
export async function POST(request: Request) {
  try {

  if (!(await oturumGecerliMi(request))) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }
    const sonuc = referansVerisiOku((await request.json().catch(() => null)) ?? {});
    if ("hata" in sonuc) return NextResponse.json({ hata: sonuc.hata }, { status: 400 });

    if (sonuc.veri.sabit && (await prisma.referans.count({ where: { sabit: true } })) >= SABIT_SINIRI) {
      return NextResponse.json(
        { hata: `En fazla ${SABIT_SINIRI} referans sabitlenebilir.` },
        { status: 400 }
      );
    }

    if (
      sonuc.veri.anasayfada &&
      (await prisma.referans.count({ where: { anasayfada: true } })) >= ANASAYFA_REFERANS_SINIRI
    ) {
      return NextResponse.json(
        { hata: `Ana sayfada en fazla ${ANASAYFA_REFERANS_SINIRI} referans gösterilebilir.` },
        { status: 400 }
      );
    }

    const referans = await prisma.referans.create({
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
    });

    referansSayfalariniTazele();

    return NextResponse.json({ basarili: true, referans: { id: referans.id } });
  } catch (hata) {
    console.error("Referans ekleme hatası:", hata);
    return NextResponse.json({ hata: "Referans eklenemedi." }, { status: 500 });
  }
}
