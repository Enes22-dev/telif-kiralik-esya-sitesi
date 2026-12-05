import YasalMetinYonetimi from "@/components/admin/YasalMetinYonetimi";
import { tumYasalMetinler } from "@/lib/yasal-metin-veri";

export const dynamic = "force-dynamic";

export default async function YasalMetinlerPaneli() {
  return <YasalMetinYonetimi metinler={await tumYasalMetinler()} />;
}
