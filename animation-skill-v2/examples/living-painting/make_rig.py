# Build the plate (painting + painted extensions) and the soft weight maps for the mesh-warp rig.
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
D = sys.argv[1]
ext = Image.open(f'{D}/../animation-pintura/layers/bg.jpg').convert('RGB').resize((1080, 2002), Image.LANCZOS)
src = Image.open(f'{D}/../animation-pintura/ref.jpg').convert('RGB')
TOP = 520
plate = ext.copy(); plate.paste(src, (0, TOP))
# re-blend the seams against the original painting (the old bg had the scarf filled in)
e = np.asarray(plate).astype(np.float32); o = np.asarray(ext).astype(np.float32)
plate2x = Image.open(f'{D}/../animation-pintura/layers/bg.jpg').convert('RGB')
big = plate2x.copy(); big.paste(src.resize((2160, 2364), Image.LANCZOS), (0, TOP * 2))
big.save(f'{D}/assets/plate.jpg', quality=94)
W, H = 1080, 2002
def poly(pts, feather, scale=1.0):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon([(x, y + TOP) for x, y in pts], fill=int(255 * scale))
    return m.filter(ImageFilter.GaussianBlur(feather))
def ell(cx, cy, rx, ry, feather):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([cx - rx, cy - ry + TOP, cx + rx, cy + ry + TOP], fill=255)
    return m.filter(ImageFilter.GaussianBlur(feather))
BOY = [(330,60),(380,35),(430,40),(470,60),(500,100),(500,150),(495,200),(480,240),(510,265),(515,300),(500,312),(520,322),(545,370),(560,430),(578,480),(578,512),(558,522),(562,560),(568,620),(568,680),(558,703),(538,697),(533,650),(530,662),(533,720),(528,800),(522,870),(512,900),(498,932),(502,1000),(532,1018),(568,1038),(572,1066),(540,1078),(470,1082),(412,1077),(402,1050),(400,952),(382,932),(370,952),(352,1000),(352,1062),(332,1088),(270,1092),(247,1076),(258,1030),(273,990),(278,950),(262,930),(273,880),(278,820),(293,772),(298,764),(248,764),(206,722),(206,640),(228,578),(268,556),(298,543),(283,520),(278,490),(288,440),(288,402),(258,296),(268,262),(288,240),(268,210),(258,160),(278,108),(300,78)]
SCARF = [(288,402),(286,440),(270,470),(240,484),(200,486),(150,484),(110,508),(72,540),(83,480),(66,460),(96,440),(56,422),(22,410),(58,368),(110,348),(160,328),(222,328),(258,296),(300,282),(318,300)]
DOG = [(678,465),(700,438),(730,423),(760,428),(790,438),(822,432),(852,423),(862,450),(882,474),(907,480),(913,496),(907,522),(882,560),(872,582),(892,640),(902,700),(892,760),(882,800),(862,860),(872,940),(877,1000),(882,1040),(872,1062),(800,1062),(700,1058),(620,1052),(578,1042),(552,1022),(547,960),(557,900),(598,858),(618,800),(638,740),(678,680),(698,640),(703,580),(698,520),(693,480)]
HEAD = [(262,150),(290,70),(350,30),(430,28),(490,60),(515,120),(510,200),(492,250),(440,272),(380,268),(300,250),(265,215)]
HAIR = [(250,160),(275,70),(345,25),(435,22),(500,55),(522,120),(515,190),(498,240),(470,200),(478,140),(455,95),(400,85),(350,110),(330,160),(325,220),(300,250),(268,225)]
DOGHEAD = [(672,470),(700,432),(760,420),(860,415),(915,470),(918,520),(890,575),(830,600),(760,610),(700,600),(680,540)]
EAR_L = [(676,470),(690,440),(725,425),(760,432),(745,470),(705,480)]
EAR_R = [(830,440),(850,420),(868,440),(872,470),(845,465)]
BAG = [(205,640),(228,575),(300,545),(330,600),(330,760),(250,770),(205,725)]
# channels
scarf = poly(SCARF, 3.5)
hair = poly(HAIR, 14)
head = poly(HEAD, 22)
doghead = poly(DOGHEAD, 22)
ears = Image.fromarray(np.maximum(np.asarray(poly(EAR_L, 8)), np.asarray(poly(EAR_R, 6))))
body = poly(BOY, 10)
dog = poly(DOG, 10)
bag = poly(BAG, 10)
fig = Image.fromarray(np.maximum.reduce([np.asarray(poly(BOY + SCARF[::-1], 2)), np.asarray(poly(DOG, 2))]))
# depth: figures near, ground ramps nearer at the bottom, sky far
yy = np.repeat(np.arange(H)[:, None], W, 1).astype(np.float32)
gd = np.clip((yy - (TOP + 1040)) / 500, 0, 1) * 0.9
depth = np.maximum(np.asarray(fig.filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255 * 0.75, gd)
# eye masks (for blinks): boy eyes, dog eye
eyes = Image.fromarray(np.maximum.reduce([np.asarray(ell(396, 150, 20, 14, 3)), np.asarray(ell(456, 146, 18, 13, 3)), np.asarray(ell(818, 482, 14, 11, 3))]))
def pack(chs, name):  # RGB only: alpha would let the browser drop colour data
    arr = np.stack([np.asarray(c).astype(np.uint8) if isinstance(c, Image.Image) else c.astype(np.uint8) for c in chs], -1)
    Image.fromarray(arr, 'RGB').resize((540, 1001), Image.BILINEAR).save(f'{D}/assets/{name}.png')
pack([scarf, hair, head], 'w1')
pack([doghead, ears, bag], 'w2')
pack([body, dog, fig], 'w3')
pack([depth * 255, eyes, np.zeros((H, W))], 'w4')
# preview
prev = Image.merge('RGB', [scarf, head, doghead]).point(lambda v: v)
Image.blend(ext.convert('RGB'), prev, 0.55).resize((540, 1001)).save(f'{D}/out/weights_preview.jpg', quality=85)
print('ok')
# WebGL cannot read file:// images (cross-origin). Embed them as data URLs in a script.
import base64, json
assets = {}
for n, mime in [('plate.jpg', 'image/jpeg'), ('w1.png', 'image/png'), ('w2.png', 'image/png'), ('w3.png', 'image/png'), ('w4.png', 'image/png')]:
    assets[n] = f'data:{mime};base64,' + base64.b64encode(open(f'{D}/assets/{n}', 'rb').read()).decode()
open(f'{D}/assets.js', 'w').write('window.ASSETS = ' + json.dumps(assets) + ';\n')
print('assets.js written')
