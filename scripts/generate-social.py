"""Recreate the local social preview with Pillow; no remote assets are used."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]


def load_font(candidates, size):
    for item in candidates:
        path, idx = item if isinstance(item, tuple) else (item, 0)
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size, index=idx)
            except OSError:
                continue
    return ImageFont.load_default(size=size)


sans_bold = load_font(
    [
        ("/System/Library/Fonts/HelveticaNeue.ttc", 1),
        ("/System/Library/Fonts/Helvetica.ttc", 1),
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
    114,
)
sans_sub = load_font(
    [
        ("/System/Library/Fonts/HelveticaNeue.ttc", 0),
        ("/System/Library/Fonts/Helvetica.ttc", 0),
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ],
    30,
)
mono = load_font(
    [
        ("/System/Library/Fonts/Menlo.ttc", 0),
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ],
    16,
)

im = Image.new("RGB", (1200, 630), "#09090b")
d = ImageDraw.Draw(im)

# Subtle architectural grid background
for x in range(72, 1129, 48):
    d.line((x, 72, x, 558), fill="#131317", width=1)
for y in range(72, 559, 48):
    d.line((72, y, 1128, y), fill="#131317", width=1)

# Crisp outer frame
d.rounded_rectangle((72, 72, 1128, 558), radius=12, fill="#0c0c10", outline="#27272a", width=2)

# Top eyebrow pill with balanced padding around text
eyebrow = "ENGINEERING IN THE OPEN"
eb_box = d.textbbox((0, 0), eyebrow, font=mono)
eb_w = eb_box[2] - eb_box[0]
pill_right = 156 + eb_w + 22
d.rounded_rectangle((116, 118, pill_right, 152), radius=17, fill="#141418", outline="#27272a", width=1)
d.ellipse((134, 130, 144, 140), fill="#f06a35")
d.text((156, 126), eyebrow, font=mono, fill="#a1a1aa")

# Bold display title with Rust-signal period
d.text((116, 186), "Al Liu", font=sans_bold, fill="#fafafa")
bbox = d.textbbox((116, 186), "Al Liu", font=sans_bold)
d.text((bbox[2] + 2, 186), ".", font=sans_bold, fill="#f06a35")

# Role subtitle
d.text((118, 336), "Rust Systems Engineer & Open-Source Maintainer", font=sans_sub, fill="#a1a1aa")

# Bottom technical hairline & metadata
d.line((116, 468, 1084, 468), fill="#27272a", width=1)
d.text((116, 496), "NETWORKING   /   DISTRIBUTED SYSTEMS   /   STORAGE   /   PARSING", font=mono, fill="#71717a")
d.text((1038, 496), "al8n", font=mono, fill="#f06a35")

im.save(root / "public/social-preview.png", optimize=True)
print("Generated 1200 × 630 social preview.")
