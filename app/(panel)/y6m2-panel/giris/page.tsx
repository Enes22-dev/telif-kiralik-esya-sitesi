"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, MailCheck, ArrowLeft } from "lucide-react";

type Asama = "sifre" | "kod";

export default function AdminGirisPage() {
  const router = useRouter();

  const [asama, setAsama] = useState<Asama>("sifre");
  const [sifre, setSifre] = useState("");
  const [kod, setKod] = useState("");
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  const inputStil =
    "w-full bg-yuzey border border-cizgi rounded-xl px-4 py-3.5 text-sm text-metin placeholder:text-metin/40 focus:outline-none focus:border-vurgu transition-colors";

  // 1. adım: şifre gönderilir, sunucu e-postaya kod yollar
  const sifreGonder = async () => {
    if (!sifre.trim() || yukleniyor) return;

    setYukleniyor(true);
    setHata("");

    try {
      const yanit = await fetch("/api/y6m2-panel/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sifre }),
      });

      const veri = await yanit.json();

      if (!yanit.ok) {
        setHata(veri.hata ?? "Giriş başarısız.");
        return;
      }

      setAsama("kod");
      setSifre("");
    } catch {
      setHata("Bir hata oluştu. Tekrar deneyin.");
    } finally {
      setYukleniyor(false);
    }
  };

  // 2. adım: maildeki kod doğrulanır, oturum açılır
  const kodGonder = async () => {
    if (kod.trim().length !== 6 || yukleniyor) return;

    setYukleniyor(true);
    setHata("");

    try {
      const yanit = await fetch("/api/y6m2-panel/dogrula", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kod: kod.trim() }),
      });

      const veri = await yanit.json();

      if (!yanit.ok) {
        setHata(veri.hata ?? "Doğrulama başarısız.");
        // Kod çerezi düşmüşse şifre adımına geri dönüyoruz
        if (veri.bastanBasla) {
          setAsama("sifre");
          setKod("");
        }
        return;
      }

      router.push("/y6m2-panel");
      router.refresh();
    } catch {
      setHata("Bir hata oluştu. Tekrar deneyin.");
    } finally {
      setYukleniyor(false);
    }
  };

  const basaDon = () => {
    setAsama("sifre");
    setKod("");
    setHata("");
  };

  return (
    <div className="min-h-screen bg-zemin flex items-center justify-center px-6">
      <div className="w-full max-w-sm bg-white/5 backdrop-blur-sm border border-cizgi rounded-2xl p-8">
        <div className="w-12 h-12 rounded-xl bg-vurgu/20 border border-vurgu/30 flex items-center justify-center mb-6">
          {asama === "sifre" ? (
            <Lock className="w-5 h-5 text-vurgu" />
          ) : (
            <MailCheck className="w-5 h-5 text-vurgu" />
          )}
        </div>

        {asama === "sifre" ? (
          <>
            <h1 className="text-2xl font-bold text-metin mb-2">Admin Girişi</h1>
            <p className="text-metin/50 text-sm mb-8">Devam etmek için şifrenizi girin.</p>

            <input
              type="password"
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sifreGonder()}
              placeholder="Şifre"
              autoFocus
              className={`${inputStil} mb-4`}
            />
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-metin mb-2">Doğrulama Kodu</h1>
            <p className="text-metin/50 text-sm mb-8">
              E-posta adresinize 6 haneli bir kod gönderdik. Kod 5 dakika geçerlidir.
            </p>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={kod}
              onChange={(e) => setKod(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && kodGonder()}
              placeholder="000000"
              autoFocus
              className={`${inputStil} mb-4 text-center text-2xl tracking-[0.5em] font-semibold`}
            />
          </>
        )}

        {hata && (
          <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 rounded-xl p-3.5 mb-4">
            <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <p className="text-metin/80 text-sm">{hata}</p>
          </div>
        )}

        {asama === "sifre" ? (
          <button
            onClick={sifreGonder}
            disabled={yukleniyor}
            className="w-full bg-vurgu text-zemin font-semibold py-3.5 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {yukleniyor ? "Kod gönderiliyor..." : "Devam Et"}
          </button>
        ) : (
          <>
            <button
              onClick={kodGonder}
              disabled={yukleniyor || kod.length !== 6}
              className="w-full bg-vurgu text-zemin font-semibold py-3.5 rounded-full hover:bg-vurgu-acik disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {yukleniyor ? "Doğrulanıyor..." : "Giriş Yap"}
            </button>

            <button
              onClick={basaDon}
              disabled={yukleniyor}
              className="w-full flex items-center justify-center gap-1.5 text-metin/50 hover:text-metin text-sm mt-4 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Şifre adımına dön
            </button>
          </>
        )}
      </div>
    </div>
  );
}
