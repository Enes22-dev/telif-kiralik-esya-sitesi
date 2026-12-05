import type { Dil } from "./translations";

/**
 * Yasal sayfaların metinleri.
 *
 * ⚠️ BU METİNLER TASLAKTIR. Köşeli parantez içindeki alanlar ([Firma unvanı],
 * [Adres], [Vergi numarası] gibi) gerçek bilgilerle doldurulmadan site yayına
 * alınmamalı. Bu alanlar durduğu sürece sayfanın üstünde ziyaretçiye "taslak"
 * uyarısı gösteriliyor; hepsini doldurunca uyarı kendiliğinden kayboluyor.
 *
 * Metinler genel şablondur, hukuki danışmanlık yerine geçmez. Özellikle
 * Almanya'da Impressum, AGB ve cayma hakkı metinlerinin bir avukata
 * kontrol ettirilmesi önerilir.
 *
 * Düzenlemek için: sadece bu dosya yeterli, sayfa dosyalarına dokunmayın.
 */

/** Footer'daki bilgi bağlantılarının karşılığı olan yasal sayfa anahtarları */
export type YasalAnahtar = "impressum" | "kvkk" | "gdpr" | "gizlilik" | "agb" | "caymaHakki";

export type YasalBolum = {
  baslik: string;
  /** Normal paragraflar */
  paragraflar?: string[];
  /** Madde madde listelenecek satırlar */
  maddeler?: string[];
};

export type YasalMetin = {
  /** Başlığın hemen altında görünen özet */
  giris: string;
  bolumler: YasalBolum[];
  /** Dile göre yazılmış tarih; metni güncelleyince burayı da güncelleyin */
  sonGuncelleme: string;
};

const IMPRESSUM: Record<Dil, YasalMetin> = {
  tr: {
    giris:
      "Bu sayfa, Alman Dijital Hizmetler Yasası'nın (DDG) 5. maddesi ve Medya Devlet Anlaşması'nın (MStV) 18. maddesi uyarınca zorunlu sağlayıcı bilgilerini içerir.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "Hizmet sağlayıcı",
        maddeler: [
          "[Firma unvanı / şahıs işletmesi adı]",
          "[Cadde/Sokak ve numara]",
          "[Posta kodu ve şehir]",
          "[Ülke]",
        ],
      },
      {
        baslik: "Temsile yetkili kişi",
        maddeler: ["[Ad Soyad] — [görevi: sahibi / müdür]"],
      },
      {
        baslik: "İletişim",
        maddeler: ["Telefon: [telefon numarası]", "E-posta: [e-posta adresi]"],
      },
      {
        baslik: "Sicil ve vergi bilgileri",
        maddeler: [
          "Ticaret sicili: [sicil dairesi ve numarası — kayıt yoksa bu satırı silin]",
          "Vergi kimlik numarası (USt-IdNr., UStG § 27a): [numara — yoksa bu satırı silin]",
          "Vergi numarası: [numara]",
        ],
      },
      {
        baslik: "İçerikten sorumlu kişi (MStV § 18/2)",
        maddeler: ["[Ad Soyad]", "[Adres — yukarıdakiyle aynı olsa da tekrar yazılmalı]"],
      },
      {
        baslik: "Tüketici uyuşmazlıklarının çözümü",
        paragraflar: [
          "Avrupa Komisyonu'nun çevrimiçi uyuşmazlık çözümü (ODR) platformu 20 Temmuz 2025 itibarıyla kapatılmıştır; bu nedenle burada bir platform bağlantısı verilmemektedir.",
          "Bir tüketici hakem heyeti nezdinde uyuşmazlık çözüm sürecine katılma yükümlülüğümüz bulunmamakta olup buna katılmayı taahhüt etmiyoruz. Talep ve şikâyetlerinizi doğrudan bize iletmenizi rica ederiz; her başvuruyu çözüme kavuşturmaya çalışıyoruz.",
        ],
      },
      {
        baslik: "İçerik sorumluluğu",
        paragraflar: [
          "Sayfalarımızdaki içerikleri özenle hazırlıyoruz, ancak doğruluğu, güncelliği ve eksiksizliği konusunda garanti veremiyoruz. Genel hükümler uyarınca kendi içeriklerimizden sorumluyuz; bununla birlikte iletilen ya da saklanan yabancı bilgileri izlemekle veya hukuka aykırı bir faaliyete işaret eden koşulları araştırmakla yükümlü değiliz.",
          "Bir hak ihlalini öğrendiğimizde ilgili içeriği gecikmeksizin kaldırırız.",
        ],
      },
      {
        baslik: "Bağlantı verilen sitelerin sorumluluğu",
        paragraflar: [
          "Sitemiz, içeriği üzerinde hiçbir etkimizin olmadığı harici sitelere bağlantılar içerir. Bu nedenle bağlantı verilen sayfaların içeriğinden ilgili sitenin sağlayıcısı sorumludur. Bağlantı verildiği anda ilgili sayfalar hukuka aykırılık açısından kontrol edilmiştir.",
        ],
      },
      {
        baslik: "Telif hakkı",
        paragraflar: [
          "Bu sitedeki içerikler ve eserler telif hakkıyla korunmaktadır. Çoğaltma, işleme, yayma ve her türlü değerlendirme yazılı iznimizi gerektirir. Sitedeki ürün ve referans görselleri [Firma unvanı] tarafından kullanılmaktadır.",
        ],
      },
    ],
  },

  eng: {
    giris:
      "This page contains the provider information required by Section 5 of the German Digital Services Act (DDG) and Section 18 of the Interstate Media Treaty (MStV).",
    sonGuncelleme: "20 August 2026",
    bolumler: [
      {
        baslik: "Service provider",
        maddeler: [
          "[Company name / sole proprietorship]",
          "[Street and number]",
          "[Postal code and city]",
          "[Country]",
        ],
      },
      {
        baslik: "Represented by",
        maddeler: ["[Full name] — [role: owner / managing director]"],
      },
      {
        baslik: "Contact",
        maddeler: ["Phone: [phone number]", "E-mail: [e-mail address]"],
      },
      {
        baslik: "Register and tax details",
        maddeler: [
          "Commercial register: [court and registration number — delete this line if not registered]",
          "VAT identification number (USt-IdNr., Sec. 27a UStG): [number — delete if not applicable]",
          "Tax number: [number]",
        ],
      },
      {
        baslik: "Responsible for the content (Sec. 18 (2) MStV)",
        maddeler: ["[Full name]", "[Address — repeat it even if identical to the one above]"],
      },
      {
        baslik: "Consumer dispute resolution",
        paragraflar: [
          "The European Commission's online dispute resolution (ODR) platform was shut down on 20 July 2025, which is why no link to it is provided here.",
          "We are neither obliged nor willing to take part in dispute resolution proceedings before a consumer arbitration board. Please contact us directly with any complaint — we aim to resolve every request.",
        ],
      },
      {
        baslik: "Liability for content",
        paragraflar: [
          "We prepare the content of these pages with care, but we cannot guarantee that it is accurate, complete or up to date. We are responsible for our own content under the general laws; however, we are not obliged to monitor transmitted or stored third-party information or to investigate circumstances that indicate unlawful activity.",
          "Should we become aware of any infringement, we will remove the content in question without undue delay.",
        ],
      },
      {
        baslik: "Liability for links",
        paragraflar: [
          "Our site contains links to external websites over whose content we have no influence. Responsibility for the content of linked pages therefore always lies with their respective provider. The linked pages were checked for unlawful content at the time the link was created.",
        ],
      },
      {
        baslik: "Copyright",
        paragraflar: [
          "The content and works on this site are protected by copyright. Reproduction, adaptation, distribution and any kind of exploitation require our written consent. The product and reference photographs on this site are used by [Company name].",
        ],
      },
    ],
  },

  ger: {
    giris:
      "Diese Seite enthält die Anbieterkennzeichnung gemäß § 5 Digitale-Dienste-Gesetz (DDG) und § 18 Medienstaatsvertrag (MStV).",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "Diensteanbieter",
        maddeler: [
          "[Firmenname / Einzelunternehmen]",
          "[Straße und Hausnummer]",
          "[PLZ und Ort]",
          "[Land]",
        ],
      },
      {
        baslik: "Vertreten durch",
        maddeler: ["[Vor- und Nachname] — [Funktion: Inhaber / Geschäftsführer]"],
      },
      {
        baslik: "Kontakt",
        maddeler: ["Telefon: [Telefonnummer]", "E-Mail: [E-Mail-Adresse]"],
      },
      {
        baslik: "Register- und Steuerangaben",
        maddeler: [
          "Handelsregister: [Registergericht und Registernummer — Zeile löschen, wenn keine Eintragung besteht]",
          "Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: [Nummer — Zeile löschen, wenn nicht vorhanden]",
          "Steuernummer: [Nummer]",
        ],
      },
      {
        baslik: "Redaktionell verantwortlich (§ 18 Abs. 2 MStV)",
        maddeler: ["[Vor- und Nachname]", "[Anschrift — auch bei Übereinstimmung erneut angeben]"],
      },
      {
        baslik: "Verbraucherstreitbeilegung",
        paragraflar: [
          "Die Plattform der Europäischen Kommission zur Online-Streitbeilegung (OS-Plattform) wurde zum 20. Juli 2025 eingestellt; ein Link darauf entfällt daher.",
          "Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. Bitte wenden Sie sich mit Beschwerden direkt an uns — wir bemühen uns, jedes Anliegen zu klären.",
        ],
      },
      {
        baslik: "Haftung für Inhalte",
        paragraflar: [
          "Die Inhalte unserer Seiten erstellen wir mit größter Sorgfalt, für Richtigkeit, Vollständigkeit und Aktualität können wir jedoch keine Gewähr übernehmen. Für eigene Inhalte sind wir nach den allgemeinen Gesetzen verantwortlich; wir sind allerdings nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.",
          "Bei Bekanntwerden einer Rechtsverletzung entfernen wir die betreffenden Inhalte unverzüglich.",
        ],
      },
      {
        baslik: "Haftung für Links",
        paragraflar: [
          "Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter verantwortlich. Zum Zeitpunkt der Verlinkung wurden die Seiten auf mögliche Rechtsverstöße überprüft.",
        ],
      },
      {
        baslik: "Urheberrecht",
        paragraflar: [
          "Die auf dieser Website erstellten Inhalte und Werke unterliegen dem Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung bedürfen unserer schriftlichen Zustimmung. Die Produkt- und Referenzfotos dieser Seite werden von [Firmenname] verwendet.",
        ],
      },
    ],
  },
};

