"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, X, Check, AlertCircle, Loader2, ImagePlus, CalendarDays, Pin } from "lucide-react";
import { HIZMET_TURLERI, HIZMET_PANEL_ADLARI, LED_TURU, type HizmetTuru } from "@/lib/hizmet-turleri";

// Sunucudaki SABIT_SINIRI ile aynı olmalı (lib/referans-dogrula.ts)
const SABIT_SINIRI = 4;

export type Referans = {
  id: string;
  baslik: string;
  baslikEng: string | null;
  baslikGer: string | null;
  metin: string;
  metinEng: string | null;
  metinGer: string | null;
  tarih: string;
  sira: number;
  aktif: boolean;
  sabit: boolean;
  anasayfada: boolean;
  sadeceLed: boolean;
  hizmetTurleri: HizmetTuru[];
  resimler: string[];
};

/** Form açıkken hangi kaydın düzenlendiğini tutar; null = form kapalı */
export type ReferansFormDurumu = { duzenlenen: Referans | null } | null;

type FormVerisi = {
  baslik: string;
  baslikEng: string;
  baslikGer: string;
  metin: string;
  metinEng: string;
  metinGer: string;
  tarih: string;
  sira: string;
  aktif: boolean;
  sabit: boolean;
  anasayfada: boolean;
  sadeceLed: boolean;
  hizmetTurleri: HizmetTuru[];
  resimler: string[];
};

const BOS_FORM: FormVerisi = {
  baslik: "",
  baslikEng: "",
  baslikGer: "",
  metin: "",
  metinEng: "",
  metinGer: "",
  tarih: "",
  sira: "0",
  aktif: true,
  sabit: false,
  anasayfada: false,
  sadeceLed: false,
  hizmetTurleri: [],
  resimler: [],
};

const inputStil =
  "w-full bg-zemin border border-cizgi rounded-xl px-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";

