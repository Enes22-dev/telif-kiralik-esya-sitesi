"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Check, AlertCircle, Loader2, ImagePlus } from "lucide-react";
import type { AnasayfaAyarVerisi, CozumKarti } from "@/lib/anasayfa-ayar";

type GorselAlani = "heroGorselUrl" | "ledGorselUrl";
type MetinAlani = Exclude<keyof AnasayfaAyarVerisi, GorselAlani | "cozumKartlari">;
type KartMetinAlani = Exclude<keyof CozumKarti, "gorselUrl">;
/** Görsel yuvası: açılış/LED görseli ya da (sayı ise) o sıradaki çözüm kartının görseli */
type GorselYuvasi = GorselAlani | number;

const inputStil =
  "w-full bg-zemin border border-cizgi rounded-xl px-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";

const BOS_ACIKLAMA = "Boş bırakılırsa varsayılan metin kullanılır";

// Kartların sitedeki varsayılan başlıkları (çeviri dosyasındakiyle aynı); panelde yalnızca etiket olarak
const KART_ADLARI = ["Mobilya Kiralama", "Etkinlik ve İkram Ekipmanları", "LED Ekran ve Sunum"];

/**
 * Site içerik ayarları. Panelde iki ayrı sayfada kullanılıyor:
 *  - "anasayfa": açılış alanı ve "Kiralama Çözümleri" kartları
 *  - "led": LED Ekran sayfasının üstündeki tanıtım
 * İkisi de aynı ayar kaydını düzenliyor; her sayfa yalnızca kendi alanlarını
 * gösteriyor, diğer bölümün değerleri kaydederken olduğu gibi korunuyor.
 * Boş bırakılan metinler sitedeki varsayılanlara, boş görseller mevcut
 * fotoğraflara düşer; yani hiçbir alan zorunlu değil.
 */
