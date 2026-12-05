import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Hero from "@/components/Hero";
import KiralamaCozumleri from "@/components/KiralamaCozumleri";
import KategoriVitrini from "@/components/KategoriVitrini";
import KiralamaAdimlari from "@/components/KiralamaAdimlari";
import TeklifCagrisi from "@/components/TeklifCagrisi";
import EskiMagazaBaglantisi from "@/components/EskiMagazaBaglantisi";
import { dilCoz } from "@/lib/i18n";
import { sayfaMetadata } from "@/lib/seo";
import { anasayfaAyariGetir, yerelMetin } from "@/lib/anasayfa-ayar";
import { LED_TURU } from "@/lib/hizmet-turleri";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  return dil ? sayfaMetadata("/", dil) : {};
}


export const dynamic = "force-dynamic";

// "Kiralama Çözümleri" kartlarına panelden görsel seçilmediyse, kartın konusuna
// uyan kategorilerdeki ilk ürün fotoğrafı kullanılıyor (kategori slug'ları sırayla denenir).
const COZUM_YEDEK_KATEGORILERI = [
  ["koltuk", "sandalye", "masa", "bar-taburesi"],
  ["mutfak-esyasi", "etkinlik-modulu"],
  ["sunum-sistemi"],
];

export default async function HomePage({ params }: { params: Promise<{ dil: string }> }) {
  const dil = dilCoz((await params).dil) ?? "tr";

  const [ayar, kategoriler, kategoriUrunleri, ledReferansi, ilkResim] = await Promise.all([
    anasayfaAyariGetir(),
    prisma.kategori.findMany({ orderBy: { sira: "asc" } }),
    // Kategori ve çözüm kartları için: kapak yoksa hangi ürün fotoğrafı kullanılacak
    prisma.urun.findMany({
      where: { aktif: true },
      select: {
        kategoriId: true,
        resimler: { orderBy: { sira: "asc" }, take: 1, select: { url: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    // "LED Ekran ve Sunum" kartının yedek görseli: ilk LED referansının kapağı
    prisma.referans.findFirst({
      where: { aktif: true, hizmetTurleri: { has: LED_TURU }, resimler: { some: {} } },
      orderBy: [{ sira: "asc" }, { tarih: "desc" }],
      select: { resimler: { orderBy: { sira: "asc" }, take: 1, select: { url: true } } },
    }),
    // Açılış görselinin yedeği: önce sabitlenen referansın, yoksa sıradaki referansın ilk fotoğrafı
    prisma.referansResim.findFirst({
      where: { referans: { aktif: true } },
      orderBy: [{ referans: { sabit: "desc" } }, { referans: { sira: "asc" } }, { sira: "asc" }],
      select: { url: true, altMetin: true },
    }),
  ]);

  /** Kategorideki (en yeni) fotoğraflı ürünün kapağı */
  const urunGorseli = (kategoriId: string) =>
    kategoriUrunleri.find((u) => u.kategoriId === kategoriId && u.resimler.length > 0)?.resimler[0].url ??
    null;

  const slugdanUrunGorseli = (sluglar: string[]) => {
    for (const slug of sluglar) {
      const kategori = kategoriler.find((k) => k.slug === slug);
      const gorsel = kategori ? urunGorseli(kategori.id) : null;
      if (gorsel) return gorsel;
    }
    return null;
  };

  const cozumKartlari = ayar.cozumKartlari.map((kart, i) => {
    const ledGorseli = i === 2 ? ledReferansi?.resimler[0]?.url ?? null : null;
    const yedekUrunGorseli = ledGorseli ? null : slugdanUrunGorseli(COZUM_YEDEK_KATEGORILERI[i] ?? []);

    return {
      baslik: yerelMetin(dil, kart.baslik, kart.baslikEng, kart.baslikGer),
      aciklama: yerelMetin(dil, kart.aciklama, kart.aciklamaEng, kart.aciklamaGer),
      gorselUrl: kart.gorselUrl ?? ledGorseli ?? yedekUrunGorseli,
      urunGorseli: !kart.gorselUrl && !ledGorseli && yedekUrunGorseli !== null,
    };
  });

  // Ürünü olmayan kategoriler de gösteriliyor: panelden eklenen kategori hemen vitrinde görülebilsin.
  // Gizlemek için panelde "ana sayfada göster" kapatılır.
  const kategoriKartlari = kategoriler
    .filter((k) => k.anasayfadaGoster)
    .map((k) => {
      const yedek = urunGorseli(k.id);
      return {
        id: k.id,
        ad: k.ad,
        adEng: k.adEng,
        adGer: k.adGer,
        slug: k.slug,
        kapakUrl: k.kapakUrl ?? yedek,
        urunGorseli: !k.kapakUrl && yedek !== null,
      };
    });

  return (
    <>
      <EskiMagazaBaglantisi />

      <Hero
        gorselUrl={ayar.heroGorselUrl ?? ilkResim?.url ?? null}
        gorselAlt={ayar.heroGorselUrl ? "" : ilkResim?.altMetin ?? ""}
        baslik={yerelMetin(dil, ayar.heroBaslik, ayar.heroBaslikEng, ayar.heroBaslikGer)}
        aciklama={yerelMetin(dil, ayar.heroAciklama, ayar.heroAciklamaEng, ayar.heroAciklamaGer)}
      />

      <KiralamaCozumleri kartlar={cozumKartlari} />

      <KiralamaAdimlari />

      <KategoriVitrini kategoriler={kategoriKartlari} />

      <TeklifCagrisi />
    </>
  );
}
