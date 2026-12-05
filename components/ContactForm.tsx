"use client";

import { useState } from "react";
import { Send, Check, AlertCircle } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

type Alan = "email" | "urunAdi" | "adet" | "tarih" | "bitisTarihi" | "konum";

/** Tarayıcının yerel saatine göre bugünün tarihi ("YYYY-MM-DD"); tarih seçicide en erken gün */
function bugun(): string {
  const d = new Date();
  const iki = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
}

/**
 * Teklif ve stok talebi formu. Tarih, adet ve konum ayrı alanlarda alınıyor ki
 * talep e-postası teklif hazırlamak için gerekenleri eksiksiz içersin.
 * `ilkUrun`: ürün sayfasından gelindiyse ürün adı hazır doluyor.
 */
export default function ContactForm({ ilkUrun = "" }: { ilkUrun?: string }) {
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [urunAdi, setUrunAdi] = useState(ilkUrun);
  const [adet, setAdet] = useState("");
  const [tarih, setTarih] = useState("");
  const [bitisTarihi, setBitisTarihi] = useState("");
  const [konum, setKonum] = useState("");
  const [detay, setDetay] = useState("");
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [durum, setDurum] = useState<"bos" | "basarili" | "hata">("bos");
  const [hatalar, setHatalar] = useState<Partial<Record<Alan, string>>>({});

  const dogrula = () => {
    const yeniHatalar: typeof hatalar = {};
    if (!email.trim()) yeniHatalar.email = t.contact.zorunlu;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) yeniHatalar.email = t.contact.emailGecersiz;
    if (!urunAdi.trim()) yeniHatalar.urunAdi = t.contact.zorunlu;

    const adetSayi = Number(adet);
    if (!adet.trim()) yeniHatalar.adet = t.contact.zorunlu;
    else if (!Number.isInteger(adetSayi) || adetSayi < 1 || adetSayi > 100000) {
      yeniHatalar.adet = t.contact.adetGecersiz;
    }

    // "YYYY-MM-DD" biçimindeki tarihler metin olarak doğru sıralanıyor
    if (!tarih) yeniHatalar.tarih = t.contact.zorunlu;
    else if (tarih < bugun()) yeniHatalar.tarih = t.contact.tarihGecersiz;
    if (bitisTarihi && tarih && bitisTarihi < tarih) yeniHatalar.bitisTarihi = t.contact.bitisGecersiz;

    if (!konum.trim()) yeniHatalar.konum = t.contact.zorunlu;

    setHatalar(yeniHatalar);
    return Object.keys(yeniHatalar).length === 0;
  };

  const gonder = async () => {
    if (!dogrula()) return;

    setGonderiliyor(true);
    setDurum("bos");

    try {
      const yanit = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, urunAdi, adet: Number(adet), tarih, bitisTarihi, konum, detay }),
      });

      if (!yanit.ok) throw new Error("Gönderim başarısız");

      setDurum("basarili");
      setEmail("");
      setUrunAdi("");
      setAdet("");
      setTarih("");
      setBitisTarihi("");
      setKonum("");
      setDetay("");
    } catch {
      setDurum("hata");
    } finally {
      setGonderiliyor(false);
    }
  };

  const inputStil =
    "w-full bg-yuzey border border-cizgi rounded-md px-4 py-3.5 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";
  const etiketStil = "block text-xs text-metin/60 mb-1.5";

  const hataYaz = (alan: Alan) =>
    hatalar[alan] && (
      <p id={`${alan}-hata`} className="text-red-400 text-xs mt-1.5 flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5" />
        {hatalar[alan]}
      </p>
    );

  const hataOzellikleri = (alan: Alan) => ({
    "aria-invalid": !!hatalar[alan],
    "aria-describedby": hatalar[alan] ? `${alan}-hata` : undefined,
  });

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-cizgi rounded-lg p-6 md:p-8">
      <h2 className="text-2xl md:text-3xl font-display font-normal tracking-[-0.01em] text-metin mb-6">{t.contact.formBaslik}</h2>

      <div className="space-y-5">
        <div>
          <label htmlFor="talep-email" className={etiketStil}>{t.contact.email}</label>
          <input
            id="talep-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputStil}
            {...hataOzellikleri("email")}
          />
          {hataYaz("email")}
        </div>

        <div className="grid sm:grid-cols-[1fr_8rem] gap-5">
          <div>
            <label htmlFor="talep-urun" className={etiketStil}>{t.contact.urunAdi}</label>
            <input
              id="talep-urun"
              type="text"
              value={urunAdi}
              onChange={(e) => setUrunAdi(e.target.value)}
              placeholder={t.contact.urunPlaceholder}
              maxLength={200}
              className={inputStil}
              {...hataOzellikleri("urunAdi")}
            />
            {hataYaz("urunAdi")}
          </div>

          <div>
            <label htmlFor="talep-adet" className={etiketStil}>{t.contact.adet}</label>
            <input
              id="talep-adet"
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              step={1}
              value={adet}
              onChange={(e) => setAdet(e.target.value)}
              className={inputStil}
              {...hataOzellikleri("adet")}
            />
            {hataYaz("adet")}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="talep-tarih" className={etiketStil}>{t.contact.tarih}</label>
            <input
              id="talep-tarih"
              type="date"
              min={bugun()}
              value={tarih}
              onChange={(e) => setTarih(e.target.value)}
              className={`${inputStil} scheme-dark`}
              {...hataOzellikleri("tarih")}
            />
            {hataYaz("tarih")}
          </div>

          <div>
            <label htmlFor="talep-bitis" className={etiketStil}>{t.contact.bitisTarihi}</label>
            <input
              id="talep-bitis"
              type="date"
              min={tarih || bugun()}
              value={bitisTarihi}
              onChange={(e) => setBitisTarihi(e.target.value)}
              className={`${inputStil} scheme-dark`}
              {...hataOzellikleri("bitisTarihi")}
            />
            {hataYaz("bitisTarihi")}
          </div>
        </div>

        <div>
          <label htmlFor="talep-konum" className={etiketStil}>{t.contact.konum}</label>
          <input
            id="talep-konum"
            type="text"
            value={konum}
            onChange={(e) => setKonum(e.target.value)}
            placeholder={t.contact.konumPlaceholder}
            maxLength={200}
            className={inputStil}
            {...hataOzellikleri("konum")}
          />
          {hataYaz("konum")}
        </div>

        <div>
          <label htmlFor="talep-detay" className={etiketStil}>{t.contact.detay}</label>
          <textarea
            id="talep-detay"
            value={detay}
            onChange={(e) => setDetay(e.target.value)}
            placeholder={t.contact.detayPlaceholder}
            rows={4}
            maxLength={5000}
            className={`${inputStil} resize-y`}
          />
        </div>

        <button
          onClick={gonder}
          disabled={gonderiliyor}
          className="w-full flex items-center justify-center gap-2.5 bg-vurgu text-zemin font-semibold py-3.5 rounded-md hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {gonderiliyor ? (
            t.contact.gonderiliyor
          ) : (
            <>
              {t.contact.gonder}
              <Send className="w-4 h-4" />
            </>
          )}
        </button>

        {durum === "basarili" && (
          <div className="flex items-start gap-2.5 bg-basari/15 border border-basari/30 rounded-md p-4">
            <Check className="w-4 h-4 text-basari mt-0.5 shrink-0" />
            <p className="text-metin/80 text-sm">{t.contact.basarili}</p>
          </div>
        )}

        {durum === "hata" && (
          <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 rounded-md p-4">
            <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <p className="text-metin/80 text-sm">{t.contact.hata}</p>
          </div>
        )}
      </div>
    </div>
  );
}
