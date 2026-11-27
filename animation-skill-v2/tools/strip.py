import sys
from PIL import Image, ImageDraw, ImageFont
prefix, out = sys.argv[1], sys.argv[2]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
rows = [('rosto do menino', (320, 540, 520, 790), [1.0, 4.2, 4.42, 4.5, 5.2]),
        ('cabeça do cão', (660, 900, 930, 1140), [1.0, 1.75, 2.2, 3.6, 6.45]),
        ('cachecol', (0, 760, 340, 1060), [1.0, 3.6, 4.5, 5.2, 7.27])]
cw = 300
img = Image.new('RGB', (10 + 5 * (cw + 10), 40 + 3 * (cw + 40)), (20, 20, 20)); d = ImageDraw.Draw(img)
for r, (name, box, ts) in enumerate(rows):
    y = 10 + r * (cw + 40)
    d.text((10, y), name, fill=(240, 240, 240), font=font)
    for i, t in enumerate(ts):
        c = Image.open(f'{prefix}_{t:.2f}.png').crop(box)
        c.thumbnail((cw, cw), Image.LANCZOS)
        img.paste(c, (10 + i * (cw + 10), y + 24)); d.text((14 + i * (cw + 10), y + 26), f'{t:.2f} s', fill=(255, 230, 120), font=font)
img.save(out)
