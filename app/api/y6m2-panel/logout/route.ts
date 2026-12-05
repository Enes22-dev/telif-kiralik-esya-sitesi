import { NextResponse } from "next/server";
import { COOKIE_ADI } from "@/lib/admin-auth";
import { oturumKapat } from "@/lib/admin-oturum";

// Çıkış: çerezi silmek yetmiyor, oturum kaydı da sunucudan siliniyor.
// Böylece çerezin daha önce ele geçirilmiş bir kopyası da geçersiz oluyor.
export async function POST(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_ADI}=`))
    ?.slice(COOKIE_ADI.length + 1);

  try {
    await oturumKapat(token);
  } catch (hata) {
    console.error("Oturum kapatılamadı:", hata);
    return NextResponse.json({ hata: "Çıkış yapılamadı. Lütfen tekrar deneyin." }, { status: 500 });
  }

  const yanit = NextResponse.json({ basarili: true });
  yanit.cookies.set(COOKIE_ADI, "", { maxAge: 0, path: "/" });
  return yanit;
}
