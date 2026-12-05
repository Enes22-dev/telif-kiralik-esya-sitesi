import { NextResponse } from "next/server";
import { storageIstemcisi, BUCKET } from "@/lib/supabase-storage";
import { oturumGecerliMi } from "@/lib/panel-yetki";
import {
  KAPAK_GENISLIK,
  KAPAK_YUKSEKLIK,
  KAPAK_MAKS_BOYUT,
  KAPAK_TIPI,
  KAPAK_KLASORU,
  KAPAK_KURALI,
  webpBoyutu,
} from "@/lib/kategori-kapak";

const IZINLI_TIPLER = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAKS_BOYUT = 5 * 1024 * 1024; // 5 MB

const UZANTILAR: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

/**
 * `dosya.type` tarayıcının beyanı, istemci bunu serbestçe yazabilir. Dosyanın
 * gerçekten beyan edilen resim türü olduğunu ilk baytlarından (imza) doğruluyoruz;
 * böylece "image/png" etiketli bir HTML/SVG/çalıştırılabilir dosya yüklenemiyor.
 */
function imzaUyuyor(b: Uint8Array, tip: string): boolean {
  const ascii = (bas: number, bit: number) => String.fromCharCode(...b.subarray(bas, bit));
  switch (tip) {
    case "image/jpeg":
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "image/png":
      return b[0] === 0x89 && ascii(1, 4) === "PNG";
    case "image/gif":
      return ascii(0, 4) === "GIF8";
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "image/avif":
      return ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12));
    default:
      return false;
  }
}

/** Ürün resmi yükler ve herkese açık URL'sini döndürür. Middleware ile korunuyor. */
export async function POST(request: Request) {
  try {
    if (!(await oturumGecerliMi(request))) {
      return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
    }

    const supabase = storageIstemcisi();
    if (!supabase) {
      console.error("Eksik ortam değişkeni: SUPABASE_URL veya SUPABASE_SERVICE_ROLE_KEY.");
      return NextResponse.json(
        { hata: "Resim yükleme yapılandırılmamış. .env dosyasına Supabase anahtarlarını ekleyin." },
        { status: 500 }
      );
    }

    const formVerisi = await request.formData();
    const dosya = formVerisi.get("dosya");

    if (!(dosya instanceof File)) {
      return NextResponse.json({ hata: "Dosya bulunamadı." }, { status: 400 });
    }

    // Kategori kapakları için kurallar daha sıkı: yalnızca WebP, en fazla 2 MB, tam 800×600
    const kategoriKapagi = formVerisi.get("tur") === "kategori";

    if (kategoriKapagi ? dosya.type !== KAPAK_TIPI : !IZINLI_TIPLER.includes(dosya.type)) {
      return NextResponse.json(
        { hata: kategoriKapagi ? KAPAK_KURALI : "Sadece JPG, PNG, WEBP, AVIF veya GIF yükleyebilirsiniz." },
        { status: 400 }
      );
    }

    if (dosya.size > (kategoriKapagi ? KAPAK_MAKS_BOYUT : MAKS_BOYUT)) {
      return NextResponse.json(
        { hata: kategoriKapagi ? KAPAK_KURALI : "Dosya boyutu en fazla 5 MB olabilir." },
        { status: 400 }
      );
    }

    const icerik = new Uint8Array(await dosya.arrayBuffer());
    if (!imzaUyuyor(icerik, dosya.type)) {
      return NextResponse.json({ hata: "Dosya içeriği geçerli bir resim değil." }, { status: 400 });
    }

    if (kategoriKapagi) {
      // Boyut, tarayıcının beyanından değil dosyanın kendi başlığından okunuyor
      const boyut = webpBoyutu(icerik);
      if (!boyut || boyut.genislik !== KAPAK_GENISLIK || boyut.yukseklik !== KAPAK_YUKSEKLIK) {
        return NextResponse.json(
          {
            hata: boyut
              ? `${KAPAK_KURALI} Yüklenen görsel ${boyut.genislik}×${boyut.yukseklik}.`
              : KAPAK_KURALI,
          },
          { status: 400 }
        );
      }
    }

    // Dosya adını kullanıcıdan almıyoruz - path traversal ve çakışma riskini tamamen ortadan kaldırıyor
    const uzanti = UZANTILAR[dosya.type] ?? "jpg";
    const yol = `${kategoriKapagi ? KAPAK_KLASORU : "urunler"}/${crypto.randomUUID()}.${uzanti}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(yol, icerik, {
        contentType: dosya.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      console.error("Supabase yükleme hatası:", error);
      const bucketYok = /bucket not found/i.test(error.message);
      return NextResponse.json(
        {
          hata: bucketYok
            ? `Supabase'de "${BUCKET}" adlı bucket yok. Storage bölümünden public olarak oluşturun.`
            : "Resim yüklenemedi.",
        },
        { status: 502 }
      );
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(yol);

    return NextResponse.json({ basarili: true, url: data.publicUrl });
  } catch (hata) {
    console.error("Resim yükleme hatası:", hata);
    return NextResponse.json({ hata: "Resim yüklenemedi." }, { status: 500 });
  }
}