export default function AnasayfaAyarlari({
  ayar,
  bolum,
}: {
  ayar: AnasayfaAyarVerisi;
  bolum: "anasayfa" | "led";
}) {
  const router = useRouter();
  const [form, setForm] = useState<AnasayfaAyarVerisi>(ayar);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [yuklenenYuva, setYuklenenYuva] = useState<GorselYuvasi | null>(null);
  const [bildirim, setBildirim] = useState<{ tip: "basarili" | "hata"; mesaj: string } | null>(null);
  const dosyaGirdiRef = useRef<HTMLInputElement>(null);
  // Dosya seçici tek; hangi görsel için açıldığı burada tutuluyor
  const hedefYuva = useRef<GorselYuvasi>("heroGorselUrl");

  const bildirimGoster = (tip: "basarili" | "hata", mesaj: string) => {
    setBildirim({ tip, mesaj });
    setTimeout(() => setBildirim(null), 3500);
  };

  const kartGuncelle = (sira: number, degisim: Partial<CozumKarti>) =>
    setForm((p) => ({
      ...p,
      cozumKartlari: p.cozumKartlari.map((kart, i) => (i === sira ? { ...kart, ...degisim } : kart)),
    }));

  const gorselAta = (yuva: GorselYuvasi, url: string | null) => {
    if (typeof yuva === "number") kartGuncelle(yuva, { gorselUrl: url });
    else setForm((p) => ({ ...p, [yuva]: url }));
  };

  const gorselSec = (yuva: GorselYuvasi) => {
    hedefYuva.current = yuva;
    dosyaGirdiRef.current?.click();
  };

  const gorselYukle = async (dosya: File) => {
    const yuva = hedefYuva.current;
    setYuklenenYuva(yuva);
    try {
      const govde = new FormData();
      govde.append("dosya", dosya);

      const yanit = await fetch("/api/y6m2-panel/upload", { method: "POST", body: govde });
      const veri = await yanit.json();

      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "Resim yüklenemedi.");
        return;
      }

      gorselAta(yuva, veri.url);
    } catch {
      bildirimGoster("hata", "Resim yüklenirken bir hata oluştu.");
    } finally {
      setYuklenenYuva(null);
      // Aynı dosyayı tekrar seçebilmek için girdiyi sıfırlıyoruz
      if (dosyaGirdiRef.current) dosyaGirdiRef.current.value = "";
    }
  };

  const kaydet = async () => {
    setKaydediliyor(true);
    try {
      const yanit = await fetch("/api/y6m2-panel/anasayfa", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const veri = await yanit.json();
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "İşlem başarısız.");
        return;
      }

      bildirimGoster("basarili", "Değişiklikler kaydedildi.");
      router.refresh();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  };

  const metinGirdisi = (
    etiket: string,
    deger: string | null,
    degistir: (yeni: string) => void,
    sinir: number,
    cokSatir = false
  ) => (
    <div>
      <label className="block text-xs text-metin/60 mb-1.5">{etiket}</label>
      {cokSatir ? (
        <textarea
          value={deger ?? ""}
          maxLength={sinir}
          rows={3}
          onChange={(e) => degistir(e.target.value)}
          placeholder={BOS_ACIKLAMA}
          className={`${inputStil} resize-y`}
        />
      ) : (
        <input
          type="text"
          value={deger ?? ""}
          maxLength={sinir}
          onChange={(e) => degistir(e.target.value)}
          placeholder={BOS_ACIKLAMA}
          className={inputStil}
        />
      )}
    </div>
  );

  const metinAlani = (alan: MetinAlani, etiket: string, sinir: number, cokSatir = false) =>
    metinGirdisi(etiket, form[alan], (yeni) => setForm({ ...form, [alan]: yeni }), sinir, cokSatir);

  const kartMetni = (sira: number, alan: KartMetinAlani, etiket: string, sinir: number, cokSatir = false) =>
    metinGirdisi(
      etiket,
      form.cozumKartlari[sira][alan],
      (yeni) => kartGuncelle(sira, { [alan]: yeni }),
      sinir,
      cokSatir
    );

  const gorselAlani = (yuva: GorselYuvasi, etiket: string, oran: string, bosNot: string) => {
    const url = typeof yuva === "number" ? form.cozumKartlari[yuva].gorselUrl : form[yuva];
    const yukleniyor = yuklenenYuva === yuva;

    return (
      <div>
        <label className="block text-xs text-metin/60 mb-1.5">{etiket}</label>
        {url ? (
          <div className={`relative w-full ${oran} rounded-xl overflow-hidden border border-cizgi bg-zemin`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Görsel önizleme" className="w-full h-full object-cover" />
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                type="button"
                onClick={() => gorselSec(yuva)}
                disabled={yuklenenYuva !== null}
                className="px-3 py-1.5 rounded-lg bg-zemin/85 border border-cizgi text-metin text-xs hover:border-vurgu disabled:opacity-60 transition-colors"
              >
                Değiştir
              </button>
              <button
                type="button"
                onClick={() => gorselAta(yuva, null)}
                disabled={yuklenenYuva !== null}
                aria-label="Görseli kaldır"
                className="w-7 h-7 rounded-lg bg-zemin/85 border border-cizgi flex items-center justify-center text-metin/70 hover:text-red-400 hover:border-red-400/50 disabled:opacity-60 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => gorselSec(yuva)}
            disabled={yuklenenYuva !== null}
            className={`w-full ${oran} rounded-xl border border-dashed border-cizgi bg-zemin flex flex-col items-center justify-center gap-2 text-metin/50 hover:border-vurgu hover:text-metin/70 disabled:opacity-60 disabled:cursor-not-allowed transition-colors`}
          >
            {yukleniyor ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin text-vurgu" />
                <span className="text-xs">Yükleniyor...</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-6 h-6" />
                <span className="text-xs">Görsel seçmek için tıklayın</span>
                <span className="text-[10px] text-metin/35 px-4 text-center">
                  {bosNot} · JPG, PNG, WEBP · en fazla 5 MB
                </span>
              </>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-metin mb-3">
        {bolum === "anasayfa" ? "Ana Sayfa" : "LED Ekran"}
      </h1>
      <p className="text-sm text-metin/50 mb-8">
        {bolum === "anasayfa" ? (
          <>
            Ana sayfanın açılış alanı ve &quot;Kiralama Çözümleri&quot; kartları. Ana sayfadaki kategori
            kartları{" "}
            <Link href="/y6m2-panel/kategoriler" className="text-vurgu hover:underline">
              Kategoriler
            </Link>{" "}
            bölümünden yönetilir.
          </>
        ) : (
          <>
            LED Ekran sayfasının üstündeki tanıtım alanı. Sayfanın altındaki &quot;LED Ekran
            Uygulamalarımız&quot; listesi{" "}
            <Link href="/y6m2-panel/referanslar" className="text-vurgu hover:underline">
              Referanslar
            </Link>{" "}
            bölümünde hizmet türü &quot;LED ekran&quot; seçilen işlerden oluşur.
          </>
        )}
      </p>

      <input
        ref={dosyaGirdiRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        onChange={(e) => {
          const dosya = e.target.files?.[0];
          if (dosya) gorselYukle(dosya);
        }}
        className="hidden"
      />

      {bolum === "anasayfa" ? (
        <>
          <div className="border border-cizgi rounded-2xl p-5 md:p-6 space-y-4 max-w-3xl">
            <h2 className="text-metin font-semibold">Açılış alanı</h2>
            {gorselAlani(
              "heroGorselUrl",
              "Açılış görseli (geniş etkinlik/kurulum fotoğrafı)",
              "aspect-video",
              "Seçilmezse referans fotoğrafı kullanılır"
            )}
            {metinAlani("heroBaslik", "Başlık (Türkçe)", 120)}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {metinAlani("heroBaslikEng", "Başlık (English)", 120)}
              {metinAlani("heroBaslikGer", "Başlık (Deutsch)", 120)}
            </div>
            {metinAlani("heroAciklama", "Açıklama (Türkçe)", 300, true)}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {metinAlani("heroAciklamaEng", "Açıklama (English)", 300, true)}
              {metinAlani("heroAciklamaGer", "Açıklama (Deutsch)", 300, true)}
            </div>
          </div>

          <h2 className="text-metin font-semibold mt-8 mb-1.5">Kiralama Çözümleri kartları</h2>
          <p className="text-sm text-metin/50 mb-4">
            Açılış alanının altındaki üç bilgi kartı. Görseller 4:3 yatay gösterilir.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {form.cozumKartlari.map((_, i) => (
              <div key={i} className="border border-cizgi rounded-2xl p-5 space-y-4">
                <h3 className="text-sm text-metin/80 font-semibold">
                  Kart {i + 1} · {KART_ADLARI[i]}
                </h3>
                {gorselAlani(i, "Görsel", "aspect-4/3", "Seçilmezse mevcut bir fotoğraf kullanılır")}
                {kartMetni(i, "baslik", "Başlık (Türkçe)", 80)}
                {kartMetni(i, "baslikEng", "Başlık (English)", 80)}
                {kartMetni(i, "baslikGer", "Başlık (Deutsch)", 80)}
                {kartMetni(i, "aciklama", "Açıklama (Türkçe)", 200, true)}
                {kartMetni(i, "aciklamaEng", "Açıklama (English)", 200, true)}
                {kartMetni(i, "aciklamaGer", "Açıklama (Deutsch)", 200, true)}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="border border-cizgi rounded-2xl p-5 md:p-6 space-y-4 max-w-3xl">
          <h2 className="text-metin font-semibold">Sayfa tanıtımı</h2>
          {gorselAlani(
            "ledGorselUrl",
            "Tanıtım görseli (LED Ekran sayfasının üstünde, başlığın yanında)",
            "aspect-video",
            "Seçilmezse ilk LED referansının fotoğrafı kullanılır"
          )}
          {metinAlani("ledBaslik", "Başlık (Türkçe)", 120)}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {metinAlani("ledBaslikEng", "Başlık (English)", 120)}
            {metinAlani("ledBaslikGer", "Başlık (Deutsch)", 120)}
          </div>
          {metinAlani("ledMetin", "Metin (Türkçe)", 600, true)}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {metinAlani("ledMetinEng", "Metin (English)", 600, true)}
            {metinAlani("ledMetinGer", "Metin (Deutsch)", 600, true)}
          </div>
        </div>
      )}

      <div className="flex justify-end mt-6">
        <button
          type="button"
          onClick={kaydet}
          disabled={kaydediliyor || yuklenenYuva !== null}
          className="bg-vurgu text-zemin font-semibold px-7 py-3 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors text-sm"
        >
          {kaydediliyor ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </div>

      {bildirim && (
        <div
          className={`fixed bottom-6 right-6 z-70 flex items-center gap-2.5 border rounded-xl px-5 py-3.5 shadow-2xl ${
            bildirim.tip === "basarili" ? "bg-yuzey border-basari/40" : "bg-yuzey border-red-500/40"
          }`}
        >
          {bildirim.tip === "basarili" ? (
            <Check className="w-4 h-4 text-basari shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span className="text-metin text-sm">{bildirim.mesaj}</span>
        </div>
      )}
    </div>
  );
}
