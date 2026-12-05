import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://telif-kiralik-esya-sitesi.example").replace(/\/+$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // ⚠️ Panelin yolu bilinçli olarak buraya YAZILMIYOR: robots.txt herkese
      // açık bir dosya, yolu buraya eklemek onu ilan etmek olurdu.
      // Panel zaten oturum kontrolüyle korunuyor ve ADMIN_HOST tanımlıyken
      // ana alan adından 404 döndüğü için arama motorları erişemiyor.
      //
      // /sepet ve /siparis burada engellenmiyor: bu sayfalar noindex ile
      // işaretli ve robots.txt taramayı kapatırsa Google noindex etiketini
      // hiç okuyamaz, sayfa yine de listelenebilirdi.
      disallow: ["/api"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
