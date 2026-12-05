"use client";

import Link from "next/link";
import { Phone, MessageCircle, Mail } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { useLanguage } from "@/lib/language-context";
import { cerezPaneliAc, OLCUMLEME_ACIK } from "@/lib/cerez-onay";

// lucide-react'te marka logoları (Instagram, Facebook) kaldırıldığı için kendi SVG'lerimizi kullanıyoruz
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const ILETISIM_BILGILERI = [
  {
    ikon: Phone,
    deger: siteConfig.iletisim.telefon.deger,
    link: siteConfig.iletisim.telefon.link,
  },
  {
    ikon: Mail,
    deger: siteConfig.iletisim.email.deger,
    link: siteConfig.iletisim.email.link,
  },
  {
    ikon: InstagramIcon,
    deger: siteConfig.iletisim.instagram.deger,
    link: siteConfig.iletisim.instagram.link,
  },
];

const SOSYAL_MEDYA = [
  { ikon: InstagramIcon, href: siteConfig.sosyalMedya.instagram, etiket: "Instagram" },
  { ikon: FacebookIcon, href: siteConfig.sosyalMedya.facebook, etiket: "Facebook" },
  { ikon: MessageCircle, href: siteConfig.sosyalMedya.whatsapp, etiket: "WhatsApp" },
];

export default function Footer() {
  const { t, yol } = useLanguage();

  const MENU_LINKLERI = [
    { href: yol("/"), etiket: t.nav.anasayfa },
    { href: yol("/magaza"), etiket: t.nav.magaza },
    { href: yol("/led-ekran"), etiket: t.nav.ledEkran },
    { href: yol("/referanslar"), etiket: t.nav.referanslar },
    { href: yol("/#nasil-kiralanir"), etiket: t.nav.nasil },
    { href: yol("/iletisim"), etiket: t.nav.iletisim },
  ];

  // Sayfalar mevcut; yasal metinlerin içeriği ayrıca doldurulacak
  const BILGI_LINKLERI = [
    { href: yol("/impressum"), etiket: t.footer.impressum },
    { href: yol("/kvkk"), etiket: t.footer.kvkk },
    { href: yol("/gdpr"), etiket: t.footer.gdpr },
    { href: yol("/gizlilik"), etiket: t.footer.gizlilik },
    { href: yol("/agb"), etiket: t.footer.agb },
    { href: yol("/cayma-hakki"), etiket: t.footer.caymaHakki },
  ];

  return (
    <footer className="relative bg-linear-to-b from-yuzey to-zemin border-t border-cizgi">
      {/* Üstte ince turuncu accent çizgisi */}
      <div className="h-px bg-linear-to-r from-transparent via-vurgu/50 to-transparent" />

      <div className="max-w-6xl mx-auto px-6 py-8 sm:py-14 md:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-7 sm:gap-y-10 lg:gap-8">
          {/* 1. MARKA */}
          <div className="col-span-2 sm:col-span-1">
            <Link href={yol("/")} className="inline-block font-display text-3xl leading-none mb-3">
              <span className="text-vurgu">Mass</span>
              <span className="text-metin/70">entertainment</span>
            </Link>
            <p className="text-metin/55 text-sm leading-relaxed mb-4 sm:mb-6">
              {t.footer.aciklama}
            </p>

            <div className="flex items-center gap-3">
              {SOSYAL_MEDYA.map((sosyal) => {
                const Ikon = sosyal.ikon;
                return (
                  <a
                    key={sosyal.etiket}
                    href={sosyal.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={sosyal.etiket}
                    className="w-9 h-9 rounded-full bg-white/5 border border-cizgi flex items-center justify-center text-metin/60 hover:text-vurgu hover:border-vurgu/50 hover:scale-110 transition-all duration-200"
                  >
                    <Ikon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* 2. HIZLI MENÜ */}
          <div>
            <h3 className="text-metin font-semibold mb-3 sm:mb-5">{t.footer.menu}</h3>
            <ul className="space-y-2 sm:space-y-3">
              {MENU_LINKLERI.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-metin/55 hover:text-vurgu transition-colors"
                  >
                    {link.etiket}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. İLETİŞİM */}
          <div className="col-span-2 order-last sm:col-span-1 sm:order-none">
            <h3 className="text-metin font-semibold mb-3 sm:mb-5">{t.footer.iletisim}</h3>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 sm:block sm:space-y-3">
              {ILETISIM_BILGILERI.map((bilgi, i) => {
                const Ikon = bilgi.ikon;
                const disLink = bilgi.link.startsWith("http");
                return (
                  <li key={i}>
                    <a
                      href={bilgi.link}
                      target={disLink ? "_blank" : undefined}
                      rel={disLink ? "noopener noreferrer" : undefined}
                      className="group flex items-center gap-2.5 text-sm text-metin/55 hover:text-vurgu transition-colors"
                    >
                      <Ikon className="w-4 h-4 text-vurgu shrink-0 group-hover:scale-110 transition-transform" />
                      <span className="break-all">{bilgi.deger}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* 4. BİLGİ */}
          <div>
            <h3 className="text-metin font-semibold mb-3 sm:mb-5">{t.footer.bilgi}</h3>
            <ul className="space-y-2 sm:space-y-3">
              {BILGI_LINKLERI.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-metin/55 hover:text-vurgu transition-colors"
                  >
                    {link.etiket}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Alt bar: copyright + küçük linkler */}
      <div className="border-t border-cizgi">
        <div className="max-w-6xl mx-auto px-6 py-4 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-metin/40 text-center md:text-left">
            &copy; {new Date().getFullYear()} {siteConfig.markaAdi}. {t.footer.haklar}
          </p>

          {/* Mobilde yukarıdaki "Bilgi" sütunuyla aynı linkler; tekrar olmasın diye gizli */}
          <div className="hidden md:flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {BILGI_LINKLERI.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-metin/40 hover:text-vurgu transition-colors"
              >
                {link.etiket}
              </Link>
            ))}

            {/* Karar verdikten sonra da tercihini değiştirebilmesi için banner'ı yeniden açar */}
            {OLCUMLEME_ACIK && (
              <button
                type="button"
                onClick={cerezPaneliAc}
                className="text-xs text-metin/40 hover:text-vurgu transition-colors"
              >
                {t.cerez.ayarlar}
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}