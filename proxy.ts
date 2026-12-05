import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_ADI } from "@/lib/admin-auth";
import { oturumGecerli } from "@/lib/admin-oturum";
import { TUM_YOL_KODLARI, VARSAYILAN_DIL, yolKodu } from "@/lib/i18n";

// Panelin adresi bilinçli olarak tahmin edilmesi zor tutuldu (/admin değil).
// Değiştirmek gerekirse: app/y6m2-panel + app/api/y6m2-panel klasörlerini
// yeniden adlandırıp aşağıdaki iki sabiti güncellemek yeterli.
const PANEL_YOLU = "/y6m2-panel";
const PANEL_API_YOLU = "/api/y6m2-panel";

const GIRIS_YOLU = `${PANEL_YOLU}/giris`;

// Giriş sayfası ve giriş adımlarının API'leri korumasız olmalı
const KORUMASIZ = [GIRIS_YOLU, `${PANEL_API_YOLU}/login`, `${PANEL_API_YOLU}/dogrula`];

/** İstekteki alan adı (port ve büyük/küçük harf farkı olmadan) */
function alanAdi(deger: string | null | undefined): string {
  return (deger ?? "").split(":")[0].trim().toLowerCase();
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Her istekte yeni, tahmin edilemez bir nonce. CSP yalnızca bu değeri taşıyan
  // script'lere izin veriyor; Next.js kendi script'lerine nonce'u CSP başlığından
  // okuyup kendisi ekliyor (bkz. node_modules/next/dist/docs/.../content-security-policy.md).
  const nonce = btoa(crypto.randomUUID());

  const adminYolu =
    pathname === PANEL_YOLU ||
    pathname.startsWith(`${PANEL_YOLU}/`) ||
    pathname.startsWith(PANEL_API_YOLU);

  // Dil yönlendirmesi panel ve API dışındaki her sayfa için geçerli
  const dilDisiYol = adminYolu || pathname.startsWith("/api/");

  // --- Alt alan adı kısıtı ---
  const adminHost = alanAdi(process.env.ADMIN_HOST);
  const istekHost = alanAdi(request.headers.get("host"));
  // Host başlığı istemci tarafından yazılabildiği için "localhost" muafiyeti
  // yalnızca geliştirmede geçerli; canlıda sahte Host ile panel kısıtı aşılamasın.
  const isLocalHost =
    process.env.NODE_ENV !== "production" &&
    (["localhost", "127.0.0.1", "::1"].includes(istekHost) || istekHost.endsWith(".localhost"));

  if (adminHost) {
    if (adminYolu && istekHost !== adminHost && !isLocalHost) {
      const res = new NextResponse("Not Found", { status: 404 });
      return applySecurityHeaders(res);
    }

    if (!adminYolu && istekHost === adminHost && !pathname.startsWith("/api/")) {
      const res = NextResponse.redirect(new URL(PANEL_YOLU, request.url), 307);
      return applySecurityHeaders(res);
    }
  }

  // --- CSRF: durum değiştiren API isteklerinde köken kontrolü ---
  // Tarayıcılar fetch/form POST'larında Origin başlığını her zaman gönderir ve
  // sayfa JavaScript'i bunu değiştiremez. Başka bir siteden gelen istekleri
  // (ör. oturum açık admin'in tarayıcısı üzerinden ürün silme) reddediyoruz.
  // Origin'i olmayan istekler tarayıcı dışı araçlardır; onlarda çerez olmadığı
  // için CSRF riski yok, yetki kontrolleri zaten ayrıca yapılıyor.
  const durumDegistiren = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  if (durumDegistiren && pathname.startsWith("/api/")) {
    const origin = request.headers.get("origin");
    if (origin) {
      let originHost = "";
      try {
        originHost = new URL(origin).host.toLowerCase();
      } catch {
        // "null" gibi ayrıştırılamayan kökenler aşağıda reddediliyor
      }
      const hedefHost = (request.headers.get("host") ?? "").toLowerCase();
      if (!originHost || originHost !== hedefHost) {
        return applySecurityHeaders(
          NextResponse.json({ hata: "Geçersiz istek kaynağı." }, { status: 403 })
        );
      }
    }
  }

  /** Bu isteğin nonce'unu içeren Content-Security-Policy değeri */
  function cspOlustur(): string {
    const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
    let supabaseOrigin = "";
    try {
      supabaseOrigin = supabase ? new URL(supabase).origin : "";
    } catch {
      // Hatalı adres CSP'yi bozmasın; görseller yalnızca kendi alan adından yüklenir
    }

    const gelistirme = process.env.NODE_ENV !== "production";

    // 'unsafe-inline' yok: satır içi script yalnızca bu isteğin nonce'unu taşıyorsa çalışır.
    // 'strict-dynamic': nonce'lu script'in yüklediği script'ler (Next'in parçaları, GA) de güvenilir.
    // 'self' ve alan adları strict-dynamic'i tanımayan eski tarayıcılar için yedek.
    const scriptSrc = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
    const styleSrc = ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"];
    const fontSrc = ["'self'", "https://fonts.gstatic.com"];
    const imgSrc = ["'self'", supabaseOrigin || "", "data:"];
    // Tarayıcı yalnızca kendi API'mize istek atıyor; Resend ve Supabase'e
    // sunucu bağlanıyor. Buraya eklemek sadece veri sızdırma yüzeyi açardı.
    const connectSrc = ["'self'"];

    // Google Analytics yalnızca ölçüm kimliği tanımlıysa devreye girebilir;
    // CSP de aynı koşula bağlı ki tanımlı değilken politika dar kalsın.
    if (process.env.NEXT_PUBLIC_GA_ID) {
      scriptSrc.push("https://www.googletagmanager.com");
      imgSrc.push("https://www.googletagmanager.com", "https://www.google-analytics.com");
      connectSrc.push(
        "https://www.googletagmanager.com",
        "https://www.google-analytics.com",
        "https://*.google-analytics.com",
        "https://*.analytics.google.com",
      );
    }

    // Yalnızca geliştirmede: React dev modu hata ayıklama için eval()
    // kullanıyor, Next'in canlı yenilemesi de websocket açıyor. Üretimde
    // ikisi de gerekmiyor, o yüzden politika orada sıkı kalıyor.
    if (gelistirme) {
      scriptSrc.push("'unsafe-eval'");
      connectSrc.push("ws:", "wss:");
      imgSrc.push("blob:");
    }

    return [
      "default-src 'self'",
      `script-src ${scriptSrc.join(" ")}`,
      `style-src ${styleSrc.join(" ")}`,
      `img-src ${imgSrc.filter(Boolean).join(" ")}`,
      `font-src ${fontSrc.join(" ")}`,
      `connect-src ${connectSrc.filter(Boolean).join(" ")}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      // X-Frame-Options: DENY ile tutarlı; site hiçbir yerde iframe'e gömülmüyor
      "frame-ancestors 'none'",
    ].join("; ");
  }

  // Sayfayı işleyen Next.js'e nonce'u ve CSP'yi istek başlığı olarak verir.
  // Next nonce'u Content-Security-Policy istek başlığından çıkarıp kendi script'lerine ekliyor;
  // x-nonce ise layout'taki Analytics'e veriliyor.
  function istekBasliklari() {
    const basliklar = new Headers(request.headers);
    basliklar.set("x-nonce", nonce);
    basliklar.set("Content-Security-Policy", cspOlustur());
    return basliklar;
  }

  // Ortak güvenlik header'ları
  function applySecurityHeaders(res: NextResponse) {
    try {
      res.headers.set("X-Content-Type-Options", "nosniff");
      res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
      res.headers.set("X-Frame-Options", "DENY");
      res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

      if (process.env.NODE_ENV === "production") {
        res.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      }

      res.headers.set("Content-Security-Policy", cspOlustur());

      // Sipariş karar sayfası müşterinin kişisel verilerini ve adresinde imzalı
      // token taşıyor: hiçbir önbelleğe yazılmasın, dış bağlantılara Referer gitmesin.
      if (/^\/(?:[a-z]{2}\/)?siparis\//.test(pathname)) {
        res.headers.set("Cache-Control", "private, no-store, max-age=0");
        res.headers.set("Referrer-Policy", "no-referrer");
      }
    } catch (e) {
      console.error("applySecurityHeaders hata:", e);
    }

    return res;
  }

  // --- Dil adresleri ---
  // Sayfalar app/(site)/[dil] altında duruyor. Türkçe adreslerde ön ek yok,
  // o yüzden /kvkk isteği içeriden /tr/kvkk olarak çalıştırılıyor; tarayıcıdaki
  // adres değişmiyor. /tr/... ile gelen istekler ise ön eksiz adrese
  // yönlendiriliyor, yoksa aynı içerik iki adreste yayınlanmış olurdu.
  if (!dilDisiYol) {
    const ilkParca = pathname.split("/")[1] ?? "";

    if (ilkParca === yolKodu(VARSAYILAN_DIL)) {
      // "//" ile başlayan kalan kısım new URL()'de başka bir alan adı sayılır
      // (açık yönlendirme); baştaki eğik çizgileri teke indiriyoruz.
      const kalan = pathname.slice(`/${ilkParca}`.length).replace(/^[/\\]+/, "/") || "/";
      const hedef = new URL(kalan, request.url);
      hedef.search = request.nextUrl.search;
      return applySecurityHeaders(NextResponse.redirect(hedef, 308));
    }

    if (!TUM_YOL_KODLARI.includes(ilkParca as (typeof TUM_YOL_KODLARI)[number])) {
      const hedef = request.nextUrl.clone();
      hedef.pathname = `/${yolKodu(VARSAYILAN_DIL)}${pathname}`;
      return applySecurityHeaders(NextResponse.rewrite(hedef, { request: { headers: istekBasliklari() } }));
    }
  }

  const defaultResponse = applySecurityHeaders(
    NextResponse.next({ request: { headers: istekBasliklari() } })
  );
  if (!adminYolu) return defaultResponse;

  // --- Oturum kontrolü ---
  if (KORUMASIZ.includes(pathname)) return defaultResponse;

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    console.error("ADMIN_SESSION_SECRET tanımlanmamış!");
    return applySecurityHeaders(new NextResponse("Server Configuration Error", { status: 500 }));
  }

  // İmza ve süre yetmiyor: oturumun veritabanında kaydı olmalı (çıkışta siliniyor)
  const gecerli = await oturumGecerli(request.cookies.get(COOKIE_ADI)?.value);

  if (!gecerli) {
    if (pathname.startsWith("/api/")) {
      return applySecurityHeaders(NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 }));
    }
    return applySecurityHeaders(NextResponse.redirect(new URL(GIRIS_YOLU, request.url), 307));
  }

  // Panel sayfaları da CSP / X-Frame-Options gibi başlıkları almalı
  return defaultResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml|webmanifest)$).*)",
    // Yukarıdaki uzantı istisnası API ve panel yollarında geçerli olmamalı:
    // yoksa /api/y6m2-panel/urunler/x.png gibi bir istek CSRF, alan adı ve
    // oturum kontrollerini atlayıp doğrudan route'a ulaşırdı.
    "/api/:path*",
    "/y6m2-panel/:path*",
  ],
};
