"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, X, Check, AlertCircle, Loader2, ImagePlus, EyeOff } from "lucide-react";
import {
  KAPAK_GENISLIK,
  KAPAK_YUKSEKLIK,
  KAPAK_MAKS_BOYUT,
  KAPAK_TIPI,
  KAPAK_KURALI,
  webpBoyutu,
} from "@/lib/kategori-kapak";

export type PanelKategori = {
  id: string;
  ad: string;
  adEng: string | null;
  adGer: string | null;
  slug: string;
  sira: number;
  kapakUrl: string | null;
  anasayfadaGoster: boolean;
  urunSayisi: number;
};

type FormVerisi = {
  ad: string;
  adEng: string;
  adGer: string;
  sira: string;
  kapakUrl: string;
  anasayfadaGoster: boolean;
};

const inputStil =
  "w-full bg-zemin border border-cizgi rounded-xl px-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";

/**
 * Ana sayfadaki kategori kartlarını yönetir: kapak görseli, sıralama, görünürlük.
 * Liste sunucudan prop olarak geliyor; kayıt sonrası sayfa yenilenip hem bu liste
 * hem de ürün formundaki kategori seçimi güncelleniyor.
 */
export default function KategoriYonetimi({ kategoriler }: { kategoriler: PanelKategori[] }) {
  const router = useRouter();
  // undefined = form kapalı, null = yeni kategori
  const [duzenlenen, setDuzenlenen] = useState<PanelKategori | null | undefined>(undefined);
  const [form, setForm] = useState<FormVerisi | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [resimYukleniyor, setResimYukleniyor] = useState(false);
  const [silinen, setSilinen] = useState<string | null>(null);
  const [bildirim, setBildirim] = useState<{ tip: "basarili" | "hata"; mesaj: string } | null>(null);
  const dosyaGirdiRef = useRef<HTMLInputElement>(null);

  const bildirimGoster = (tip: "basarili" | "hata", mesaj: string) => {
    setBildirim({ tip, mesaj });
    setTimeout(() => setBildirim(null), 3500);
  };

  const formuAc = (kategori: PanelKategori | null) => {
    setDuzenlenen(kategori);
    setForm(
      kategori
        ? {
            ad: kategori.ad,
            adEng: kategori.adEng ?? "",
            adGer: kategori.adGer ?? "",
            sira: String(kategori.sira),
            kapakUrl: kategori.kapakUrl ?? "",
            anasayfadaGoster: kategori.anasayfadaGoster,
          }
        : {
            ad: "",
            adEng: "",
            adGer: "",
            // Yeni kategori varsayılan olarak listenin sonuna eklenir
            sira: String(Math.max(0, ...kategoriler.map((k) => k.sira)) + 1),
            kapakUrl: "",
            anasayfadaGoster: true,
          }
    );
  };

  const formuKapat = () => {
    setDuzenlenen(undefined);
    setForm(null);
  };

  const kapakYukle = async (dosya: File) => {
    setResimYukleniyor(true);
    try {
      // Ön denetim: uygun olmayan dosya hiç yüklenmeden, nedeni söylenerek geri çevriliyor.
      // Asıl denetim sunucuda; burası yalnızca hızlı geri bildirim için.
      if (dosya.type !== KAPAK_TIPI || dosya.size > KAPAK_MAKS_BOYUT) {
        bildirimGoster("hata", KAPAK_KURALI);
        return;
      }
      const boyut = webpBoyutu(new Uint8Array(await dosya.slice(0, 64).arrayBuffer()));
      if (!boyut || boyut.genislik !== KAPAK_GENISLIK || boyut.yukseklik !== KAPAK_YUKSEKLIK) {
        bildirimGoster(
          "hata",
          boyut ? `${KAPAK_KURALI} Seçilen görsel ${boyut.genislik}×${boyut.yukseklik}.` : KAPAK_KURALI
        );
        return;
      }

      const govde = new FormData();
      govde.append("dosya", dosya);
      govde.append("tur", "kategori");

      const yanit = await fetch("/api/y6m2-panel/upload", { method: "POST", body: govde });
      const veri = await yanit.json();

      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "Resim yüklenemedi.");
        return;
      }

      setForm((p) => (p ? { ...p, kapakUrl: veri.url } : p));
    } catch {
      bildirimGoster("hata", "Resim yüklenirken bir hata oluştu.");
    } finally {
      setResimYukleniyor(false);
      // Aynı dosyayı tekrar seçebilmek için girdiyi sıfırlıyoruz
      if (dosyaGirdiRef.current) dosyaGirdiRef.current.value = "";
    }
  };

  const kaydet = async () => {
    if (!form) return;
    if (!form.ad.trim()) {
      bildirimGoster("hata", "Kategori adı zorunludur.");
      return;
    }

    setKaydediliyor(true);
    try {
      const url = duzenlenen ? `/api/y6m2-panel/kategoriler/${duzenlenen.id}` : "/api/y6m2-panel/kategoriler";
      const yanit = await fetch(url, {
        method: duzenlenen ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sira: Number(form.sira) }),
      });

      const veri = await yanit.json();
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "İşlem başarısız.");
        return;
      }

      bildirimGoster("basarili", duzenlenen ? "Kategori güncellendi." : "Kategori eklendi.");
      formuKapat();
      router.refresh();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  };

  // Yalnızca boş kategori silinebiliyor (sunucu da kontrol ediyor)
  const sil = async (kategori: PanelKategori) => {
    if (kategori.urunSayisi > 0) {
      bildirimGoster(
        "hata",
        `"${kategori.ad}" kategorisinde ${kategori.urunSayisi} ürün var. Önce ürünleri başka bir kategoriye taşıyın veya silin.`
      );
      return;
    }
    if (!confirm(`"${kategori.ad}" kategorisi silinecek. Emin misiniz?`)) return;

    setSilinen(kategori.id);
    try {
      const yanit = await fetch(`/api/y6m2-panel/kategoriler/${kategori.id}`, { method: "DELETE" });
      const veri = await yanit.json().catch(() => ({}));
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "Kategori silinemedi.");
        return;
      }
      bildirimGoster("basarili", "Kategori silindi.");
      router.refresh();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setSilinen(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
        <h1 className="text-2xl md:text-3xl font-bold text-metin">Kategoriler</h1>
        <button
          onClick={() => formuAc(null)}
          className="flex items-center gap-2 border border-vurgu/50 text-vurgu font-semibold px-5 py-2.5 rounded-full hover:bg-vurgu/10 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Yeni Kategori Ekle
        </button>
      </div>
      <p className="text-sm text-metin/50 mb-8">
        Ana sayfadaki kategori kartlarının kapak görseli, sırası ve görünürlüğü buradan yönetilir.
      </p>

      {kategoriler.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-cizgi rounded-2xl">
          <p className="text-metin/50 text-sm">Henüz kategori eklenmemiş.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {kategoriler.map((kategori) => (
            <div key={kategori.id} className="flex items-center gap-3 border border-cizgi rounded-2xl p-3">
              <div className="w-20 aspect-4/3 rounded-lg bg-yuzey border border-cizgi shrink-0 overflow-hidden">
                {kategori.kapakUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={kategori.kapakUrl} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-metin text-sm font-medium truncate">{kategori.ad}</p>
                <p className="text-metin/50 text-xs">
                  Sıra {kategori.sira} · {kategori.urunSayisi} ürün
                </p>
                {!kategori.anasayfadaGoster && (
                  <p className="flex items-center gap-1 text-[11px] text-metin/45 mt-0.5">
                    <EyeOff className="w-3 h-3" />
                    Ana sayfada gizli
                  </p>
                )}
              </div>
              <button
                onClick={() => formuAc(kategori)}
                aria-label={`${kategori.ad} kategorisini düzenle`}
                className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-vurgu hover:border-vurgu transition-colors shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => sil(kategori)}
                disabled={silinen === kategori.id}
                aria-label={`${kategori.ad} kategorisini sil`}
                title={
                  kategori.urunSayisi > 0
                    ? "İçinde ürün olan kategori silinemez"
                    : "Kategoriyi sil"
                }
                className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-red-400 hover:border-red-400/50 disabled:opacity-50 transition-colors shrink-0"
              >
                {silinen === kategori.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={formuKapat} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-yuzey border border-cizgi rounded-2xl p-6 md:p-8">
            <button onClick={formuKapat} aria-label="Kapat" className="absolute top-5 right-5 text-metin/50 hover:text-metin">
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-metin mb-6">
              {duzenlenen ? "Kategoriyi Düzenle" : "Yeni Kategori Ekle"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Kapak görseli</label>

                <input
                  ref={dosyaGirdiRef}
                  type="file"
                  accept="image/webp"
                  onChange={(e) => {
                    const dosya = e.target.files?.[0];
                    if (dosya) kapakYukle(dosya);
                  }}
                  className="hidden"
                />

                {form.kapakUrl ? (
                  <div className="relative w-full aspect-4/3 rounded-xl overflow-hidden border border-cizgi bg-zemin">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={form.kapakUrl} alt="Kapak önizleme" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button
                        onClick={() => dosyaGirdiRef.current?.click()}
                        disabled={resimYukleniyor}
                        className="px-3 py-1.5 rounded-lg bg-zemin/85 border border-cizgi text-metin text-xs hover:border-vurgu disabled:opacity-60 transition-colors"
                      >
                        Değiştir
                      </button>
                      <button
                        onClick={() => setForm({ ...form, kapakUrl: "" })}
                        disabled={resimYukleniyor}
                        aria-label="Kapağı kaldır"
                        className="w-7 h-7 rounded-lg bg-zemin/85 border border-cizgi flex items-center justify-center text-metin/70 hover:text-red-400 hover:border-red-400/50 disabled:opacity-60 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => dosyaGirdiRef.current?.click()}
                    disabled={resimYukleniyor}
                    className="w-full aspect-4/3 rounded-xl border border-dashed border-cizgi bg-zemin flex flex-col items-center justify-center gap-2 text-metin/50 hover:border-vurgu hover:text-metin/70 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  >
                    {resimYukleniyor ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin text-vurgu" />
                        <span className="text-xs">Yükleniyor...</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="w-6 h-6" />
                        <span className="text-xs">Kapak seçmek için tıklayın</span>
                        <span className="text-[10px] text-metin/35">
                          Zorunlu: 800×600 piksel (4:3 yatay) · WebP · en fazla 2 MB
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Kategori adı (Türkçe)</label>
                <input
                  type="text"
                  value={form.ad}
                  maxLength={80}
                  onChange={(e) => setForm({ ...form, ad: e.target.value })}
                  placeholder="Kategori adı"
                  className={inputStil}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-metin/60 mb-1.5">İngilizce adı (opsiyonel)</label>
                  <input
                    type="text"
                    value={form.adEng}
                    maxLength={80}
                    onChange={(e) => setForm({ ...form, adEng: e.target.value })}
                    className={inputStil}
                  />
                </div>
                <div>
                  <label className="block text-xs text-metin/60 mb-1.5">Almanca adı (opsiyonel)</label>
                  <input
                    type="text"
                    value={form.adGer}
                    maxLength={80}
                    onChange={(e) => setForm({ ...form, adGer: e.target.value })}
                    className={inputStil}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Sıra (küçük sayı önce gösterilir)</label>
                <input
                  type="number"
                  step="1"
                  value={form.sira}
                  onChange={(e) => setForm({ ...form, sira: e.target.value })}
                  className={inputStil}
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-metin/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.anasayfadaGoster}
                  onChange={(e) => setForm({ ...form, anasayfadaGoster: e.target.checked })}
                  className="w-4 h-4 accent-vurgu"
                />
                Ana sayfadaki kategori kartlarında göster
              </label>

              <button
                onClick={kaydet}
                disabled={kaydediliyor || resimYukleniyor}
                className="w-full bg-vurgu text-zemin font-semibold py-3.5 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors mt-2"
              >
                {kaydediliyor ? "Kaydediliyor..." : "Kategoriyi Kaydet"}
              </button>
            </div>
          </div>
        </div>
      )}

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
