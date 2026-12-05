/**
 * Rate limit ve kötüye kullanım özetleri için güvenilir istemci IP'si.
 *
 * ⚠️ `x-forwarded-for`'un EN SOLDAKİ değeri istemci tarafından serbestçe
 * yazılabilir; onu rate-limit anahtarı yapmak, her istekte farklı bir IP
 * göndererek limiti atlatmaya izin verir. Vercel/çoğu proxy gerçek istemci
 * IP'sini `x-real-ip` başlığına yazıp bunu istemciden gelen değerin üzerine
 * geçirdiği için önce onu kullanıyoruz. XFF'e düşersek EN SAĞDAKİ hop'u
 * (güvenilir proxy'nin eklediği) alıyoruz, soldakini değil.
 */
export function istemciIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const parcalar = xff.split(",").map((p) => p.trim()).filter(Boolean);
    if (parcalar.length) return parcalar[parcalar.length - 1];
  }

  return "bilinmeyen";
}
