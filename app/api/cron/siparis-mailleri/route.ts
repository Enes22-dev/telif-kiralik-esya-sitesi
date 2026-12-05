import { NextResponse } from "next/server";
import { sabitZamanliEsit } from "@/lib/admin-auth";
import { bekleyenSiparisMailleriniGonder } from "@/lib/siparis-mail";

// Zamanlanmış görev: maili gidememiş siparişleri tekrar dener.
// Vercel Cron bu adresi vercel.json'daki saatte çağırıyor ve CRON_SECRET
// tanımlıysa "Authorization: Bearer <CRON_SECRET>" başlığını kendisi ekliyor.
// Başka bir zamanlayıcı (ör. cron-job.org) da aynı başlıkla çağırabilir.
export async function GET(request: Request) {
  const gizli = process.env.CRON_SECRET;
  const baslik = request.headers.get("authorization") ?? "";
  if (!gizli || !sabitZamanliEsit(baslik, `Bearer ${gizli}`)) {
    return NextResponse.json({ hata: "Yetkisiz erişim." }, { status: 401 });
  }

  const gonderilen = await bekleyenSiparisMailleriniGonder(20);
  return NextResponse.json({ basarili: true, gonderilen });
}
