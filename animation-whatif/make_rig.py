# Plate (2x), weight maps and blurred background for the vertical "what if" demo.
import sys, base64, json
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
D = sys.argv[1]
src = Image.open(f'{D}/ref.png').convert('RGB'); W, H = src.size  # 1672 x 941
plate = src.resize((W * 2, H * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=2))
plate.save(f'{D}/assets/plate.jpg', quality=93)

def poly(pts, f):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m.filter(ImageFilter.GaussianBlur(f))
def ell(cx, cy, rx, ry, f):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255); return m.filter(ImageFilter.GaussianBlur(f))
def mx(*ms): return Image.fromarray(np.maximum.reduce([np.asarray(m) for m in ms]))
A = lambda m: np.asarray(m).astype(np.float32)

SCARF = [(612,268),(560,250),(490,226),(420,216),(350,232),(285,258),(215,292),(150,316),(138,330),(172,334),(215,326),(188,372),(176,392),(200,402),(240,380),(256,396),(290,378),(330,372),(380,372),(440,352),(520,326),(590,328),(615,300)]
HAIR = [(540,168),(548,100),(590,60),(660,30),(720,18),(790,24),(850,50),(884,110),(872,160),(848,190),(836,150),(800,112),(742,98),(688,112),(650,150),(640,210),(610,236),(560,205)]
DOGHEAD = [(1140,336),(1180,318),(1262,322),(1345,334),(1405,362),(1412,430),(1385,470),(1300,525),(1225,505),(1160,445)]
EARL = [(1146,345),(1170,324),(1228,330),(1252,360),(1230,395),(1170,392)]
EARR = [(1318,338),(1350,334),(1374,350),(1380,390),(1352,396),(1322,372)]
BAG = [(346,590),(376,508),(440,488),(520,516),(542,560),(490,656),(430,672),(352,624)]
TAIL = [(884,430),(900,382),(950,356),(1010,352),(1062,372),(1086,430),(1078,490),(1040,505),(1000,462),(962,432),(932,470),(898,488)]
BOY = [(470,380),(560,300),(700,270),(800,290),(838,400),(842,545),(790,570),(745,660),(745,730),(775,800),(768,865),(700,932),(615,930),(600,870),(650,790),(610,740),(560,700),(470,740),(450,700),(520,640),(500,560),(450,440)]
DOG = [(900,500),(960,470),(1060,490),(1140,470),(1230,470),(1330,500),(1370,540),(1330,620),(1340,700),(1370,760),(1350,800),(1290,800),(1290,750),(1230,720),(1170,740),(1090,740),(1040,800),(990,800),(975,740),(940,690),(925,640),(960,580)]
CANOPY = [(0,0),(640,0),(600,60),(540,120),(470,170),(380,190),(290,180),(220,150),(150,150),(80,130),(0,125)]
CANOPY2 = [(985,0),(1150,0),(1140,40),(1080,62),(1020,52)]
CL1 = [(1260,0),(1672,0),(1672,130),(1520,112),(1420,92),(1300,72)]
CL2 = [(900,215),(870,200),(930,170),(1000,160),(1050,92),(1180,70),(1260,100),(1230,170),(1160,195),(1040,205)]
CL3 = [(180,205),(240,172),(330,162),(420,186),(450,232),(330,252),(210,252)]
TRUNK = [(0,0),(210,0),(250,120),(170,300),(130,470),(150,600),(60,590),(0,560)]

