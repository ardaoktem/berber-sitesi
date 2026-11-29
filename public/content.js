/* =====================================================================
   SİTE İÇERİĞİ — tüm metinler, fiyatlar, linkler burada.
   Sadece tırnak içindeki değerleri değiştirin.
   ⚠ index.html'de JS olmadan da görünmesi gereken birkaç değer
     (hero metni, Randevu Al linki, paylaşım önizlemesi, JSON-LD) ayrıca
     elle yazılı. Bunları değiştirince README > "İki yerde duran bilgiler"
     listesine bakın.
   ===================================================================== */

window.SITE = {

  /* ---------------------------------------------------------------
     RANDEVU LİNKİ — tüm "Randevu Al" butonları buraya gider (harici randevu platformu).
     Değiştirince index.html / hakkimda.html'deki JS'siz kopyalar için bir kez çalıştırın:
       python tools/isim-esitle.py
     --------------------------------------------------------------- */
  RANDEVU_URL: "https://example.com/randevu",

  isletme: {
    // İşletme adı — TEK YER: logo, sekme başlığı ve alt bilgi buradan okunur.
    // Değiştirince paylaşım önizlemesi / JSON-LD / JS'siz kopyalar için bir kez çalıştırın:
    //   python tools/isim-esitle.py
    ad: "Örnek Berber Club",
  },

  iletisim: {
    telefonGorunen: "0500 000 00 00",           // ekranda görünen
    telefonLink: "+905000000000",               // tel: için, boşluksuz
    whatsapp: "905000000000",                   // WhatsApp (0500 000 00 00) — wa.me için: ülke kodu + numara, + ve boşluk yok
    whatsappMesaj: "Merhaba, web sitenizden ulaşıyorum.",
    instagramKullanici: "ornekberberclub",         // @ işareti olmadan
  },

  /* GÖRSEL YOLLARI: uzantısız yazılır; site -640.webp ve -1280.webp sürümlerini kendisi seçer.
     KADRAJ ("yatay% dikey%"): fotoğrafın hangi noktası ortada kalsın. "50% 50%" = tam orta.
     Fotoğraflar kırpılmaz; kadraj sadece kutuya sığdırırken nereye odaklanılacağını belirler. */

  hero: {
    // Ana fotoğraf (hero). Başka bir görsele geçerken index.html'deki hero <img> ve preload satırlarını da değiştirin.
    gorsel: "assets/img/hero",
    kadrajMobil: "70% 50%",
    kadrajMasaustu: "50% 50%",
    ustBaslik: "Merkez · İstanbul",
    baslik: "Ahmet Yılmaz",
    // Slogan (hero başlığının altı).
    // Değiştirince index.html'deki hero-sub satırını da güncelleyin (JS'siz görünüm için).
    aciklama: "Usta işi kesim, sakin bir koltuk.",
  },

  /* HAKKIMDA
     Kural: sitede kesin yaş veya doğum yılı YAZILMAZ. */
  hakkimda: {
    ustBaslik: "Hakkımda",
    baslik: "Mesleğe küçük yaşta başladım.",
    // Dükkânın açılış tarihi (YYYY-AA-GG). "kaç yıldır" buradan her gün otomatik hesaplanır
    // (tamamlanan yıl): metinlerde {dukkanYil} → 3, {dukkanYilYazi} → Üç. Elle güncelleme gerekmez.
    dukkanAcilis: "2023-03-25",
    // Ana sayfadaki kısa özet (Hakkımda'nın tamamı hakkimda.html'de).
    // Değiştirince index.html'deki summary-text satırını da güncelleyin (JS'siz görünüm için).
    ozet: "Bu bir örnek biyografi metnidir. Gerçek sitede berberin kısa hikâyesi burada yer alır.",
    ozetButon: "Hikâyemi oku",
    gorsel: "assets/img/hakkimda-portre",
    gorselKadraj: "64% 70%",
    gorselAlt: "Ahmet Yılmaz",

    // Mobilde kısa okunsun diye 2. paragraf ikiye bölündü (metin aynı).
    paragraflar: [
      "Örnek paragraf: mesleğe nasıl başladığım ve {dukkanYilYazi} yıldır kendi dükkânımda müşterilerimi ağırladığım burada anlatılır.",
      "Örnek paragraf: ustalık yolculuğu ve öğrenilenler.",
      "Örnek paragraf: uzmanlık alanı ve çalışma anlayışı.",
    ],

    // Eğitim paragrafı + altındaki vurgulu alıntı
    egitim: {
      metin: "Örnek eğitim bilgisi: katılınan özel bir eğitim burada anlatılır:",
      alinti: "Bu alan vurgulu bir alıntı için örnek metindir.",
      // Opsiyonel sertifika/eğitim fotoğrafı (henüz yok). Gelince: "assets/img/egitim" gibi.
      gorsel: "",
      gorselAlt: "Eğitim sertifikası",
    },

    // Ödüller — gorsel opsiyonel (kupa fotoğrafı). Boşsa kupa ikonu gösterilir.
    odullerBaslik: "Ödüller",
    oduller: [
      {
        derece: "2.",
        baslik: "Örnek Kesim Yarışması 2024",
        detay: "Fade Kategorisi",
        sonuc: "Örnek derece",
        kisa: "Örnek Yarışma 2024 · Fade", // ana sayfadaki tek satırlık hali
        gorsel: "assets/img/odul-1",
      },
      {
        derece: "2.",
        baslik: "Örnek Kuaförlük Festivali 2025",
        detay: "Fade Kategorisi",
        sonuc: "Örnek derece",
        kisa: "Örnek Festival 2025 · Fade", // ana sayfadaki tek satırlık hali
        gorsel: "assets/img/odul-2",
      },
    ],

    // İstatistik şeridi: büyük kısım + açıklama. anaSayfadaGizle: true → sadece hakkimda.html'de görünür
    istatistikler: [
      { deger: "12", etiket: "yaşından beri" },
      { deger: "{dukkanYil} yıldır", etiket: "kendi dükkânı" },  // yıl: dukkanAcilis'tan otomatik
      { deger: "2", etiket: "yarışma kupası" },
    ],
  },

  /* Hizmetler — tek fiyat. Masaüstü: kartlar + "Tüm hizmetler 700 ₺" kutusu + Ek Hizmet.
     Mobil (Hizmetler paneli): "Tüm hizmetler · 700 ₺" satırı + süreli liste (sure).
     ⚠ Fiyat/hizmet değişirse index.html'deki JSON-LD "hasOfferCatalog"u da güncelleyin. */
  hizmetler: [
    { ad: "Saç Kesimi", sure: "30 dk", aciklama: "" },
    { ad: "Sakal Tıraşı", sure: "30 dk", aciklama: "" },
    { ad: "Saç + Sakal", sure: "30 dk", aciklama: "" },
    { ad: "Çocuk Kesimi", sure: "30 dk", aciklama: "" },
  ],
  fiyat: {
    tumHizmetler: "700 ₺",
  },
  ekHizmet: {
    ad: "Buharlı cilt bakımı",
    fiyat: "400 ₺",
    aciklama: "Buharla gözenekler açılır, cilt derinlemesine temizlenir ve nemlendirilir. Herhangi bir hizmetin yanına eklenebilir.",
  },

  /* Galeri — kartlar kare (1:1); lightbox fotoğrafın tamamını kırpmadan gösterir.
     kadraj   : kartta ortada kalacak nokta (saç işine odaklı)
     yakinlik : karttaki yakınlaştırma (1 = yok, 1.5 = %50 yakın). Lightbox'ı etkilemez. */
  galeri: [
    { gorsel: "assets/img/galeri/galeri-01", kadraj: "50% 50%", yakinlik: 1.35, alt: "Şakak desenli skin fade" },
    { gorsel: "assets/img/galeri/galeri-02", kadraj: "55% 50%", yakinlik: 1.2,  alt: "Arkadan taper fade" },
    { gorsel: "assets/img/galeri/galeri-03", kadraj: "50% 56%", yakinlik: 1.2,  alt: "Kıvırcık mullet ve ense fade" },
    { gorsel: "assets/img/galeri/galeri-04", kadraj: "57% 58%", yakinlik: 1.7,  alt: "Yan çizgili skin fade" },
    { gorsel: "assets/img/galeri/galeri-05", kadraj: "56% 50%", yakinlik: 2.3,   alt: "Kıvırcık üst, low fade" },
    { gorsel: "assets/img/galeri/galeri-06", kadraj: "58% 62%", yakinlik: 1.4,  alt: "Dalgalı üst, taper fade" },
  ],

  konum: {
    adres: "Örnek Sok. No: 1, Merkez / İstanbul",
    // Yol tarifi: adres değişirse sadece yukarıdaki adresi güncellemek yeterli.
    // Google Haritalar'daki işletme kaydının linkini kullanmak isterseniz buraya yapıştırın:
    yolTarifiUrl: "",
    // Harita: Google Haritalar > Paylaş > Harita yerleştir > HTML kopyala.
    // Kodun içindeki src="..." değerini (sadece adresi) buraya yapıştırın.
    haritaEmbedSrc: "https://www.google.com/maps?q=Istanbul&output=embed",
    // Harita kapağı: dükkânın önü, fotoğrafın tamamı (kutu fotoğrafla aynı oranda, 3:4 → kırpılmaz)
    disCepheGorsel: "assets/img/harita-kapak",
    disCepheKadraj: "50% 50%",
    disCepheAlt: "Dükkânın önü",
  },

  /* Çalışma saatleri — kapali: true ise o gün kapalı gösterilir. */
  saatler: [
    { gun: "Pazartesi", acilis: "10:30", kapanis: "20:30" },
    { gun: "Salı",      acilis: "10:30", kapanis: "16:30" },
    { gun: "Çarşamba",  acilis: "10:30", kapanis: "20:30" },
    { gun: "Perşembe",  acilis: "10:30", kapanis: "16:30" },
    { gun: "Cuma",      acilis: "10:30", kapanis: "20:30" },
    { gun: "Cumartesi", acilis: "10:30", kapanis: "20:30" },
    { gun: "Pazar",     kapali: true },
  ],

  /* Arka plan müziği: header'da çal/durdur + başa sar.
     Kapatmak için dosya: "" yapın. Dosya public/assets/audio/ içinde durmalı.
     Telifli bir şarkıysa web sitesinde yayın izni (lisans) gerekir; README > Arka plan müziği. */
  muzik: {
    dosya: "",                          // vitrin kopyasında müzik kapalı (lisanslı dosya repoda yok)
    ad: "",                            // header'da görünen şarkı adı (sadece masaüstü)
    dil: "en",                          // şarkı adının dili: "en" → İngilizce büyük harf, "tr" → Türkçe büyük harf (İ)
    ses: 0.5,                           // 0 (sessiz) … 1 (tam ses)
  },

  footer: {
    aciklama: "Şehrin merkezinde usta işi erkek kuaförü (örnek).",
  },
};
