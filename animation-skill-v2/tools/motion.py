# Motion audit: where does the picture actually move, how much, and is it repetitive?
import sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 270, 480
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(F, axis=0))               # per-frame change
heat = d.mean(0)
frozen = (d.max(0) < 2.0).mean()             # share of pixels that never change by >2 levels
# regions (fixed-camera wide frame, design coords /4): scarf, hair, boy face, dog head, dog body, sky
R = {'cachecol': (5, 202, 82, 255), 'cabelo': (65, 129, 125, 160), 'rosto': (82, 150, 120, 182),
     'cabeca_cao': (170, 222, 228, 265), 'corpo_cao': (138, 265, 225, 385), 'ceu': (0, 0, 270, 100)}
ser = {k: d[:, y0:y1, x0:x1].mean((1, 2)) for k, (x0, y0, x1, y1) in R.items()}
def periodicity(s):
    # detrend (remove the slow envelope), then the strongest repeat between 0.33 s and half the clip
    k = 15; ma = np.convolve(s, np.ones(k) / k, 'same'); s = s - ma
    s = s[k:-k]
    if s.std() < 1e-6: return 0.0
    s = s - s.mean(); ac = np.correlate(s, s, 'full')[len(s) - 1:]; ac /= ac[0]
    return float(ac[10:len(s) // 2].max())  # 1.0 = perfectly repeating
font = ImageFont.load_default()
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: pass
hm = np.clip(heat / max(heat.max(), 1e-6) ** 0 * 12, 0, 255)  # 12x gain so small motion is visible
rgb = np.stack([hm, hm * 0.55, 255 - hm * 0.8], -1).astype(np.uint8)
img = Image.new('RGB', (W * 2 + 30, H + 270), (20, 20, 20))
img.paste(Image.fromarray(F[len(F) // 2].astype(np.uint8)).convert('RGB'), (10, 30))
img.paste(Image.fromarray(rgb), (W + 20, 30))
dr = ImageDraw.Draw(img)
dr.text((10, 8), title, fill=(240, 240, 240), font=font)
dr.text((W + 20, 8 + H + 26), '', fill=(0, 0, 0))
for k, (x0, y0, x1, y1) in R.items(): dr.rectangle([W + 20 + x0, 30 + y0, W + 20 + x1, 30 + y1], outline=(255, 255, 255))
y = H + 40
dr.text((10, y), f'pixels que nunca mudam (>2 níveis): {frozen * 100:.1f}%', fill=(255, 220, 120), font=font); y += 22
# energy over time per region: events (anticipation, gust, settle) vs a constant hum
cols = {'cachecol': (230, 80, 70), 'cabelo': (230, 170, 90), 'rosto': (240, 220, 200), 'cabeca_cao': (120, 180, 255), 'corpo_cao': (90, 120, 200), 'ceu': (150, 150, 150)}
gx, gy, gw, gh = 10, y, W * 2 + 10, 150
dr.rectangle([gx, gy, gx + gw, gy + gh], outline=(80, 80, 80))
top = max(max(float(v.max()) for v in ser.values()), 1e-6)
for kk, sv in ser.items():
    sm = np.convolve(sv, np.ones(5) / 5, 'same')
    pts = [(gx + i * gw / (len(sm) - 1), gy + gh - sm[i] / top * (gh - 6)) for i in range(len(sm))]
    dr.line(pts, fill=cols[kk], width=2)
lx = gx
for kk in ser: dr.text((lx, gy + gh + 4), f'{kk} {ser[kk].mean():.2f}', fill=cols[kk], font=font); lx += 95
img.save(out)
print(f'frozen={frozen*100:.1f}%', {k: round(float(s.mean()), 2) for k, s in ser.items()})