const GIZLILIK: Record<Dil, YasalMetin> = {
  tr: {
    giris:
      "Bu metin, sitemizi ziyaret ettiğinizde ve kiralama talebi oluşturduğunuzda hangi kişisel verilerinizi, hangi amaçla ve hangi hukuki dayanakla işlediğimizi açıklar (GDPR m. 13-14).",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "1. Veri sorumlusu",
        maddeler: [
          "[Firma unvanı]",
          "[Adres]",
          "E-posta: [e-posta adresi]",
          "Telefon: [telefon numarası]",
          "Veri koruma görevlisi: [atanmışsa ad ve iletişim bilgisi — yoksa bu satırı silin]",
        ],
      },
      {
        baslik: "2. Genel ilke",
        paragraflar: [
          "Yalnızca hizmeti verebilmek için gerçekten ihtiyaç duyduğumuz verileri topluyoruz. Verilerinizi satmıyor, reklam amacıyla üçüncü taraflara aktarmıyoruz.",
          "Site ile aranızdaki tüm trafik TLS ile şifrelenir; tarayıcı adres çubuğundaki kilit simgesinden bunu görebilirsiniz.",
        ],
      },
      {
        baslik: "3. Siteyi ziyaret ettiğinizde (sunucu kayıtları ve barındırma)",
        paragraflar: [
          "Sitemiz Vercel Inc. altyapısında barındırılıyor. Bir sayfa açtığınızda sunucu, teknik olarak zorunlu kayıtları tutar: IP adresi, istek zamanı, açılan adres, tarayıcı ve işletim sistemi bilgisi, yönlendiren adres.",
          "Bu işleme, sitenin güvenli ve hatasız çalışmasına yönelik meşru menfaatimize dayanır (GDPR m. 6/1-f). Kayıtlar kısa süre içinde otomatik olarak silinir ve profil çıkarmak için kullanılmaz.",
        ],
      },
      {
        baslik: "4. Kiralama talebi oluşturduğunuzda",
        paragraflar: [
          "Sipariş formunda ad soyad, telefon, e-posta, teslimat adresi, kurulum ve geri teslim tarihleri ile varsa notunuzu topluyoruz. Bu veriler talebinizi değerlendirmek, sizinle iletişime geçmek ve kiralama sözleşmesini kurup ifa etmek için işlenir.",
          "Hukuki dayanak, sözleşmenin kurulması ve ifasıdır (GDPR m. 6/1-b). Onay ve red bildirimleri e-posta ile gönderilir; e-posta gönderimi için Resend hizmetini kullanıyoruz.",
          "Sipariş kayıtları veritabanımızda saklanır; veritabanı ve ürün görselleri Supabase altyapısındadır.",
        ],
      },
      {
        baslik: "5. Stok sorgu / iletişim formu",
        paragraflar: [
          "Formu doldurduğunuzda e-posta adresiniz, sorduğunuz ürün ve mesajınız bize iletilir. Bu veriler yalnızca sorunuzu yanıtlamak için kullanılır (GDPR m. 6/1-b ve 6/1-f).",
          "Kötüye kullanımı önlemek amacıyla form gönderimlerinde geçici hız sınırlaması uygulanır; bu sırada IP adresiniz kısa süreliğine değerlendirilir.",
        ],
      },
      {
        baslik: "6. Çerezler ve tarayıcı depolaması",
        paragraflar: [
          "Sitede reklam veya takip çerezi kullanılmıyor. Sepetiniz yalnızca kendi tarayıcınızın yerel depolamasında (localStorage) tutulur, sunucuya gönderilmez ve tarayıcı verilerinizi temizlediğinizde silinir.",
          "Yönetim paneline giriş yapıldığında oturum ve iki adımlı doğrulama için zorunlu çerezler kullanılır; bunlar yalnızca site sahibini ilgilendirir, ziyaretçilere yazılmaz.",
          "Şu anda hiçbir ölçümleme (analytics) aracı yüklenmiyor. İleride Google Analytics gibi bir araç eklenirse, yalnızca çerez banner'ında açık onay verdiğinizde çalışır (GDPR m. 6/1-a, TDDDG § 25/1).",
        ],
      },
      {
        baslik: "7. Kur bilgisi",
        paragraflar: [
          "Fiyatların Türk lirası karşılığını gösterebilmek için güncel euro kurunu Avrupa Merkez Bankası'nın açık verisinden alıyoruz. Bu istek sunucumuz üzerinden yapılır; tarayıcınız ilgili servise bağlanmaz ve hiçbir kişisel veriniz aktarılmaz.",
        ],
      },
      {
        baslik: "8. Hizmet sağlayıcılar ve yurt dışına aktarım",
        paragraflar: [
          "Verileri bizim adımıza işleyen hizmet sağlayıcılarla veri işleme sözleşmeleri (DPA) yapılır. Kullandığımız sağlayıcılar:",
        ],
        maddeler: [
          "Vercel Inc. — barındırma ve içerik dağıtımı",
          "Supabase Inc. — veritabanı ve görsel depolama",
          "Resend (Plus Five Five, Inc.) — sipariş ve iletişim e-postalarının gönderimi",
        ],
      },
      {
        baslik: "9. Yurt dışına aktarım hakkında",
        paragraflar: [
          "Bu sağlayıcılar verileri Avrupa Ekonomik Alanı dışında da işleyebilir. Böyle bir durumda aktarım, Avrupa Komisyonu'nun standart sözleşme maddeleri veya geçerli bir yeterlilik kararı temelinde yapılır. İlgili sözleşmelerin bir kopyasını bizden talep edebilirsiniz.",
        ],
      },
      {
        baslik: "10. Saklama süreleri",
        maddeler: [
          "Sipariş ve fatura kayıtları: ticari ve vergisel saklama yükümlülükleri süresince ([ülkenize göre 6-10 yıl])",
          "İletişim ve stok sorgu mesajları: talebin sonuçlanmasından sonra [saklama süresi, örn. 12 ay]",
          "Sunucu kayıtları: [saklama süresi, örn. 30 gün]",
        ],
      },
      {
        baslik: "11. Haklarınız",
        paragraflar: [
          "Bilgi alma, düzeltme, silme, işlemenin kısıtlanması, veri taşınabilirliği ve itiraz haklarına sahipsiniz. Ayrıntılar ve başvuru yöntemi için GDPR sayfamıza bakabilirsiniz.",
          "Ayrıca yetkili veri koruma denetim makamına şikâyette bulunma hakkınız vardır: [yetkili denetim makamı ve adresi].",
        ],
      },
      {
        baslik: "12. Bu metindeki değişiklikler",
        paragraflar: [
          "Hizmetlerimiz veya yasal gereklilikler değiştiğinde bu metni güncelleriz. Güncel sürüm her zaman bu sayfada yayınlanır; sayfanın sonundaki tarih son güncellemeyi gösterir.",
        ],
      },
    ],
  },

  eng: {
    giris:
      "This notice explains which personal data we process when you visit our website or send a rental request, for what purpose and on what legal basis (Art. 13-14 GDPR).",
    sonGuncelleme: "20 August 2026",
    bolumler: [
      {
        baslik: "1. Controller",
        maddeler: [
          "[Company name]",
          "[Address]",
          "E-mail: [e-mail address]",
          "Phone: [phone number]",
          "Data protection officer: [name and contact if appointed — otherwise delete this line]",
        ],
      },
      {
        baslik: "2. Our principle",
        paragraflar: [
          "We only collect the data we genuinely need in order to provide the service. We do not sell your data and do not pass it on to third parties for advertising purposes.",
          "All traffic between you and this site is encrypted with TLS, which you can verify by the padlock icon in your browser.",
        ],
      },
      {
        baslik: "3. When you visit the site (server logs and hosting)",
        paragraflar: [
          "Our website is hosted on the infrastructure of Vercel Inc. When you open a page, the server records technically necessary information: IP address, time of the request, the address requested, browser and operating system details and the referring page.",
          "This processing is based on our legitimate interest in operating the site securely and without errors (Art. 6(1)(f) GDPR). Logs are deleted automatically after a short period and are not used to build profiles.",
        ],
      },
      {
        baslik: "4. When you send a rental request",
        paragraflar: [
          "The order form collects your name, phone number, e-mail address, delivery address, set-up and return dates and any note you add. We process this data to assess your request, contact you and conclude and perform the rental contract.",
          "The legal basis is the conclusion and performance of a contract (Art. 6(1)(b) GDPR). Confirmation and rejection notices are sent by e-mail; we use the service Resend to deliver them.",
          "Order records are stored in our database; the database and product images are hosted on Supabase.",
        ],
      },
      {
        baslik: "5. Stock enquiry / contact form",
        paragraflar: [
          "When you submit the form, your e-mail address, the item you asked about and your message are sent to us. We use this data solely to answer your question (Art. 6(1)(b) and 6(1)(f) GDPR).",
          "To prevent abuse, form submissions are subject to temporary rate limiting, during which your IP address is briefly evaluated.",
        ],
      },
      {
        baslik: "6. Cookies and browser storage",
        paragraflar: [
          "This site uses no advertising or tracking cookies. Your shopping cart is stored only in your own browser (localStorage); it is never sent to the server and disappears when you clear your browser data.",
          "When the administrator signs in to the management panel, strictly necessary cookies are used for the session and two-factor authentication. These concern the site owner only and are never set for visitors.",
          "No analytics tool is currently loaded. Should we add one such as Google Analytics in the future, it will only run after you give explicit consent in the cookie banner (Art. 6(1)(a) GDPR, Sec. 25(1) TDDDG).",
        ],
      },
      {
        baslik: "7. Exchange rates",
        paragraflar: [
          "To display prices in Turkish lira we retrieve the current euro rate from the open data of the European Central Bank. This request is made by our server; your browser never connects to that service and none of your personal data is transferred.",
        ],
      },
      {
        baslik: "8. Processors",
        paragraflar: [
          "We conclude data processing agreements with the service providers that process data on our behalf. The providers we use are:",
        ],
        maddeler: [
          "Vercel Inc. — hosting and content delivery",
          "Supabase Inc. — database and image storage",
          "Resend (Plus Five Five, Inc.) — delivery of order and contact e-mails",
        ],
      },
      {
        baslik: "9. Transfers outside the EEA",
        paragraflar: [
          "These providers may also process data outside the European Economic Area. Where that happens, the transfer is based on the European Commission's standard contractual clauses or a valid adequacy decision. You may request a copy of the relevant safeguards from us.",
        ],
      },
      {
        baslik: "10. Retention periods",
        maddeler: [
          "Order and invoice records: for as long as commercial and tax law require ([6-10 years depending on your country])",
          "Contact and stock enquiry messages: [retention period, e.g. 12 months] after the request has been settled",
          "Server logs: [retention period, e.g. 30 days]",
        ],
      },
      {
        baslik: "11. Your rights",
        paragraflar: [
          "You have the right to access, rectification, erasure, restriction of processing, data portability and objection. Details and how to exercise them are set out on our GDPR page.",
          "You also have the right to lodge a complaint with the competent supervisory authority: [name and address of the supervisory authority].",
        ],
      },
      {
        baslik: "12. Changes to this notice",
        paragraflar: [
          "We update this notice whenever our services or the legal requirements change. The current version is always published on this page; the date at the end shows the last update.",
        ],
      },
    ],
  },

  ger: {
    giris:
      "Diese Erklärung informiert darüber, welche personenbezogenen Daten wir verarbeiten, wenn Sie unsere Website besuchen oder eine Mietanfrage senden, zu welchem Zweck und auf welcher Rechtsgrundlage (Art. 13-14 DSGVO).",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "1. Verantwortlicher",
        maddeler: [
          "[Firmenname]",
          "[Anschrift]",
          "E-Mail: [E-Mail-Adresse]",
          "Telefon: [Telefonnummer]",
          "Datenschutzbeauftragter: [Name und Kontakt, falls bestellt — sonst Zeile löschen]",
        ],
      },
      {
        baslik: "2. Unser Grundsatz",
        paragraflar: [
          "Wir erheben nur die Daten, die wir für die Leistungserbringung tatsächlich benötigen. Wir verkaufen Ihre Daten nicht und geben sie nicht zu Werbezwecken an Dritte weiter.",
          "Der gesamte Datenverkehr zwischen Ihnen und dieser Website ist per TLS verschlüsselt, erkennbar am Schloss-Symbol in Ihrem Browser.",
        ],
      },
      {
        baslik: "3. Beim Besuch der Website (Server-Logfiles und Hosting)",
        paragraflar: [
          "Unsere Website wird bei Vercel Inc. gehostet. Beim Aufruf einer Seite erfasst der Server technisch notwendige Angaben: IP-Adresse, Zeitpunkt der Anfrage, aufgerufene Adresse, Browser- und Betriebssysteminformationen sowie die verweisende Seite.",
          "Grundlage ist unser berechtigtes Interesse an einem sicheren und fehlerfreien Betrieb der Website (Art. 6 Abs. 1 lit. f DSGVO). Die Logfiles werden nach kurzer Zeit automatisch gelöscht und nicht zur Profilbildung genutzt.",
        ],
      },
      {
        baslik: "4. Bei einer Mietanfrage",
        paragraflar: [
          "Im Bestellformular erheben wir Name, Telefonnummer, E-Mail-Adresse, Lieferanschrift, Aufbau- und Rückgabedatum sowie eine etwaige Anmerkung. Wir verarbeiten diese Daten, um Ihre Anfrage zu prüfen, Sie zu kontaktieren und den Mietvertrag zu schließen und zu erfüllen.",
          "Rechtsgrundlage ist die Anbahnung und Erfüllung eines Vertrags (Art. 6 Abs. 1 lit. b DSGVO). Bestätigungen und Absagen versenden wir per E-Mail; dafür nutzen wir den Dienst Resend.",
          "Bestelldaten werden in unserer Datenbank gespeichert; Datenbank und Produktbilder liegen bei Supabase.",
        ],
      },
      {
        baslik: "5. Bestandsanfrage / Kontaktformular",
        paragraflar: [
          "Beim Absenden des Formulars erhalten wir Ihre E-Mail-Adresse, den angefragten Artikel und Ihre Nachricht. Wir verwenden diese Daten ausschließlich zur Beantwortung Ihrer Anfrage (Art. 6 Abs. 1 lit. b und lit. f DSGVO).",
          "Zum Schutz vor Missbrauch gilt für Formularsendungen eine vorübergehende Ratenbegrenzung, bei der Ihre IP-Adresse kurzzeitig ausgewertet wird.",
        ],
      },
      {
        baslik: "6. Cookies und Browser-Speicher",
        paragraflar: [
          "Diese Website verwendet keine Werbe- oder Tracking-Cookies. Ihr Warenkorb wird ausschließlich im lokalen Speicher Ihres Browsers (localStorage) gehalten, nicht an den Server übertragen und beim Löschen der Browserdaten entfernt.",
          "Meldet sich die Administration im Verwaltungsbereich an, werden für Sitzung und Zwei-Faktor-Authentifizierung unbedingt erforderliche Cookies gesetzt. Diese betreffen nur den Websitebetreiber und werden bei Besucherinnen und Besuchern nicht gesetzt.",
          "Derzeit wird kein Analyse-Werkzeug geladen. Sollten wir künftig eines wie Google Analytics einsetzen, läuft es erst nach Ihrer ausdrücklichen Einwilligung im Cookie-Banner (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG).",
        ],
      },
      {
        baslik: "7. Wechselkurse",
        paragraflar: [
          "Um Preise auch in türkischen Lira anzeigen zu können, rufen wir den aktuellen Euro-Kurs aus den offenen Daten der Europäischen Zentralbank ab. Diese Abfrage erfolgt über unseren Server; Ihr Browser verbindet sich nicht mit dem Dienst und es werden keine personenbezogenen Daten übermittelt.",
        ],
      },
      {
        baslik: "8. Auftragsverarbeiter",
        paragraflar: [
          "Mit Dienstleistern, die Daten in unserem Auftrag verarbeiten, schließen wir Auftragsverarbeitungsverträge. Eingesetzt werden:",
        ],
        maddeler: [
          "Vercel Inc. — Hosting und Auslieferung der Inhalte",
          "Supabase Inc. — Datenbank und Bildspeicher",
          "Resend (Plus Five Five, Inc.) — Versand der Bestell- und Kontakt-E-Mails",
        ],
      },
      {
        baslik: "9. Übermittlung in Drittländer",
        paragraflar: [
          "Diese Dienstleister können Daten auch außerhalb des Europäischen Wirtschaftsraums verarbeiten. In diesem Fall stützt sich die Übermittlung auf die Standardvertragsklauseln der Europäischen Kommission oder einen gültigen Angemessenheitsbeschluss. Eine Kopie der Garantien können Sie bei uns anfordern.",
        ],
      },
      {
        baslik: "10. Speicherdauer",
        maddeler: [
          "Bestell- und Rechnungsdaten: für die Dauer der handels- und steuerrechtlichen Aufbewahrungspflichten ([je nach Land 6-10 Jahre])",
          "Kontakt- und Bestandsanfragen: [Speicherdauer, z. B. 12 Monate] nach Erledigung des Anliegens",
          "Server-Logfiles: [Speicherdauer, z. B. 30 Tage]",
        ],
      },
      {
        baslik: "11. Ihre Rechte",
        paragraflar: [
          "Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Einzelheiten und den Weg der Geltendmachung finden Sie auf unserer DSGVO-Seite.",
          "Zudem steht Ihnen ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu: [Name und Anschrift der Aufsichtsbehörde].",
        ],
      },
      {
        baslik: "12. Änderungen dieser Erklärung",
        paragraflar: [
          "Wir aktualisieren diese Erklärung, wenn sich unsere Leistungen oder die rechtlichen Vorgaben ändern. Die jeweils aktuelle Fassung finden Sie stets auf dieser Seite; das Datum am Ende zeigt die letzte Aktualisierung.",
        ],
      },
    ],
  },
};

