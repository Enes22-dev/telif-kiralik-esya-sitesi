"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Package, LayoutGrid, Images, Home, MonitorPlay, Scale, LogOut } from "lucide-react";

// Her bölüm kendi sayfasında; yeni bir bölüm eklemek için buraya satır,
// app/(panel)/y6m2-panel altına da aynı adla klasör eklemek yeterli.
const MENU = [
  { href: "/y6m2-panel", etiket: "Ürün Yönetimi", ikon: Package },
  { href: "/y6m2-panel/kategoriler", etiket: "Kategoriler", ikon: LayoutGrid },
  { href: "/y6m2-panel/referanslar", etiket: "Referanslar", ikon: Images },
  { href: "/y6m2-panel/anasayfa", etiket: "Ana Sayfa", ikon: Home },
  { href: "/y6m2-panel/led-ekran", etiket: "LED Ekran", ikon: MonitorPlay },
  { href: "/y6m2-panel/yasal-metinler", etiket: "Yasal Metinler", ikon: Scale },
];

export default function PanelKabuk({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Giriş sayfasında sidebar gösterme
  if (pathname === "/y6m2-panel/giris") {
    return (
      <div className="fixed inset-0 z-100 bg-zemin overflow-auto">{children}</div>
    );
  }

  const cikisYap = async () => {
    await fetch("/api/y6m2-panel/logout", { method: "POST" });
    router.push("/y6m2-panel/giris");
    router.refresh();
  };

  return (
    <div className="fixed inset-0 z-100 bg-zemin overflow-auto">
      <div className="min-h-full flex flex-col md:flex-row">
        {/* Sidebar: mobilde üstte yatay şerit, masaüstünde solda sütun */}
        <aside className="w-full md:w-60 bg-yuzey border-b md:border-b-0 md:border-r border-cizgi md:min-h-screen p-3 sm:p-5 flex md:flex-col justify-between gap-3 shrink-0">
          <div className="flex md:flex-col md:gap-8 items-center md:items-stretch gap-3 sm:gap-6 min-w-0">
            <Link href="/" className="text-lg font-bold tracking-tight shrink-0">
              <span className="text-vurgu">Mass</span>
              <span className="text-metin/60">ent.</span>
            </Link>

            <nav className="flex md:flex-col gap-1.5 min-w-0 overflow-x-auto md:overflow-visible">
              {MENU.map((item) => {
                const Ikon = item.ikon;
                const aktif = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.etiket}
                    aria-current={aktif ? "page" : undefined}
                    title={item.etiket}
                    className={`flex items-center gap-2.5 px-3 sm:px-3.5 py-2.5 rounded-xl text-sm whitespace-nowrap transition-colors ${
                      aktif
                        ? "bg-vurgu/15 text-vurgu border border-vurgu/30"
                        : "text-metin/60 hover:bg-cizgi hover:text-metin border border-transparent"
                    }`}
                  >
                    <Ikon className="w-4 h-4 shrink-0" />
                    <span className="hidden md:inline">{item.etiket}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <button
            onClick={cikisYap}
            aria-label="Çıkış"
            className="flex items-center gap-2.5 px-3 sm:px-3.5 py-2.5 rounded-xl text-sm text-metin/50 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Çıkış</span>
          </button>
        </aside>

        <main className="flex-1 min-w-0 p-6 md:p-10 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
