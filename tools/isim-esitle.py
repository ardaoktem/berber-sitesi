"""
İşletme adını content.js'ten (isletme.ad) okuyup JS çalışmadan görünen statik kopyalara yazar:
sekme başlığı, paylaşım önizlemesi (og:title, og:site_name, og:image:alt), JSON-LD "name",
logo metni ve telif satırı (index.html), KVKK sayfasının başlığı ve alt bilgisi.
Ayrıca randevu linkini (RANDEVU_URL) index.html ve hakkimda.html'deki tüm
data-randevu butonlarının statik href'ine yazar.

Çalıştırma:  python tools/isim-esitle.py
"""
import re
import sys
from pathlib import Path

KOK = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "public"
icerik = (KOK / "content.js").read_text(encoding="utf-8")
m = re.search(r'isletme:\s*\{.*?\bad:\s*"([^"]+)"', icerik, re.S)
if not m:
    sys.exit("content.js içinde isletme.ad bulunamadı")
AD = m.group(1)
r = re.search(r'RANDEVU_URL:\s*"([^"]+)"', icerik)
if not r:
    sys.exit("content.js içinde RANDEVU_URL bulunamadı")
RANDEVU_URL = r.group(1)
RANDEVU_HTML = RANDEVU_URL.replace("&", "&amp;")
RANDEVU_KURAL = (r'(<a [^>]*data-randevu href=")[^"]*(")', lambda x: x.group(1) + RANDEVU_HTML + x.group(2))

KURALLAR = {
    "index.html": [
        (r"(<title>)[^<·]+?( · Berber)", rf"\g<1>{AD}\2"),
        (r'(property="og:site_name" content=")[^"]*(")', rf"\g<1>{AD}\2"),
        (r'(property="og:title" content=")[^"·]+?( · Berber")', rf"\g<1>{AD}\2"),
        (r'(property="og:image:alt" content=")[^"·]+?( · )', rf"\g<1>{AD}\2"),
        (r'("@type": "BarberShop",\s*"name": ")[^"]*(")', rf"\g<1>{AD}\2"),
        (r'(<span class="brand-name">)[^<]*(</span>)', rf"\g<1>{AD}\2"),
        (r'(class="brand" href="#top" aria-label=")[^"—]+?( — )', rf"\g<1>{AD}\2"),
        (r"(<span data-year>\d{4}</span> )[^<]+(</span>)", rf"\g<1>{AD}\2"),
        RANDEVU_KURAL,
    ],
    "hakkimda.html": [
        (r"(<title>Hakkımda · )[^<]+(</title>)", rf"\g<1>{AD}\2"),
        (r'(property="og:site_name" content=")[^"]*(")', rf"\g<1>{AD}\2"),
        (r'(property="og:title" content="Hakkımda · )[^"]+(")', rf"\g<1>{AD}\2"),
        (r'(property="og:image:alt" content=")[^"·]+?( · )', rf"\g<1>{AD}\2"),
        (r'(<span class="brand-name">)[^<]*(</span>)', rf"\g<1>{AD}\2"),
        (r'(class="brand" href="\./" aria-label=")[^"—]+?( — )', rf"\g<1>{AD}\2"),
        (r"(<span data-year>\d{4}</span> )[^<]+(</span>)", rf"\g<1>{AD}\2"),
        RANDEVU_KURAL,
    ],
    "kvkk.html": [
        (r"(<title>KVKK Aydınlatma Metni · )[^<]+(</title>)", rf"\g<1>{AD}\2"),
        (r'(<span class="brand-name">)[^<]*(</span>)', rf"\g<1>{AD}\2"),
        (r"(© \d{4} )[^<]+(</p>)", rf"\g<1>{AD}\2"),
    ],
}

for dosya, kurallar in KURALLAR.items():
    yol = KOK / dosya
    s = yol.read_text(encoding="utf-8")
    for desen, yeni in kurallar:
        s, n = re.subn(desen, yeni, s)
        print(f"{dosya:11s} {n} değişiklik  {desen[:48]}")
    yol.write_text(s, encoding="utf-8")
print(f"\nİşletme adı: {AD}\nRandevu linki: {RANDEVU_URL}")
