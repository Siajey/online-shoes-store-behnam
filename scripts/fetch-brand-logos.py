"""
لوگوی برندها را از Wikimedia Commons می‌گیرد و PNG شفاف ۴۰۰×۲۰۰ برای آپلود در پنل ادمین می‌سازد.
اجرا از ریشه‌ی پروژه:  python3 scripts/fetch-brand-logos.py
نیاز: pip install pillow
خروجی: brand-logos/<name>.png (برای آپلود در ادمین؛ داخل public نمی‌رود) و brand-logos/SOURCES.md

هشدار: لوگو علامت تجاری صاحب برند است و منبع Commons آن را آزاد نمی‌کند.
صفحه‌ی هر فایل را باز کنید و بخش مجوز را بخوانید. لوگوی هوکا، ریبوک، بروکس، جردن،
همتو و کامسوو را از سایت رسمی برند یا واردکننده بگیرید.
"""
import io
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

FILES = {
    "nike": "Logo_NIKE.svg",
    "adidas": "Adidas_Logo.svg",
    "timberland": "Timberland-logo.png",
    "asics": "Asics_logo_Medium.png",
    "skechers": "SKECHERS_logo.png",
}

OUT = Path("brand-logos")
W, H, PAD = 400, 200, 0.12
UA = {"User-Agent": "Mozilla/5.0 (brand-logos script)"}


def download(name: str) -> bytes:
    url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(name)
    if name.lower().endswith(".svg"):
        url += "?width=800"
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as res:
        return res.read()


def fit_logo(data: bytes, dest: Path) -> int:
    im = Image.open(io.BytesIO(data)).convert("RGBA")
    box = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if box:
        im = im.crop(box)
    max_w, max_h = int(W * (1 - 2 * PAD)), int(H * (1 - 2 * PAD))
    scale = min(max_w / im.width, max_h / im.height)
    im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.paste(im, ((W - im.width) // 2, (H - im.height) // 2), im)
    canvas.save(dest, "PNG", optimize=True)
    return dest.stat().st_size


def main() -> int:
    OUT.mkdir(exist_ok=True)
    failed = []
    lines = ["# منبع لوگوها (Wikimedia Commons)", "", "مجوز هر فایل را در صفحه‌اش بخوانید؛ علامت تجاری همچنان مال صاحب برند است.", ""]
    for brand, name in FILES.items():
        page = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(name)
        try:
            size = fit_logo(download(name), OUT / f"{brand}.png")
            print(f"{brand}.png  {size // 1024} KB")
            lines.append(f"- {brand}: {page}")
        except Exception as error:
            failed.append(brand)
            print(f"{brand}: خطا ({error}). فایل را دستی از {page} بگیرید.")
    (OUT / "SOURCES.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
