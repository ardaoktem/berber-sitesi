"""
Müşteri fotoğraflarını (HEIC/JPEG/PNG) siteye hazır WebP'ye çevirir.

Ne yapılacağı tools/gorsel-ayarlari.json'da tanımlı (çıktı adı, gerekirse kırpma).
Her çıktı için iki boyut üretilir:  public/assets/img/<ad>-640.webp  ve  -1280.webp

  1. iPhone döndürme bilgisi uygulanır, renk profili (Display P3) sRGB'ye çevrilir
     (profil silinince renkler solmasın diye)
  2. (opsiyonel) kırpma
  3. küçültme (büyütme yapılmaz), TÜM metadata (EXIF, GPS, XMP, ICC) silinerek
     WebP olarak kaydedilir (kalite 78)
  4. her çıktı taranır: metadata kaldıysa hata verilir

Kurulum (bir kez):   python -m pip install pillow pillow-heif
Çalıştırma:          python tools/gorsel-donustur.py
Önizleme için:       python tools/gorsel-donustur.py --ayar <json> --hedef <klasör>
"""
import argparse
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageCms, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()

KOK = Path(__file__).resolve().parent.parent
KAYNAK = KOK / "kaynak"
HEDEF = KOK / "public" / "assets" / "img"
AYAR = Path(__file__).resolve().parent / "gorsel-ayarlari.json"
GENISLIKLER = (640, 1280)
KALITE = 78
SRGB = ImageCms.createProfile("sRGB")


def ac(yol):
    im = ImageOps.exif_transpose(Image.open(yol))
    icc = im.info.get("icc_profile")
    if icc:
        try:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), SRGB, outputMode="RGB")
        except Exception as e:
            print(f"   ! renk profili çevrilemedi ({e})")
    return im.convert("RGB")


def kirp(im, oran):
    w, h = im.size
    return im.crop(tuple(round(v * (w if i % 2 == 0 else h)) for i, v in enumerate(oran)))


def kaydet(im, yol, genislik):
    hw = min(genislik, im.width)
    if hw != im.width:
        im = im.resize((hw, round(im.height * hw / im.width)), Image.LANCZOS)
    temiz = Image.new("RGB", im.size)  # boş info sözlüğü → metadata yok
    temiz.paste(im)
    yol.parent.mkdir(parents=True, exist_ok=True)
    temiz.save(yol, "WEBP", quality=KALITE, method=6)
    return temiz.size


def metadata_kaldi_mi(yol):
    b = yol.read_bytes()
    bloklar, i = [], 12
    while i + 8 <= len(b):
        boy = int.from_bytes(b[i + 4:i + 8], "little")
        bloklar.append(b[i:i + 4].decode("latin1").strip())
        i += 8 + boy + (boy & 1)
    kalan = [c for c in bloklar if c in ("EXIF", "XMP", "ICCP")]
    kalan += [k.decode() for k in (b"Exif", b"GPS", b"iPhone", b"Apple") if k in b]
    return kalan


def main():
    global HEDEF
    ap = argparse.ArgumentParser(description="Kaynak fotoğrafları WebP'ye çevirir")
    ap.add_argument("--ayar", type=Path, default=AYAR, help="ayar dosyası (varsayılan: tools/gorsel-ayarlari.json)")
    ap.add_argument("--hedef", type=Path, default=HEDEF, help="çıktı klasörü (varsayılan: public/assets/img)")
    arg = ap.parse_args()
    HEDEF = arg.hedef.resolve()
    ayar = json.loads(arg.ayar.read_text(encoding="utf-8"))
    is_listesi = [(a, c) for a, d in ayar.items() if not a.startswith("_")
                  for c in (d if isinstance(d, list) else [d])]
    ayardakiler = {a for a, _ in is_listesi}
    for p in sorted(KAYNAK.rglob("*")):
        if p.is_file() and p.relative_to(KAYNAK).as_posix() not in ayardakiler:
            print(f"! ayarda yok, atlandı: kaynak/{p.relative_to(KAYNAK).as_posix()}")

    sonuc, sorunlu = [], []
    for anahtar, c in is_listesi:
        im = ac(KAYNAK / anahtar)
        if c.get("kirp"):
            im = kirp(im, c["kirp"])
        for gw in GENISLIKLER:
            yol = HEDEF / f"{c['ad']}-{gw}.webp"
            boyut = kaydet(im, yol, gw)
            kalan = metadata_kaldi_mi(yol)
            sonuc.append((yol, boyut, kalan))
            if kalan:
                sorunlu.append(yol)

    print("\n=== Çıktılar ve metadata kontrolü ===")
    for yol, (w, h), kalan in sonuc:
        durum = "TEMİZ " if not kalan else f"SORUN {kalan}"
        print(f"{durum}  {yol.as_posix()[-52:]:52s} {w}×{h}  {yol.stat().st_size / 1024:6.1f} KB")
    print(f"\n{len(sonuc)} dosya, {len(sorunlu)} dosyada metadata kaldı.")
    return 1 if sorunlu else 0


if __name__ == "__main__":
    sys.exit(main())
