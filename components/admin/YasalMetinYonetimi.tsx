"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  AlertCircle,
  RotateCcw,
  ExternalLink,
  TriangleAlert,
} from "lucide-react";
import { translations, type Dil } from "@/lib/translations";
import { yerelYol } from "@/lib/i18n";
import { taslakMi, yasalMetinler, type YasalAnahtar, type YasalMetin } from "@/lib/yasal-metinler";
import type { PaneldekiYasalMetin } from "@/lib/yasal-metin-veri";

// lib/yasal-metin-veri.ts → YASAL_ANAHTARLAR / YASAL_YOLLAR ile aynı sırada
const SAYFALAR: { anahtar: YasalAnahtar; yol: string }[] = [
  { anahtar: "impressum", yol: "/impressum" },
  { anahtar: "kvkk", yol: "/kvkk" },
  { anahtar: "gdpr", yol: "/gdpr" },
  { anahtar: "gizlilik", yol: "/gizlilik" },
  { anahtar: "agb", yol: "/agb" },
  { anahtar: "caymaHakki", yol: "/cayma-hakki" },
];

const DILLER: { kod: Dil; etiket: string }[] = [
  { kod: "tr", etiket: "Türkçe" },
  { kod: "eng", etiket: "English" },
  { kod: "ger", etiket: "Deutsch" },
];

type Metinler = Record<YasalAnahtar, Record<Dil, PaneldekiYasalMetin>>;

/** Düzenleme biçimi: paragraflar boş satırla, maddeler satır satır ayrılıyor */
type FormBolum = { id: number; baslik: string; paragraflar: string; maddeler: string };
type Form = { giris: string; sonGuncelleme: string; bolumler: FormBolum[] };

let sonId = 0;
const yeniId = () => ++sonId;

function formaCevir(metin: YasalMetin): Form {
  return {
    giris: metin.giris,
    sonGuncelleme: metin.sonGuncelleme,
    bolumler: metin.bolumler.map((b) => ({
      id: yeniId(),
      baslik: b.baslik,
      paragraflar: (b.paragraflar ?? []).join("\n\n"),
      maddeler: (b.maddeler ?? []).join("\n"),
    })),
  };
}

function metneCevir(form: Form): YasalMetin {
  return {
    giris: form.giris,
    sonGuncelleme: form.sonGuncelleme,
    bolumler: form.bolumler.map((b) => ({
      baslik: b.baslik,
      paragraflar: b.paragraflar.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
      maddeler: b.maddeler.split("\n").map((m) => m.trim()).filter(Boolean),
    })),
  };
}

/** Sitedeki tarih yazımıyla aynı: TR/DE "20.08.2026", EN "20 August 2026" */
function bugunuYaz(dil: Dil): string {
  const bugun = new Date();
  if (dil === "eng") {
    return bugun.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }
  const iki = (n: number) => String(n).padStart(2, "0");
  return `${iki(bugun.getDate())}.${iki(bugun.getMonth() + 1)}.${bugun.getFullYear()}`;
}

const sayfaAdi = (anahtar: YasalAnahtar) => translations.tr.footer[anahtar];

