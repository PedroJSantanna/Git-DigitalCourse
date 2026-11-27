# Cut the painting into layers (background, boy, scarf tail, dog) and extend the canvas up and down.
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
D = sys.argv[1]
src = Image.open(f'{D}/ref.jpg').convert('RGB')
W, H = src.size
BOY = [(330,60),(380,35),(430,40),(470,60),(500,100),(500,150),(495,200),(480,240),(510,265),(515,300),(500,312),(520,322),(545,370),(560,430),(578,480),(578,512),(558,522),(562,560),(568,620),(568,680),(558,703),(538,697),(533,650),(530,662),(533,720),(528,800),(522,870),(512,900),(498,932),(502,1000),(532,1018),(568,1038),(572,1066),(540,1078),(470,1082),(412,1077),(402,1050),(400,952),(382,932),(370,952),(352,1000),(352,1062),(332,1088),(270,1092),(247,1076),(258,1030),(273,990),(278,950),(262,930),(273,880),(278,820),(293,772),(298,764),(248,764),(206,722),(206,640),(228,578),(268,556),(298,543),(283,520),(278,490),(288,440),(288,402)]
SCARF = [(288,402),(286,440),(270,470),(240,484),(200,486),(150,484),(110,508),(72,540),(83,480),(66,460),(96,440),(56,422),(22,410),(58,368),(110,348),(160,328),(222,328),(258,296),(300,282),(318,300)]
BOY_TOP = [(258,296),(268,262),(288,240),(268,210),(258,160),(278,108),(300,78),(330,60)]
DOG = [(678,465),(700,438),(730,423),(760,428),(790,438),(822,432),(852,423),(862,450),(882,474),(907,480),(913,496),(907,522),(882,560),(872,582),(892,640),(902,700),(892,760),(882,800),(862,860),(872,940),(877,1000),(882,1040),(872,1062),(800,1062),(700,1058),(620,1052),(578,1042),(552,1022),(547,960),(557,900),(598,858),(618,800),(638,740),(678,680),(698,640),(703,580),(698,520),(693,480)]
def mask(poly, feather=1.6):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    return m.filter(ImageFilter.GaussianBlur(feather))
boy_poly = BOY + SCARF[::-1][1:] if False else None
# full boy outline = BOY (ends at scarf start) + scarf + top of head
boy_full = BOY + SCARF[1:-1] + BOY_TOP
m_boy_full = mask(boy_full)
m_scarf = mask(SCARF, 2.0)
m_boy = ImageChops.subtract(m_boy_full, mask(SCARF[:-2] + [(300,282),(288,402)], 0))  # boy without the flying tail
m_dog = mask(DOG)
# background: fill the figures by push-pull diffusion so parallax never shows a hole
a = np.asarray(src).astype(np.float32) / 255
hole = np.maximum(np.asarray(m_boy_full), np.asarray(m_dog)).astype(np.float32) / 255
hole = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15))).astype(np.float32) / 255
known = (hole < 0.02).astype(np.float32)[..., None]
def down(x): return x.reshape(x.shape[0]//2, 2, x.shape[1]//2, 2, -1).mean((1, 3))
def pushpull(img, w):
    if min(img.shape[:2]) < 4: 
        s = (img * w).sum((0, 1)) / max(w.sum(), 1e-6); return np.broadcast_to(s, img.shape).copy()
    h2, w2 = img.shape[0] // 2 * 2, img.shape[1] // 2 * 2
    ci, cw = img[:h2, :w2], w[:h2, :w2]
    dw = down(cw); di = down(ci * cw) / np.maximum(dw, 1e-6)
    low = pushpull(di, (dw > 0).astype(np.float32))
    up = np.repeat(np.repeat(low, 2, 0), 2, 1)
    up = np.pad(up, ((0, img.shape[0] - h2), (0, img.shape[1] - w2), (0, 0)), mode='edge')
    upi = np.asarray(Image.fromarray((np.clip(up, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) / 255
    return img * w + upi * (1 - w)
bg = pushpull(a, known)
rng = np.random.default_rng(3)
bg += (rng.random(bg.shape[:2])[..., None] - 0.5) * 0.06 * (1 - known)
bg = Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8))
shole = np.asarray(m_scarf.filter(ImageFilter.MaxFilter(31))).astype(np.float32) / 255
sk = (shole < 0.02).astype(np.float32)[..., None]
bgp = pushpull(a, sk)
bgp += (rng.random(bgp.shape[:2])[..., None] - 0.5) * 0.06 * (1 - sk)
bg_paint = Image.fromarray((np.clip(bgp, 0, 1) * 255).astype(np.uint8))
# extend canvas: 520 px of sky above, 300 px of snow below (mirrored, blurred, textured)
TOP, BOT = 520, 300
ext = Image.new('RGB', (W, H + TOP + BOT))
ext.paste(bg_paint, (0, TOP))
sky = bg.crop((0, 0, W, TOP)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(26))
gnd = bg.crop((0, H - BOT, W, H)).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(10))
sa = np.asarray(sky).astype(np.float32); ga = np.asarray(gnd).astype(np.float32); oa = np.asarray(bg).astype(np.float32)
def colmean(x): return np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).resize((W // 8, 1), Image.BOX).resize((W, 1), Image.BILINEAR)).astype(np.float32)[0]
dt = colmean(oa[:60].mean(0, keepdims=True)) - colmean(sa[-60:].mean(0, keepdims=True))
db = colmean(oa[-60:].mean(0, keepdims=True)) - colmean(ga[:60].mean(0, keepdims=True))
ft = np.linspace(0, 1, TOP)[:, None, None] ** 1.5; fb = np.linspace(1, 0, BOT)[:, None, None] ** 1.5
sky = Image.fromarray(np.clip(sa + dt[None] * ft, 0, 255).astype(np.uint8)); gnd = Image.fromarray(np.clip(ga + db[None] * fb, 0, 255).astype(np.uint8))
ext.paste(sky, (0, 0)); ext.paste(gnd, (0, TOP + H))
# paint diagonal dry-brush sweeps over the extensions, in colours sampled from the painting
from PIL import ImageDraw as IDr
r = np.random.default_rng(11)
top_px = np.asarray(bg.crop((0, 0, W, 300))).reshape(-1, 3)
bot_px = np.asarray(bg.crop((0, H - 200, W, H))).reshape(-1, 3)
def strokes(y0, y1, pal, n, ang):
    lay = Image.new('RGBA', ext.size, (0, 0, 0, 0)); d = IDr.Draw(lay)
    for i in range(n):
        x = r.uniform(-200, W + 200); y = r.uniform(y0, y1); L = r.uniform(80, 420); a = ang + r.uniform(-0.25, 0.25)
        c = pal[r.integers(len(pal))]; alpha = int(r.uniform(25, 90)); wdt = int(r.uniform(3, 26))
        for k in range(3):
            off = (k - 1) * wdt * 0.5
            d.line([(x + off, y), (x + off + np.cos(a) * L, y + np.sin(a) * L)], fill=(int(c[0]), int(c[1]), int(c[2]), int(alpha * r.uniform(0.4, 1))), width=max(1, int(wdt * r.uniform(0.3, 0.6))))
    return lay.filter(ImageFilter.GaussianBlur(1.2))
ext = ext.convert('RGBA')
ext.alpha_composite(strokes(-100, TOP + 60, top_px[r.integers(len(top_px), size=40)], 1400, -1.15))
ext.alpha_composite(strokes(TOP + H - 40, TOP + H + BOT + 50, bot_px[r.integers(len(bot_px), size=40)], 600, -0.2))
# salt spatter like the painting
sp = Image.new('RGBA', ext.size, (0, 0, 0, 0)); d = IDr.Draw(sp)
for i in range(1500):
    x = r.uniform(0, W); y = r.choice([r.uniform(0, TOP), r.uniform(TOP + H, TOP + H + BOT)]); s_ = r.uniform(0.6, 3.5) ** 1.4
    d.ellipse([x, y, x + s_, y + s_ * r.uniform(0.5, 1.2)], fill=(238, 228, 210, int(r.uniform(30, 120))))
ext.alpha_composite(sp)
ext = ext.convert('RGB')
# blend the seams over a wide band: original painting fades in over 140 px
e = np.asarray(ext).astype(np.float32)
o = np.asarray(bg_paint).astype(np.float32)
ob = np.asarray(bg).astype(np.float32)  # figures filled: safe to mirror
for j in range(220):
    k = j / 220; k = k * k * (3 - 2 * k)  # 0 at the seam: sharp mirror of the painting; 1 far away: painted sky
    e[TOP - 1 - j] = ob[j] * (1 - k) + e[TOP - 1 - j] * k
for j in range(min(220, BOT)):
    k = j / 220; k = k * k * (3 - 2 * k)
    e[TOP + H + j] = ob[H - 1 - j] * (1 - k) + e[TOP + H + j] * k
ext = Image.fromarray(np.clip(e, 0, 255).astype(np.uint8))
def save_layer(m, name):
    # colour everywhere (no black under transparent pixels), so resizing leaves no dark fringe
    full = Image.new('RGB', (W, H + TOP + BOT)); full.paste(src, (0, TOP))
    al = Image.new('L', full.size, 0); al.paste(m, (0, TOP)); full.putalpha(al)
    full.resize((W * 2, (H + TOP + BOT) * 2), Image.LANCZOS).save(f'{D}/layers/{name}.png', optimize=True)
import os; os.makedirs(f'{D}/layers', exist_ok=True)
ext.resize((W * 2, (H + TOP + BOT) * 2), Image.LANCZOS).save(f'{D}/layers/bg.jpg', quality=93)
save_layer(m_boy, 'boy'); save_layer(m_scarf, 'scarf'); save_layer(m_dog, 'dog')
# a preview of the background fill and the masks
prev = ext.copy().convert('RGB')
ov = Image.new('RGB', prev.size, (255, 0, 0))
mm = Image.new('L', prev.size, 0); mm.paste(Image.eval(ImageChops.lighter(ImageChops.lighter(m_boy, m_dog), m_scarf), lambda v: v // 3), (0, TOP))
prev.paste(ov, (0, 0), mm)
prev.save(f'{D}/out/layers_preview.jpg', quality=85)
print('ok', ext.size)
