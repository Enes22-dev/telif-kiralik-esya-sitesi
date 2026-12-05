import type { Metadata } from "next";
import { after, connection } from "next/server";
import { bekleyenSiparisMailleriniGonder } from "@/lib/siparis-mail";
import { Hanken_Grotesk } from "next/font/google";
import "../../globals.css";
import PanelKabuk from "@/components/admin/PanelKabuk";

const govdeFont = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-govde" });

// Panel sitenin dil ağacının dışında; kendi kök layout'u var.
// Arama motorlarından her koşulda uzak dursun diye noindex: yolu robots.txt'e
// yazmıyoruz (bkz. app/robots.ts), koruma buradaki meta etiketiyle sağlanıyor.
export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false, nocache: true },
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // CSP nonce'u her istekte üretiliyor (proxy.ts); statik üretilen panel sayfasının
  // script'leri nonce taşımayacağı için engellenirdi. Bu satır sayfaları istek anında işletiyor.
  await connection();

  // Maili gidememiş sipariş varsa, panel açıldığında arka planda tekrar dene
  // (sayfanın açılmasını beklemiyor; bkz. lib/siparis-mail.ts)
  after(() => bekleyenSiparisMailleriniGonder());

  return (
    <html lang="tr">
      <body className={`${govdeFont.variable} font-sans bg-zemin text-metin`}>
        <PanelKabuk>{children}</PanelKabuk>
      </body>
    </html>
  );
}
