"use client";

import { useId, useMemo, useState, useRef } from "react";
import Link from "next/link";
import { ShoppingCart, Minus, Plus, Trash2, Check, AlertCircle, Send, Mail, CalendarClock } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useLanguage } from "@/lib/language-context";
import { usePara } from "@/lib/para-context";

type FormVerisi = {
  adSoyad: string;
  telefon: string;
  email: string;
  kurulum: string;
  teslim: string;
  adres: string;
  not: string;
};

type AlanAdi = keyof FormVerisi;

const BOS_FORM: FormVerisi = {
  adSoyad: "",
  telefon: "",
  email: "",
  kurulum: "",
  teslim: "",
  adres: "",
  not: "",
};

const INPUT_STILI =
  "w-full min-w-0 bg-yuzey border border-cizgi rounded-md px-4 py-3 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";

const GUN_MS = 86_400_000;

/** Bugünün "YYYY-MM-DD" karşılığı - tarih alanlarının alt sınırı */
function bugunISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Bileşen dışarıda tanımlı: içeride tanımlansaydı her tuş vuruşunda
// yeniden oluşturulup input'un focus'u kaybolurdu.
function Alan({
  etiket,
  deger,
  degisti,
  dokunuldu,
  hata,
  tip = "text",
  satir,
  min,
  zorunlu = true,
}: {
  etiket: string;
  deger: string;
  degisti: (yeni: string) => void;
  dokunuldu: () => void;
  hata?: string;
  tip?: string;
  satir?: number;
  min?: string;
  zorunlu?: boolean;
}) {
  // Etiket input'a bağlı: dokununca alan seçilsin, ekran okuyucular adı okusun
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs text-metin/60 mb-1.5">
        {etiket}
        {zorunlu && <span className="text-vurgu ml-0.5">*</span>}
      </label>
      {satir ? (
        <textarea
          id={id}
          value={deger}
          onChange={(e) => degisti(e.target.value)}
          onBlur={dokunuldu}
          rows={satir}
          className={`${INPUT_STILI} resize-y ${hata ? "border-red-500/60" : ""}`}
        />
      ) : (
        <input
          type={tip}
          id={id}
          value={deger}
          min={min}
          onChange={(e) => degisti(e.target.value)}
          onBlur={dokunuldu}
          className={`${INPUT_STILI} ${hata ? "border-red-500/60" : ""}`}
        />
      )}
      {hata && (
        <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {hata}
        </p>
      )}
    </div>
  );
}

