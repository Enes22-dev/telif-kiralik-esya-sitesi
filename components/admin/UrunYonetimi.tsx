"use client";

import { useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { Plus, Pencil, Trash2, X, Check, AlertCircle, Loader2, ImagePlus, Star } from "lucide-react";

// Sunucudaki URUN_RESIM_SINIRI ile aynı olmalı (lib/panel-dogrula.ts)
const RESIM_SINIRI = 8;

type Kategori = { id: string; ad: string; slug: string };

type Urun = {
  id: string;
  ad: string;
  adEng: string | null;
  adGer: string | null;
  slug: string;
  aciklama: string;
  aciklamaEng: string | null;
  aciklamaGer: string | null;
  gunlukFiyat: string;
  aktif: boolean;
  oneCikan: boolean;
  kategoriId: string;
  kategoriAd: string;
  resimler: string[];
};

type FormVerisi = {
  ad: string;
  adEng: string;
  adGer: string;
  aciklama: string;
  aciklamaEng: string;
  aciklamaGer: string;
  gunlukFiyat: string;
  kategoriId: string;
  oneCikan: boolean;
  /** İlk resim kapak: listelerde ve sepette o görünür */
  resimler: string[];
};

const BOS_FORM: FormVerisi = {
  ad: "",
  adEng: "",
  adGer: "",
  aciklama: "",
  aciklamaEng: "",
  aciklamaGer: "",
  gunlukFiyat: "",
  kategoriId: "",
  oneCikan: false,
  resimler: [],
};

// Türkçe zorunlu; boş bırakılan çeviride sitede Türkçe metin gösteriliyor
const DILLER = [
  { kod: "tr", etiket: "Türkçe", adAlani: "ad", aciklamaAlani: "aciklama" },
  { kod: "eng", etiket: "English", adAlani: "adEng", aciklamaAlani: "aciklamaEng" },
  { kod: "ger", etiket: "Deutsch", adAlani: "adGer", aciklamaAlani: "aciklamaGer" },
] as const;

type DilKodu = (typeof DILLER)[number]["kod"];

export default function UrunYonetimi({
  kategoriler,
  solButon,
}: {
  kategoriler: Kategori[];
  /** "Yeni Ürün Ekle"nin soluna eklenen ek buton (ör. "Yeni Referans Ekle") */
  solButon?: ReactNode;
}) {
  const [urunler, setUrunler] = useState<Urun[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [formAcik, setFormAcik] = useState(false);
  const [duzenlenen, setDuzenlenen] = useState<Urun | null>(null);
  const [form, setForm] = useState<FormVerisi>(BOS_FORM);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [bildirim, setBildirim] = useState<{ tip: "basarili" | "hata"; mesaj: string } | null>(null);
  const [resimYukleniyor, setResimYukleniyor] = useState(false);
  const [seciliDil, setSeciliDil] = useState<DilKodu>("tr");
  const dosyaGirdiRef = useRef<HTMLInputElement>(null);

  const urunleriGetir = useCallback(async () => {
    setYukleniyor(true);
    try {
      const yanit = await fetch("/api/y6m2-panel/urunler");
      if (yanit.ok) setUrunler(await yanit.json());
    } catch {
      // eslint-disable-next-line react-hooks/immutability
      bildirimGoster("hata", "Ürünler yüklenemedi.");
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    urunleriGetir();
  }, [urunleriGetir]);

  const bildirimGoster = (tip: "basarili" | "hata", mesaj: string) => {
    setBildirim({ tip, mesaj });
    setTimeout(() => setBildirim(null), 3500);
  };

  const formuAc = (urun?: Urun) => {
    if (urun) {
      setDuzenlenen(urun);
      setForm({
        ad: urun.ad,
        adEng: urun.adEng ?? "",
        adGer: urun.adGer ?? "",
        aciklama: urun.aciklama,
        aciklamaEng: urun.aciklamaEng ?? "",
        aciklamaGer: urun.aciklamaGer ?? "",
        gunlukFiyat: urun.gunlukFiyat,
        kategoriId: urun.kategoriId,
        oneCikan: urun.oneCikan,
        resimler: urun.resimler,
      });
    } else {
      setDuzenlenen(null);
      setForm({ ...BOS_FORM, kategoriId: kategoriler[0]?.id ?? "" });
    }
    setSeciliDil("tr");
    setFormAcik(true);
  };

  const resimleriYukle = async (dosyalar: File[]) => {
    const bosYer = RESIM_SINIRI - form.resimler.length;
    if (dosyalar.length > bosYer) {
      bildirimGoster("hata", `Bir ürüne en fazla ${RESIM_SINIRI} resim eklenebilir.`);
    }

    setResimYukleniyor(true);
    try {
      for (const dosya of dosyalar.slice(0, bosYer)) {
        const govde = new FormData();
        govde.append("dosya", dosya);

        const yanit = await fetch("/api/y6m2-panel/upload", { method: "POST", body: govde });
        const veri = await yanit.json();

        if (!yanit.ok) {
          bildirimGoster("hata", veri.hata ?? "Resim yüklenemedi.");
          return;
        }

        setForm((p) => ({ ...p, resimler: [...p.resimler, veri.url] }));
      }
    } catch {
      bildirimGoster("hata", "Resim yüklenirken bir hata oluştu.");
    } finally {
      setResimYukleniyor(false);
      // Aynı dosyayı tekrar seçebilmek için girdiyi sıfırlıyoruz
      if (dosyaGirdiRef.current) dosyaGirdiRef.current.value = "";
    }
  };

  const resmiKaldir = (url: string) =>
    setForm((p) => ({ ...p, resimler: p.resimler.filter((r) => r !== url) }));

  // Seçilen resmi başa alır; ilk resim kapak olarak kullanılıyor
  const kapakYap = (url: string) =>
    setForm((p) => ({ ...p, resimler: [url, ...p.resimler.filter((r) => r !== url)] }));

  const kaydet = async () => {
    if (!form.ad.trim() || !form.aciklama.trim() || !form.kategoriId || !form.gunlukFiyat) {
      if (!form.ad.trim() || !form.aciklama.trim()) setSeciliDil("tr");
      bildirimGoster("hata", "Tüm alanları doldurun (ad ve açıklama Türkçe zorunlu).");
      return;
    }

    setKaydediliyor(true);
    try {
      const url = duzenlenen ? `/api/y6m2-panel/urunler/${duzenlenen.id}` : "/api/y6m2-panel/urunler";
      const yanit = await fetch(url, {
        method: duzenlenen ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const veri = await yanit.json();
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "İşlem başarısız.");
        return;
      }

      bildirimGoster("basarili", duzenlenen ? "Ürün güncellendi." : "Ürün başarıyla eklendi.");
      setFormAcik(false);
      urunleriGetir();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  };

  const sil = async (urun: Urun) => {
    if (!confirm(`"${urun.ad}" ürünü silinecek. Emin misiniz?`)) return;

    try {
      const yanit = await fetch(`/api/y6m2-panel/urunler/${urun.id}`, { method: "DELETE" });
      if (!yanit.ok) {
        bildirimGoster("hata", "Ürün silinemedi.");
        return;
      }
      bildirimGoster("basarili", "Ürün silindi.");
      urunleriGetir();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    }
  };

  const inputStil =
    "w-full bg-zemin border border-cizgi rounded-xl px-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-metin">Ürün Yönetimi</h1>
        <div className="flex flex-wrap items-center gap-3">
          {solButon}
          <button
            onClick={() => formuAc()}
            className="flex items-center gap-2 bg-vurgu text-zemin font-semibold px-5 py-2.5 rounded-full hover:bg-vurgu-acik transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Yeni Ürün Ekle
          </button>
        </div>
      </div>

      {yukleniyor ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-vurgu animate-spin" />
        </div>
      ) : urunler.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-cizgi rounded-2xl">
          <p className="text-metin/50 text-sm">Henüz ürün eklenmemiş.</p>
        </div>
      ) : (
        <div className="border border-cizgi rounded-2xl overflow-hidden overflow-x-auto">
          <table className="w-full min-w-150">
            <thead className="bg-yuzey">
              <tr>
                <th className="text-left px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">Ürün</th>
                <th className="text-left px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">Kategori</th>
                <th className="text-left px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">Fiyat</th>
                <th className="text-right px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {urunler.map((urun) => (
                <tr key={urun.id} className="border-t border-cizgi">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gorsel border border-cizgi shrink-0 overflow-hidden">
                        {urun.resimler[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={urun.resimler[0]} alt={urun.ad} className="w-full h-full object-contain" />
                        )}
                      </div>
                      <span className="text-metin text-sm font-medium">{urun.ad}</span>
                      {urun.oneCikan && (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-vurgu border border-vurgu/40 rounded-full px-2 py-0.5 shrink-0">
                          <Star className="w-3 h-3" />
                          Öne çıkan
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-metin/60">{urun.kategoriAd}</td>
                  <td className="px-5 py-4 text-sm text-metin">{urun.gunlukFiyat}€ / gün</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => formuAc(urun)}
                        aria-label="Düzenle"
                        className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-vurgu hover:border-vurgu transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => sil(urun)}
                        aria-label="Sil"
                        className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-red-400 hover:border-red-400/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ürün ekleme/düzenleme formu */}
      {formAcik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setFormAcik(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-yuzey border border-cizgi rounded-2xl p-6 md:p-8">
            <button
              onClick={() => setFormAcik(false)}
              className="absolute top-5 right-5 text-metin/50 hover:text-metin"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-metin mb-6">
              {duzenlenen ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-metin/60 mb-1.5">
                  Ürün resimleri ({form.resimler.length}/{RESIM_SINIRI}) · ilk resim kapaktır
                </label>

                <input
                  ref={dosyaGirdiRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  onChange={(e) => {
                    const dosyalar = Array.from(e.target.files ?? []);
                    if (dosyalar.length) resimleriYukle(dosyalar);
                  }}
                  className="hidden"
                />

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {form.resimler.map((url, i) => (
                    <div
                      key={url}
                      className={`relative aspect-square rounded-xl overflow-hidden bg-gorsel border-2 ${
                        i === 0 ? "border-vurgu" : "border-cizgi"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Ürün resmi ${i + 1}`} className="w-full h-full object-contain" />
                      <button
                        type="button"
                        onClick={() => resmiKaldir(url)}
                        aria-label="Resmi kaldır"
                        className="absolute top-1 right-1 w-6 h-6 rounded-md bg-zemin/85 flex items-center justify-center text-metin/80 hover:text-red-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      {i === 0 ? (
                        <span className="absolute bottom-1 left-1 rounded-md bg-vurgu text-zemin text-[10px] font-semibold px-1.5 py-0.5">
                          Kapak
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => kapakYap(url)}
                          className="absolute bottom-1 left-1 rounded-md bg-zemin/85 text-metin text-[10px] px-1.5 py-0.5 hover:text-vurgu"
                        >
                          Kapak yap
                        </button>
                      )}
                    </div>
                  ))}

                  {form.resimler.length < RESIM_SINIRI && (
                    <button
                      type="button"
                      onClick={() => dosyaGirdiRef.current?.click()}
                      disabled={resimYukleniyor}
                      className="aspect-square rounded-xl border border-dashed border-cizgi bg-zemin flex flex-col items-center justify-center gap-1.5 text-metin/50 hover:border-vurgu hover:text-metin/70 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    >
                      {resimYukleniyor ? (
                        <Loader2 className="w-5 h-5 animate-spin text-vurgu" />
                      ) : (
                        <ImagePlus className="w-5 h-5" />
                      )}
                      <span className="text-[10px]">{resimYukleniyor ? "Yükleniyor..." : "Resim ekle"}</span>
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-metin/35 mt-1.5">JPG, PNG, WEBP · resim başına en fazla 5 MB</p>
              </div>

              <div className="space-y-4 border border-cizgi rounded-xl p-4">
                <div role="tablist" aria-label="Dil" className="flex gap-1.5">
                  {DILLER.map((d) => {
                    const dolu = !!form[d.adAlani].trim() || !!form[d.aciklamaAlani].trim();
                    return (
                      <button
                        key={d.kod}
                        type="button"
                        role="tab"
                        aria-selected={seciliDil === d.kod}
                        onClick={() => setSeciliDil(d.kod)}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          seciliDil === d.kod
                            ? "bg-vurgu text-zemin border-vurgu"
                            : "border-cizgi text-metin/60 hover:text-metin hover:border-metin/40"
                        }`}
                      >
                        {d.etiket}
                        {d.kod !== "tr" && dolu && <Check className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>

                {DILLER.filter((d) => d.kod === seciliDil).map((d) => (
                  <div key={d.kod} className="space-y-4">
                    <div>
                      <label className="block text-xs text-metin/60 mb-1.5">
                        Ürün adı ({d.etiket}){d.kod !== "tr" && " · boşsa Türkçesi gösterilir"}
                      </label>
                      <input
                        type="text"
                        value={form[d.adAlani]}
                        onChange={(e) => setForm({ ...form, [d.adAlani]: e.target.value })}
                        placeholder={d.kod === "tr" ? "Ürün adı" : form.ad || "Ürün adı"}
                        maxLength={200}
                        className={inputStil}
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-metin/60 mb-1.5">
                        Ürün açıklaması ({d.etiket}){d.kod !== "tr" && " · boşsa Türkçesi gösterilir"}
                      </label>
                      <textarea
                        value={form[d.aciklamaAlani]}
                        onChange={(e) => setForm({ ...form, [d.aciklamaAlani]: e.target.value })}
                        placeholder={d.kod === "tr" ? "Ürün açıklaması" : form.aciklama || "Ürün açıklaması"}
                        maxLength={5000}
                        rows={4}
                        className={`${inputStil} resize-y`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Kategori</label>
                {kategoriler.length === 0 ? (
                  <p className="flex items-start gap-2 text-sm text-red-400 border border-red-500/30 bg-red-500/10 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    Veritabanında hiç kategori yok. Ürün eklemeden önce kategorileri
                    yükleyin (<code className="text-metin/80">npx tsx prisma/seed.ts</code>).
                  </p>
                ) : (
                  <select
                    value={form.kategoriId}
                    onChange={(e) => setForm({ ...form, kategoriId: e.target.value })}
                    className={inputStil}
                  >
                    {kategoriler.map((k) => (
                      <option key={k.id} value={k.id} className="bg-zemin">
                        {k.ad}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Günlük fiyat (€)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.gunlukFiyat}
                  onChange={(e) => setForm({ ...form, gunlukFiyat: e.target.value })}
                  placeholder="0.00"
                  className={inputStil}
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-metin/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.oneCikan}
                  onChange={(e) => setForm({ ...form, oneCikan: e.target.checked })}
                  className="w-4 h-4 accent-vurgu"
                />
                Öne çıkar (mağazada listenin başında gösterilir)
              </label>

              <button
                onClick={kaydet}
                disabled={kaydediliyor || resimYukleniyor || kategoriler.length === 0}
                className="w-full bg-vurgu text-zemin font-semibold py-3.5 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors mt-2"
              >
                {kaydediliyor ? "Kaydediliyor..." : "Ürünü Kaydet"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bildirim */}
      {bildirim && (
        <div
          className={`fixed bottom-6 right-6 z-70 flex items-center gap-2.5 border rounded-xl px-5 py-3.5 shadow-2xl ${
            bildirim.tip === "basarili"
              ? "bg-yuzey border-basari/40"
              : "bg-yuzey border-red-500/40"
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