scarf = poly(SCARF, 4); hair = poly(HAIR, 8)
head = mx(ell(715, 165, 185, 150, 26))
dhead = poly(DOGHEAD, 14); ears = mx(poly(EARL, 5), poly(EARR, 5)); bag = poly(BAG, 6)
tail = poly(TAIL, 8); boy = poly(BOY, 8); dog = poly(DOG, 8)
canopy = mx(poly(CANOPY, 12), poly(CANOPY2, 8)); clouds = mx(poly(CL1, 16), poly(CL2, 14), poly(CL3, 14))
yy = np.repeat(np.arange(H)[:, None], W, 1).astype(np.float32)
figs = np.maximum.reduce([A(boy), A(dog), A(bag), A(head), A(hair), A(scarf)]) / 255
grass = np.clip((yy - 560) / 200, 0, 1) * (1 - 0.9 * figs) * 255
# depth: sky/mountains far, hills mid, meadow near; tree nearest; characters fixed planes
d = np.clip((yy - 330) / 610, 0, 1) ** 1.2 * 0.85
d = np.maximum(d, A(poly(TRUNK, 14)) / 255 * 1.0); d = np.maximum(d, A(canopy) / 255 * 0.95)
d = np.where(A(boy) > 128, 0.72, d); d = np.where(A(dog) > 128, 0.62, d)
d = np.asarray(Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))).astype(np.float32)
edge = np.zeros((H, W), np.float32)
def pack(chs, name):
    arr = np.stack([np.asarray(c).astype(np.float32) for c in chs], -1).clip(0, 255).astype(np.uint8)
    Image.fromarray(arr, 'RGB').resize((W // 2, H // 2), Image.BILINEAR).save(f'{D}/assets/{name}.png')
pack([scarf, hair, head], 'w1'); pack([dhead, ears, bag], 'w2'); pack([tail, boy, dog], 'w3'); pack([canopy, clouds, grass], 'w4'); pack([d, edge, edge], 'w5')
# colours for the blink lids
a = np.asarray(src).astype(np.float32) / 255
skin = a[200:206, 690:700].mean((0, 1)); fur = a[440:446, 1230:1240].mean((0, 1))
print('skin', skin.round(3), 'fur', fur.round(3))
# blurred cover background for the letterbox bands (9:16 frame), 750 x 960 half-res
# smooth bands: average colours of the top / bottom rows in 5 columns, blended vertically into a darker tone
def band(y0, y1):
    strip = np.asarray(src.crop((0, y0, W, y1))).astype(np.float32).mean(0)  # W x 3
    cols = np.stack([strip[i * W // 5:(i + 1) * W // 5].mean(0) for i in range(5)])  # 5 x 3
    return cols
tb, bb = band(0, 50), band(H - 50, H)
bg = np.zeros((960, 750, 3), np.float32)
xs = np.linspace(0, 4, 750)
for ch in range(3):
    tcol = np.interp(xs, np.arange(5), tb[:, ch]); bcol = np.interp(xs, np.arange(5), bb[:, ch])
    for y in range(960):
        u = y / 959
        top_c = tcol * (0.55 + 0.45 * u * 2) if u < 0.5 else tcol
        bg[y, :, ch] = np.where(u < 0.5, tcol * (0.50 + 0.50 * (u / 0.5)), bcol * (0.65 + 0.35 * (1 - (u - 0.5) / 0.5) * 0.0 + 0.0 * u) * (1.0 - 0.35 * (u - 0.5) / 0.5))
bgi = Image.fromarray(bg.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(40)); bgi.save(f'{D}/assets/bg.jpg', quality=88)
# preview of masks
prev = Image.merge('RGB', [Image.fromarray(np.maximum(A(scarf), A(tail)).astype(np.uint8)), Image.fromarray(np.maximum(A(head), A(dhead)).astype(np.uint8)), Image.fromarray(np.maximum(A(canopy), A(clouds)).astype(np.uint8))])
Image.blend(src, prev, 0.5).save(f'{D}/out/weights_preview.jpg', quality=85)
assets = {}
for n, mime in [('plate.jpg', 'image/jpeg'), ('bg.jpg', 'image/jpeg')] + [(f'w{i}.png', 'image/png') for i in range(1, 6)]:
    assets[n] = f'data:{mime};base64,' + base64.b64encode(open(f'{D}/assets/{n}', 'rb').read()).decode()
open(f'{D}/assets.js', 'w').write('window.ASSETS = ' + json.dumps(assets) + ';\nwindow.LID = ' + json.dumps({'skin': [round(float(x), 3) for x in skin], 'fur': [round(float(x), 3) for x in fur]}) + ';\n')
print('ok')
