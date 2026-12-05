import { notFound, permanentRedirect } from "next/navigation";
import { dilCoz, yerelYol } from "@/lib/i18n";

/**
 * Referans detayları eskiden /led-ekran/[id] adresindeydi. Referanslar artık
 * bağımsız bir bölüm; eski bağlantılar (arama sonuçları, paylaşımlar) yeni
 * adrese kalıcı olarak yönlendiriliyor.
 */
export default async function EskiReferansAdresi({
  params,
}: {
  params: Promise<{ dil: string; id: string }>;
}) {
  const { dil: dilKodu, id } = await params;
  const dil = dilCoz(dilKodu);
  // Kimlik biçimi denetleniyor: yönlendirme hedefine beklenmeyen karakter girmesin
  if (!dil || !/^[a-z0-9]{1,40}$/i.test(id)) notFound();

  permanentRedirect(yerelYol(dil, `/referanslar/${id}`));
}
