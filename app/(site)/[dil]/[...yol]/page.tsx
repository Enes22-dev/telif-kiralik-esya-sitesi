import { notFound } from "next/navigation";

// Hiçbir sayfaya uymayan adresler (ör. /olmayan-sayfa) buraya düşüyor ve 404,
// site düzeninin içinde, istek anında işleniyor. Bu olmadan Next'in derlemede
// statik üretilen hazır 404 sayfası açılıyordu; onun script'leri CSP nonce'u
// taşımadığı için tarayıcı tarafından engelleniyordu (bkz. proxy.ts).
export default function BulunamadiPage() {
  notFound();
}
