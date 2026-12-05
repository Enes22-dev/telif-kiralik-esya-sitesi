"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X, Minus, Plus, Check, ArrowRight, SlidersHorizontal, PackageSearch } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useLanguage } from "@/lib/language-context";
import { usePara } from "@/lib/para-context";
import UrunKarti, { type UrunItem } from "./UrunKarti";

type KategoriItem = {
  id: string;
  ad: string;
  adEng: string | null;
  adGer: string | null;
  slug: string;
};

const SIRALAMALAR = ["onerilen", "fiyat-artan", "fiyat-azalan", "ad"] as const;
type Siralama = (typeof SIRALAMALAR)[number];

const ARAMA_SINIRI = 80;

/**
 * Kiralık ekipman kataloğu. Kategori, arama ve sıralama adres çubuğunda
 * tutuluyor (?kategori=...&q=...&sirala=...): sayfa yenilendiğinde ve
 * geri/ileri gezinmede aynı sonuçlar geliyor, bağlantı paylaşılabiliyor.
 */
export default function MagazaSayfasi({
  urunler,
  kategoriler,
}: {
  urunler: UrunItem[];
  kategoriler: KategoriItem[];
}) {
  const { sepeteEkle } = useCart();
  const { dil, t, yol } = useLanguage();
  const { fiyat } = usePara();
  const parametreler = useSearchParams();

  const [secilenUrun, setSecilenUrun] = useState<UrunItem | null>(null);
  const [detayAdet, setDetayAdet] = useState(1);
  const [bildirim, setBildirim] = useState<string | null>(null);
  const [filtreAcik, setFiltreAcik] = useState(false);

  // Adresten gelen değerler güvenilmez girdi: yalnızca bilinen kategori ve
  // sıralama anahtarları kabul ediliyor, gerisi "tümü"/"önerilen" sayılıyor.
  const kategoriParametresi = parametreler.get("kategori") ?? "";
  const aktifKategori = kategoriler.some((k) => k.slug === kategoriParametresi) ? kategoriParametresi : "";
  const arama = (parametreler.get("q") ?? "").slice(0, ARAMA_SINIRI);
  const siraParametresi = parametreler.get("sirala") as Siralama | null;
  const siralama: Siralama =
    siraParametresi && SIRALAMALAR.includes(siraParametresi) ? siraParametresi : "onerilen";

  /**
   * Adresi günceller. Kategori değişimi geçmişe yeni kayıt ekler (geri tuşu bir
   * önceki kategoriye döner); arama ve sıralama mevcut kaydın üzerine yazar.
   */
  const adresiGuncelle = (degisim: Record<string, string>, gecmiseEkle: boolean) => {
    const yeni = new URLSearchParams(window.location.search);
    for (const [anahtar, deger] of Object.entries(degisim)) {
      if (deger) yeni.set(anahtar, deger);
      else yeni.delete(anahtar);
    }
    const sorgu = yeni.toString();
    const adres = `${window.location.pathname}${sorgu ? `?${sorgu}` : ""}`;
    if (gecmiseEkle) window.history.pushState(null, "", adres);
    else window.history.replaceState(null, "", adres);
  };

  const kategoriSec = (slug: string) => {
    adresiGuncelle({ kategori: slug }, true);
    setFiltreAcik(false);
  };

  const filtreleriTemizle = () => adresiGuncelle({ kategori: "", q: "" }, true);

  // Seçili dile göre ad döndürür, çeviri yoksa Türkçeye düşer
  const cevir = (tr: string, eng: string | null, ger: string | null) =>
    dil === "eng" ? eng ?? tr : dil === "ger" ? ger ?? tr : tr;

  const kategoriAdi = (k: KategoriItem) => cevir(k.ad, k.adEng, k.adGer);
  const urunKategoriAdi = (u: UrunItem) => cevir(u.kategoriAd, u.kategoriAdEng, u.kategoriAdGer);

  // Boş kategoriler de listede: panelden eklenen kategori ürün eklenmeden görülebilsin
  const filtreKategorileri = useMemo(() => {
    const sayilar = new Map<string, number>();
    for (const urun of urunler) sayilar.set(urun.kategoriSlug, (sayilar.get(urun.kategoriSlug) ?? 0) + 1);
    return kategoriler.map((k) => ({ ...k, urunSayisi: sayilar.get(k.slug) ?? 0 }));
  }, [kategoriler, urunler]);

  // Arama, filtre ve sıralama aynı liste üzerinde sırayla uygulanıyor.
  // Arama: ürün adı, açıklama VE kategori adında (üç dilde de), büyük/küçük harf duyarsız
  const sonuclar = useMemo(() => {
    const q = arama.toLowerCase().trim();
    const filtreli = urunler.filter((urun) => {
      const kategoriUyuyor = !aktifKategori || urun.kategoriSlug === aktifKategori;
      const aramaUyuyor =
        q === "" ||
        urun.ad.toLowerCase().includes(q) ||
        urun.aciklama.toLowerCase().includes(q) ||
        [urun.kategoriAd, urun.kategoriAdEng, urun.kategoriAdGer].some((ad) => ad?.toLowerCase().includes(q));
      return kategoriUyuyor && aramaUyuyor;
    });

    const fiyatOf = (u: UrunItem) => parseFloat(u.gunlukFiyat);
    switch (siralama) {
      case "fiyat-artan":
        return filtreli.sort((a, b) => fiyatOf(a) - fiyatOf(b));
      case "fiyat-azalan":
        return filtreli.sort((a, b) => fiyatOf(b) - fiyatOf(a));
      case "ad":
        return filtreli.sort((a, b) => a.ad.localeCompare(b.ad, dil === "tr" ? "tr" : undefined));
      default:
        // Önerilen: panelde öne çıkarılanlar başta, gerisi sunucudan geldiği gibi (en yeni önce)
        return filtreli.sort((a, b) => Number(b.oneCikan ?? false) - Number(a.oneCikan ?? false));
    }
  }, [urunler, aktifKategori, arama, siralama, dil]);

  // Açık paneller Esc ile kapanabilsin
  useEffect(() => {
    if (!filtreAcik && !secilenUrun) return;
    const tus = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setFiltreAcik(false);
      setSecilenUrun(null);
    };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [filtreAcik, secilenUrun]);

  const bildirimGoster = (urunAdi: string) => {
    setBildirim(`${urunAdi} ${t.shop.eklendi}`);
    setTimeout(() => setBildirim(null), 2500);
  };

  const detaySepeteEkle = () => {
    if (!secilenUrun) return;
    sepeteEkle(
      {
        id: secilenUrun.id,
        ad: secilenUrun.ad,
        fiyat: parseFloat(secilenUrun.gunlukFiyat),
        resimUrl: secilenUrun.resimUrl,
      },
      detayAdet
    );
    bildirimGoster(secilenUrun.ad);
    setSecilenUrun(null);
    setDetayAdet(1);
  };

  const aktifKategoriKaydi = kategoriler.find((k) => k.slug === aktifKategori);
  const filtreVar = Boolean(aktifKategori || arama);

  const siralamaEtiketleri: Record<Siralama, string> = {
    onerilen: t.magaza.siraOnerilen,
    "fiyat-artan": t.magaza.siraFiyatArtan,
    "fiyat-azalan": t.magaza.siraFiyatAzalan,
    ad: t.magaza.siraAd,
  };

  // Masaüstü kenar çubuğu ve mobil panel aynı listeyi kullanıyor
  const kategoriListesi = (
    <ul className="space-y-1">
      {[
        { slug: "", ad: t.shop.tumUrunler as string, sayi: urunler.length },
        ...filtreKategorileri.map((k) => ({ slug: k.slug, ad: kategoriAdi(k), sayi: k.urunSayisi })),
      ].map((secenek) => {
          const secili = aktifKategori === secenek.slug;
          return (
            <li key={secenek.slug || "tumu"}>
              <button
                type="button"
                onClick={() => kategoriSec(secenek.slug)}
                aria-pressed={secili}
                className={`w-full flex items-center justify-between gap-3 text-left px-3.5 py-2.5 rounded-md text-sm transition-colors ${
                  secili
                    ? "bg-vurgu/15 text-vurgu font-semibold"
                    : "text-metin/70 hover:bg-white/5 hover:text-metin"
                }`}
              >
                <span className="min-w-0 truncate">{secenek.ad}</span>
                <span className={`text-xs shrink-0 ${secili ? "text-vurgu/80" : "text-metin/40"}`}>
                  {secenek.sayi}
                </span>
              </button>
            </li>
          );
        })}
    </ul>
  );

  return (
    <section className="bg-linear-to-b from-zemin to-yuzey px-4 sm:px-6 md:px-8 py-10 md:py-16 min-h-[70vh]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-3">{t.magaza.baslik}</h1>
          <p className="text-metin/60 max-w-2xl">{t.magaza.aciklama}</p>
        </div>

        <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
          {/* Masaüstü: solda kategori filtreleri */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <h2 className="text-xs uppercase tracking-wider text-etiket font-semibold mb-3 px-3.5">
                {t.magaza.kategoriler}
              </h2>
              {kategoriListesi}
            </div>
          </aside>

          <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-metin/40" />
                <input
                  type="search"
                  value={arama}
                  maxLength={ARAMA_SINIRI}
                  onChange={(e) => adresiGuncelle({ q: e.target.value }, false)}
                  placeholder={t.shop.ara}
                  aria-label={t.shop.ara}
                  className="w-full bg-yuzey border border-cizgi rounded-md pl-11 pr-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setFiltreAcik(true)}
                  className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-2 border border-cizgi rounded-md px-5 py-3 text-sm font-medium text-metin"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {t.magaza.filtrele}
                </button>

                <select
                  value={siralama}
                  onChange={(e) =>
                    adresiGuncelle({ sirala: e.target.value === "onerilen" ? "" : e.target.value }, false)
                  }
                  aria-label={t.magaza.sirala}
                  className="flex-1 sm:flex-none min-w-0 bg-yuzey border border-cizgi rounded-md px-4 py-3 text-sm text-metin focus:outline-none focus:border-vurgu"
                >
                  {SIRALAMALAR.map((s) => (
                    <option key={s} value={s} className="bg-zemin">
                      {siralamaEtiketleri[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6 min-h-8">
              <p className="text-sm text-metin/55" aria-live="polite">
                {sonuclar.length} {t.magaza.sonuc}
              </p>

              {aktifKategoriKaydi && (
                <button
                  type="button"
                  onClick={() => kategoriSec("")}
                  className="inline-flex items-center gap-1.5 bg-vurgu/15 text-vurgu text-xs font-semibold rounded-full pl-3 pr-2 py-1.5"
                >
                  {kategoriAdi(aktifKategoriKaydi)}
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {filtreVar && (
                <button
                  type="button"
                  onClick={filtreleriTemizle}
                  className="text-xs text-metin/55 underline underline-offset-2 hover:text-vurgu"
                >
                  {t.magaza.temizle}
                </button>
              )}
            </div>

            {sonuclar.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-cizgi rounded-lg px-6">
                <PackageSearch className="w-10 h-10 text-metin/25 mx-auto mb-4" />
                <h2 className="text-lg font-semibold text-metin mb-1.5">{t.magaza.bosBaslik}</h2>
                <p className="text-metin/55 text-sm mb-6">{t.magaza.bosAciklama}</p>
                {filtreVar && (
                  <button
                    type="button"
                    onClick={filtreleriTemizle}
                    className="inline-flex bg-vurgu text-zemin font-semibold px-6 py-2.5 rounded-md text-sm"
                  >
                    {t.magaza.temizle}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {sonuclar.map((urun) => (
                  <UrunKarti
                    key={urun.id}
                    urun={urun}
                    onAc={() => setSecilenUrun(urun)}
                    onEklendi={(eklenen) => bildirimGoster(eklenen.ad)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobil: açılır filtre paneli */}
      {filtreAcik && (
        <div className="lg:hidden fixed inset-0 z-60 flex items-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setFiltreAcik(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.magaza.filtrele}
            className="relative w-full max-h-[80vh] flex flex-col bg-yuzey border-t border-cizgi rounded-t-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-cizgi">
              <h2 className="text-metin font-semibold">{t.magaza.kategoriler}</h2>
              <button
                type="button"
                onClick={() => setFiltreAcik(false)}
                aria-label={t.magaza.kapat}
                className="p-1.5 -mr-1.5 text-metin/60 hover:text-metin"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-3 py-3">{kategoriListesi}</div>
            <div className="px-5 py-4 border-t border-cizgi">
              <button
                type="button"
                onClick={() => setFiltreAcik(false)}
                className="w-full bg-vurgu text-zemin font-semibold py-3 rounded-md text-sm"
              >
                {t.magaza.goster} ({sonuclar.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hızlı önizleme */}
      {secilenUrun && (
        <div className="fixed inset-0 z-60 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSecilenUrun(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={secilenUrun.ad}
            className="relative w-full max-w-md h-full bg-yuzey border-l border-cizgi overflow-y-auto"
          >
            <button
              onClick={() => setSecilenUrun(null)}
              aria-label={t.magaza.kapat}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zemin/80 flex items-center justify-center text-metin/80 hover:text-metin z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-4/3 bg-gorsel overflow-hidden">
              {secilenUrun.resimUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={secilenUrun.resimUrl}
                  alt={secilenUrun.resimAlt}
                  className="w-full h-full object-contain p-3"
                />
              )}
            </div>

            <div className="p-6">
              <p className="text-xs uppercase tracking-wider text-etiket font-semibold mb-2">
                {urunKategoriAdi(secilenUrun)}
              </p>
              <h2 className="text-3xl font-display font-normal tracking-[-0.01em] text-metin mb-3">{secilenUrun.ad}</h2>
              <p className="text-metin/60 text-sm leading-relaxed mb-6">{secilenUrun.aciklama}</p>

              <p className="text-2xl font-bold text-vurgu mb-6">
                {fiyat(parseFloat(secilenUrun.gunlukFiyat))}{" "}
                <span className="text-sm text-metin/50 font-normal">/ {t.shop.gun}</span>
              </p>

              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm text-metin/70">{t.shop.adet}</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setDetayAdet((p) => Math.max(1, p - 1))}
                    aria-label="-"
                    className="w-8 h-8 rounded-full border border-cizgi flex items-center justify-center text-metin hover:border-vurgu transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-metin font-medium w-6 text-center">{detayAdet}</span>
                  <button
                    onClick={() => setDetayAdet((p) => p + 1)}
                    aria-label="+"
                    className="w-8 h-8 rounded-full border border-cizgi flex items-center justify-center text-metin hover:border-vurgu transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                onClick={detaySepeteEkle}
                className="w-full bg-vurgu text-zemin font-semibold py-3.5 rounded-md hover:bg-vurgu-acik transition-colors"
              >
                {t.shop.sepeteEkle}
              </button>

              <Link
                href={yol(`/urun/${secilenUrun.slug}`)}
                className="mt-4 flex items-center justify-center gap-1.5 text-sm text-metin/60 hover:text-vurgu transition-colors"
              >
                {t.shop.detay}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {bildirim && (
        <div className="fixed bottom-6 right-6 left-6 sm:left-auto z-70 flex items-center gap-2.5 bg-yuzey border border-cizgi rounded-md px-5 py-3.5 shadow-2xl">
          <div className="w-5 h-5 rounded-full bg-basari flex items-center justify-center shrink-0">
            <Check className="w-3 h-3 text-zemin" />
          </div>
          <span className="text-metin text-sm">{bildirim}</span>
        </div>
      )}
    </section>
  );
}
