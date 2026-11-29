/* Sayfayı content.js'teki verilerle doldurur.
   İlk ekran (hero + Randevu Al) bu dosya olmadan da çalışır. */
(function () {
  "use strict";

  var S = window.SITE;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function get(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, S);
  }
  function safeUrl(u) {
    // Sadece http(s), tel, mailto ve göreli linklere izin ver
    u = String(u || "").trim();
    return /^(https?:|tel:|mailto:|[a-z0-9._\/-]+$|#)/i.test(u) ? u : "#";
  }

  // Header: kaydırınca koyulaşsın (content.js olmasa da çalışır)
  var header = $(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 24); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menü kartı: linke, dışarıya tıklayınca ya da Esc ile kapansın
  var menu = $(".nav-menu");
  if (menu) {
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.open = false; });
    document.addEventListener("click", function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); }
    });
  }

  /* ---------- Mobil (≤768px) tam ekran paneller ----------
     Menüdeki #hakkimda, #hizmetler, #galeri, #konum bağlantıları ilgili bölümü
     panel olarak açar. Her açılış geçmişe bir kayıt ekler: telefonun geri hareketi
     paneli kapatır. JS yoksa aynı iş CSS :target ile yapılır (style.css). */
  var panels = $$(".home [data-panel]");
  if (panels.length) {
    document.documentElement.classList.add("panel-js");
    var mobil = window.matchMedia("(max-width: 768px)");
    var panelById = function (id) { return panels.filter(function (p) { return p.id === id; })[0] || null; };
    var acik = null, sonOdak = null;

    var esitle = function () {
      var p = panelById(decodeURIComponent(location.hash.slice(1)));
      if (p === acik) return;
      if (acik) acik.classList.remove("is-open");
      acik = p;
      if (p) {
        p.classList.add("is-open");
        p.scrollTop = 0;
        if (mobil.matches) { p.setAttribute("tabindex", "-1"); p.focus({ preventScroll: true }); }
      } else if (sonOdak && mobil.matches) {
        sonOdak.focus({ preventScroll: true });
        sonOdak = null;
      }
    };
    var kapat = function () {
      if (!acik) return;
      if (history.state && history.state.panel) { history.back(); return; } // geri hareketiyle aynı
      history.replaceState(null, "", location.pathname + location.search);    // doğrudan #bolum ile gelindiyse
      esitle();
    };

    document.addEventListener("click", function (e) {
      if (!mobil.matches || e.defaultPrevented) return;
      var a = e.target.closest("a[href]");
      if (!a) return;
      if (a.classList.contains("panel-close")) { e.preventDefault(); kapat(); return; }
      var href = a.getAttribute("href");
      var p = href.charAt(0) === "#" ? panelById(href.slice(1)) : null;
      if (!p) return;
      e.preventDefault();
      if (p === acik) return;
      sonOdak = $(".nav-menu summary") || a;
      // pushState sayfayı kaydırmaz; panel kapanınca ana ekran aynı yerde kalır
      if (acik) history.replaceState({ panel: true }, "", href);
      else history.pushState({ panel: true }, "", href);
      esitle();
    });
    window.addEventListener("popstate", esitle);
    window.addEventListener("hashchange", esitle);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && acik && mobil.matches && !document.querySelector("dialog[open]")) kapat();
    });
    esitle();
  }

  function srcset(base) { return base + "-640.webp 640w, " + base + "-1280.webp 1280w"; }
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  if (!S) { console.warn("content.js yüklenemedi; statik içerik gösteriliyor."); return; }

  /* ---------- Metin ve link bağlama ---------- */
  $$("[data-bind]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind"));
    if (v != null && v !== "") el.textContent = v;
  });
  $$("[data-bind-href]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind-href"));
    if (v) el.href = safeUrl(v);
  });

  var c = S.iletisim || {};
  var igUrl = "https://www.instagram.com/" + encodeURIComponent(c.instagramKullanici || "") + "/";
  var waUrl = "https://wa.me/" + String(c.whatsapp || "").replace(/\D/g, "") +
    (c.whatsappMesaj ? "?text=" + encodeURIComponent(c.whatsappMesaj) : "");
  var adres = (S.konum && S.konum.adres) || "";
  var yolUrl = (S.konum && S.konum.yolTarifiUrl) ||
    "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(adres);

  $$("[data-randevu]").forEach(function (a) {
    // index.html'deki statik link content.js ile farklıysa uyar (README: iki yerde duran bilgiler)
    if (a.getAttribute("href") !== S.RANDEVU_URL) console.warn("index.html'deki Randevu linki content.js ile aynı değil:", a);
    a.href = safeUrl(S.RANDEVU_URL);
  });
  $$("[data-instagram]").forEach(function (a) { a.href = igUrl; });
  $$("[data-bind-ig-user]").forEach(function (el) { el.textContent = "@" + (c.instagramKullanici || ""); });
  $$("[data-whatsapp]").forEach(function (a) { a.href = waUrl; });
  $$("[data-tel]").forEach(function (a) { a.href = "tel:" + String(c.telefonLink || "").replace(/[^\d+]/g, ""); });
  $$("[data-directions]").forEach(function (a) { a.href = safeUrl(yolUrl); });

  /* ---------- İşletme adı (content.js → isletme.ad) ---------- */
  var isletmeAdi = (S.isletme && S.isletme.ad) || "";
  if (isletmeAdi) {
    var eskiAd = ($(".brand-name") || {}).textContent || "";
    $$(".brand-name, [data-isletme-adi]").forEach(function (el) { el.textContent = isletmeAdi; });
    $$("a.brand").forEach(function (a) {
      a.setAttribute("aria-label", isletmeAdi + (a.getAttribute("href") === "#top" ? " — başa dön" : " — ana sayfa"));
    });
    if (eskiAd && eskiAd !== isletmeAdi) document.title = document.title.split(eskiAd).join(isletmeAdi);
  }

  /* ---------- Arka plan müziği (content.js → muzik) ----------
     Header'a çal/durdur + başa sar düğmeleri eklenir; şarkı döngüde çalar.
     Tarayıcılar sesli otomatik oynatmayı çoğunlukla engeller; o durumda ziyaretçinin
     sayfadaki ilk dokunuşu/tıklamasıyla başlar. Ziyaretçi durdurduysa diğer sayfada
     kendiliğinden başlamaz; sayfa değişince kaldığı saniyeden devam eder (sessionStorage). */
  var M = S.muzik || {}, headerInner = $(".site-header .header-inner");
  if (M.dosya && headerInner && typeof window.Audio === "function") (function () {
    var oku = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
    var yaz = function (k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };
    var durdu = oku("muzik-durdu") === "1";
    var kalan = parseFloat(oku("muzik-zaman")) || 0;

    var ICO = {
      cal: '<svg class="ico ico-cal" aria-hidden="true" viewBox="0 0 24 24"><path class="fill" d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z"/></svg>',
      dur: '<svg class="ico ico-dur" aria-hidden="true" viewBox="0 0 24 24"><rect class="fill" x="6.5" y="5" width="4" height="14" rx="1"/><rect class="fill" x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
      basa: '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg>',
    };
    var kutu = document.createElement("div");
    kutu.className = "music";
    kutu.setAttribute("role", "group");
    kutu.setAttribute("aria-label", "Arka plan müziği");
    // Mobil (≤899px): sadece pikap (plak + kol) görünür; plağa basınca .music-panel yana açılır,
    // arkasında header boyunca yarı saydam siyah bant (.music-band) birlikte açılır.
    // Masaüstü: pikap ve bant gizli, panel her zaman açık (display: contents → eski düz bar).
    var oluk = [16.2, 14.6, 13, 11.4, 9.8].map(function (r, i) {
      return '<circle cx="21" cy="26" r="' + r + '" fill="none" stroke="' + (i % 2 ? "#232833" : "#1A1E26") + '" stroke-width=".7"/>';
    }).join("");
    var PIKAP =
      '<svg class="disc-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
        '<defs><linearGradient id="muzik-altin" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#9E873C"/><stop offset=".42" stop-color="#EDD68A"/><stop offset=".62" stop-color="#CCB056"/><stop offset="1" stop-color="#8A7532"/>' +
        "</linearGradient></defs>" +
        '<g class="disc-rec">' +
          '<circle cx="21" cy="26" r="18" fill="#07080B" stroke="rgba(204,176,86,.45)" stroke-width=".8"/>' + oluk +
          '<circle cx="21" cy="26" r="6.6" fill="url(#muzik-altin)"/>' +
          '<path d="M21 21.6a4.4 4.4 0 0 1 4.2 3.1" fill="none" stroke="#0B0F17" stroke-width=".9" stroke-linecap="round" opacity=".55"/>' +
          '<circle cx="21" cy="26" r="1.2" fill="#07080B"/>' +
        "</g>" +
        // Sabit parlama: plak dönerken ışık yerinde kalır (dönüş böyle fark edilir)
        '<path class="disc-sheen" d="M21 26 9.2 12.4A18 18 0 0 1 15.4 8.9zM21 26l11.8 13.6a18 18 0 0 1-6.2 3.5z" fill="#fff"/>' +
        '<g class="disc-arm">' +
          '<path d="M41.5 6.5 37.5 21.5 31 28" fill="none" stroke="url(#muzik-altin)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="28.6" y="26.6" width="4.4" height="2.8" rx=".7" transform="rotate(-45 30.8 28)" fill="#EDD68A"/>' +
          '<circle cx="41.5" cy="6.5" r="2.9" fill="url(#muzik-altin)" stroke="#07080B" stroke-width=".8"/>' +
        "</g>" +
      "</svg>";
    kutu.innerHTML =
      '<button type="button" class="music-disc" aria-expanded="false" aria-controls="music-panel" aria-label="Müzik kontrollerini aç">' + PIKAP + "</button>" +
      '<div class="music-panel" id="music-panel">' +
        '<span class="music-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
        (M.ad ? '<span class="music-name" lang="' + esc(M.dil || "en") + '" title="' + esc(M.ad) + '"><span class="music-name-in">' + esc(M.ad) + "</span></span>" : "") +
        '<button type="button" class="music-btn music-toggle" aria-label="Müziği başlat">' + ICO.cal + ICO.dur + "</button>" +
        '<button type="button" class="music-btn music-restart" aria-label="Şarkıyı başa sar">' + ICO.basa + "</button>" +
      "</div>";
    headerInner.insertBefore(kutu, $(".nav-desktop", headerInner) || null);
    document.documentElement.classList.add("has-music");
    var toggle = $(".music-toggle", kutu), restart = $(".music-restart", kutu), disc = $(".music-disc", kutu);
    var siteHeader = headerInner.closest(".site-header"), bant = document.createElement("span");
    bant.className = "music-band";
    bant.setAttribute("aria-hidden", "true");
    siteHeader.insertBefore(bant, siteHeader.firstChild);

    // Plak: paneli aç/kapat. Şarkı adı panele sığmazsa yavaşça kayar.
    var adEl = $(".music-name", kutu), adIc = $(".music-name-in", kutu);
    var kaydirmaAyarla = function () {
      if (!adEl) return;
      adEl.classList.remove("is-marquee");
      var fark = adIc.scrollWidth - adEl.clientWidth;
      if (fark > 2) { adEl.style.setProperty("--kay", -(fark + 10) + "px"); adEl.classList.add("is-marquee"); }
    };
    var panelAc = function (acik) {
      kutu.classList.toggle("is-open", acik);
      siteHeader.classList.toggle("is-music-open", acik);
      disc.setAttribute("aria-expanded", acik ? "true" : "false");
      disc.setAttribute("aria-label", acik ? "Müzik kontrollerini kapat" : "Müzik kontrollerini aç");
      if (acik) kaydirmaAyarla();
    };
    disc.addEventListener("click", function () { panelAc(!kutu.classList.contains("is-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && kutu.classList.contains("is-open")) { panelAc(false); disc.focus(); }
    });

    // #t=saniye: diğer sayfadan gelindiyse şarkı kaldığı yerden başlar
    var audio = new Audio(M.dosya + (kalan > 0 ? "#t=" + kalan.toFixed(1) : ""));
    audio.loop = true;
    audio.preload = durdu ? "none" : "auto";
    audio.volume = Math.min(1, Math.max(0, M.ses == null ? .5 : +M.ses || 0));

    var guncelle = function () {
      var caliyor = !audio.paused;
      kutu.classList.toggle("is-playing", caliyor);
      if (caliyor) kutu.classList.remove("is-waiting");
      toggle.setAttribute("aria-label", caliyor ? "Müziği durdur" : "Müziği başlat");
    };
    audio.addEventListener("play", guncelle);
    audio.addEventListener("pause", guncelle);
    audio.addEventListener("error", function () { kutu.hidden = true; console.warn("Müzik dosyası yüklenemedi:", M.dosya); });

    var cal = function () {
      var p = audio.play();
      return p && p.then ? p : { then: function () {}, catch: function () {} };
    };

    // Otomatik oynatma engellenirse (tarayıcı kuralı: sesli medya ancak kullanıcı sayfaya
    // dokunduktan/tıkladıktan sonra başlayabilir; kaydırmak sayılmaz): sayfadaki ilk
    // dokunuşta başlat. Plağa dokunmak da sayılır. Bu arada plak hafifçe parlayarak davet eder.
    var OLAYLAR = ["pointerup", "touchend", "click", "keydown"];
    var ilkEtkilesim = function (e) {
      if (e.target && e.target.closest && e.target.closest(".music-btn")) return; // çal/başa sar kendi işini yapar
      if (e.type === "keydown" && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) return;
      if (!audio.paused) { birak(); return; }
      cal().then(birak, function () {}); // reddedilirse sonraki etkileşimde tekrar dener
    };
    var birak = function () {
      kutu.classList.remove("is-waiting");
      OLAYLAR.forEach(function (o) { document.removeEventListener(o, ilkEtkilesim, true); });
    };
    if (!durdu) {
      cal().catch(function () {
        if (!audio.paused) return;
        kutu.classList.add("is-waiting");
        OLAYLAR.forEach(function (o) { document.addEventListener(o, ilkEtkilesim, true); });
      });
    }

    toggle.addEventListener("click", function () {
      birak();
      if (audio.paused) { yaz("muzik-durdu", null); cal().catch(function () {}); }
      else { yaz("muzik-durdu", "1"); audio.pause(); }
    });
    restart.addEventListener("click", function () {
      birak();
      audio.currentTime = 0;
      if (audio.paused) { yaz("muzik-durdu", null); cal().catch(function () {}); }
    });

    // Sayfadan çıkarken saniyeyi kaydet (Hakkımda ↔ ana sayfa geçişinde devam etsin)
    window.addEventListener("pagehide", function () {
      yaz("muzik-zaman", audio.currentTime > 0 ? audio.currentTime.toFixed(1) : null);
    });
  })();

  /* ---------- Hero görseli ve kadrajı ---------- */
  var hero = $(".hero"), heroImg = $(".hero-bg img"), H = S.hero || {};
  if (hero && H.kadrajMobil) hero.style.setProperty("--pos-m", H.kadrajMobil);
  if (hero && H.kadrajMasaustu) hero.style.setProperty("--pos-d", H.kadrajMasaustu);
  if (heroImg && H.gorsel && heroImg.getAttribute("src").indexOf(H.gorsel + "-") !== 0) {
    heroImg.srcset = srcset(H.gorsel);
    heroImg.src = H.gorsel + "-1280.webp";
  }

  /* ---------- Hakkımda ---------- */
  var TROPHY = '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M9 20h6M10 17h4v3h-4z"/></svg>';
  var h = S.hakkimda, aboutEl = $('[data-render="hakkimda"]'), ozetEl = $('[data-render="hakkimda-ozet"]');
  var stats = [];
  // Dükkân kaç yıldır açık: content.js → hakkimda.dukkanAcilis (tamamlanan yıl, bugüne göre)
  if (h && /^\d{4}-\d{2}-\d{2}$/.test(h.dukkanAcilis || "")) {
    var ac = h.dukkanAcilis.split("-").map(Number), bugun = new Date();
    var yil = bugun.getFullYear() - ac[0];
    if (bugun.getMonth() + 1 < ac[1] || (bugun.getMonth() + 1 === ac[1] && bugun.getDate() < ac[2])) yil--;
    yil = Math.max(1, yil);
    var YAZI = ["", "Bir", "İki", "Üç", "Dört", "Beş", "Altı", "Yedi", "Sekiz", "Dokuz", "On"];
    var doldur = function (t) {
      return String(t).replace(/\{dukkanYil\}/g, yil).replace(/\{dukkanYilYazi\}/g, YAZI[yil] || yil);
    };
    h.paragraflar = (h.paragraflar || []).map(doldur);
    h.istatistikler = (h.istatistikler || []).map(function (x) {
      return { deger: doldur(x.deger), etiket: doldur(x.etiket), anaSayfadaGizle: x.anaSayfadaGizle };
    });
  }
  if (h) {
    stats = (h.istatistikler || []).map(function (s) {
      var li = '<li class="stat"><span class="stat-value">' + esc(s.deger) + '</span> <span class="stat-label">' + esc(s.etiket) + "</span></li>";
      return { html: li, gizle: !!s.anaSayfadaGizle };
    });
  }

  // Ana sayfa: kısa özet (başlık, bir-iki cümle, rozetler, ödüllerin tek satırlık hali, buton)
  if (h && ozetEl) {
    ozetEl.innerHTML =
      '<header class="about-head">' +
        '<p class="eyebrow">' + esc(h.ustBaslik) + "</p>" +
        '<h2 id="hakkimda-title" class="section-title about-title">' + esc(h.baslik) + "</h2>" +
      "</header>" +
      '<div class="summary-body">' +
        (h.ozet ? '<p class="summary-text">' + esc(h.ozet) + "</p>" : "") +
        (function () {
          var anaStats = stats.filter(function (s) { return !s.gizle; });
          return anaStats.length ? '<ul class="stats" aria-label="Özet">' + anaStats.map(function (s) { return s.html; }).join("") + "</ul>" : "";
        })() +
        ((h.oduller || []).length ?
          '<ul class="award-lines" aria-label="' + esc(h.odullerBaslik || "Ödüller") + '">' + h.oduller.map(function (o) {
            var ad = o.kisa || o.baslik;
            return '<li class="award-line" title="' + esc(o.baslik + (o.detay ? " · " + o.detay : "")) + '">' + TROPHY +
              (o.derece ? '<strong>' + esc(o.derece) + "</strong>" : "") + '<span class="award-line-name">' + esc(ad) + "</span></li>";
          }).join("") + "</ul>"
        : "") +
        '<a class="btn btn-ghost summary-cta" href="hakkimda.html">' + esc(h.ozetButon || "Hikâyemi oku") + ' <span aria-hidden="true">→</span></a>' +
      "</div>";
  }

  // hakkimda.html: tamamı
  if (h && aboutEl) {
    var eg = h.egitim || {};
    var bTag = aboutEl.getAttribute("data-baslik") === "h1" ? "h1" : "h2";

    aboutEl.innerHTML =
      '<header class="about-head">' +
        '<p class="eyebrow">' + esc(h.ustBaslik) + "</p>" +
        "<" + bTag + (ozetEl ? "" : ' id="hakkimda-title"') + ' class="section-title about-title">' + esc(h.baslik) + "</" + bTag + ">" +
      "</header>" +
      '<img class="about-img" src="' + esc(h.gorsel) + '-640.webp" srcset="' + esc(srcset(h.gorsel)) + '" sizes="(min-width: 900px) 40vw, 100vw"' +
        ' style="object-position:' + esc(h.gorselKadraj || "50% 50%") + '" width="640" height="853" alt="' + esc(h.gorselAlt) + '" loading="lazy" decoding="async">' +
      '<div class="about-text">' +
        (h.paragraflar || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
        (eg.metin ? "<p>" + esc(eg.metin) + "</p>" : "") +
        (eg.alinti ? '<blockquote class="quote"><span class="quote-mark" aria-hidden="true">“</span><p>' + esc(eg.alinti) + "</p></blockquote>" : "") +
        (eg.gorsel ? '<figure class="cert"><img src="' + esc(eg.gorsel) + '-640.webp" srcset="' + esc(srcset(eg.gorsel)) + '" sizes="(min-width: 900px) 460px, 100vw" width="640" height="448" alt="' + esc(eg.gorselAlt) + '" loading="lazy" decoding="async"></figure>' : "") +

        ((h.oduller || []).length ?
          '<div class="awards-block">' +
          '<h3 class="awards-title">' + esc(h.odullerBaslik || "Ödüller") + "</h3>" +
          '<ul class="awards">' + h.oduller.map(function (o) {
            var foto = function (g, cls) {
              return '<span class="award-media' + cls + '"><img src="' + esc(g) + '-640.webp" width="283" height="286" alt="' + esc(o.baslik) + ' kupası" loading="lazy" decoding="async"><span class="award-badge">' + TROPHY + "</span></span>";
            };
            var media = o.gorsel ? foto(o.gorsel, "")
              : '<span class="award-media award-media-icon">' + TROPHY + "</span>";
            return '<li class="award">' + media +
              '<div class="award-body">' +
                (o.derece ? '<span class="award-rank">' + esc(o.derece) + "</span>" : "") +
                '<h4 class="award-name">' + esc(o.baslik) + "</h4>" +
                (o.detay ? '<p class="award-detail">' + esc(o.detay) + "</p>" : "") +
                (o.sonuc ? '<p class="award-result">' + esc(o.sonuc) + "</p>" : "") +
              "</div></li>";
          }).join("") + "</ul></div>"
        : "") +

        (stats.length ? '<ul class="stats" aria-label="Özet">' + stats.map(function (s) { return s.html; }).join("") + "</ul>" : "") +
      "</div>";
  }

  /* ---------- Hizmetler ---------- */
  var svcEl = $('[data-render="hizmetler"]');
  if (svcEl && S.hizmetler) {
    svcEl.innerHTML = S.hizmetler.map(function (s) {
      return '<li class="service">' +
        "<h3>" + esc(s.ad) + "</h3>" +
        (s.aciklama ? '<p class="service-desc">' + esc(s.aciklama) + "</p>" : "") +
        "</li>";
    }).join("");
  }

  /* ---------- Mobil fiyat tahtası (Hizmetler paneli) ----------
     Üstte tek satır "Tüm hizmetler · 700 ₺", altında hizmetler ve süreleri, en altta ek hizmet. */
  var boardEl = $('[data-render="fiyat-tahtasi"]');
  if (boardEl && S.hizmetler) {
    var tum = (S.fiyat && S.fiyat.tumHizmetler) || "", ek = S.ekHizmet || {};
    var satir = function (ad, sag, cls) {
      return '<li class="pb-row' + (cls || "") + '"><span class="pb-name">' + ad + '</span>' +
        '<span class="pb-dots" aria-hidden="true"></span><span class="pb-val">' + esc(sag) + "</span></li>";
    };
    boardEl.innerHTML =
      (tum ? '<p class="pb-all">Tüm hizmetler · <strong>' + esc(tum) + "</strong></p>" : "") +
      '<ul class="pb-list">' + S.hizmetler.map(function (s) { return satir(esc(s.ad), s.sure || "", " pb-sade"); }).join("") + "</ul>" +
      (ek.ad ? '<ul class="pb-list pb-ek">' + satir('<span class="pb-ek-etiket">Ek hizmet:</span> ' + esc(ek.ad), ek.fiyat || "") + "</ul>" +
        (ek.aciklama ? '<p class="pb-ek-desc">' + esc(ek.aciklama) + "</p>" : "") : "");
  }

  /* ---------- Galeri + lightbox ---------- */
  var galEl = $('[data-render="galeri"]'), gal = S.galeri || [];
  if (galEl) {
    galEl.innerHTML = gal.map(function (g, i) {
      return '<li><button type="button" data-index="' + i + '" aria-label="Büyüt: ' + esc(g.alt) + '">' +
        '<img src="' + esc(g.gorsel) + '-640.webp" width="640" height="853" alt="' + esc(g.alt) + '" loading="lazy" decoding="async"' +
        ' style="--pos:' + esc(g.kadraj || "50% 50%") + ";--z:" + (+g.yakinlik || 1) + '"></button></li>';
    }).join("");
  }

  var lb = $(".lightbox"), lbImg = $(".lb-img"), lbCount = $(".lb-count"), cur = 0;
  function show(i) {
    cur = (i + gal.length) % gal.length;
    lbImg.src = gal[cur].gorsel + "-1280.webp";
    lbImg.alt = gal[cur].alt || "";
    lbCount.textContent = (cur + 1) + " / " + gal.length;
    // Sonraki görseli önceden yükle
    var n = new Image(); n.src = gal[(cur + 1) % gal.length].gorsel + "-1280.webp";
  }
  if (galEl && lb && gal.length) {
    galEl.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-index]");
      if (!b) return;
      var i = +b.getAttribute("data-index");
      if (typeof lb.showModal !== "function") { window.location.href = gal[i].gorsel + "-1280.webp"; return; }
      show(i);
      lb.showModal();
    });
    $(".lb-close").addEventListener("click", function () { lb.close(); });
    $(".lb-prev").addEventListener("click", function () { show(cur - 1); });
    $(".lb-next").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- Çalışma saatleri + "şu an açık mı" (İstanbul saatiyle) ---------- */
  var saatler = S.saatler || [];
  var hoursEl = $('[data-render="saatler"] tbody');
  var now = (function () {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      var day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday);
      return { day: day, min: (+p.hour) * 60 + (+p.minute) };
    } catch (e) {
      var d = new Date();
      return { day: (d.getDay() + 6) % 7, min: d.getHours() * 60 + d.getMinutes() };
    }
  })();
  function toMin(t) { var a = String(t).split(":"); return (+a[0]) * 60 + (+a[1] || 0); }

  if (hoursEl && saatler.length) {
    hoursEl.innerHTML = saatler.map(function (s, i) {
      var cls = [s.kapali ? "is-closed" : "", i === now.day ? "is-today" : ""].join(" ").trim();
      return "<tr" + (cls ? ' class="' + cls + '"' : "") + '><th scope="row">' + esc(s.gun) + "</th><td>" +
        (s.kapali ? "Kapalı" : esc(s.acilis) + " – " + esc(s.kapanis)) + "</td></tr>";
    }).join("");
  }

  var statusEl = $('[data-render="durum"]');
  if (statusEl && saatler.length === 7 && now.day >= 0) {
    var t = saatler[now.day], msg, open = false;
    if (!t.kapali && now.min >= toMin(t.acilis) && now.min < toMin(t.kapanis)) {
      open = true;
      msg = "Şu an açık · " + t.kapanis + "'a kadar";
    } else if (!t.kapali && now.min < toMin(t.acilis)) {
      msg = "Şu an kapalı · Bugün " + t.acilis + "'da açılıyor";
    } else {
      for (var k = 1; k <= 7; k++) {
        var n = saatler[(now.day + k) % 7];
        if (!n.kapali) { msg = "Şu an kapalı · " + (k === 1 ? "Yarın" : n.gun) + " " + n.acilis + "'da açılıyor"; break; }
      }
    }
    if (msg) {
      statusEl.textContent = msg;
      statusEl.classList.toggle("is-open", open);
      statusEl.hidden = false;
    }
  }

  /* ---------- Harita: sadece tıklayınca yükle ---------- */
  var mapEl = $('[data-render="harita"]');
  var mapSrc = S.konum && S.konum.haritaEmbedSrc;
  if (mapEl && mapSrc && /^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(mapSrc)) {
    var cover = $(".map-cover", mapEl);
    if (S.konum.disCepheGorsel && cover) {
      cover.srcset = srcset(S.konum.disCepheGorsel);
      cover.src = S.konum.disCepheGorsel + "-640.webp";
      cover.style.objectPosition = S.konum.disCepheKadraj || "50% 50%";
      if (S.konum.disCepheAlt) cover.alt = S.konum.disCepheAlt;
    }
    var btn = $(".map-btn", mapEl);
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = mapSrc;
      f.title = "Konum haritası: " + adres;
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.setAttribute("allowfullscreen", "");
      mapEl.appendChild(f);
      mapEl.classList.add("is-loaded");
    });
  }

  /* ---------- Giriş animasyonları (görünür olunca bir kez) ---------- */
  // tür: "" = aşağıdan, "sol"/"sag" = yandan, "buyu" = büyüyerek, "bulanik" = netleşerek,
  //      "iz" = harf aralığı daralarak, "perde" = görsel perde gibi açılarak (bkz. style.css).
  // adim: aynı gruptaki öğeler arasındaki gecikme (sn); en fazla 4 adım birikir.
  function reveal(sel, tur, adim) {
    $$(sel).forEach(function (el, i) {
      if (el.closest(".hero")) return;
      el.setAttribute("data-reveal", tur || "");
      if (adim) el.style.setProperty("--d", (Math.min(i % 6, 4) * adim).toFixed(2) + "s");
    });
  }
  if (document.documentElement.classList.contains("js-anim")) {
    // Hero'daki isim harf harf gelir; ekran okuyucu tam ismi aria-label'dan okur
    var hTitle = $(".hero-title");
    if (hTitle && hTitle.textContent.trim()) {
      var ad = hTitle.textContent.trim(), n = 0;
      hTitle.setAttribute("aria-label", ad);
      hTitle.innerHTML = ad.split(/\s+/).map(function (kelime) {
        return '<span class="hw" aria-hidden="true">' + Array.from(kelime).map(function (h) {
          return '<span class="ch" style="--c:' + (n++) + '">' + esc(h) + "</span>";
        }).join("") + "</span>";
      }).join(" ");
      hTitle.classList.add("split");
    }
    // Bölüm başlıkları kelime kelime; ekran okuyucu tam başlığı aria-label'dan okur
    $$(".section .section-title, .about-title").forEach(function (el) {
      var metin = el.textContent.trim();
      if (!metin) return;
      el.setAttribute("aria-label", metin);
      el.innerHTML = metin.split(/\s+/).map(function (k, i) {
        return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + esc(k) + "</span></span>";
      }).join(" ");
      el.setAttribute("data-reveal", "metin");
    });
    reveal(".section .eyebrow", "iz");
    reveal(".about-img", "perde");
    reveal(".about-text > p, .cert, .awards-title");
    reveal(".quote", "bulanik");
    $$(".awards .award").forEach(function (el, i) { el.setAttribute("data-reveal", i % 2 ? "sag" : "sol"); });
    reveal(".stats .stat", "buyu", .1);
    reveal(".summary-text");
    reveal(".award-line", "sol", .1);
    reveal(".summary-cta", "buyu");
    reveal(".services .service", "", .1);
    reveal(".services-cta", "buyu");
    reveal(".extra-title", "iz");
    reveal(".extra-card");
    reveal(".gallery li", "perde", .1);
    reveal("#galeri .btn-block");
    reveal(".location .address, .location .open-status, .location .hours, .location-actions");
    reveal(".location .map", "perde");
    reveal(".strip", "bulanik");
    reveal(".site-footer .brand");
    reveal(".site-footer .eyebrow", "iz");
    reveal(".contact-tiles li", "", .11);

    var hedefler = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      hedefler.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          rio.unobserve(e.target);
        });
      }, { rootMargin: "0px 0px -10% 0px" });
      hedefler.forEach(function (el) { rio.observe(el); });
    }
  }

  /* ---------- Mobil sabit "Randevu Al": hero butonu görünmezken ---------- */
  // Sayfadaki büyük Randevu Al butonlarından biri (hero, hizmetler altı) görünürken gizlenir.
  var sticky = $(".sticky-cta"), inlineCtas = $$("#hero-cta, .services-cta .btn");
  if (sticky && inlineCtas.length && "IntersectionObserver" in window) {
    sticky.hidden = false;
    document.body.classList.add("has-sticky");
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
      });
      sticky.classList.toggle("is-visible", visible.size === 0);
    });
    inlineCtas.forEach(function (el) { io.observe(el); });
  }
})();