export default function SepetSayfasi() {
  const { sepetUrunleri, adetArttir, adetAzalt, urunKaldir, sepetiBosalt, toplamTutar } = useCart();
  const { dil, t, yol } = useLanguage();
  const { fiyat, euroYaz, paraBirimi, kur } = usePara();

  const [form, setForm] = useState<FormVerisi>(BOS_FORM);
  const [dokunulan, setDokunulan] = useState<Partial<Record<AlanAdi, boolean>>>({});
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [durum, setDurum] = useState<"bos" | "basarili" | "hata">("bos");
  const [hataMesaji, setHataMesaji] = useState("");
  const [siparisNo, setSiparisNo] = useState("");
  // Şartların onayı ayrı tutuluyor: FormVerisi yalnızca metin alanlarından oluşuyor
  const [sartlarKabul, setSartlarKabul] = useState(false);
  // Tekrar koruması: aynı içerik tekrar gönderilirse (ör. bağlantı koptu, müşteri
  // yeniden bastı) aynı anahtar gidiyor ve sunucu ikinci sipariş açmıyor.
  // İçerik değişirse yeni anahtar üretiliyor.
  const sonGonderim = useRef<{ icerik: string; anahtar: string } | null>(null);

  const bugun = bugunISO();

  // Kurulum gününden geri teslim gününe kadar geçen süre; aynı gün = 1 gün
  const gunSayisi = useMemo(() => {
    if (!form.kurulum || !form.teslim) return 0;
    const fark = new Date(`${form.teslim}T00:00:00Z`).getTime() - new Date(`${form.kurulum}T00:00:00Z`).getTime();
    if (!Number.isFinite(fark) || fark < 0) return 0;
    return Math.max(1, Math.round(fark / GUN_MS));
  }, [form.kurulum, form.teslim]);

  const genelToplamEur = toplamTutar * Math.max(gunSayisi, 1);

  // Tüm doğrulama tek yerde; hem hata mesajları hem butonun aktifliği buradan geliyor.
  const hatalar = useMemo(() => {
    const y: Partial<Record<AlanAdi, string>> = {};

    if (!form.adSoyad.trim()) y.adSoyad = t.siparis.zorunlu;

    if (!form.telefon.trim()) y.telefon = t.siparis.zorunlu;
    else if (!/^[+\d][\d\s()-]{6,}$/.test(form.telefon.trim())) y.telefon = t.siparis.telefonGecersiz;

    if (!form.email.trim()) y.email = t.siparis.zorunlu;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) y.email = t.siparis.emailGecersiz;

    if (!form.kurulum) y.kurulum = t.siparis.zorunlu;
    else if (form.kurulum < bugun) y.kurulum = t.siparis.gecmisTarih;

    if (!form.teslim) y.teslim = t.siparis.zorunlu;
    else if (form.kurulum && form.teslim < form.kurulum) y.teslim = t.siparis.tarihGecersiz;

    if (!form.adres.trim()) y.adres = t.siparis.zorunlu;

    return y;
  }, [form, t, bugun]);

  // "Tüm işlemler doğru yapıldıysa" gönderime izin veriyoruz
  const formGecerli =
    Object.keys(hatalar).length === 0 && sepetUrunleri.length > 0 && sartlarKabul;

  const gonder = async () => {
    if (!formGecerli || gonderiliyor) return;

    setGonderiliyor(true);
    setDurum("bos");
    setHataMesaji("");

    const govde = {
      ...form,
      dil,
      sartlar: sartlarKabul,
      // Fiyat göndermiyoruz: sunucu tutarı veritabanındaki fiyatlardan hesaplıyor
      urunler: sepetUrunleri.map((u) => ({ id: u.id, adet: u.adet })),
    };
    const icerik = JSON.stringify(govde);
    if (sonGonderim.current?.icerik !== icerik) {
      sonGonderim.current = { icerik, anahtar: crypto.randomUUID() };
    }

    try {
      const yanit = await fetch("/api/siparis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...govde, istekAnahtari: sonGonderim.current.anahtar }),
      });

      const veri = await yanit.json().catch(() => null);

      if (!yanit.ok) {
        // Sunucu mesajları Türkçe; diğer dillerde çevrili genel mesajı gösteriyoruz
        setHataMesaji(dil === "tr" && veri?.hata ? veri.hata : t.siparis.hata);
        setDurum("hata");
        return;
      }

      sonGonderim.current = null;
      setSiparisNo(veri?.siparisNo ?? "");
      setDurum("basarili");
      setForm(BOS_FORM);
      setDokunulan({});
      setSartlarKabul(false);
      sepetiBosalt();
    } catch {
      setHataMesaji(t.siparis.hata);
      setDurum("hata");
    } finally {
      setGonderiliyor(false);
    }
  };

  const guncelle = (ad: AlanAdi) => (yeni: string) => setForm((p) => ({ ...p, [ad]: yeni }));
  const dokun = (ad: AlanAdi) => () => setDokunulan((p) => ({ ...p, [ad]: true }));
  // Hatayı sadece kullanıcı o alandan çıktıktan sonra gösteriyoruz
  const hataGoster = (ad: AlanAdi) => (dokunulan[ad] ? hatalar[ad] : undefined);

  // Sipariş gönderildikten sonra sepet boşaldığı için önce bu ekranı gösteriyoruz
  if (durum === "basarili") {
    return (
      <section className="bg-zemin px-6 py-24 md:py-32 min-h-[60vh]">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-basari/15 border border-basari/40 flex items-center justify-center mx-auto mb-6">
            <Check className="w-7 h-7 text-basari" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-normal tracking-[-0.01em] text-metin mb-5">{t.siparis.basarili}</h1>

          {/* Kullanıcının kaçırmaması gereken kalıcı bilgilendirme */}
          <div className="flex items-start gap-3.5 text-left bg-vurgu/12 border border-vurgu/45 rounded-lg p-5 md:p-6 mb-6">
            <Mail className="w-6 h-6 text-vurgu shrink-0 mt-0.5" />
            <p className="text-metin text-base md:text-lg font-semibold leading-relaxed">
              {t.siparis.basariliAciklama}
            </p>
          </div>

          {siparisNo && (
            <p className="text-metin/50 text-sm mb-6">
              {t.siparis.siparisNo}:{" "}
              <span className="text-metin/80 font-mono">{siparisNo}</span>
            </p>
          )}

          <Link
            href={yol("/magaza")}
            className="inline-block bg-vurgu text-zemin font-semibold px-7 py-3 rounded-md hover:bg-vurgu-acik transition-colors text-sm"
          >
            {t.sepet.magazayaGit}
          </Link>
        </div>
      </section>
    );
  }

  if (sepetUrunleri.length === 0) {
    return (
      <section className="bg-zemin px-6 py-24 md:py-32 min-h-[60vh]">
        <div className="max-w-lg mx-auto text-center">
          <ShoppingCart className="w-12 h-12 text-metin/25 mx-auto mb-6" />
          <h1 className="text-3xl md:text-4xl font-display font-normal tracking-[-0.01em] text-metin mb-3">{t.sepet.bos}</h1>
          <p className="text-metin/60 mb-8">{t.sepet.bosAciklama}</p>
          <Link
            href={yol("/magaza")}
            className="inline-block bg-vurgu text-zemin font-semibold px-7 py-3 rounded-md hover:bg-vurgu-acik transition-colors text-sm"
          >
            {t.sepet.magazayaGit}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-zemin px-6 py-16 md:py-24 min-h-[60vh]">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-display font-normal tracking-[-0.01em] text-metin mb-6">{t.sepet.baslik}</h1>

        {/* Siparişin onaya düşeceği ve mail geleceği bilgisi - sayfanın en üstünde, kaçırılmayacak şekilde */}
        <div className="flex items-start gap-3.5 bg-vurgu/12 border border-vurgu/45 rounded-lg p-5 mb-10">
          <Mail className="w-5 h-5 md:w-6 md:h-6 text-vurgu shrink-0 mt-0.5" />
          <p className="text-metin text-sm md:text-base font-medium leading-relaxed">
            {t.siparis.onayUyarisi}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-start">
          {/* Sol: sepetteki ürünler + tutar özeti */}
          <div className="bg-white/5 backdrop-blur-sm border border-cizgi rounded-lg p-5 md:p-6">
            <h2 className="text-lg font-semibold text-metin mb-5">{t.sepet.urunler}</h2>

            <div className="space-y-4">
              {sepetUrunleri.map((urun) => (
                <div
                  key={urun.id}
                  className="flex items-center gap-4 border-b border-cizgi last:border-b-0 pb-4 last:pb-0"
                >
                  <div className="w-16 h-16 rounded-md bg-gorsel border border-cizgi shrink-0 overflow-hidden">
                    {urun.resimUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={urun.resimUrl} alt={urun.ad} className="w-full h-full object-contain p-0.5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-metin text-sm font-medium truncate">{urun.ad}</p>
                    <p className="text-metin/50 text-xs mt-0.5">
                      {fiyat(urun.fiyat)} / {t.shop.gun}
                    </p>
                    <div className="flex items-center gap-2.5 mt-2">
                      <button
                        onClick={() => adetAzalt(urun.id)}
                        aria-label={`${t.sepet.azalt}: ${urun.ad}`}
                        className="w-6 h-6 rounded-full border border-cizgi flex items-center justify-center text-metin/70 hover:border-vurgu transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm text-metin w-5 text-center">{urun.adet}</span>
                      <button
                        onClick={() => adetArttir(urun.id)}
                        aria-label={`${t.sepet.artir}: ${urun.ad}`}
                        className="w-6 h-6 rounded-full border border-cizgi flex items-center justify-center text-metin/70 hover:border-vurgu transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-metin font-semibold text-sm">
                      {fiyat(urun.fiyat * urun.adet)}
                    </p>
                    <button
                      onClick={() => urunKaldir(urun.id)}
                      aria-label={`${t.sepet.kaldir}: ${urun.ad}`}
                      className="text-metin/40 hover:text-red-400 transition-colors mt-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-cizgi mt-5 pt-5 space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-metin/60">{t.sepet.gunluk}</span>
                <span className="text-metin">{fiyat(toplamTutar)}</span>
              </div>

              <div className="flex items-start justify-between text-sm gap-4">
                <span className="text-metin/60 flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" />
                  {t.siparis.gunSayisi}
                </span>
                <span className="text-metin text-right">
                  {gunSayisi > 0 ? (
                    <>
                      {gunSayisi} {t.siparis.gun}
                    </>
                  ) : (
                    <span className="text-metin/40">—</span>
                  )}
                </span>
              </div>

              {gunSayisi > 0 && (
                <p className="text-metin/40 text-xs -mt-1">
                  {t.siparis.kiralamaSuresi}
                </p>
              )}

              <div className="flex items-center justify-between pt-2.5 border-t border-cizgi">
                <span className="text-metin font-semibold">{t.siparis.genelToplam}</span>
                <span className="text-xl font-bold text-vurgu">
                  {gunSayisi > 0 ? fiyat(genelToplamEur) : <span className="text-metin/40 text-base">—</span>}
                </span>
              </div>

              {/* TR seçiliyken tutar TL gösteriliyor; euro karşılığı ve kullanılan kur da yazılıyor */}
              {paraBirimi === "TRY" && (
                <div className="pt-1 space-y-1">
                  {gunSayisi > 0 && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-metin/45">{t.para.euroKarsiligi}</span>
                      <span className="text-metin/60">{euroYaz(genelToplamEur)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-metin/45">{t.para.kurSatiri}</span>
                    <span className="text-metin/60">
                      1 € = {kur.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} ₺
                    </span>
                  </div>
                  <p className="text-metin/35 text-xs pt-1">{t.para.kurBilgisi}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sağ: sipariş formu */}
          <div className="bg-white/5 backdrop-blur-sm border border-cizgi rounded-lg p-5 md:p-6">
            <h2 className="text-lg font-semibold text-metin mb-1.5">{t.siparis.baslik}</h2>
            <p className="text-metin/50 text-sm mb-6">{t.siparis.aciklama}</p>

            <div className="space-y-4">
              <Alan
                etiket={t.siparis.adSoyad}
                deger={form.adSoyad}
                degisti={guncelle("adSoyad")}
                dokunuldu={dokun("adSoyad")}
                hata={hataGoster("adSoyad")}
              />
              <Alan
                etiket={t.siparis.telefon}
                deger={form.telefon}
                degisti={guncelle("telefon")}
                dokunuldu={dokun("telefon")}
                hata={hataGoster("telefon")}
                tip="tel"
              />
              <Alan
                etiket={t.siparis.email}
                deger={form.email}
                degisti={guncelle("email")}
                dokunuldu={dokun("email")}
                hata={hataGoster("email")}
                tip="email"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Alan
                  etiket={t.siparis.kurulum}
                  deger={form.kurulum}
                  degisti={guncelle("kurulum")}
                  dokunuldu={dokun("kurulum")}
                  hata={hataGoster("kurulum")}
                  tip="date"
                  min={bugun}
                />
                <Alan
                  etiket={t.siparis.teslim}
                  deger={form.teslim}
                  degisti={guncelle("teslim")}
                  dokunuldu={dokun("teslim")}
                  hata={hataGoster("teslim")}
                  tip="date"
                  min={form.kurulum || bugun}
                />
              </div>

              <Alan
                etiket={t.siparis.adres}
                deger={form.adres}
                degisti={guncelle("adres")}
                dokunuldu={dokun("adres")}
                hata={hataGoster("adres")}
                satir={3}
              />

              <Alan
                etiket={t.siparis.not}
                deger={form.not}
                degisti={guncelle("not")}
                dokunuldu={dokun("not")}
                satir={3}
                zorunlu={false}
              />

              {/* İptal koşulu sipariş verilmeden önce görünür olmalı */}
              <p className="text-metin/45 text-xs leading-relaxed bg-white/5 border border-cizgi rounded-md p-3.5">
                {t.siparis.iptalUyarisi}
              </p>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sartlarKabul}
                  onChange={(e) => setSartlarKabul(e.target.checked)}
                  className="mt-0.5 w-4 h-4 shrink-0 accent-vurgu cursor-pointer"
                />
                <span className="text-metin/70 text-xs leading-relaxed">
                  {t.siparis.sartlarOnayi}
                  <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                    <Link
                      href={yol("/agb")}
                      target="_blank"
                      onClick={(e) => e.stopPropagation()}
                      className="text-vurgu hover:underline underline-offset-4"
                    >
                      {t.footer.agb}
                    </Link>
                    <Link
                      href={yol("/cayma-hakki")}
                      target="_blank"
                      onClick={(e) => e.stopPropagation()}
                      className="text-vurgu hover:underline underline-offset-4"
                    >
                      {t.footer.caymaHakki}
                    </Link>
                    <Link
                      href={yol("/gizlilik")}
                      target="_blank"
                      onClick={(e) => e.stopPropagation()}
                      className="text-vurgu hover:underline underline-offset-4"
                    >
                      {t.footer.gizlilik}
                    </Link>
                  </span>
                </span>
              </label>

              <button
                onClick={gonder}
                disabled={!formGecerli || gonderiliyor}
                aria-disabled={!formGecerli || gonderiliyor}
                className="w-full flex items-center justify-center gap-2.5 bg-vurgu text-zemin font-semibold py-3.5 rounded-md hover:bg-vurgu-acik disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-vurgu transition-colors mt-2"
              >
                {gonderiliyor ? (
                  t.siparis.gonderiliyor
                ) : (
                  <>
                    {t.siparis.gonder}
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Buton neden pasif, kullanıcı görsün */}
              {!formGecerli && !gonderiliyor && (
                <p className="text-metin/45 text-xs text-center">
                  {Object.keys(hatalar).length === 0 && sepetUrunleri.length > 0
                    ? t.siparis.sartlarZorunlu
                    : t.siparis.formEksik}
                </p>
              )}

              {durum === "hata" && (
                <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 rounded-md p-4">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <p className="text-metin/80 text-sm">{hataMesaji || t.siparis.hata}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