const GDPR: Record<Dil, YasalMetin> = {
  tr: {
    giris:
      "Bu sayfa, Avrupa Genel Veri Koruma Tüzüğü (GDPR) kapsamında sahip olduğunuz hakları ve bunları nasıl kullanacağınızı özetler. Hangi verileri işlediğimizi Gizlilik Politikası sayfasında bulabilirsiniz.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "Bilgi talep etme hakkı (m. 15)",
        paragraflar: [
          "Hakkınızda kişisel veri işleyip işlemediğimizi öğrenebilir, işliyorsak bu verilerin bir kopyasını ve işleme amaçları, alıcıları, saklama süresi gibi bilgileri talep edebilirsiniz.",
        ],
      },
      {
        baslik: "Düzeltme hakkı (m. 16)",
        paragraflar: [
          "Verileriniz yanlış veya eksikse düzeltilmesini ya da tamamlanmasını isteyebilirsiniz. Sipariş sürecinde verdiğiniz adres veya tarih bilgisi hatalıysa bize yazmanız yeterlidir.",
        ],
      },
      {
        baslik: "Silme hakkı (m. 17)",
        paragraflar: [
          "Verilerinizin silinmesini talep edebilirsiniz. Ticari ve vergisel saklama yükümlülüğüne tabi kayıtlar, bu süreler dolana kadar silinemez; böyle bir durumda veriler silinmek yerine erişime kapatılır ve yalnızca yasal yükümlülük için saklanır.",
        ],
      },
      {
        baslik: "İşlemenin kısıtlanması hakkı (m. 18)",
        paragraflar: [
          "Verilerinizin doğruluğuna itiraz ettiğinizde veya işlemenin hukuka aykırı olduğunu düşündüğünüzde, silme yerine işlemenin kısıtlanmasını isteyebilirsiniz.",
        ],
      },
      {
        baslik: "Veri taşınabilirliği hakkı (m. 20)",
        paragraflar: [
          "Bize verdiğiniz verileri yapılandırılmış, yaygın kullanılan ve makine tarafından okunabilir bir biçimde alabilir, mümkün olduğunda doğrudan başka bir sorumluya aktarılmasını isteyebilirsiniz.",
        ],
      },
      {
        baslik: "İtiraz hakkı (m. 21)",
        paragraflar: [
          "Meşru menfaate dayanan işlemelere, özel durumunuzu gerekçe göstererek her zaman itiraz edebilirsiniz. İtirazınız üzerine, işlemeye devam etmemizi gerektiren zorlayıcı bir sebep gösteremezsek işlemeyi durdururuz.",
        ],
      },
      {
        baslik: "Rızayı geri alma hakkı (m. 7/3)",
        paragraflar: [
          "Bir işleme rızanıza dayanıyorsa, rızanızı istediğiniz zaman geri alabilirsiniz. Geri alma, o ana kadar yapılan işlemenin hukuka uygunluğunu etkilemez.",
          "Çerez tercihiniz için ayrıca bir kayıt tutulur; sayfanın altındaki çerez ayarları bağlantısından tercihinizi her zaman değiştirebilirsiniz (ölçümleme etkinleştirilmişse).",
        ],
      },
      {
        baslik: "Başvurunuzu nasıl yaparsınız",
        paragraflar: [
          "Taleplerinizi [e-posta adresi] adresine veya [posta adresi] adresine iletebilirsiniz. Başvurular ücretsizdir.",
          "Başvuruyu en geç bir ay içinde yanıtlarız; talebin karmaşıklığı nedeniyle bu süre iki ay daha uzatılabilir, bu durumda sizi bilgilendiririz. Verilerin yanlış kişiye verilmemesi için kimliğinizi doğrulamamız gerekebilir.",
        ],
      },
      {
        baslik: "Şikâyet hakkı (m. 77)",
        paragraflar: [
          "İşlemenin hukuka aykırı olduğunu düşünüyorsanız yetkili veri koruma denetim makamına şikâyette bulunabilirsiniz: [yetkili denetim makamı, adres ve web sitesi].",
        ],
      },
      {
        baslik: "Otomatik karar alma",
        paragraflar: [
          "Hakkınızda otomatik karar alma veya profil çıkarma yapmıyoruz. Sipariş talepleri her zaman bir kişi tarafından değerlendirilip onaylanır veya reddedilir.",
        ],
      },
    ],
  },

  eng: {
    giris:
      "This page summarises the rights you have under the EU General Data Protection Regulation (GDPR) and how to exercise them. What data we process is described in our Privacy Policy.",
    sonGuncelleme: "20 August 2026",
    bolumler: [
      {
        baslik: "Right of access (Art. 15)",
        paragraflar: [
          "You may ask whether we process personal data about you and, if so, request a copy of that data together with information such as the purposes, the recipients and the retention period.",
        ],
      },
      {
        baslik: "Right to rectification (Art. 16)",
        paragraflar: [
          "If your data is inaccurate or incomplete, you may ask us to correct or complete it. If an address or date you entered during the order process is wrong, a short message to us is enough.",
        ],
      },
      {
        baslik: "Right to erasure (Art. 17)",
        paragraflar: [
          "You may request the deletion of your data. Records subject to commercial or tax retention obligations cannot be deleted before those periods expire; in that case the data is blocked from further use instead and kept solely to meet the legal obligation.",
        ],
      },
      {
        baslik: "Right to restriction of processing (Art. 18)",
        paragraflar: [
          "If you contest the accuracy of your data or believe the processing is unlawful, you may ask for the processing to be restricted instead of erased.",
        ],
      },
      {
        baslik: "Right to data portability (Art. 20)",
        paragraflar: [
          "You may receive the data you provided to us in a structured, commonly used and machine-readable format and, where technically feasible, ask us to transmit it directly to another controller.",
        ],
      },
      {
        baslik: "Right to object (Art. 21)",
        paragraflar: [
          "You may object at any time, on grounds relating to your particular situation, to processing based on legitimate interests. We will then stop the processing unless we can demonstrate compelling legitimate grounds that override your interests.",
        ],
      },
      {
        baslik: "Right to withdraw consent (Art. 7(3))",
        paragraflar: [
          "Where processing is based on your consent, you may withdraw it at any time. Withdrawal does not affect the lawfulness of processing carried out before it.",
          "Your cookie choice is stored separately; you can change it at any time through the cookie settings link in the footer (once analytics is enabled).",
        ],
      },
      {
        baslik: "How to submit a request",
        paragraflar: [
          "Send your request to [e-mail address] or by post to [postal address]. Requests are free of charge.",
          "We answer within one month at the latest; where a request is complex this period may be extended by a further two months, in which case we will inform you. We may need to verify your identity so that data is not disclosed to the wrong person.",
        ],
      },
      {
        baslik: "Right to lodge a complaint (Art. 77)",
        paragraflar: [
          "If you believe the processing is unlawful, you may lodge a complaint with the competent supervisory authority: [authority, address and website].",
        ],
      },
      {
        baslik: "Automated decision-making",
        paragraflar: [
          "We do not carry out automated decision-making or profiling. Every rental request is reviewed by a person who then approves or declines it.",
        ],
      },
    ],
  },

  ger: {
    giris:
      "Diese Seite fasst Ihre Rechte nach der Datenschutz-Grundverordnung (DSGVO) zusammen und erklärt, wie Sie sie geltend machen. Welche Daten wir verarbeiten, steht in unserer Datenschutzerklärung.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "Auskunftsrecht (Art. 15)",
        paragraflar: [
          "Sie können erfahren, ob wir personenbezogene Daten über Sie verarbeiten, und in diesem Fall eine Kopie dieser Daten sowie Angaben zu Zwecken, Empfängern und Speicherdauer verlangen.",
        ],
      },
      {
        baslik: "Recht auf Berichtigung (Art. 16)",
        paragraflar: [
          "Sind Ihre Daten unrichtig oder unvollständig, können Sie deren Berichtigung oder Vervollständigung verlangen. Ist eine im Bestellvorgang angegebene Anschrift oder ein Datum falsch, genügt eine kurze Nachricht an uns.",
        ],
      },
      {
        baslik: "Recht auf Löschung (Art. 17)",
        paragraflar: [
          "Sie können die Löschung Ihrer Daten verlangen. Daten, die handels- oder steuerrechtlichen Aufbewahrungspflichten unterliegen, können vor Ablauf dieser Fristen nicht gelöscht werden; sie werden dann für die weitere Nutzung gesperrt und ausschließlich zur Erfüllung der gesetzlichen Pflicht aufbewahrt.",
        ],
      },
      {
        baslik: "Recht auf Einschränkung der Verarbeitung (Art. 18)",
        paragraflar: [
          "Bestreiten Sie die Richtigkeit Ihrer Daten oder halten Sie die Verarbeitung für unrechtmäßig, können Sie statt der Löschung die Einschränkung der Verarbeitung verlangen.",
        ],
      },
      {
        baslik: "Recht auf Datenübertragbarkeit (Art. 20)",
        paragraflar: [
          "Sie können die von Ihnen bereitgestellten Daten in einem strukturierten, gängigen und maschinenlesbaren Format erhalten und, soweit technisch möglich, deren direkte Übermittlung an einen anderen Verantwortlichen verlangen.",
        ],
      },
      {
        baslik: "Widerspruchsrecht (Art. 21)",
        paragraflar: [
          "Gegen Verarbeitungen, die auf berechtigten Interessen beruhen, können Sie jederzeit aus Gründen Ihrer besonderen Situation Widerspruch einlegen. Wir stellen die Verarbeitung dann ein, sofern wir keine zwingenden schutzwürdigen Gründe nachweisen können.",
        ],
      },
      {
        baslik: "Widerruf der Einwilligung (Art. 7 Abs. 3)",
        paragraflar: [
          "Beruht eine Verarbeitung auf Ihrer Einwilligung, können Sie diese jederzeit widerrufen. Die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt unberührt.",
          "Ihre Cookie-Entscheidung wird gesondert gespeichert; über den Link zu den Cookie-Einstellungen im Fußbereich können Sie sie jederzeit ändern (sobald eine Analyse aktiviert ist).",
        ],
      },
      {
        baslik: "So stellen Sie einen Antrag",
        paragraflar: [
          "Richten Sie Ihr Anliegen an [E-Mail-Adresse] oder postalisch an [Postanschrift]. Anträge sind kostenfrei.",
          "Wir antworten spätestens innerhalb eines Monats; bei komplexen Anträgen kann sich diese Frist um zwei weitere Monate verlängern, worüber wir Sie informieren. Zur Sicherheit müssen wir gegebenenfalls Ihre Identität prüfen, damit keine Daten an Unbefugte gelangen.",
        ],
      },
      {
        baslik: "Beschwerderecht (Art. 77)",
        paragraflar: [
          "Halten Sie die Verarbeitung für rechtswidrig, können Sie sich bei der zuständigen Aufsichtsbehörde beschweren: [Behörde, Anschrift und Website].",
        ],
      },
      {
        baslik: "Automatisierte Entscheidungsfindung",
        paragraflar: [
          "Eine automatisierte Entscheidungsfindung oder ein Profiling findet nicht statt. Jede Mietanfrage wird von einem Menschen geprüft und anschließend bestätigt oder abgelehnt.",
        ],
      },
    ],
  },
};

