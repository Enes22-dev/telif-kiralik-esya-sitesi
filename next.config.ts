import type { NextConfig } from "next";

// Güvenlik başlıkları ve CSP tek bir yerde, proxy.ts (middleware) içinde
// yönetiliyor. Oradaki CSP dinamik: Supabase origin'ini env'den okuyor ve
// geliştirme/production ayrımı yapıyor. Buraya ikinci bir CSP koymak iki
// başlığın çakışmasına ve tarayıcının en kısıtlı kesişimi uygulayıp
// Google Fonts gibi kaynakları bloklamasına yol açardı.
const nextConfig: NextConfig = {};

export default nextConfig;
