"""Convert generated webp covers to optimized jpg + build a contact sheet.

Run after scripts/_generate-covers.mjs finishes.
"""
import os
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont

tmp_dir = Path(os.environ.get("TEMP", ".")) / "eng4thai-covers"
out_dir = Path("public/images/covers")
out_dir.mkdir(parents=True, exist_ok=True)

webps = sorted(tmp_dir.glob("*.webp"))
if not webps:
    sys.exit("no webp files found in " + str(tmp_dir))

converted = []
for src in webps:
    img = Image.open(src).convert("RGB")
    img = ImageOps.fit(img, (1024, 576), method=Image.LANCZOS, centering=(0.5, 0.5))
    dest = out_dir / (src.stem + ".jpg")
    img.save(dest, "JPEG", quality=90, optimize=True, progressive=True)
    converted.append((src.stem, dest, img.size, dest.stat().st_size))

print(f"converted {len(converted)} images -> {out_dir}")
for stem, dest, size, nbytes in converted:
    print(f"  {dest.name:60s} {size[0]}x{size[1]} {nbytes/1024:.0f}KB")

# contact sheet (9 columns)
cols = 9
thumb_w, thumb_h = 320, 180
rows = (len(converted) + cols - 1) // cols
label_h = 24
sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), (251, 249, 244))
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 15)
except Exception:
    font = ImageFont.load_default()

for i, (stem, dest, _size, _nbytes) in enumerate(converted):
    im = Image.open(dest).convert("RGB")
    im.thumbnail((thumb_w, thumb_h))
    x = (i % cols) * thumb_w
    y = (i // cols) * (thumb_h + label_h)
    sheet.paste(im, (x + (thumb_w - im.width) // 2, y + (thumb_h - im.height) // 2))
    label = stem.replace("post-", "#")[:38]
    draw.text((x + 6, y + thumb_h + 4), label, fill=(27, 59, 111), font=font)

sheet_path = tmp_dir / "contact-sheet.jpg"
sheet.save(sheet_path, "JPEG", quality=85)
print("contact sheet:", sheet_path)