const KVKK: Record<Dil, YasalMetin> = {
  tr: {
    giris:
      "6698 sayılı Kişisel Verilerin Korunması Kanunu'nun 10. maddesi uyarınca, veri sorumlusu sıfatıyla kişisel verilerinizi nasıl işlediğimizi bilgilerinize sunarız.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "1. Veri sorumlusunun kimliği",
        maddeler: [
          "[Firma unvanı]",
          "[Adres]",
          "E-posta: [e-posta adresi]",
          "Telefon: [telefon numarası]",
          "VERBİS kaydı: [kayıt numarası — kayıt yükümlülüğünüz yoksa bu satırı silin]",
        ],
      },
      {
        baslik: "2. İşlenen kişisel veriler",
        maddeler: [
          "Kimlik: ad ve soyad",
          "İletişim: e-posta adresi, telefon numarası, teslimat adresi",
          "Müşteri işlem: sipariş içeriği, kiralama tarihleri, sipariş numarası, talebe eklenen notlar",
          "İşlem güvenliği: IP adresi, tarayıcı ve işletim sistemi bilgisi, işlem zamanı gibi log kayıtları",
        ],
      },
      {
        baslik: "3. İşleme amaçları",
        maddeler: [
          "Kiralama talebinin alınması, değerlendirilmesi ve onay/red sonucunun bildirilmesi",
          "Sözleşmenin kurulması, ekipmanın teslimi ve geri alınması süreçlerinin yürütülmesi",
          "Stok ve fiyat sorularının yanıtlanması",
          "Faturalandırma ile mali ve hukuki yükümlülüklerin yerine getirilmesi",
          "Sitenin ve yönetim panelinin güvenliğinin sağlanması, kötüye kullanımın önlenmesi",
        ],
      },
      {
        baslik: "4. Hukuki sebepler (KVKK m. 5)",
        maddeler: [
          "Sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması (m. 5/2-c)",
          "Hukuki yükümlülüğün yerine getirilmesi (m. 5/2-ç)",
          "İlgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla meşru menfaatimiz (m. 5/2-f)",
          "Açık rıza — yalnızca ileride ölçümleme/analitik araçları eklenirse ve siz onay verirseniz (m. 5/1)",
        ],
      },
      {
        baslik: "5. Toplama yöntemi",
        paragraflar: [
          "Kişisel verileriniz, site üzerindeki sipariş ve stok sorgu formlarını doldurmanız yoluyla ve siteyi ziyaretiniz sırasında sunucu kayıtları aracılığıyla, tamamen otomatik veya kısmen otomatik yöntemlerle elektronik ortamda toplanır.",
        ],
      },
      {
        baslik: "6. Aktarım (KVKK m. 8 ve m. 9)",
        paragraflar: [
          "Verileriniz; barındırma, veritabanı ve e-posta gönderimi hizmeti aldığımız tedarikçilere, yalnızca hizmetin gerektirdiği ölçüde aktarılır. Ayrıca yasal talep hâlinde yetkili kamu kurum ve kuruluşlarıyla paylaşılabilir.",
          "Kullandığımız altyapı sağlayıcılarının sunucuları yurt dışında bulunabilir. Yurt dışına aktarım, KVKK m. 9 kapsamında standart sözleşme, taahhütname veya varsa yeterlilik kararı gibi uygun bir hukuki mekanizmaya dayanılarak yapılır.",
        ],
      },
      {
        baslik: "7. Saklama ve imha",
        paragraflar: [
          "Kişisel verileriniz, işleme amacının gerektirdiği süre boyunca ve ilgili mevzuatta öngörülen zamanaşımı ile saklama süreleri sona erene kadar muhafaza edilir. Süre dolduğunda veriler silinir, yok edilir veya anonim hâle getirilir.",
        ],
      },
      {
        baslik: "8. İlgili kişinin hakları (KVKK m. 11)",
        maddeler: [
          "Kişisel verinizin işlenip işlenmediğini öğrenme ve işlenmişse buna ilişkin bilgi talep etme",
          "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme",
          "Yurt içinde veya yurt dışında verilerin aktarıldığı üçüncü kişileri bilme",
          "Eksik veya yanlış işlenmişse düzeltilmesini isteme",
          "Şartları oluştuğunda silinmesini veya yok edilmesini isteme",
          "Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme",
          "Münhasıran otomatik sistemlerle analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme",
          "Kanuna aykırı işleme sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme",
        ],
      },
      {
        baslik: "9. Başvuru usulü",
        paragraflar: [
          "Taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ'e uygun olarak yazılı şekilde [posta adresi] adresine veya kayıtlı elektronik posta ya da daha önce bize bildirdiğiniz e-posta adresinizden [e-posta adresi] adresine iletebilirsiniz.",
          "Başvurunuz en geç otuz gün içinde sonuçlandırılır. Talebin ayrıca bir maliyet gerektirmesi hâlinde Kurul'un belirlediği tarifedeki ücret alınabilir. Başvurunun reddedilmesi veya süresinde yanıt verilmemesi hâlinde Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsiniz.",
        ],
      },
    ],
  },

  eng: {
    giris:
      "In accordance with Article 10 of Turkish Law No. 6698 on the Protection of Personal Data (KVKK), we inform you as data controller how we process your personal data.",
    sonGuncelleme: "20 August 2026",
    bolumler: [
      {
        baslik: "1. Identity of the data controller",
        maddeler: [
          "[Company name]",
          "[Address]",
          "E-mail: [e-mail address]",
          "Phone: [phone number]",
          "VERBIS registration: [registration number — delete this line if you are not required to register]",
        ],
      },
      {
        baslik: "2. Personal data processed",
        maddeler: [
          "Identity: first and last name",
          "Contact: e-mail address, phone number, delivery address",
          "Customer transaction: order contents, rental dates, order number, notes added to the request",
          "Transaction security: log records such as IP address, browser and operating system details and time of the request",
        ],
      },
      {
        baslik: "3. Purposes of processing",
        maddeler: [
          "Receiving and assessing rental requests and notifying you of approval or rejection",
          "Concluding the contract and organising delivery and collection of the equipment",
          "Answering stock and price enquiries",
          "Invoicing and meeting financial and legal obligations",
          "Securing the website and the management panel and preventing abuse",
        ],
      },
      {
        baslik: "4. Legal grounds (Art. 5 KVKK)",
        maddeler: [
          "Directly related to the conclusion or performance of a contract (Art. 5/2-c)",
          "Fulfilment of a legal obligation (Art. 5/2-ç)",
          "Our legitimate interests, provided your fundamental rights are not harmed (Art. 5/2-f)",
          "Explicit consent — only if analytics tools are added in the future and you agree (Art. 5/1)",
        ],
      },
      {
        baslik: "5. Method of collection",
        paragraflar: [
          "Your personal data is collected electronically by wholly or partly automated means: through the order and stock enquiry forms on this website and through server logs generated while you browse.",
        ],
      },
      {
        baslik: "6. Transfers (Art. 8 and 9 KVKK)",
        paragraflar: [
          "Your data is transferred only to the extent necessary to the suppliers providing our hosting, database and e-mail delivery services. It may also be shared with competent public authorities upon a lawful request.",
          "The servers of our infrastructure providers may be located abroad. Any transfer abroad is based on an appropriate mechanism under Article 9 KVKK, such as standard contracts, undertakings or an adequacy decision where available.",
        ],
      },
      {
        baslik: "7. Retention and destruction",
        paragraflar: [
          "Your personal data is kept for as long as the purpose of processing requires and until the limitation and retention periods laid down in the applicable legislation expire. Once those periods end, the data is deleted, destroyed or anonymised.",
        ],
      },
      {
        baslik: "8. Rights of the data subject (Art. 11 KVKK)",
        maddeler: [
          "To learn whether your personal data is processed and to request information about it",
          "To learn the purpose of processing and whether the data is used accordingly",
          "To know the third parties to whom the data is transferred, at home or abroad",
          "To request correction if the data is incomplete or inaccurate",
          "To request deletion or destruction where the conditions are met",
          "To request that corrections and deletions be notified to the third parties concerned",
          "To object to a result against you produced solely by automated analysis",
          "To claim compensation for damage suffered due to unlawful processing",
        ],
      },
      {
        baslik: "9. How to apply",
        paragraflar: [
          "In line with the Communiqué on the Procedures and Principles of Application to the Data Controller, you may submit your request in writing to [postal address], or by registered electronic mail or from the e-mail address you previously notified to us, to [e-mail address].",
          "Your request will be concluded within thirty days at the latest. Where the request entails an additional cost, the fee set out in the tariff of the Board may be charged. If your request is rejected or left unanswered, you may lodge a complaint with the Personal Data Protection Board.",
        ],
      },
    ],
  },

  ger: {
    giris:
      "Gemäß Artikel 10 des türkischen Gesetzes Nr. 6698 zum Schutz personenbezogener Daten (KVKK) informieren wir Sie als Verantwortlicher darüber, wie wir Ihre personenbezogenen Daten verarbeiten.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "1. Identität des Verantwortlichen",
        maddeler: [
          "[Firmenname]",
          "[Anschrift]",
          "E-Mail: [E-Mail-Adresse]",
          "Telefon: [Telefonnummer]",
          "VERBIS-Registrierung: [Registernummer — Zeile löschen, wenn keine Registrierungspflicht besteht]",
        ],
      },
      {
        baslik: "2. Verarbeitete personenbezogene Daten",
        maddeler: [
          "Identität: Vor- und Nachname",
          "Kontakt: E-Mail-Adresse, Telefonnummer, Lieferanschrift",
          "Kundenvorgang: Bestellinhalt, Mietzeitraum, Bestellnummer, Anmerkungen zur Anfrage",
          "Transaktionssicherheit: Protokolldaten wie IP-Adresse, Browser- und Betriebssysteminformationen sowie Zeitpunkt der Anfrage",
        ],
      },
      {
        baslik: "3. Zwecke der Verarbeitung",
        maddeler: [
          "Entgegennahme und Prüfung von Mietanfragen sowie Mitteilung der Bestätigung oder Absage",
          "Abschluss des Vertrags sowie Abwicklung von Lieferung und Rücknahme der Ausrüstung",
          "Beantwortung von Bestands- und Preisanfragen",
          "Rechnungsstellung sowie Erfüllung steuerlicher und rechtlicher Pflichten",
          "Sicherheit der Website und des Verwaltungsbereichs sowie Missbrauchsvermeidung",
        ],
      },
      {
        baslik: "4. Rechtsgrundlagen (Art. 5 KVKK)",
        maddeler: [
          "Unmittelbarer Zusammenhang mit Abschluss oder Erfüllung eines Vertrags (Art. 5/2-c)",
          "Erfüllung einer rechtlichen Verpflichtung (Art. 5/2-ç)",
          "Unser berechtigtes Interesse, sofern Ihre Grundrechte nicht beeinträchtigt werden (Art. 5/2-f)",
          "Ausdrückliche Einwilligung — nur falls künftig Analysewerkzeuge eingesetzt werden und Sie zustimmen (Art. 5/1)",
        ],
      },
      {
        baslik: "5. Art der Erhebung",
        paragraflar: [
          "Ihre personenbezogenen Daten werden elektronisch, ganz oder teilweise automatisiert erhoben: über die Bestell- und Bestandsanfrageformulare dieser Website sowie über die beim Besuch entstehenden Server-Logfiles.",
        ],
      },
      {
        baslik: "6. Übermittlung (Art. 8 und 9 KVKK)",
        paragraflar: [
          "Ihre Daten werden nur im erforderlichen Umfang an die Dienstleister für Hosting, Datenbank und E-Mail-Versand übermittelt. Auf rechtmäßiges Verlangen können sie zudem an zuständige Behörden weitergegeben werden.",
          "Die Server unserer Infrastrukturanbieter können sich im Ausland befinden. Eine Übermittlung ins Ausland erfolgt auf Grundlage eines geeigneten Mechanismus nach Art. 9 KVKK, etwa Standardverträgen, Verpflichtungserklärungen oder einem Angemessenheitsbeschluss.",
        ],
      },
      {
        baslik: "7. Aufbewahrung und Löschung",
        paragraflar: [
          "Ihre Daten werden so lange aufbewahrt, wie es der Verarbeitungszweck erfordert und bis die gesetzlichen Verjährungs- und Aufbewahrungsfristen abgelaufen sind. Danach werden sie gelöscht, vernichtet oder anonymisiert.",
        ],
      },
      {
        baslik: "8. Rechte der betroffenen Person (Art. 11 KVKK)",
        maddeler: [
          "Zu erfahren, ob personenbezogene Daten verarbeitet werden, und hierüber Auskunft zu verlangen",
          "Den Zweck der Verarbeitung und die zweckentsprechende Verwendung zu erfahren",
          "Die Empfänger im In- und Ausland zu kennen",
          "Berichtigung unvollständiger oder unrichtiger Daten zu verlangen",
          "Löschung oder Vernichtung zu verlangen, sofern die Voraussetzungen vorliegen",
          "Die Mitteilung von Berichtigung und Löschung an die Empfänger zu verlangen",
          "Einem allein durch automatisierte Analyse entstandenen nachteiligen Ergebnis zu widersprechen",
          "Ersatz des Schadens zu verlangen, der durch rechtswidrige Verarbeitung entstanden ist",
        ],
      },
      {
        baslik: "9. Antragsweg",
        paragraflar: [
          "Nach Maßgabe des türkischen Communiqués über Verfahren und Grundsätze der Antragstellung beim Verantwortlichen können Sie Ihr Anliegen schriftlich an [Postanschrift] oder per registrierter E-Mail bzw. von der uns zuvor mitgeteilten E-Mail-Adresse an [E-Mail-Adresse] richten.",
          "Ihr Antrag wird spätestens innerhalb von dreißig Tagen bearbeitet. Verursacht der Antrag zusätzliche Kosten, kann die von der Behörde festgelegte Gebühr erhoben werden. Wird Ihr Antrag abgelehnt oder nicht fristgerecht beantwortet, können Sie Beschwerde beim türkischen Datenschutzausschuss einlegen.",
        ],
      },
    ],
  },
};

