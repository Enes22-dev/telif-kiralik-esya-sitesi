import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Hanken_Grotesk, Instrument_Serif } from "next/font/google";
import "../../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CerezBanner from "@/components/CerezBanner";
import Analytics from "@/components/Analytics";
import { CartProvider } from "@/lib/cart-context";
import { LanguageProvider } from "@/lib/language-context";
import { ParaProvider } from "@/lib/para-context";
import { HREFLANG, TUM_YOL_KODLARI, dilCoz } from "@/lib/i18n";
import { SITE_URL, sayfaMetadata } from "@/lib/seo";

// Metin: Hanken Grotesk. Başlıklar: Instrument Serif (yalnızca 400 ağırlığı var;
// başlıklarda font-bold kullanılmamalı, tarayıcı yapay kalınlaştırıp bozuyor).
// latin-ext: Türkçe (ğ, ş, İ) ve Almanca (ß) harfleri için gerekli.
const govdeFont = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-govde" });
const baslikFont = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-baslik",
});

// Mobil tarayıcının adres çubuğu site zemin rengini (globals.css --color-zemin) alsın
export const viewport: Viewport = {
  themeColor: "#101113",
  colorScheme: "dark",
};

// Sitenin kök layout'u burada: Türkçe adresler proxy.ts tarafından
// /tr/... olarak içeriden yeniden yazılıyor, tarayıcıdaki adres değişmiyor.
export function generateStaticParams() {
  return TUM_YOL_KODLARI.map((dil) => ({ dil }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dil: string }>;
}): Promise<Metadata> {
  const dil = dilCoz((await params).dil);
  if (!dil) return {};

  return {
    // Göreli canonical/OG adreslerinin çözülebilmesi için zorunlu.
    metadataBase: new URL(SITE_URL),
    robots: { index: true, follow: true },
    ...sayfaMetadata("/", dil),
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ dil: string }>;
}) {
  const dil = dilCoz((await params).dil);
  if (!dil) notFound();

  // CSP nonce'u proxy.ts her istekte üretiyor. headers() okumak tüm sayfaları
  // istek anında işlenir yapıyor; statik üretilen sayfanın script'leri nonce
  // taşımayacağı için tarayıcı onları engellerdi.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang={HREFLANG[dil]}>
      <body className={`${govdeFont.variable} ${baslikFont.variable} font-sans bg-zemin text-metin antialiased`}>
        <LanguageProvider dil={dil}>
          <ParaProvider>
            <CartProvider>
              <Header />
              <main>{children}</main>
              <Footer />

              {/* Analytics kapalıyken onay istenecek bir şey yok: banner ve GA
                  ağacın dışında kalıyor, istemci paketine de girmiyorlar. */}
              {process.env.NEXT_PUBLIC_GA_ID && (
                <>
                  <CerezBanner />
                  <Analytics nonce={nonce} />
                </>
              )}
            </CartProvider>
          </ParaProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
