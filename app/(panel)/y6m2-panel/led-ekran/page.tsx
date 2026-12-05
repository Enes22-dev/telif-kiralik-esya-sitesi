import AnasayfaAyarlari from "@/components/admin/AnasayfaAyarlari";
import { anasayfaAyariGetir } from "@/lib/anasayfa-ayar";

export const dynamic = "force-dynamic";

// LED Ekran sayfasının tanıtım alanı, ana sayfa ayarlarıyla aynı kayıtta tutuluyor
export default async function LedEkranPaneli() {
  return <AnasayfaAyarlari bolum="led" ayar={await anasayfaAyariGetir()} />;
}