const AGB: Record<Dil, YasalMetin> = {
  tr: {
    giris:
      "Aşağıdaki genel şartlar, [Firma unvanı] ile müşterileri arasındaki tüm ekipman kiralama sözleşmeleri için geçerlidir.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "1. Kapsam",
        paragraflar: [
          "Bu şartlar, site üzerinden veya doğrudan iletişim yoluyla kurulan tüm kiralama ilişkilerinde uygulanır. Müşterinin farklı şartları, yazılı olarak kabul edilmedikçe geçerli olmaz.",
        ],
      },
      {
        baslik: "2. Sözleşmenin kurulması",
        paragraflar: [
          "Sitedeki ürün sunumu bağlayıcı bir teklif değil, teklife davettir. Sipariş formunu gönderdiğinizde bağlayıcı bir kiralama talebi iletmiş olursunuz; bu aşamada sözleşme henüz kurulmaz.",
          "Sözleşme, talebi onayladığımızı bildiren e-postayı gönderdiğimiz anda kurulur. Talebi reddetme hakkımız saklıdır; red hâlinde bu da e-posta ile bildirilir ve herhangi bir bedel talep edilmez.",
        ],
      },
      {
        baslik: "3. Fiyatlar ve para birimi",
        paragraflar: [
          "Fiyatlar euro (EUR) üzerinden belirlenir ve aksi belirtilmedikçe günlük kiralama bedelini ifade eder. Sitede gösterilen Türk lirası tutarlar, Avrupa Merkez Bankası kuruna göre hesaplanan bilgilendirme amaçlı karşılıklardır; faturaya esas tutar euro tutarıdır.",
          "Teslimat, kurulum, söküm ve nakliye ücretleri ayrıca hesaplanır ve onay e-postasında ayrıca gösterilir. Yasal katma değer vergisi [dâhildir / hariçtir].",
        ],
      },
      {
        baslik: "4. Kiralama süresi",
        paragraflar: [
          "Kiralama süresi, onaylanan kurulum tarihinde başlar ve geri teslim tarihinde sona erer. Ekipmanın kararlaştırılan tarihten sonra iade edilmesi hâlinde, gecikilen her gün için günlük kira bedeli tahakkuk eder.",
          "Sürenin uzatılması ancak stok uygunluğu hâlinde ve yazılı mutabakatla mümkündür.",
        ],
      },
      {
        baslik: "5. Teslim, kurulum ve iade",
        paragraflar: [
          "Ekipman, kararlaştırılan adreste teslim edilir veya müşteri tarafından teslim alınır. Teslim yerinde aracın yanaşabileceği uygun bir alanın ve gerekli hâllerde elektrik bağlantısının bulunması müşterinin sorumluluğundadır.",
          "Müşteri, teslim sırasında ekipmanı gözle kontrol etmekle yükümlüdür. Görünür kusurlar teslim anında, gizli kusurlar fark edildikten sonra derhâl bildirilmelidir.",
          "İade sırasında ekipmanın teslim alındığı temizlik ve bütünlükte olması gerekir; aksi hâlde temizlik ve onarım masrafı yansıtılır.",
        ],
      },
      {
        baslik: "6. Depozito",
        paragraflar: [
          "Ekipmanın değerine göre [depozito tutarı / oranı] tutarında bir güvence bedeli talep edilebilir. Depozito, ekipmanın eksiksiz ve hasarsız iadesinden sonra en geç [gün sayısı] gün içinde iade edilir; varsa hasar ve eksik bedelleri mahsup edilir.",
        ],
      },
      {
        baslik: "7. Müşterinin yükümlülükleri",
        maddeler: [
          "Ekipmanı yalnızca amacına uygun ve teknik talimatlara uygun biçimde kullanmak",
          "Ekipmanı üçüncü kişilere devretmemek, alt kiralamaya vermemek ve kararlaştırılan yerin dışına çıkarmamak",
          "Ekipmanı hava koşullarından ve hırsızlıktan korumak, kullanılmadığı zamanlarda güvenli biçimde muhafaza etmek",
          "Kurulum ve söküm bize aitse, bu işlemlere müdahale etmemek ve gerekli erişimi sağlamak",
          "Hasar, arıza veya kaybı gecikmeksizin bildirmek",
        ],
      },
      {
        baslik: "8. Hasar ve kayıp",
        paragraflar: [
          "Müşteri, kiralama süresi boyunca ekipmanın kaybından, çalınmasından ve olağan kullanımı aşan hasarlardan sorumludur. Onarılabilir hasarlarda onarım bedeli, onarılamaz hasar veya kayıpta ise ekipmanın yerine koyma (ikame) bedeli talep edilir.",
          "Olağan kullanımdan kaynaklanan aşınma ve yıpranma müşteriye yansıtılmaz.",
        ],
      },
      {
        baslik: "9. Sigorta",
        paragraflar: [
          "Kiralanan ekipmanın kiralama süresi boyunca sigortalanması [tarafımızca sağlanır / müşterinin sorumluluğundadır]. Sigorta kapsamı dışında kalan zararlar müşteriye aittir.",
        ],
      },
      {
        baslik: "10. Ödeme",
        paragraflar: [
          "Ödeme, onay e-postasında belirtilen yöntem ve vadeye göre yapılır. Aksi kararlaştırılmadıkça bedelin tamamı teslimden önce ödenir.",
          "Ödemenin gecikmesi hâlinde yasal temerrüt faizi işletilir; ödeme yapılmadan ekipmanın teslim edilmemesi hakkımız saklıdır.",
        ],
      },
      {
        baslik: "11. İptal koşulları",
        maddeler: [
          "Kurulum tarihine 3 günden (72 saat) fazla varken: iptal ücretsizdir.",
          "Kurulum tarihine 3 gün (72 saat) veya daha az kala: sipariş bağlayıcıdır, iptal edilemez ve kira bedelinin tamamı tahakkuk eder.",
        ],
        paragraflar: [
          "Bu sürenin sebebi, ekip, araç ve ekipmanın kurulum tarihine göre planlanması ve söz konusu ekipmanın o tarih için başka müşterilere kapatılmasıdır. Son üç güne girildiğinde bu planlama artık değiştirilemez.",
          "İptal talebinizi yazılı olarak (e-posta yeterlidir) iletmeniz gerekir; süre, talebin bize ulaştığı ana göre hesaplanır.",
          "Fiilen daha düşük bir zarar doğduğunu ispat etmeniz hâlinde yalnızca ispatlanan tutar talep edilir. Aynı şekilde, bizim daha yüksek bir zararı ispat etme hakkımız saklıdır.",
          "Ekipman belirli bir tarih için kiralandığından, mesafeli sözleşmelerdeki 14 günlük cayma hakkı istisnası uygulanır; ayrıntı için Cayma Hakkı sayfamıza bakınız.",
        ],
      },
      {
        baslik: "12. Mücbir sebep",
        paragraflar: [
          "Doğal afet, resmî yasak, grev, enerji kesintisi gibi öngörülemeyen ve etki alanımız dışındaki olaylar nedeniyle edimin yerine getirilememesi hâlinde sorumluluğumuz doğmaz. Böyle bir durumda alınan bedel iade edilir; müşterinin ek tazminat talebi doğmaz.",
        ],
      },
      {
        baslik: "13. Sorumluluğun sınırı",
        paragraflar: [
          "Kasıt ve ağır ihmal hâlleri ile can, vücut ve sağlık ihlallerinde sorumluluğumuz sınırsızdır. Bunun dışındaki hafif ihmal hâllerinde sorumluluğumuz, sözleşmenin amacına ulaşması için yerine getirilmesi zorunlu asli yükümlülüklerin ihlaliyle sınırlı olup sözleşmeye özgü öngörülebilir zararlarla kısıtlıdır.",
        ],
      },
      {
        baslik: "14. Uygulanacak hukuk ve yetkili mahkeme",
        paragraflar: [
          "Bu sözleşmeye [uygulanacak hukuk, örn. Almanya] hukuku uygulanır. Tüketicilerin bulundukları ülkenin emredici tüketici koruma hükümlerinden doğan hakları saklıdır.",
          "Tacirler arasındaki uyuşmazlıklarda yetkili yer [yetkili mahkeme / şehir] mahkemeleridir. Hükümlerden birinin geçersiz olması, diğerlerinin geçerliliğini etkilemez.",
        ],
      },
    ],
  },

  eng: {
    giris:
      "These general terms and conditions apply to all equipment rental contracts between [Company name] and its customers.",
    sonGuncelleme: "20 August 2026",
    bolumler: [
      {
        baslik: "1. Scope",
        paragraflar: [
          "These terms apply to every rental relationship entered into via this website or by direct contact. Deviating terms of the customer only apply if we have accepted them in writing.",
        ],
      },
      {
        baslik: "2. Conclusion of contract",
        paragraflar: [
          "The presentation of items on this site is not a binding offer but an invitation to make one. By submitting the order form you send us a binding rental request; no contract is concluded at this point.",
          "The contract comes into existence when we send you the e-mail confirming your request. We reserve the right to decline a request; a rejection is likewise sent by e-mail and no charge arises.",
        ],
      },
      {
        baslik: "3. Prices and currency",
        paragraflar: [
          "Prices are set in euro (EUR) and, unless stated otherwise, refer to the daily rental rate. Amounts shown in Turkish lira are indicative conversions based on the European Central Bank rate; the euro amount is the one that is invoiced.",
          "Delivery, set-up, dismantling and transport are charged separately and are itemised in the confirmation e-mail. Statutory VAT is [included / excluded].",
        ],
      },
      {
        baslik: "4. Rental period",
        paragraflar: [
          "The rental period starts on the agreed set-up date and ends on the agreed return date. If the equipment is returned later than agreed, the daily rate is charged for each additional day.",
          "The period may only be extended subject to availability and by written agreement.",
        ],
      },
      {
        baslik: "5. Delivery, set-up and return",
        paragraflar: [
          "The equipment is delivered to the agreed address or collected by the customer. The customer is responsible for providing suitable vehicle access at the delivery location and, where required, a power supply.",
          "The customer must inspect the equipment on handover. Obvious defects must be reported at handover and hidden defects immediately after they are discovered.",
          "The equipment must be returned in the same clean and complete condition in which it was handed over; otherwise cleaning and repair costs will be charged.",
        ],
      },
      {
        baslik: "6. Security deposit",
        paragraflar: [
          "Depending on the value of the equipment, a security deposit of [amount / percentage] may be required. The deposit is refunded within [number] days of the complete and undamaged return of the equipment, less any costs for damage or missing items.",
        ],
      },
      {
        baslik: "7. Obligations of the customer",
        maddeler: [
          "To use the equipment only for its intended purpose and in accordance with the technical instructions",
          "Not to pass the equipment on to third parties, sublet it or move it away from the agreed location",
          "To protect the equipment from the weather and from theft and to store it securely when not in use",
          "Where set-up and dismantling are performed by us, not to interfere with that work and to provide the necessary access",
          "To report damage, malfunction or loss without undue delay",
        ],
      },
      {
        baslik: "8. Damage and loss",
        paragraflar: [
          "During the rental period the customer is liable for loss and theft of the equipment and for damage that goes beyond normal use. Repairable damage is charged at the cost of repair; irreparable damage or loss is charged at the replacement value.",
          "Wear and tear resulting from ordinary use is not charged to the customer.",
        ],
      },
      {
        baslik: "9. Insurance",
        paragraflar: [
          "Insurance of the rented equipment during the rental period is [provided by us / the responsibility of the customer]. Losses that fall outside the scope of the insurance are borne by the customer.",
        ],
      },
      {
        baslik: "10. Payment",
        paragraflar: [
          "Payment is made using the method and within the period stated in the confirmation e-mail. Unless agreed otherwise, the full amount is due before handover.",
          "In the event of late payment, statutory default interest applies; we reserve the right to withhold the equipment until payment has been received.",
        ],
      },
      {
        baslik: "11. Cancellation",
        maddeler: [
          "More than 3 days (72 hours) before the set-up date: cancellation is free of charge.",
          "3 days (72 hours) or less before the set-up date: the order is binding, cannot be cancelled and the full rental price becomes due.",
        ],
        paragraflar: [
          "The reason for this period is that crew, vehicles and equipment are scheduled around the set-up date and the items are blocked for other customers on that date. Once the final three days begin, this planning can no longer be changed.",
          "A cancellation must be sent to us in writing (an e-mail is sufficient); the deadline is calculated from the moment your request reaches us.",
          "If you prove that the actual loss was lower, only the proven amount is charged. Equally, we reserve the right to prove a higher loss.",
          "As the equipment is rented for a specific date, the exception to the 14-day right of withdrawal for distance contracts applies; see our Right of Withdrawal page for details.",
        ],
      },
      {
        baslik: "12. Force majeure",
        paragraflar: [
          "We are not liable where performance is prevented by unforeseeable events beyond our control, such as natural disasters, official bans, strikes or power failures. In such cases any payment received is refunded and no further claims for compensation arise.",
        ],
      },
      {
        baslik: "13. Limitation of liability",
        paragraflar: [
          "We are liable without limitation for intent and gross negligence and for injury to life, body or health. Otherwise, in cases of slight negligence, our liability is limited to the breach of essential contractual obligations and to the foreseeable damage typical for this type of contract.",
        ],
      },
      {
        baslik: "14. Governing law and place of jurisdiction",
        paragraflar: [
          "This contract is governed by the law of [applicable law, e.g. Germany]. Mandatory consumer protection provisions of the country in which the consumer resides remain unaffected.",
          "For disputes between merchants the place of jurisdiction is [competent court / city]. Should any provision be invalid, the validity of the remaining provisions is unaffected.",
        ],
      },
    ],
  },

  ger: {
    giris:
      "Diese Allgemeinen Geschäftsbedingungen gelten für sämtliche Mietverträge über Veranstaltungstechnik und Ausstattung zwischen [Firmenname] und seinen Kundinnen und Kunden.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "1. Geltungsbereich",
        paragraflar: [
          "Diese Bedingungen gelten für jedes über diese Website oder im direkten Kontakt begründete Mietverhältnis. Abweichende Bedingungen des Kunden gelten nur, soweit wir ihnen schriftlich zugestimmt haben.",
        ],
      },
      {
        baslik: "2. Vertragsschluss",
        paragraflar: [
          "Die Darstellung der Artikel auf dieser Website stellt kein bindendes Angebot dar, sondern eine Aufforderung zur Abgabe eines Angebots. Mit dem Absenden des Bestellformulars geben Sie eine verbindliche Mietanfrage ab; ein Vertrag kommt dadurch noch nicht zustande.",
          "Der Vertrag kommt zustande, sobald wir Ihnen die Bestätigung Ihrer Anfrage per E-Mail senden. Wir behalten uns vor, Anfragen abzulehnen; eine Absage erfolgt ebenfalls per E-Mail und ist kostenfrei.",
        ],
      },
      {
        baslik: "3. Preise und Währung",
        paragraflar: [
          "Die Preise werden in Euro (EUR) festgelegt und verstehen sich, soweit nicht anders angegeben, als Tagesmietpreis. Die auf der Website angezeigten Beträge in türkischen Lira sind unverbindliche Umrechnungen auf Basis des Kurses der Europäischen Zentralbank; maßgeblich für die Rechnung ist der Euro-Betrag.",
          "Lieferung, Aufbau, Abbau und Transport werden gesondert berechnet und in der Bestätigungs-E-Mail einzeln ausgewiesen. Die gesetzliche Umsatzsteuer ist [enthalten / nicht enthalten].",
        ],
      },
      {
        baslik: "4. Mietzeit",
        paragraflar: [
          "Die Mietzeit beginnt am vereinbarten Aufbautag und endet am vereinbarten Rückgabetag. Wird die Ausrüstung später als vereinbart zurückgegeben, wird für jeden weiteren Tag der Tagesmietpreis berechnet.",
          "Eine Verlängerung ist nur nach Verfügbarkeit und schriftlicher Vereinbarung möglich.",
        ],
      },
      {
        baslik: "5. Übergabe, Aufbau und Rückgabe",
        paragraflar: [
          "Die Ausrüstung wird an die vereinbarte Adresse geliefert oder vom Kunden abgeholt. Für eine geeignete Zufahrt am Lieferort und, soweit erforderlich, einen Stromanschluss hat der Kunde zu sorgen.",
          "Der Kunde hat die Ausrüstung bei der Übergabe zu prüfen. Offensichtliche Mängel sind bei Übergabe, verdeckte Mängel unverzüglich nach Entdeckung anzuzeigen.",
          "Die Rückgabe hat in dem gereinigten und vollständigen Zustand zu erfolgen, in dem die Ausrüstung übergeben wurde; andernfalls werden Reinigungs- und Instandsetzungskosten berechnet.",
        ],
      },
      {
        baslik: "6. Kaution",
        paragraflar: [
          "Je nach Wert der Ausrüstung kann eine Kaution in Höhe von [Betrag / Prozentsatz] verlangt werden. Die Kaution wird nach vollständiger und unbeschädigter Rückgabe innerhalb von [Anzahl] Tagen erstattet, abzüglich etwaiger Kosten für Schäden oder fehlende Teile.",
        ],
      },
      {
        baslik: "7. Pflichten des Mieters",
        maddeler: [
          "Die Ausrüstung nur bestimmungsgemäß und entsprechend den technischen Hinweisen zu verwenden",
          "Die Ausrüstung nicht an Dritte weiterzugeben, unterzuvermieten oder vom vereinbarten Einsatzort zu entfernen",
          "Die Ausrüstung vor Witterung und Diebstahl zu schützen und bei Nichtgebrauch sicher zu verwahren",
          "Bei Aufbau und Abbau durch uns nicht einzugreifen und den erforderlichen Zugang zu gewähren",
          "Schäden, Störungen oder Verlust unverzüglich zu melden",
        ],
      },
      {
        baslik: "8. Schäden und Verlust",
        paragraflar: [
          "Während der Mietzeit haftet der Kunde für Verlust und Diebstahl der Ausrüstung sowie für Schäden, die über den normalen Gebrauch hinausgehen. Reparable Schäden werden zu den Reparaturkosten, irreparable Schäden oder Verlust zum Wiederbeschaffungswert berechnet.",
          "Die durch vertragsgemäßen Gebrauch entstehende Abnutzung wird nicht berechnet.",
        ],
      },
      {
        baslik: "9. Versicherung",
        paragraflar: [
          "Die Versicherung der Mietsache während der Mietzeit erfolgt [durch uns / durch den Kunden]. Schäden außerhalb des Versicherungsschutzes trägt der Kunde.",
        ],
      },
      {
        baslik: "10. Zahlung",
        paragraflar: [
          "Die Zahlung erfolgt nach der in der Bestätigungs-E-Mail genannten Zahlungsart und Frist. Soweit nichts anderes vereinbart ist, ist der gesamte Betrag vor der Übergabe fällig.",
          "Bei Zahlungsverzug fallen die gesetzlichen Verzugszinsen an; wir behalten uns vor, die Ausrüstung bis zum Zahlungseingang zurückzuhalten.",
        ],
      },
      {
        baslik: "11. Stornierung",
        maddeler: [
          "Mehr als 3 Tage (72 Stunden) vor dem Aufbautag: die Stornierung ist kostenfrei.",
          "3 Tage (72 Stunden) oder weniger vor dem Aufbautag: die Bestellung ist verbindlich, eine Stornierung ist nicht mehr möglich und der volle Mietpreis wird fällig.",
        ],
        paragraflar: [
          "Grund für diese Frist ist, dass Personal, Fahrzeuge und Ausrüstung auf den Aufbautag hin disponiert und die Artikel für diesen Termin für andere Kunden gesperrt werden. Mit Beginn der letzten drei Tage lässt sich diese Planung nicht mehr ändern.",
          "Die Stornierung ist uns in Textform mitzuteilen (eine E-Mail genügt); maßgeblich ist der Zeitpunkt, zu dem uns die Mitteilung zugeht.",
          "Weisen Sie einen geringeren tatsächlichen Schaden nach, wird nur der nachgewiesene Betrag berechnet. Ebenso bleibt uns der Nachweis eines höheren Schadens vorbehalten.",
          "Da die Ausrüstung für einen bestimmten Termin gemietet wird, greift die Ausnahme vom 14-tägigen Widerrufsrecht bei Fernabsatzverträgen; Einzelheiten finden Sie auf unserer Seite zum Widerrufsrecht.",
        ],
      },
      {
        baslik: "12. Höhere Gewalt",
        paragraflar: [
          "Für Leistungshindernisse aufgrund unvorhersehbarer, außerhalb unseres Einflussbereichs liegender Ereignisse wie Naturkatastrophen, behördlicher Verbote, Streiks oder Stromausfälle haften wir nicht. Bereits gezahlte Beträge werden in diesem Fall erstattet; weitergehende Ansprüche bestehen nicht.",
        ],
      },
      {
        baslik: "13. Haftungsbeschränkung",
        paragraflar: [
          "Bei Vorsatz und grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper und Gesundheit haften wir unbeschränkt. Im Übrigen haften wir bei leichter Fahrlässigkeit nur für die Verletzung wesentlicher Vertragspflichten und begrenzt auf den vertragstypischen, vorhersehbaren Schaden.",
        ],
      },
      {
        baslik: "14. Anwendbares Recht und Gerichtsstand",
        paragraflar: [
          "Auf diesen Vertrag findet das Recht [anwendbares Recht, z. B. Deutschland] Anwendung. Zwingende Verbraucherschutzvorschriften des Aufenthaltsstaats des Verbrauchers bleiben unberührt.",
          "Für Streitigkeiten zwischen Kaufleuten ist Gerichtsstand [zuständiges Gericht / Stadt]. Die Unwirksamkeit einzelner Bestimmungen berührt die Wirksamkeit der übrigen nicht.",
        ],
      },
    ],
  },
};

