"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useCerezKarari } from "@/lib/cerez-onay";

/**
 * Google Analytics YALNIZCA açık onay varsa yükleniyor.
 *
 * Onay yoksa hiçbir <Script> render edilmiyor; dolayısıyla
 * googletagmanager.com'a tek bir ağ isteği bile gitmiyor.
 * Ziyaretçi banner'da "Tümünü kabul et" derse sayfa yenilenmeden yükleniyor.
 */

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** `nonce`: proxy.ts'in bu istek için ürettiği CSP nonce'u; GA script'leri onsuz engellenir */
export default function Analytics({ nonce }: { nonce?: string }) {
  const karar = useCerezKarari();
  const pathname = usePathname();

  if (!GA_ID || karar !== "kabul") return null;

  // Sipariş karar sayfasının adresinde onay/red yetkisi veren imzalı token var;
  // GA sayfa adresini sorgu dizesiyle birlikte Google'a gönderdiği için bu
  // sayfalarda hiç yüklenmiyor.
  if (/^\/(?:[a-z]{2}\/)?siparis\//.test(pathname)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
        nonce={nonce}
      />
      <Script id="ga-baslat" strategy="afterInteractive" nonce={nonce}>
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}', { anonymize_ip: true, page_location: location.origin + location.pathname });`}
      </Script>
    </>
  );
}
