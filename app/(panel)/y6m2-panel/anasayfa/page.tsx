import AnasayfaAyarlari from "@/components/admin/AnasayfaAyarlari";
import { anasayfaAyariGetir } from "@/lib/anasayfa-ayar";

export const dynamic = "force-dynamic";

export default async function AnasayfaPaneli() {
  return <AnasayfaAyarlari bolum="anasayfa" ayar={await anasayfaAyariGetir()} />;
}
