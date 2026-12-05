# (Telif)-Kiralik-Eşya-Sitesi

Etkinlik ekipmanı kiralayan bir işletme için katalog, sepet ve talep yönetimini bir araya getiren bir web uygulaması geliştirdim. Bir etkinlik düzenleyen kişinin önce hangi ekipmanın uygun olduğunu anlaması, ardından seçimini tarih ve iletişim bilgileriyle işletmeye iletebilmesi üzerine kurulu.

Bu depo, geliştirmesini tamamladığım çalışmanın portföy sürümüdür. Özgün işletme adı, iletişim bilgileri ve marka görselleri yerine kurgusal bilgiler ve bu sürüm için üretilen çizimler kullanıyorum.

## Katalogdan kiralama talebine

Ziyaretçi sandalye, masa, sunum sistemi ve mutfak ekipmanı gibi kategorileri inceliyor. Ürünleri sepete ekledikten sonra tarih ve iletişim bilgilerini girerek kiralama talebi oluşturabiliyor. Sunucu, gönderilen ürünleri ve miktarları kontrol ediyor ve talebi PostgreSQL’e kaydediyor. E-posta servisi yapılandırıldığında işletmeye ve müşteriye bildirim gönderiliyor. İşletme, talebi değerlendirdikten sonra karar bağlantısı üzerinden yanıt verebiliyor.

Katalog akışı Türkçe, İngilizce ve Almanca kullanılabiliyor. Fiyat gösterimi için para birimi dönüşümü, iletişim sayfası ve çerez tercihleri de uygulamanın parçası.

## İçerik paneli

Katalog ve referans içeriğini işletmenin kendi başına güncelleyebilmesi için yönetim alanı ekledim.

- Ürün bilgileri, kategori kapakları ve ana sayfa içerikleri
- LED ekran hizmetleri ve hizmet türüne göre filtrelenebilen etkinlik referansları
- Ürün ve referans görsellerinin yüklenmesi
- Dil bazında içerik ve yasal metin düzenleme

Talep kaydı, e-posta bildirimi ve görsel depolama ayrı bileşenlerde ele alınıyor. Uygulama, e-posta bildirimlerini yeniden denemek için bekleyen gönderimleri takip ediyor. Görsel yükleme tarafında Supabase Storage, e-posta tarafında Resend kullanılabiliyor.

## Proje yapısı

| Dizin | İçerik |
| --- | --- |
| `app/(site)` | Katalog, ürün, sepet, referans ve içerik sayfaları |
| `app/(panel)` | İçerik yönetimi ve panel girişi |
| `app/api` | Kiralama talebi, karar bağlantısı, yükleme ve yönetim uçları |
| `components` | Vitrin ve panel bileşenleri |
| `lib` | Dil, sepet, kur, oturum, e-posta ve depolama yardımcıları |
| `prisma` | PostgreSQL şeması, migration dosyaları ve örnek katalog verisi |

Tek uygulama içinde Next.js App Router, React ve TypeScript kullandım. Katalog ve talep kayıtları PostgreSQL’de tutuluyor ve Prisma üzerinden okunuyor.

## Yerel kurulum

Önce `.env.example` dosyasını `.env` olarak kopyala. `DATABASE_URL` ve `DIRECT_URL` alanlarını yerel PostgreSQL veritabanına bağla. Panel için `ADMIN_PASSWORD` ve `ADMIN_SESSION_SECRET` değerlerini gir. Kurulum sırasında Prisma istemcisi üretildiği için `DIRECT_URL` değerini `npm ci` öncesinde tanımla.

```bash
npm ci
npx prisma migrate deploy
npx tsx prisma/seed.ts
npm run dev
```

Örnek veri komutu, kategoriler ve ürünlerle yerel kataloğu doldurur. Yükleme ve bildirim akışlarını kullanırken Supabase ve Resend ayarlarını kendi geliştirme ortamında tanımla.

## Doğrulama

```bash
npx next typegen
npx tsc --noEmit
npm run lint
```

Portföy kopyasında TypeScript kontrolü geçti. Canlı e-posta teslimatı, görsel yükleme ve uçtan uca kiralama talebi bu yayımlanan kopyada test edilmedi.

## Lisans

Copyright © 2026 Enes22-dev. Projenin kaynak kodu ve belgeleri [MIT Lisansı](LICENSE) kapsamında yayımlanır. Üçüncü taraf bağımlılıkların kendi lisansları geçerlidir.