const CAYMA_HAKKI: Record<Dil, YasalMetin> = {
  tr: {
    giris:
      "Aşağıdaki bilgiler, mesafeli olarak sözleşme kuran tüketiciler için geçerlidir. Ticari veya mesleki amaçla hareket eden müşteriler cayma hakkından yararlanamaz.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "Önemli istisna: belirli bir tarihe bağlı hizmetler",
        paragraflar: [
          "Etkinlik ekipmanının belirli bir tarih veya dönem için kiralanması, çoğu durumda belirli bir tarihte yapılması gereken eğlence ve dinlence hizmetleri istisnası kapsamına girer (Alman hukukunda BGB § 312g/2 Nr. 9, Türk hukukunda Mesafeli Sözleşmeler Yönetmeliği m. 15/1-g). Bu istisnanın uygulandığı hâllerde cayma hakkı bulunmaz ve iptaller AGB'deki iptal koşullarına tabidir.",
          "Sitemizden verilen her siparişte kurulum ve geri teslim tarihi seçildiği için bu istisna kural olarak uygulanır: 14 günlük cayma hakkı bulunmaz ve iptaller Genel Şartlar'daki üç günlük kurala tabidir. Kurulum tarihine 3 günden fazla varken iptal ücretsizdir; son 3 gün (72 saat) içinde sipariş bağlayıcı hâle gelir, çünkü ekip, araç ve ekipman o tarihe göre ayrılmıştır.",
          "Bu koşullar, talebiniz bize ulaştığında gönderilen özet e-postasında ve siparişiniz onaylandığında gönderilen onay e-postasında da yazılı olarak iletilir.",
          "Belirli bir tarihe bağlı olmayan bir hizmet söz konusuysa aşağıdaki cayma hakkı geçerlidir.",
        ],
      },
      {
        baslik: "Cayma hakkı",
        paragraflar: [
          "Bu sözleşmeyi on dört gün içinde herhangi bir gerekçe göstermeksizin feshedebilirsiniz. Cayma süresi, sözleşmenin kurulduğu günden itibaren on dört gündür.",
        ],
      },
      {
        baslik: "Cayma hakkının kullanılması",
        paragraflar: [
          "Cayma hakkını kullanmak için, sözleşmeden dönme kararınızı açık bir beyanla (örneğin posta veya e-posta ile) bize bildirmeniz gerekir:",
        ],
        maddeler: [
          "[Firma unvanı]",
          "[Posta adresi]",
          "E-posta: [e-posta adresi]",
          "Telefon: [telefon numarası]",
        ],
      },
      {
        baslik: "Süreye uyulması",
        paragraflar: [
          "Cayma süresine uymanız için, cayma hakkını kullandığınıza ilişkin bildirimi sürenin sona ermesinden önce göndermeniz yeterlidir.",
        ],
      },
      {
        baslik: "Örnek cayma formu",
        paragraflar: [
          "Aşağıdaki metni kullanabilirsiniz; kullanmak zorunlu değildir.",
          "Alıcı: [Firma unvanı], [posta adresi], [e-posta adresi] — İşbu bildirimle, aşağıdaki hizmete ilişkin tarafımca kurulan sözleşmeden cayıyorum: [sipariş numarası ve ekipman], sipariş tarihi: [tarih], tüketicinin adı: [ad soyad], adresi: [adres], tarih: [tarih], imza (yalnızca kâğıt üzerinde bildirim hâlinde).",
        ],
      },
      {
        baslik: "Caymanın sonuçları",
        paragraflar: [
          "Caymanız hâlinde, sizden aldığımız tüm ödemeleri, cayma bildiriminizin bize ulaştığı günden itibaren en geç on dört gün içinde iade ederiz. İade, aksini açıkça kabul etmediğiniz sürece, ilk işlemde kullandığınız ödeme aracıyla yapılır ve bunun için sizden hiçbir ücret alınmaz.",
        ],
      },
      {
        baslik: "Cayma süresi içinde başlayan hizmetler",
        paragraflar: [
          "Hizmetin cayma süresi dolmadan başlamasını açıkça talep ettiyseniz, cayma hakkınızı kullanmanız hâlinde, bildirimi gönderdiğiniz ana kadar sunulan hizmetlerin toplam bedele oranına karşılık gelen tutarı ödemekle yükümlüsünüz.",
          "Hizmet, açık talebiniz ve cayma hakkınızı kaybedeceğinizi bildiğinize dair onayınızla tamamen ifa edilmişse cayma hakkı sona erer.",
        ],
      },
      {
        baslik: "Ticari müşteriler",
        paragraflar: [
          "Ticari veya mesleki faaliyeti kapsamında hareket eden müşteriler için yasal cayma hakkı bulunmaz; bu müşteriler için AGB'nin iptal koşulları uygulanır.",
        ],
      },
    ],
  },

  eng: {
    giris:
      "The following information applies to consumers who conclude a contract at a distance. Customers acting in a commercial or professional capacity have no right of withdrawal.",
    sonGuncelleme: "20 August 2026",
    bolumler: [
      {
        baslik: "Important exception: services tied to a specific date",
        paragraflar: [
          "Renting event equipment for a specific date or period usually falls under the exception for services connected with leisure activities that are provided on a specific date (Sec. 312g(2) no. 9 of the German Civil Code; Art. 15(1)(g) of the Turkish Distance Contracts Regulation). Where this exception applies there is no right of withdrawal and cancellations are governed by the cancellation terms in our General Terms and Conditions.",
          "Every order placed through this site includes a set-up and a return date, so the exception applies as a rule: there is no 14-day right of withdrawal and cancellations follow the three-day rule in our General Terms. Cancellation is free of charge while more than 3 days remain until the set-up date; within the final 3 days (72 hours) the order becomes binding, because crew, vehicles and equipment have been reserved for that date.",
          "These terms are also sent to you in writing, both in the summary e-mail you receive when your request reaches us and in the confirmation e-mail once your order is approved.",
          "If a service is not tied to a specific date, the right of withdrawal set out below applies.",
        ],
      },
      {
        baslik: "Right of withdrawal",
        paragraflar: [
          "You may withdraw from this contract within fourteen days without giving any reason. The withdrawal period is fourteen days from the day the contract was concluded.",
        ],
      },
      {
        baslik: "Exercising the right",
        paragraflar: [
          "To exercise your right of withdrawal you must inform us of your decision by an unequivocal statement (for example a letter or an e-mail):",
        ],
        maddeler: [
          "[Company name]",
          "[Postal address]",
          "E-mail: [e-mail address]",
          "Phone: [phone number]",
        ],
      },
      {
        baslik: "Meeting the deadline",
        paragraflar: [
          "To meet the withdrawal deadline it is sufficient for you to send your communication concerning the exercise of the right before the period has expired.",
        ],
      },
      {
        baslik: "Model withdrawal form",
        paragraflar: [
          "You may use the following wording, though you are not obliged to.",
          "To: [Company name], [postal address], [e-mail address] — I hereby give notice that I withdraw from my contract for the following service: [order number and equipment], ordered on: [date], name of consumer: [name], address: [address], date: [date], signature (only if this form is notified on paper).",
        ],
      },
      {
        baslik: "Effects of withdrawal",
        paragraflar: [
          "If you withdraw, we will reimburse all payments received from you without undue delay and in any event no later than fourteen days from the day on which we are informed of your decision. We will use the same means of payment as you used for the initial transaction unless you have expressly agreed otherwise; in no event will you be charged a fee for the reimbursement.",
        ],
      },
      {
        baslik: "Services started during the withdrawal period",
        paragraflar: [
          "If you requested that the service begin before the end of the withdrawal period, you must pay us an amount which is in proportion to what has been provided until you communicated your withdrawal, in comparison with the full coverage of the contract.",
          "The right of withdrawal expires once the service has been fully performed, provided performance began with your express request and your acknowledgement that you would lose the right upon full performance.",
        ],
      },
      {
        baslik: "Business customers",
        paragraflar: [
          "Customers acting within their trade or profession have no statutory right of withdrawal; for them the cancellation terms of our General Terms and Conditions apply.",
        ],
      },
    ],
  },

  ger: {
    giris:
      "Die folgenden Informationen gelten für Verbraucher, die einen Vertrag im Fernabsatz schließen. Kunden, die gewerblich oder beruflich handeln, steht kein Widerrufsrecht zu.",
    sonGuncelleme: "20.08.2026",
    bolumler: [
      {
        baslik: "Wichtige Ausnahme: termingebundene Leistungen",
        paragraflar: [
          "Die Vermietung von Veranstaltungsausstattung für einen bestimmten Termin oder Zeitraum fällt in der Regel unter die Ausnahme für Dienstleistungen im Zusammenhang mit Freizeitbetätigungen, die zu einem spezifischen Termin erbracht werden (§ 312g Abs. 2 Nr. 9 BGB; im türkischen Recht Art. 15 Abs. 1 lit. g der Fernabsatzverordnung). Soweit diese Ausnahme greift, besteht kein Widerrufsrecht und es gelten die Stornobedingungen unserer AGB.",
          "Bei jeder über diese Website abgegebenen Bestellung werden ein Aufbau- und ein Rückgabedatum gewählt, sodass die Ausnahme in der Regel greift: Ein 14-tägiges Widerrufsrecht besteht nicht und für Stornierungen gilt die Drei-Tages-Regel unserer AGB. Solange mehr als 3 Tage bis zum Aufbautag verbleiben, ist die Stornierung kostenfrei; innerhalb der letzten 3 Tage (72 Stunden) wird die Bestellung verbindlich, da Personal, Fahrzeuge und Ausrüstung für diesen Termin reserviert sind.",
          "Diese Bedingungen erhalten Sie zusätzlich in Textform: in der Zusammenfassung, die wir nach Eingang Ihrer Anfrage senden, und in der Bestätigungs-E-Mail nach Freigabe Ihrer Bestellung.",
          "Ist eine Leistung nicht an einen bestimmten Termin gebunden, gilt das nachstehende Widerrufsrecht.",
        ],
      },
      {
        baslik: "Widerrufsrecht",
        paragraflar: [
          "Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsschlusses.",
        ],
      },
      {
        baslik: "Ausübung des Widerrufsrechts",
        paragraflar: [
          "Um Ihr Widerrufsrecht auszuüben, müssen Sie uns mittels einer eindeutigen Erklärung (z. B. per Post oder E-Mail) über Ihren Entschluss informieren:",
        ],
        maddeler: [
          "[Firmenname]",
          "[Postanschrift]",
          "E-Mail: [E-Mail-Adresse]",
          "Telefon: [Telefonnummer]",
        ],
      },
      {
        baslik: "Wahrung der Frist",
        paragraflar: [
          "Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Frist absenden.",
        ],
      },
      {
        baslik: "Muster-Widerrufsformular",
        paragraflar: [
          "Sie können den folgenden Text verwenden, sind dazu aber nicht verpflichtet.",
          "An: [Firmenname], [Postanschrift], [E-Mail-Adresse] — Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über die folgende Dienstleistung: [Bestellnummer und Ausrüstung], bestellt am: [Datum], Name des Verbrauchers: [Name], Anschrift: [Anschrift], Datum: [Datum], Unterschrift (nur bei Mitteilung auf Papier).",
        ],
      },
      {
        baslik: "Folgen des Widerrufs",
        paragraflar: [
          "Wenn Sie diesen Vertrag widerrufen, erstatten wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag, an dem die Mitteilung über Ihren Widerruf bei uns eingegangen ist. Für die Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; Entgelte werden Ihnen dafür nicht berechnet.",
        ],
      },
      {
        baslik: "Vorzeitig begonnene Leistungen",
        paragraflar: [
          "Haben Sie verlangt, dass die Dienstleistung während der Widerrufsfrist beginnen soll, so haben Sie uns einen angemessenen Betrag zu zahlen, der dem Anteil der bis zur Mitteilung des Widerrufs erbrachten Leistungen im Vergleich zum Gesamtumfang der vertraglich vorgesehenen Leistungen entspricht.",
          "Das Widerrufsrecht erlischt, wenn die Dienstleistung vollständig erbracht wurde und wir mit der Ausführung erst begonnen haben, nachdem Sie dazu Ihre ausdrückliche Zustimmung und Ihre Kenntnis vom Erlöschen des Widerrufsrechts bestätigt haben.",
        ],
      },
      {
        baslik: "Geschäftskunden",
        paragraflar: [
          "Kunden, die in Ausübung ihrer gewerblichen oder selbständigen beruflichen Tätigkeit handeln, steht kein gesetzliches Widerrufsrecht zu; für sie gelten die Stornobedingungen unserer AGB.",
        ],
      },
    ],
  },
};

export const yasalMetinler: Record<YasalAnahtar, Record<Dil, YasalMetin>> = {
  impressum: IMPRESSUM,
  gizlilik: GIZLILIK,
  gdpr: GDPR,
  kvkk: KVKK,
  agb: AGB,
  caymaHakki: CAYMA_HAKKI,
};

/**
 * Metinde doldurulmamış köşeli parantezli alan kaldıysa sayfada taslak
 * uyarısı gösterilir. Site sahibi tüm alanları doldurunca uyarı kaybolur.
 */
export function taslakMi(metin: YasalMetin): boolean {
  const tumMetin = [
    metin.giris,
    ...metin.bolumler.flatMap((b) => [b.baslik, ...(b.paragraflar ?? []), ...(b.maddeler ?? [])]),
  ].join(" ");

  return tumMetin.includes("[");
}
