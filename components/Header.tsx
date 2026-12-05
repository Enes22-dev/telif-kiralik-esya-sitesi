"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, Globe, ChevronDown, Menu, X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useLanguage } from "@/lib/language-context";
import { usePara } from "@/lib/para-context";
import type { Dil } from "@/lib/translations";
import { dilsizYol } from "@/lib/i18n";

const DILLER: { kod: Dil; etiket: string }[] = [
  { kod: "tr", etiket: "TR" },
  { kod: "eng", etiket: "ENG" },
  { kod: "ger", etiket: "GER" },
];

export default function Header() {
  // Türkçe sayfalar içeride /tr/... olarak önceden üretiliyor ama tarayıcı adresi
  // ön eksiz. Aktif link karşılaştırması ham yolla yapılırsa sunucu ile tarayıcı
  // farklı sonuç üretip hydration hatası veriyordu; bu yüzden dilden bağımsız
  // yolu aktif dilin adresine çevirip karşılaştırıyoruz.
  const hamYol = usePathname();
  const { sepetUrunleri, adetArttir, adetAzalt, urunKaldir, toplamTutar, toplamAdet } = useCart();
  const { dil, dilDegistir, t, yol } = useLanguage();
  const pathname = yol(dilsizYol(hamYol));
  const { fiyat } = usePara();

  const [dilMenuAcik, setDilMenuAcik] = useState(false);
  const dilMenuRef = useRef<HTMLDivElement>(null);
  const [sepetAcik, setSepetAcik] = useState(false);
  const sepetRef = useRef<HTMLDivElement>(null);
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Adresler aktif dile göre üretiliyor: Türkçe "/led-ekran", Almanca "/de/led-ekran"
  // `ekYol`: o bölüme ait sayılan diğer sayfalar (ürün sayfasında "Kiralık Ekipmanlar" aktif görünsün)
  const MENU_LINKLERI: { href: string; etiket: string; ekYol?: string }[] = [
    { href: yol("/magaza"), etiket: t.nav.magaza, ekYol: yol("/urun") },
    { href: yol("/led-ekran"), etiket: t.nav.ledEkran },
    { href: yol("/referanslar"), etiket: t.nav.referanslar },
    { href: yol("/iletisim"), etiket: t.nav.iletisim },
  ];

  // Alt sayfalar da (ör. /referanslar/abc) bölümünü menüde aktif gösteriyor
  const aktifMi = (link: (typeof MENU_LINKLERI)[number]) =>
    [link.href, link.ekYol].some(
      (kok) => kok !== undefined && (pathname === kok || pathname.startsWith(`${kok}/`))
    );

  useEffect(() => {
    function scrollDinle() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", scrollDinle);
    return () => window.removeEventListener("scroll", scrollDinle);
  }, []);

  useEffect(() => {
    function disariTiklandi(e: MouseEvent) {
      if (dilMenuRef.current && !dilMenuRef.current.contains(e.target as Node)) setDilMenuAcik(false);
      if (sepetRef.current && !sepetRef.current.contains(e.target as Node)) setSepetAcik(false);
    }
    document.addEventListener("mousedown", disariTiklandi);
    return () => document.removeEventListener("mousedown", disariTiklandi);
  }, []);

  const logoTiklandi = (e: React.MouseEvent) => {
    if (pathname === yol("/")) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const aktifDilEtiketi = DILLER.find((d) => d.kod === dil)?.etiket;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-zemin/85 backdrop-blur-lg border-b border-cizgi shadow-lg shadow-black/20"
          : "bg-zemin border-b border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-8 h-16 md:h-17.5">
        <div className="flex items-center gap-4 md:gap-8">
          <div className="relative" ref={dilMenuRef}>
            <button
              onClick={() => setDilMenuAcik((p) => !p)}
              aria-label="Dil değiştir"
              className="flex items-center gap-1.5 text-sm text-metin/70 hover:text-metin transition-colors"
            >
              <Globe className="w-4 h-4" />
              {aktifDilEtiketi}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dilMenuAcik ? "rotate-180" : ""}`} />
            </button>

            {dilMenuAcik && (
              <div className="absolute top-full left-0 mt-3 w-28 bg-yuzey border border-cizgi rounded-md overflow-hidden shadow-xl">
                {DILLER.map((d) => (
                  <button
                    key={d.kod}
                    onClick={() => {
                      dilDegistir(d.kod);
                      setDilMenuAcik(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      dil === d.kod
                        ? "bg-cizgi text-vurgu font-semibold"
                        : "text-metin/70 hover:bg-cizgi hover:text-metin"
                    }`}
                  >
                    {d.etiket}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href={yol("/")}
            onClick={logoTiklandi}
            className="block font-display text-2xl sm:text-[1.7rem] md:text-3xl leading-none"
          >
            <span className="text-vurgu">Mass</span>
            <span className="text-metin/60">entertainment</span>
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
          {MENU_LINKLERI.map((link) => {
            const aktif = aktifMi(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={aktif ? "page" : undefined}
                className={`text-sm font-medium whitespace-nowrap transition-colors relative py-2 ${
                  aktif ? "text-vurgu" : "text-metin/70 hover:text-metin"
                }`}
              >
                {link.etiket}
                {aktif && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-vurgu rounded-full" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <div className="relative" ref={sepetRef}>
            <button
              onClick={() => setSepetAcik((p) => !p)}
              aria-label={t.sepet.baslik}
              className="relative p-1.5 text-metin hover:text-vurgu transition-colors"
            >
              <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" />
              {toplamAdet > 0 && (
                // key: adet değiştikçe rozet yeniden oluşup "zıplıyor" — ürün eklendiği belli olsun
                <span
                  key={toplamAdet}
                  className="absolute -top-1 -right-1 animate-sepet-zipla min-w-4.5 h-4.5 px-1 rounded-full bg-vurgu text-zemin text-[10px] font-bold flex items-center justify-center">
                  {toplamAdet}
                </span>
              )}
            </button>

            {sepetAcik && (
              <div className="absolute top-full right-0 mt-3 w-80 max-w-[90vw] bg-yuzey border border-cizgi rounded-lg shadow-2xl overflow-hidden">
                <div className="p-5">
                  <h3 className="text-metin font-semibold mb-4">{t.sepet.baslik}</h3>

                  {sepetUrunleri.length === 0 ? (
                    <div className="py-8 text-center">
                      <ShoppingCart className="w-8 h-8 text-metin/30 mx-auto mb-3" />
                      <p className="text-metin/50 text-sm">{t.sepet.bos}</p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-72 overflow-y-auto">
                      {sepetUrunleri.map((urun) => (
                        <div key={urun.id} className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-lg bg-gorsel border border-cizgi shrink-0 overflow-hidden">
                            {urun.resimUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={urun.resimUrl}
                                alt={urun.ad}
                                className="w-full h-full object-contain p-0.5"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-metin text-sm font-medium truncate">{urun.ad}</p>
                            <p className="text-metin/50 text-xs">
                              {fiyat(urun.fiyat)} / {t.shop.gun}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <button
                                onClick={() => adetAzalt(urun.id)}
                                aria-label={`${t.sepet.azalt}: ${urun.ad}`}
                                className="w-5 h-5 rounded-full border border-cizgi flex items-center justify-center text-metin/70 hover:border-vurgu transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs text-metin w-4 text-center">{urun.adet}</span>
                              <button
                                onClick={() => adetArttir(urun.id)}
                                aria-label={`${t.sepet.artir}: ${urun.ad}`}
                                className="w-5 h-5 rounded-full border border-cizgi flex items-center justify-center text-metin/70 hover:border-vurgu transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => urunKaldir(urun.id)}
                            aria-label={`${t.sepet.kaldir}: ${urun.ad}`}
                            className="text-metin/40 hover:text-red-400 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {sepetUrunleri.length > 0 && (
                  <div className="border-t border-cizgi p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-metin/70 text-sm">{t.sepet.gunluk}</span>
                      <span className="text-metin font-semibold">{fiyat(toplamTutar)}</span>
                    </div>
                    <Link
                      href={yol("/sepet")}
                      onClick={() => setSepetAcik(false)}
                      className="block text-center bg-vurgu text-zemin font-semibold py-2.5 rounded-md hover:bg-vurgu-acik transition-colors text-sm"
                    >
                      {t.sepet.sepeteGit}
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => setMobilMenuAcik((p) => !p)}
            aria-label="Menü"
            className="lg:hidden -mr-2 p-2 rounded-lg text-metin hover:bg-white/5 hover:text-vurgu"
          >
            {mobilMenuAcik ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobilMenuAcik && (
        <nav className="lg:hidden bg-yuzey border-t border-cizgi px-6 py-4">
          <div className="flex flex-col gap-1">
            {MENU_LINKLERI.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobilMenuAcik(false)}
                aria-current={aktifMi(link) ? "page" : undefined}
                className={`py-3.5 px-2 -mx-2 rounded-lg text-base font-medium border-b border-cizgi last:border-b-0 hover:text-vurgu hover:bg-white/5 active:bg-white/10 ${
                  aktifMi(link) ? "text-vurgu" : "text-metin/80"
                }`}
              >
                {link.etiket}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}