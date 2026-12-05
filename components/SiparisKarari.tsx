"use client";

import { useState } from "react";
import { Check, X, AlertCircle, Loader2 } from "lucide-react";

type Islem = "onayla" | "reddet";

export default function SiparisKarari({
  siparisId,
  islem,
  token,
}: {
  siparisId: string;
  islem: Islem;
  token: string;
}) {
  const [durum, setDurum] = useState<"hazir" | "gonderiliyor" | "bitti" | "hata">("hazir");
  const [mesaj, setMesaj] = useState("");
  const [mailGitti, setMailGitti] = useState(true);
  const [mailHatasi, setMailHatasi] = useState("");

  const onayla = islem === "onayla";

  const gonder = async () => {
    setDurum("gonderiliyor");
    try {
      const yanit = await fetch("/api/siparis/karar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siparisId, islem, token }),
      });
      const veri = await yanit.json();

      if (!yanit.ok) {
        setMesaj(veri?.hata ?? "İşlem tamamlanamadı.");
        setDurum("hata");
        return;
      }

      setMailGitti(veri?.mailGitti !== false);
      setMailHatasi(veri?.mailHatasi ?? "");
      setDurum("bitti");
    } catch {
      setMesaj("Bağlantı hatası. Lütfen tekrar deneyin.");
      setDurum("hata");
    }
  };

  if (durum === "bitti") {
    return (
      <div
        className={`rounded-lg border p-6 ${
          onayla ? "bg-basari/10 border-basari/40" : "bg-red-500/10 border-red-500/30"
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          {onayla ? (
            <Check className="w-5 h-5 text-basari" />
          ) : (
            <X className="w-5 h-5 text-red-400" />
          )}
          <p className="text-metin font-semibold">
            {onayla ? "Sipariş onaylandı." : "Sipariş reddedildi."}
          </p>
        </div>
        <p className="text-metin/70 text-sm">
          {mailGitti
            ? "Müşteriye bilgilendirme e-postası gönderildi."
            : "Karar kaydedildi ancak bilgilendirme e-postası gönderilemedi. Müşteriye ulaşmanız gerekebilir."}
        </p>

        {/* Gönderim neden başarısız oldu: sorunu görmeden çözmek mümkün değil */}
        {!mailGitti && mailHatasi && (
          <p className="mt-2 text-metin/45 text-xs break-words">{mailHatasi}</p>
        )}
      </div>
    );
  }

  return (
    <div>
      {durum === "hata" && (
        <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 rounded-md p-4 mb-5">
          <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
          <p className="text-metin/80 text-sm">{mesaj}</p>
        </div>
      )}

      <button
        onClick={gonder}
        disabled={durum === "gonderiliyor"}
        className={`w-full flex items-center justify-center gap-2.5 font-semibold py-4 rounded-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
          onayla
            ? "bg-basari text-zemin hover:bg-basari/85"
            : "bg-red-500 text-white hover:bg-red-600"
        }`}
      >
        {durum === "gonderiliyor" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            İşleniyor...
          </>
        ) : onayla ? (
          <>
            <Check className="w-4 h-4" />
            Evet, siparişi onayla
          </>
        ) : (
          <>
            <X className="w-4 h-4" />
            Evet, siparişi reddet
          </>
        )}
      </button>

      <p className="text-metin/45 text-xs text-center mt-3.5">
        {onayla
          ? "Onayladığınızda müşteriye “siparişiniz onaylandı” e-postası gider."
          : "Reddettiğinizde müşteriye “siparişiniz reddedildi” e-postası gider."}
      </p>
    </div>
  );
}
