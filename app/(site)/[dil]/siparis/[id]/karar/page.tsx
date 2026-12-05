import type { Metadata } from "next";
import { AlertCircle, Check, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { kararTokenGecerliMi, type SiparisIslemi } from "@/lib/siparis-token";
import SiparisKarari from "@/components/SiparisKarari";

// Arama motorlarına düşmemesi için
export const metadata: Metadata = {
  title: "Sipariş Kararı | (Telif)-Kiralik-Eşya-Sitesi",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const KABUK = "bg-zemin px-6 py-20 md:py-28 min-h-[70vh]";

function Hata({ mesaj }: { mesaj: string }) {
  return (
    <section className={KABUK}>
      <div className="max-w-lg mx-auto text-center">
        <AlertCircle className="w-12 h-12 text-red-400/70 mx-auto mb-6" />
        <h1 className="text-3xl font-display font-normal tracking-[-0.01em] text-metin mb-3">Bağlantı kullanılamıyor</h1>
        <p className="text-metin/60">{mesaj}</p>
      </div>
    </section>
  );
}

export default async function SiparisKararPage({
  params,
  searchParams,
}: {
  params: Promise<{ dil: string; id: string }>;
  searchParams: Promise<{ islem?: string; t?: string }>;
}) {
  const { id } = await params;
  const { islem, t } = await searchParams;

  if (islem !== "onayla" && islem !== "reddet") {
    return <Hata mesaj="Bağlantı eksik veya hatalı." />;
  }

  // Yetki kontrolü: sipariş kimliğini bilmek yetmiyor, imzalı token şart.
  if (!(await kararTokenGecerliMi(t, id, islem as SiparisIslemi))) {
    return <Hata mesaj="Bu bağlantı geçersiz ya da süresi dolmuş. Lütfen sipariş e-postasındaki güncel bağlantıyı kullanın." />;
  }

  const siparis = await prisma.siparis.findUnique({
    where: { id },
    include: { urunler: true },
  });

  if (!siparis) return <Hata mesaj="Sipariş bulunamadı." />;

  const tarihYaz = (d: Date) =>
    d.toLocaleDateString("tr-TR", { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" });

  const euro = (n: number) => `${n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} €`;
  const onayla = islem === "onayla";

  return (
    <section className={KABUK}>
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-display font-normal tracking-[-0.01em] text-metin mb-2">
          {onayla ? "Siparişi onayla" : "Siparişi reddet"}
        </h1>
        <p className="text-metin/55 text-sm mb-8">
          Sipariş no: <span className="text-metin/80">{siparis.id}</span>
        </p>

        {siparis.durum !== "BEKLIYOR" ? (
          <div
            className={`flex items-start gap-3 rounded-lg border p-5 mb-8 ${
              siparis.durum === "ONAYLANDI"
                ? "bg-basari/10 border-basari/40"
                : "bg-red-500/10 border-red-500/30"
            }`}
          >
            {siparis.durum === "ONAYLANDI" ? (
              <Check className="w-5 h-5 text-basari mt-0.5 shrink-0" />
            ) : (
              <X className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
            )}
            <div>
              <p className="text-metin font-semibold mb-1">
                Bu sipariş için karar zaten verilmiş.
              </p>
              <p className="text-metin/60 text-sm">
                Durum: {siparis.durum === "ONAYLANDI" ? "Onaylandı" : "Reddedildi"}
                {siparis.kararTarihi &&
                  ` · ${siparis.kararTarihi.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}`}
              </p>
            </div>
          </div>
        ) : null}

        <div className="bg-white/5 border border-cizgi rounded-lg p-5 md:p-6 mb-8 space-y-4">
          <div>
            <h2 className="text-xs uppercase tracking-wider text-metin/45 font-semibold mb-2">
              Müşteri
            </h2>
            <p className="text-metin text-sm">{siparis.adSoyad}</p>
            <p className="text-metin/60 text-sm">{siparis.telefon}</p>
            <p className="text-metin/60 text-sm">{siparis.email}</p>
            <p className="text-metin/60 text-sm whitespace-pre-wrap mt-2">{siparis.adres}</p>
          </div>

          <div className="border-t border-cizgi pt-4">
            <h2 className="text-xs uppercase tracking-wider text-metin/45 font-semibold mb-2">
              Kiralama
            </h2>
            <p className="text-metin/70 text-sm">
              Kurulum: <span className="text-metin">{tarihYaz(siparis.kurulumTarihi)}</span>
            </p>
            <p className="text-metin/70 text-sm">
              Geri teslim: <span className="text-metin">{tarihYaz(siparis.teslimTarihi)}</span>
            </p>
            <p className="text-metin/70 text-sm">
              Süre: <span className="text-metin">{siparis.gunSayisi} gün</span>
            </p>
          </div>

          <div className="border-t border-cizgi pt-4">
            <h2 className="text-xs uppercase tracking-wider text-metin/45 font-semibold mb-2">
              Ürünler
            </h2>
            <ul className="space-y-1.5">
              {siparis.urunler.map((u) => (
                <li key={u.id} className="flex justify-between text-sm">
                  <span className="text-metin/80">
                    {u.ad} <span className="text-metin/40">× {u.adet}</span>
                  </span>
                  <span className="text-metin/60">
                    {euro(Number(u.birimFiyatEur) * u.adet)} / gün
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-cizgi pt-4 flex items-center justify-between">
            <span className="text-metin font-semibold">Genel Toplam</span>
            <div className="text-right">
              <p className="text-xl font-bold text-vurgu">
                {euro(Number(siparis.genelToplamEur))}
              </p>
              {siparis.genelToplamTry && (
                <p className="text-metin/45 text-xs mt-0.5">
                  Müşteriye TL gösterildi:{" "}
                  {Number(siparis.genelToplamTry).toLocaleString("tr-TR", {
                    maximumFractionDigits: 2,
                  })}{" "}
                  ₺
                </p>
              )}
            </div>
          </div>

          {siparis.not && (
            <div className="border-t border-cizgi pt-4">
              <h2 className="text-xs uppercase tracking-wider text-metin/45 font-semibold mb-2">
                Müşteri Notu
              </h2>
              <p className="text-metin/70 text-sm whitespace-pre-wrap">{siparis.not}</p>
            </div>
          )}
        </div>

        {siparis.durum === "BEKLIYOR" && (
          <SiparisKarari siparisId={siparis.id} islem={islem as SiparisIslemi} token={t!} />
        )}
      </div>
    </section>
  );
}
