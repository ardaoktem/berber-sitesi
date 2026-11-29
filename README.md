# Berber Sitesi — Mobil Öncelikli Tanıtım Sitesi

> **Bu repo, canlı sitenin kişisel verilerden arındırılmış bir kopyasıdır; görseller ve metinler örnektir.**

Bir berber için hazırladığım, **mobil öncelikli** tanıtım ve randevu yönlendirme sitesi. Bu proje benim **ilk ücretli müşteri işim**.

> Kod ve yapı canlı siteyle birebir aynıdır; müşterinin adı, fotoğrafları, iletişim bilgileri ve adresi örnek verilerle değiştirildi ("Örnek Berber Club", "Ahmet Yılmaz", yer tutucu görseller).

**Canlı site:** [super-truffle-9457cd.netlify.app](https://super-truffle-9457cd.netlify.app/)

## Ekran görüntüleri (gerçek siteden)

| Mobil — ilk ekran | Masaüstü — ilk ekran |
|---|---|
| <img src="docs/mobil-hero.png" alt="Mobil ilk ekran" width="260"> | <img src="docs/masaustu-hero.png" alt="Masaüstü ilk ekran" width="560"> |

## Öne çıkanlar

- **Instagram uygulama içi tarayıcısı için optimizasyon** — Ziyaretçilerin çoğu Instagram profilindeki linkten geliyor. İlk ekran, Instagram'ın kısa görünür alanında bile "Randevu Al" butonu görünecek şekilde tasarlandı; menü ve paneller bu tarayıcının kısıtlarına göre test edildi.
- **Çerezsiz / takipsiz yapı** — Analitik, çerez, form yok. Google Haritalar yalnızca kullanıcı "Haritayı göster"e bastığında yüklenir; o zamana kadar Google'a istek gitmez.
- **Canlı sitede ölçülen ilk yükleme: ~64 KB (mobil), ~92 KB (masaüstü)** — Framework yok; kritik görsel `preload` + `srcset` (640/1280 WebP), font alt kümeleri (woff2), geri kalan görseller lazy-load.
- **EXIF/GPS temizleyen görsel dönüşüm script'i** — `tools/gorsel-donustur.py`: iPhone HEIC/JPEG fotoğrafları döndürür, renk profilini sRGB'ye çevirir, isteğe bağlı kırpar, iki boyutta WebP üretir ve **tüm metadata'yı (EXIF, GPS, XMP, ICC) silip çıktıyı tekrar tarayarak doğrular.**
- **Tek dosyadan içerik yönetimi** — Metinler, fiyatlar, saatler, linkler ve galeri `public/content.js` içinde. JavaScript kapalıyken de görünmesi gereken statik kopyalar `tools/isim-esitle.py` ile tek komutla eşitlenir.
- **KVKK aydınlatma metni** — Sitenin hangi veriyi işleyip işlemediğini ve üçüncü taraf hizmetleri açıklayan ayrı sayfa (`kvkk.html`).
- Ayrıca: JS'siz çalışan ilk ekran ve menü (`<details>`), "şu an açık / kapalı" durumu, erişilebilir lightbox, `prefers-reduced-motion` desteği, JSON-LD (`BarberShop`) ve Open Graph etiketleri, özel 404 sayfası.

## Teknoloji

- HTML, CSS, vanilla JavaScript (derleme adımı yok)
- Python + Pillow / pillow-heif (görsel araçları)
- Netlify (yayın)

## Proje yapısı

```
public/          Yayınlanan site (Netlify publish klasörü)
  content.js     Tüm içerik: metinler, fiyatlar, saatler, linkler, galeri
  index.html     Ana sayfa
  hakkimda.html  Hakkımda
  kvkk.html      KVKK aydınlatma metni
  css/ js/ assets/
tools/
  gorsel-donustur.py   HEIC/JPEG → WebP, metadata temizleme
  gorsel-ayarlari.json Hangi fotoğraf hangi çıktıya, kırpma ayarları
  isim-esitle.py       content.js → HTML'deki statik kopyalar
```

Yerelde çalıştırmak için: `python -m http.server --directory public` ve tarayıcıda `http://localhost:8000`.

## Benim rolüm

- Gereksinimleri müşteriden toplama (hizmetler, fiyatlar, randevu akışı, Instagram'dan gelen ziyaretçi profili)
- Tasarım kararları (koyu tema + altın vurgu, mobil öncelikli yerleşim, ilk ekranda tek eylem: randevu)
- Yapay zekâ destekli geliştirme sürecini yönetme (**Claude Code**): görevleri tanımlama, çıktıları inceleme ve yönlendirme
- Gerçek cihazlarda ve Instagram tarayıcısında test, yayına alma (Netlify)

## Lisans

Lisans yok — **tüm hakları saklıdır.** Kod inceleme amaçlı paylaşılmıştır; izin olmadan kopyalanamaz veya kullanılamaz.

---

### English summary

A mobile-first landing site for a barber — my **first paid client project**. This repository is an anonymized portfolio copy: the client's name, photos, contact details and address are replaced with sample data; the code is identical to production. Highlights: tuned for Instagram's in-app browser, no cookies or tracking (Google Maps loads only on click), a measured initial load of ~64 KB on mobile and ~92 KB on desktop with no framework, a Python image pipeline that converts HEIC/JPEG to WebP and strips all EXIF/GPS metadata, single-file content management (`content.js`), and a KVKK (Turkish GDPR) notice page. Built with HTML, CSS, vanilla JS and Python; deployed on Netlify. My role: gathering requirements from the client, design decisions, directing AI-assisted development with Claude Code, testing and launch. No license — all rights reserved.
