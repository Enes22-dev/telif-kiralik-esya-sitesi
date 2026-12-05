import { NextResponse } from "next/server";
import { euroTlKuru } from "@/lib/kur";

// Arayüzün EUR -> TL çevirimi için okuduğu uç nokta.
// Herkese açık bilgi (merkez bankası kuru), kimlik doğrulaması gerektirmiyor.
export async function GET() {
  const kur = await euroTlKuru();
  return NextResponse.json(
    { kur },
    { headers: { "Cache-Control": "public, max-age=1800, stale-while-revalidate=3600" } }
  );
}
