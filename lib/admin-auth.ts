// Admin girişi için imza ve 2FA yardımcıları. Oturumların kendisi lib/admin-oturum.ts'te
// (veritabanında, iptal edilebilir). Web Crypto API hem Node hem Edge ortamında çalışıyor.

const COOKIE_ADI = "massent_admin";
const GECERLILIK_MS = 8 * 60 * 60 * 1000; // 8 saat

export async function hmacImzala(veri: string, gizliAnahtar: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(gizliAnahtar),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const imza = await crypto.subtle.sign("HMAC", key, encoder.encode(veri));
  return Array.from(new Uint8Array(imza))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ---------------------------------------------------------------------------
// İki adımlı doğrulama (2FA)
//
// Kodu sunucuda tutmak yerine, kodun HMAC özetini imzalı bir çerezde taşıyoruz.
// Böylece veritabanı tablosu veya paylaşılan bellek gerekmiyor; birden fazla
// sunucu örneği olsa bile doğrulama çalışıyor. Çerez httpOnly olduğu için
// tarayıcıdaki JavaScript içeriğini okuyamaz.
// ---------------------------------------------------------------------------

const KOD_COOKIE_ADI = "massent_admin_2fa";
const KOD_GECERLILIK_MS = 5 * 60 * 1000; // 5 dakika

/** 6 haneli, kriptografik olarak güvenli doğrulama kodu üretir */
export function kodUret(): string {
  const dizi = new Uint32Array(1);
  crypto.getRandomValues(dizi);
  return String(dizi[0] % 1_000_000).padStart(6, "0");
}

/** Şifre doğrulandıktan sonra çağrılır - kodu doğrudan değil, özetini taşıyan imzalı token üretir */
export async function kodTokenOlustur(kod: string, gizliAnahtar: string): Promise<string> {
  const sonGecerlilik = Date.now() + KOD_GECERLILIK_MS;
  const kodOzeti = await hmacImzala(kod, gizliAnahtar);
  const govde = `${sonGecerlilik}.${kodOzeti}`;
  const imza = await hmacImzala(govde, gizliAnahtar);
  return `${govde}.${imza}`;
}

/** Kullanıcının girdiği kod, token içindeki özetle eşleşiyor mu */
export async function kodDogrula(
  token: string | undefined,
  girilenKod: string,
  gizliAnahtar: string
): Promise<boolean> {
  if (!token || !girilenKod) return false;

  const parcalar = token.split(".");
  if (parcalar.length !== 3) return false;
  const [veri, kodOzeti, imza] = parcalar;

  const sonGecerlilik = Number(veri);
  if (!Number.isFinite(sonGecerlilik) || Date.now() > sonGecerlilik) return false;

  // Önce token'ın bizim tarafımızdan üretildiğini doğruluyoruz
  const beklenenImza = await hmacImzala(`${veri}.${kodOzeti}`, gizliAnahtar);
  if (!sabitZamanliEsit(imza, beklenenImza)) return false;

  const girilenOzet = await hmacImzala(girilenKod.trim(), gizliAnahtar);
  return sabitZamanliEsit(girilenOzet, kodOzeti);
}

/** Timing attack'e karşı sabit zamanlı karşılaştırma */
export function sabitZamanliEsit(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let fark = 0;
  for (let i = 0; i < a.length; i++) fark |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return fark === 0;
}

export { COOKIE_ADI, GECERLILIK_MS, KOD_COOKIE_ADI, KOD_GECERLILIK_MS };