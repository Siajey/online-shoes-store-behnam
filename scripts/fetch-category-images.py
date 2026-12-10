"""
تصویر دسته‌بندی‌ها را از Pexels می‌گیرد و به WebP سبک (۹۰۰×۶۰۰، زیر ۸۰ کیلوبایت) در public/categories می‌سازد.
اجرا از ریشه‌ی پروژه:  python3 scripts/fetch-category-images.py
نیاز: pip install pillow
مجوز Pexels استفاده‌ی تجاری بدون ذکر نام را مجاز می‌کند؛ لوگو و برند را پوشش نمی‌دهد،
پس هر عکس را یک بار نگاه کنید (فهرست منبع‌ها در خروجی CREDITS.md است).
"""
import io
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

PHOTOS = {
    "hiking-boots": (10433248, "Close Up of Hiking Boots"),
    "trekking-shoes": (7624977, "Low-Angle Shot of a Person Wearing Hiking Shoes"),
    "trail-running-shoes": (12031127, "A Person Wearing Muddy Shoes Standing on a Mossy Rock"),
    "waterproof-gore-tex-shoes": (11075617, "Leg in Leather Brown Chelsea Boots over Rain Pool"),
    "running-shoes": (29096394, "Black Running Shoes on Green Grass Outdoors"),
    "casual-shoes": (41017800, "Pair of White Sneakers in Natural Light"),
    "training-shoes": (6740820, "Black Training Shoes And Exercise Tools"),
    "walking-shoes": (12293064, "Legs Walking on Pavement"),
}

OUT = Path("public/categories")
W, H, MAX_KB = 900, 600, 80
UA = {"User-Agent": "Mozilla/5.0 (category-images script)"}


def download(photo_id: int) -> bytes:
    url = f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&w=1600"
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as res:
        return res.read()


def to_webp(data: bytes, dest: Path) -> int:
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(0.5, 0.55))
    for quality in (88, 82, 76, 70, 64, 58):
        im.save(dest, "WEBP", quality=quality, method=6)
        if dest.stat().st_size <= MAX_KB * 1024:
            break
    return dest.stat().st_size


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    failed = []
    credits = ["# منبع تصویر دسته‌ها", "", "همه از Pexels (استفاده‌ی تجاری آزاد، بدون الزام ذکر نام).", ""]
    for slug, (photo_id, title) in PHOTOS.items():
        page = f"https://www.pexels.com/photo/{photo_id}/"
        try:
            size = to_webp(download(photo_id), OUT / f"{slug}.webp")
            print(f"{slug}.webp  {size // 1024} KB")
            credits.append(f"- {slug}: [{title}]({page})")
        except Exception as error:
            failed.append(slug)
            print(f"{slug}: خطا ({error}). عکس را دستی از {page} بگیرید.")
    (OUT / "CREDITS.md").write_text("\n".join(credits) + "\n", encoding="utf-8")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