export default function YasalMetinYonetimi({ metinler: ilkMetinler }: { metinler: Metinler }) {
  const [metinler, setMetinler] = useState<Metinler>(ilkMetinler);
  const [anahtar, setAnahtar] = useState<YasalAnahtar>("impressum");
  const [dil, setDil] = useState<Dil>("tr");
  const [form, setForm] = useState<Form>(() => formaCevir(ilkMetinler.impressum.tr.metin));
  const [degisti, setDegisti] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [bildirim, setBildirim] = useState<{ tip: "basarili" | "hata"; mesaj: string } | null>(null);

  const bildirimGoster = (tip: "basarili" | "hata", mesaj: string) => {
    setBildirim({ tip, mesaj });
    setTimeout(() => setBildirim(null), 3500);
  };

  const sec = (yeniAnahtar: YasalAnahtar, yeniDil: Dil) => {
    if (yeniAnahtar === anahtar && yeniDil === dil) return;
    if (degisti && !confirm("Kaydedilmemiş değişiklikler kaybolacak. Devam edilsin mi?")) return;
    setAnahtar(yeniAnahtar);
    setDil(yeniDil);
    setForm(formaCevir(metinler[yeniAnahtar][yeniDil].metin));
    setDegisti(false);
  };

  const guncelle = (degisim: Partial<Form>) => {
    setForm((f) => ({ ...f, ...degisim }));
    setDegisti(true);
  };

  const bolumGuncelle = (id: number, degisim: Partial<FormBolum>) =>
    guncelle({ bolumler: form.bolumler.map((b) => (b.id === id ? { ...b, ...degisim } : b)) });

  const bolumTasi = (i: number, yon: -1 | 1) => {
    const liste = [...form.bolumler];
    [liste[i], liste[i + yon]] = [liste[i + yon], liste[i]];
    guncelle({ bolumler: liste });
  };

  const bolumSil = (bolum: FormBolum) => {
    if (!confirm(`"${bolum.baslik || "Başlıksız"}" bölümü silinecek. Emin misiniz?`)) return;
    guncelle({ bolumler: form.bolumler.filter((b) => b.id !== bolum.id) });
  };

  const bolumEkle = () =>
    guncelle({
      bolumler: [...form.bolumler, { id: yeniId(), baslik: "", paragraflar: "", maddeler: "" }],
    });

  const kaydet = async () => {
    setKaydediliyor(true);
    try {
      const yanit = await fetch("/api/y6m2-panel/yasal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ anahtar, dil, metin: metneCevir(form) }),
      });
      const veri = await yanit.json();
      if (!yanit.ok) {
        bildirimGoster("hata", veri.hata ?? "Kaydedilemedi.");
        return;
      }

      const kaydedilen: YasalMetin = veri.metin;
      setMetinler((m) => ({ ...m, [anahtar]: { ...m[anahtar], [dil]: { metin: kaydedilen, ozel: true } } }));
      setForm(formaCevir(kaydedilen));
      setDegisti(false);
      bildirimGoster("basarili", "Metin kaydedildi.");
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  };

  const varsayilanaDon = async () => {
    if (!confirm("Bu dildeki metin ilk (varsayılan) haline dönecek. Emin misiniz?")) return;

    setKaydediliyor(true);
    try {
      const yanit = await fetch("/api/y6m2-panel/yasal", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ anahtar, dil }),
      });
      if (!yanit.ok) {
        bildirimGoster("hata", "Metin sıfırlanamadı.");
        return;
      }

      const varsayilan = yasalMetinler[anahtar][dil];
      setMetinler((m) => ({ ...m, [anahtar]: { ...m[anahtar], [dil]: { metin: varsayilan, ozel: false } } }));
      setForm(formaCevir(varsayilan));
      setDegisti(false);
      bildirimGoster("basarili", "Varsayılan metne dönüldü.");
    } catch {
      bildirimGoster("hata", "Bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  };

  const ozel = metinler[anahtar][dil].ozel;
  const taslak = taslakMi(metneCevir(form));
  const sitedekiYol = yerelYol(dil, SAYFALAR.find((s) => s.anahtar === anahtar)!.yol);

  const inputStil =
    "w-full bg-zemin border border-cizgi rounded-xl px-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";
  const etiketStil = "block text-xs text-metin/60 mb-1.5";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-metin mb-2">Yasal Metinler</h1>
        <p className="text-sm text-metin/50 max-w-2xl">
          Sitedeki yasal sayfaların metni. Her dil ayrı kaydedilir; kaydettiğiniz metin sitede hemen
          görünür.
        </p>
      </div>

      {/* Sayfa seçimi */}
      <div className="flex flex-wrap gap-2 mb-5">
        {SAYFALAR.map((s) => (
          <button
            key={s.anahtar}
            type="button"
            onClick={() => sec(s.anahtar, dil)}
            className={`px-4 py-2 rounded-xl text-sm border transition-colors ${
              anahtar === s.anahtar
                ? "bg-vurgu/15 text-vurgu border-vurgu/30"
                : "border-cizgi text-metin/60 hover:text-metin hover:border-metin/40"
            }`}
          >
            {sayfaAdi(s.anahtar)}
          </button>
        ))}
      </div>

      <div className="border border-cizgi rounded-2xl bg-yuzey p-5 md:p-7 max-w-4xl">
        {/* Dil seçimi */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div role="tablist" aria-label="Dil" className="flex gap-1.5">
            {DILLER.map((d) => (
              <button
                key={d.kod}
                type="button"
                role="tab"
                aria-selected={dil === d.kod}
                onClick={() => sec(anahtar, d.kod)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  dil === d.kod
                    ? "bg-vurgu text-zemin border-vurgu"
                    : "border-cizgi text-metin/60 hover:text-metin hover:border-metin/40"
                }`}
              >
                {d.etiket}
                {metinler[anahtar][d.kod].ozel && <Check className="w-3 h-3" />}
              </button>
            ))}
          </div>

          <a
            href={sitedekiYol}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-metin/50 hover:text-vurgu transition-colors"
          >
            Sitede görüntüle
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <p className="text-xs text-metin/45 mb-6">
          {ozel
            ? "Bu metin panelden düzenlendi (✓ işaretli diller)."
            : "Şu an sitenin ilk (varsayılan) metni gösteriliyor."}
        </p>

        {taslak && (
          <div className="flex items-start gap-3 bg-vurgu/10 border border-vurgu/40 rounded-xl px-4 py-3 mb-6">
            <TriangleAlert className="w-4 h-4 text-vurgu shrink-0 mt-0.5" />
            <p className="text-xs text-metin/70 leading-relaxed">
              Metinde köşeli parantezli alan var (ör. [Adres]). Bunlar doldurulana kadar sayfada
              ziyaretçiye &quot;taslak&quot; uyarısı gösterilir.
            </p>
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className={etiketStil}>Giriş metni (başlığın altında görünen özet)</label>
            <textarea
              value={form.giris}
              onChange={(e) => guncelle({ giris: e.target.value })}
              rows={3}
              maxLength={3000}
              className={`${inputStil} resize-y`}
            />
          </div>

          {form.bolumler.map((bolum, i) => (
            <div key={bolum.id} className="border border-cizgi rounded-xl p-4 space-y-3 bg-zemin/40">
              <div className="flex items-center gap-2">
                <span className="text-xs text-metin/40 w-6 shrink-0">{i + 1}.</span>
                <input
                  type="text"
                  value={bolum.baslik}
                  onChange={(e) => bolumGuncelle(bolum.id, { baslik: e.target.value })}
                  placeholder="Bölüm başlığı"
                  maxLength={300}
                  className={`${inputStil} font-semibold`}
                />
                <button
                  type="button"
                  onClick={() => bolumTasi(i, -1)}
                  disabled={i === 0}
                  aria-label="Yukarı taşı"
                  className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-vurgu hover:border-vurgu disabled:opacity-30 disabled:pointer-events-none shrink-0"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => bolumTasi(i, 1)}
                  disabled={i === form.bolumler.length - 1}
                  aria-label="Aşağı taşı"
                  className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-vurgu hover:border-vurgu disabled:opacity-30 disabled:pointer-events-none shrink-0"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => bolumSil(bolum)}
                  aria-label="Bölümü sil"
                  className="w-8 h-8 rounded-lg border border-cizgi flex items-center justify-center text-metin/60 hover:text-red-400 hover:border-red-400/50 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <label className={etiketStil}>Paragraflar · paragrafları boş bir satırla ayırın</label>
                <textarea
                  value={bolum.paragraflar}
                  onChange={(e) => bolumGuncelle(bolum.id, { paragraflar: e.target.value })}
                  rows={Math.min(12, Math.max(3, bolum.paragraflar.split("\n").length + 1))}
                  className={`${inputStil} resize-y`}
                />
              </div>

              <div>
                <label className={etiketStil}>Madde listesi · her satır bir madde (isteğe bağlı)</label>
                <textarea
                  value={bolum.maddeler}
                  onChange={(e) => bolumGuncelle(bolum.id, { maddeler: e.target.value })}
                  rows={Math.min(12, Math.max(2, bolum.maddeler.split("\n").length + 1))}
                  className={`${inputStil} resize-y`}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={bolumEkle}
            className="w-full flex items-center justify-center gap-2 border border-dashed border-cizgi rounded-xl py-3 text-sm text-metin/60 hover:border-vurgu hover:text-vurgu transition-colors"
          >
            <Plus className="w-4 h-4" />
            Bölüm ekle
          </button>

          <div>
            <label className={etiketStil}>Son güncelleme tarihi</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.sonGuncelleme}
                onChange={(e) => guncelle({ sonGuncelleme: e.target.value })}
                maxLength={60}
                className={inputStil}
              />
              <button
                type="button"
                onClick={() => guncelle({ sonGuncelleme: bugunuYaz(dil) })}
                className="shrink-0 px-4 rounded-xl border border-cizgi text-xs text-metin/70 hover:text-vurgu hover:border-vurgu transition-colors"
              >
                Bugün
              </button>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            {ozel && (
              <button
                type="button"
                onClick={varsayilanaDon}
                disabled={kaydediliyor}
                className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-cizgi text-sm text-metin/60 hover:text-red-400 hover:border-red-400/50 disabled:opacity-60 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Varsayılana dön
              </button>
            )}
            <button
              type="button"
              onClick={kaydet}
              disabled={kaydediliyor || !degisti}
              className="flex-1 bg-vurgu text-zemin font-semibold py-3.5 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {kaydediliyor
                ? "Kaydediliyor..."
                : `${sayfaAdi(anahtar)} (${DILLER.find((d) => d.kod === dil)!.etiket}) kaydet`}
            </button>
          </div>
        </div>
      </div>

      {/* Bildirim */}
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
