import sys
from PIL import Image, ImageDraw
import numpy as np
D = sys.argv[1]
ref = Image.open(f'{D}/../animation-pintura/ref.jpg').convert('RGB')
v1 = Image.open(f'{D}/v1_6.5.png').convert('RGB'); v1d = Image.open(f'{D}/v1_10.png').convert('RGB')
v2 = Image.open(f'{D}/../animation-pintura/out/st_28.5.png').convert('RGB')
v3 = Image.open(f'{D}/frames/r5_1.00.png').convert('RGB')
def lapvar(im):
    a = np.asarray(im.convert('L')).astype(np.float32)
    l = -4 * a[1:-1, 1:-1] + a[:-2, 1:-1] + a[2:, 1:-1] + a[1:-1, :-2] + a[1:-1, 2:]
    return float(l.var())
def stats(im):
    a = np.asarray(im).astype(np.float32) / 255
    mx, mn = a.max(2), a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return a.mean((0, 1)) * 255, float(sat.mean()), float(a.mean(2).std() * 255)
# crops: (image, box) face and dog head, each resized to 300 px tall for display
crops = {
  'Referência': (ref, (300, 60, 520, 280), (680, 410, 920, 650)),
  'Versão 1 (desenho em código)': (v1, (220, 430, 440, 650), (760, 720, 1000, 960)),
  'Versão 2 (pintura em camadas)': (v2, (290, 520, 510, 740), (680, 900, 920, 1140)),
  'V3 teste (rig de malha)': (v3, (300, 540, 520, 760), (680, 890, 920, 1130)),
}
W = 4 * 330 + 20; Hh = 2 * 330 + 120
sheet = Image.new('RGB', (W, Hh + 40), (24, 24, 24)); d = ImageDraw.Draw(sheet)
from PIL import ImageFont
FNT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
lines = []
for i, (name, (im, fb, db)) in enumerate(crops.items()):
    x = 10 + i * 330
    d.text((x, 8), name, fill=(240, 240, 240), font=FNT)
    for j, box in enumerate((fb, db)):
        c = im.crop(box); lv = lapvar(c); mean, sat, con = stats(c)
        sheet.paste(c.resize((320, 320), Image.LANCZOS), (x, 30 + j * 360))
        d.text((x, 30 + j * 360 + 324), f'nitidez={lv:.0f} sat={sat:.2f} contr={con:.0f}', fill=(200, 200, 120), font=FNT)
        lines.append(f'{name:32s} {"rosto" if j == 0 else "cao  "}  laplace_var={lv:8.1f}  sat={sat:.3f}  contraste={con:5.1f}')
sheet.save(f'{D}/01_comparacao_crops.png')
print('\n'.join(lines))