export default function ReferansYonetimi() {
  const [formDurumu, setFormDurumu] = useState<ReferansFormDurumu>(null);
  const [referanslar, setReferanslar] = useState<Referans[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [form, setForm] = useState<FormVerisi>(BOS_FORM);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [resimYukleniyor, setResimYukleniyor] = useState(false);
  const [bildirim, setBildirim] = useState<{ tip: "basarili" | "hata"; mesaj: string } | null>(null);
  const dosyaGirdiRef = useRef<HTMLInputElement>(null);

  const bildirimGoster = (tip: "basarili" | "hata", mesaj: string) => {
    setBildirim({ tip, mesaj });
    setTimeout(() => setBildirim(null), 3500);
  };

  const referanslariGetir = useCallback(async () => {
    setYukleniyor(true);
    try {
      const yanit = await fetch("/api/y6m2-panel/referanslar");
      if (yanit.ok) setReferanslar(await yanit.json());
    } catch {
      // Ağ hatasında liste boş kalır, kullanıcı sayfayı yenileyebilir
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    referanslariGetir();
  }, [referanslariGetir]);

  // Form açıldığında (yeni veya düzenleme) alanları dolduruyoruz
  useEffect(() => {
    if (!formDurumu) return;
    const d = formDurumu.duzenlenen;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm(
      d
        ? {
            baslik: d.baslik,
            baslikEng: d.baslikEng ?? "",
            baslikGer: d.baslikGer ?? "",
            metin: d.metin,
            metinEng: d.metinEng ?? "",
            metinGer: d.metinGer ?? "",
            tarih: d.tarih,
            sira: String(d.sira),
            aktif: d.aktif,
            sabit: d.sabit,
            anasayfada: d.anasayfada,
            sadeceLed: d.sadeceLed,
            hizmetTurleri: d.hizmetTurleri,
            resimler: d.resimler,
          }
        : BOS_FORM
    );
  }, [formDurumu]);

  const resimYukle = async (dosyalar: FileList) => {
    setResimYukleniyor(true);
    try {
      for (const dosya of Array.from(dosyalar).slice(0, 12)) {
        const govde = new FormData();
        govde.append("dosya", dosya);

        const yanit = await fetch("/api/y6m2-panel/upload", { method: "POST", body: govde });
        const veri = await yanit.json();

        if (!yanit.ok) {
          bildirimGoster("hata", veri.hata ?? "Resim yüklenemedi.");
          continue;
        }
        setForm((p) => ({ ...p, resimler: [...p.resimler, veri.url].slice(0, 12) }));
      }
    } catch {
      bildirimGoster("hata", "Resim yüklenirken bir hata oluştu.");
    } finally {
      setResimYukleniyor(false);
      // Aynı dosyayı tekrar seçebilmek için girdiyi sıfırlıyoruz
      if (dosyaGirdiRef.current) dosyaGirdiRef.current.value = "";
    }
  };

  const kaydet = async () => {
    if (!form.baslik.trim() || !form.metin.trim() || !form.tarih) {
      bildirimGoster("hata", "Başlık, metin ve tarih zorunludur.");
      return;
    }

    setKaydediliyor(true);
    try {
      const duzenlenen = formDurumu?.duzenlenen;
      const yanit = await fetch(
        duzenlenen ? `/api/y6m2-panel/referanslar/${duzenlenen.id}` : "/api/y6m2-panel/referanslar",
        {
          method: duzenlenen ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, sira: Number(form.sira) || 0 }),
        }
      );

      const veri = await yanit.json();
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "İşlem başarısız.");
        return;
      }

      bildirimGoster("basarili", duzenlenen ? "Referans güncellendi." : "Referans eklendi.");
      setFormDurumu(null);
      referanslariGetir();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  };

  const sil = async (referans: Referans) => {
    if (!confirm(`"${referans.baslik}" referansı silinecek. Emin misiniz?`)) return;

    try {
      const yanit = await fetch(`/api/y6m2-panel/referanslar/${referans.id}`, { method: "DELETE" });
      if (!yanit.ok) {
        bildirimGoster("hata", "Referans silinemedi.");
        return;
      }
      bildirimGoster("basarili", "Referans silindi.");
      referanslariGetir();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    }
  };

  const sabitSayisi = referanslar.filter((r) => r.sabit).length;

  // Listeden tek tıkla sabitle / sabitlemeyi kaldır
  const sabitDegistir = async (referans: Referans) => {
    if (!referans.sabit && sabitSayisi >= SABIT_SINIRI) {
      bildirimGoster("hata", `En fazla ${SABIT_SINIRI} referans sabitlenebilir.`);
      return;
    }

    try {
      const yanit = await fetch(`/api/y6m2-panel/referanslar/${referans.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...referans, sabit: !referans.sabit }),
      });
      const veri = await yanit.json();
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "İşlem başarısız.");
        return;
      }
      bildirimGoster("basarili", referans.sabit ? "Sabitleme kaldırıldı." : "Referans sabitlendi.");
      referanslariGetir();
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    }
  };

  // Formdaki kutu: sınır doluysa, zaten sabit olan kayıt dışında işaretlenemez
  const sabitDolu = sabitSayisi - (formDurumu?.duzenlenen?.sabit ? 1 : 0) >= SABIT_SINIRI;

  const turDegistir = (tur: HizmetTuru) =>
    setForm((p) => {
      const hizmetTurleri = p.hizmetTurleri.includes(tur)
        ? p.hizmetTurleri.filter((t) => t !== tur)
        : [...p.hizmetTurleri, tur];
      return { ...p, hizmetTurleri, sadeceLed: p.sadeceLed && hizmetTurleri.includes(LED_TURU) };
    });

  // İlk resim kapak olarak kullanılıyor; seçilen resmi başa alır
  const kapakYap = (i: number) =>
    setForm((p) => ({ ...p, resimler: [p.resimler[i], ...p.resimler.filter((_, j) => j !== i)] }));

  const tarihYaz = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("tr-TR", { timeZone: "UTC" });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
        <h1 className="text-2xl md:text-3xl font-bold text-metin">Referanslar</h1>
        <button
          onClick={() => setFormDurumu({ duzenlenen: null })}
          className="flex items-center gap-2 bg-vurgu text-zemin font-semibold px-5 py-2.5 rounded-full hover:bg-vurgu-acik transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Yeni Referans Ekle
        </button>
      </div>
      <p className="text-metin/50 text-sm mb-8">
        Yayındaki işler sitedeki <span className="text-metin/70">Referanslar</span> sayfasında görünür.
        Hizmet türü <span className="text-metin/70">LED ekran</span> olanlar ayrıca LED Ekran sayfasında
        listelenir; orada sabitlenenler üstteki geçişli alanda gösterilir. Bir işi yalnızca LED Ekran
        sayfasında göstermek için formdaki ilgili kutuyu işaretleyin.{" "}
        <span className="text-metin/70">
          Sabitlenen: {sabitSayisi}/{SABIT_SINIRI}
        </span>
      </p>

      {yukleniyor ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-vurgu animate-spin" />
        </div>
      ) : referanslar.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-cizgi rounded-2xl">
          <p className="text-metin/50 text-sm">Henüz referans eklenmemiş.</p>
        </div>
      ) : (
        <div className="border border-cizgi rounded-2xl overflow-hidden overflow-x-auto">
          <table className="w-full min-w-150">
            <thead className="bg-yuzey">
              <tr>
                <th className="text-left px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">Referans</th>
                <th className="text-left px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">Tarih</th>
                <th className="text-left px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">Durum</th>
                <th className="text-right px-5 py-3.5 text-xs uppercase tracking-wider text-metin/50 font-semibold">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {referanslar.map((referans) => (
                <tr key={referans.id} className="border-t border-cizgi">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-10 rounded-lg bg-yuzey border border-cizgi shrink-0 overflow-hidden">
                        {referans.resimler[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={referans.resimler[0]} alt={referans.baslik} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-metin text-sm font-medium truncate">{referans.baslik}</p>
                        <p className="text-metin/40 text-xs">
                          {referans.resimler.length} resim
                          {referans.hizmetTurleri.length > 0 &&
                            ` · ${referans.hizmetTurleri.map((tur) => HIZMET_PANEL_ADLARI[tur]).join(", ")}`}
                        </p>
                        {referans.sadeceLed && (
                          <p className="text-[11px] text-vurgu mt-0.5">Yalnızca LED Ekran sayfasında</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-metin/60 whitespace-nowrap">
                    {tarihYaz(referans.tarih)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border ${
                        referans.aktif
                          ? "text-basari border-basari/40 bg-basari/10"
                          : "text-metin/40 border-cizgi"
                      }`}
                    >
                      {referans.aktif ? "Yayında" : "Gizli"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => sabitDegistir(referans)}
                        aria-label={referans.sabit ? "Sabitlemeyi kaldır" : "Sabitle"}
                        title={referans.sabit ? "Sabitlemeyi kaldır" : "Sabitle"}
                        aria-pressed={referans.sabit}
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
                          referans.sabit
                            ? "text-zemin bg-vurgu border-vurgu hover:bg-vurgu-acik"
                            : "text-metin/60 border-cizgi hover:text-vurgu hover:border-vurgu"
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setFormDurumu({ duzenlenen: referans })}
                        aria-label="Düzenle"
                        className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-vurgu hover:border-vurgu transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => sil(referans)}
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

      {/* Referans ekleme/düzenleme formu */}
      {formDurumu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setFormDurumu(null)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-yuzey border border-cizgi rounded-2xl p-6 md:p-8">
            <button
              onClick={() => setFormDurumu(null)}
              className="absolute top-5 right-5 text-metin/50 hover:text-metin"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-metin mb-6">
              {formDurumu.duzenlenen ? "Referansı Düzenle" : "Yeni Referans Ekle"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-metin/60 mb-1.5">
                  Etkinlik resimleri (en fazla 12) · ilk resim kapaktır
                </label>

                <input
                  ref={dosyaGirdiRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  onChange={(e) => {
                    if (e.target.files?.length) resimYukle(e.target.files);
                  }}
                  className="hidden"
                />

                {form.resimler.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5 mb-2.5">
                    {form.resimler.map((url, i) => (
                      <div
                        key={`${url}-${i}`}
                        className="relative aspect-video rounded-lg overflow-hidden border border-cizgi bg-zemin"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`Referans resmi ${i + 1}`} className="w-full h-full object-cover" />
                        <button
                          onClick={() =>
                            setForm((p) => ({ ...p, resimler: p.resimler.filter((_, j) => j !== i) }))
                          }
                          aria-label="Resmi kaldır"
                          className="absolute top-1 right-1 w-6 h-6 rounded-md bg-zemin/85 border border-cizgi flex items-center justify-center text-metin/70 hover:text-red-400 hover:border-red-400/50 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {i === 0 ? (
                          <span className="absolute bottom-1 left-1 rounded-md bg-vurgu text-zemin text-[10px] font-semibold px-1.5 py-0.5">
                            Kapak
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => kapakYap(i)}
                            className="absolute bottom-1 left-1 rounded-md bg-zemin/85 text-metin text-[10px] px-1.5 py-0.5 hover:text-vurgu"
                          >
                            Kapak yap
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => dosyaGirdiRef.current?.click()}
                  disabled={resimYukleniyor || form.resimler.length >= 12}
                  className="w-full py-4 rounded-xl border border-dashed border-cizgi bg-zemin flex flex-col items-center justify-center gap-1.5 text-metin/50 hover:border-vurgu hover:text-metin/70 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {resimYukleniyor ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-vurgu" />
                      <span className="text-xs">Yükleniyor...</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="w-5 h-5" />
                      <span className="text-xs">Resim eklemek için tıklayın</span>
                      <span className="text-[10px] text-metin/35">JPG, PNG, WEBP · her biri en fazla 5 MB</span>
                    </>
                  )}
                </button>
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Başlık (Türkçe)</label>
                <input
                  type="text"
                  value={form.baslik}
                  onChange={(e) => setForm({ ...form, baslik: e.target.value })}
                  placeholder="Örn. XYZ Festivali Ana Sahne LED Ekranı"
                  className={inputStil}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-metin/60 mb-1.5">Başlık (English)</label>
                  <input
                    type="text"
                    value={form.baslikEng}
                    onChange={(e) => setForm({ ...form, baslikEng: e.target.value })}
                    placeholder="Boş bırakılırsa Türkçesi kullanılır"
                    className={inputStil}
                  />
                </div>
                <div>
                  <label className="block text-xs text-metin/60 mb-1.5">Başlık (Deutsch)</label>
                  <input
                    type="text"
                    value={form.baslikGer}
                    onChange={(e) => setForm({ ...form, baslikGer: e.target.value })}
                    placeholder="Boş bırakılırsa Türkçesi kullanılır"
                    className={inputStil}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">
                  Etkinlik metni (Türkçe)
                </label>
                <textarea
                  value={form.metin}
                  onChange={(e) => setForm({ ...form, metin: e.target.value })}
                  placeholder="Bu etkinlikte ne yaptığınızı anlatın..."
                  rows={5}
                  className={`${inputStil} resize-y`}
                />
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Etkinlik metni (English)</label>
                <textarea
                  value={form.metinEng}
                  onChange={(e) => setForm({ ...form, metinEng: e.target.value })}
                  placeholder="Boş bırakılırsa Türkçesi kullanılır"
                  rows={3}
                  className={`${inputStil} resize-y`}
                />
              </div>

              <div>
                <label className="block text-xs text-metin/60 mb-1.5">Etkinlik metni (Deutsch)</label>
                <textarea
                  value={form.metinGer}
                  onChange={(e) => setForm({ ...form, metinGer: e.target.value })}
                  placeholder="Boş bırakılırsa Türkçesi kullanılır"
                  rows={3}
                  className={`${inputStil} resize-y`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-metin/60 mb-1.5">
                    <CalendarDays className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                    Yapıldığı tarih
                  </label>
                  <input
                    type="date"
                    value={form.tarih}
                    onChange={(e) => setForm({ ...form, tarih: e.target.value })}
                    className={inputStil}
                  />
                </div>
                <div>
                  <label className="block text-xs text-metin/60 mb-1.5">Sıra (küçük olan üstte)</label>
                  <input
                    type="number"
                    value={form.sira}
                    onChange={(e) => setForm({ ...form, sira: e.target.value })}
                    className={inputStil}
                  />
                </div>
              </div>

              <fieldset>
                <legend className="block text-xs text-metin/60 mb-2">
                  Bu işte sağlanan hizmetler (birden fazla seçilebilir)
                </legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {HIZMET_TURLERI.map((tur) => (
                    <label key={tur} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.hizmetTurleri.includes(tur)}
                        onChange={() => turDegistir(tur)}
                        className="w-4 h-4 accent-vurgu"
                      />
                      <span className="text-sm text-metin/70">{HIZMET_PANEL_ADLARI[tur]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {form.hizmetTurleri.includes(LED_TURU) && (
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.sadeceLed}
                    onChange={(e) => setForm({ ...form, sadeceLed: e.target.checked })}
                    className="w-4 h-4 mt-0.5 accent-vurgu"
                  />
                  <span className="text-sm text-metin/70">
                    Yalnızca LED Ekran sayfasında göster
                    <span className="block text-xs text-metin/45">
                      İşaretlenirse bu iş Referanslar sayfasındaki listede yer almaz.
                    </span>
                  </span>
                </label>
              )}

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                  className="w-4 h-4 accent-vurgu"
                />
                <span className="text-sm text-metin/70">Sitede yayında olsun</span>
              </label>

              <label
                className={`flex items-center gap-2.5 ${
                  sabitDolu && !form.sabit ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <input
                  type="checkbox"
                  checked={form.sabit}
                  disabled={sabitDolu && !form.sabit}
                  onChange={(e) => setForm({ ...form, sabit: e.target.checked })}
                  className="w-4 h-4 accent-vurgu"
                />
                <span className="text-sm text-metin/70">
                  LED Ekran sayfasında üstte sabitle ({sabitSayisi}/{SABIT_SINIRI})
                </span>
              </label>

              <button
                onClick={kaydet}
                disabled={kaydediliyor || resimYukleniyor}
                className="w-full bg-vurgu text-zemin font-semibold py-3.5 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors mt-2"
              >
                {kaydediliyor ? "Kaydediliyor..." : "Referansı Kaydet"}
              </button>
            </div>
          </div>
        </div>
      )}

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
