import { COOKIE_ADI } from "./admin-auth";
import { oturumGecerli } from "./admin-oturum";

/**
 * Panel API'leri için oturum kontrolü.
 *
 * Yetki asıl olarak proxy.ts (middleware) tarafından sağlanıyor; bu yardımcı
 * DERİNLEMESİNE SAVUNMA (defense-in-depth) katmanı: middleware yanlış
 * yapılandırılır veya bir gün baypas edilirse, rotanın kendisi de isteği
 * reddedebilsin diye. Her panel API'sinin başında çağrılıyor.
 */
export async function oturumGecerliMi(request: Request): Promise<boolean> {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_ADI}=`))
    ?.slice(COOKIE_ADI.length + 1);

  return oturumGecerli(token);
}
