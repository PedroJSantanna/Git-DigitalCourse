// lib.js: math, seeded randomness, painterly helpers shared by every shot.
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const backOut = (x) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const fract = (x) => x - Math.floor(x);
const wrap = (v, m) => ((v % m) + m) % m;
function h1(i) { return fract(Math.sin(i * 127.1 + 311.7) * 43758.5453); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i), h1(i + 1), u); }

function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgba(h, a) { const [r, g, b] = hexRGB(h); return `rgba(${r},${g},${b},${a})`; }
function mix(h1c, h2c, t, a = 1) {
  const A = hexRGB(h1c), B = hexRGB(h2c);
  return `rgba(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))},${a})`;
}

const PAL = {
  deep: '#2b3138', slate: '#5d6a75', mist: '#9aa6ad', snow: '#e8dcc4', cream: '#f6ecd6',
  red: '#b3473d', redL: '#d8705e', redD: '#6e2420',
  leather: '#7a5230', leatherL: '#a77a45', leatherD: '#3f2a18',
  skin: '#e3b08e', skinL: '#f4cfac', skinD: '#a8705a',
  dog: '#1f1f22', dogL: '#4a4a50', white: '#ece4d4', whiteD: '#a9a49a',
  gold: '#ffd892', goldL: '#fff4dc', goldD: '#d79a4a',
};

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

function cr(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}
// Smooth closed outline through pts, with a ragged painted edge (rough in px). Returns the outline points.
function outline(pts, R, rough = 0, sub = 6) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < sub; k++) {
      const t = k / sub;
      const jx = R ? (R() - 0.5) * rough : 0, jy = R ? (R() - 0.5) * rough : 0;
      out.push([cr(p0[0], p1[0], p2[0], p3[0], t) + jx, cr(p0[1], p1[1], p2[1], p3[1], t) + jy]);
    }
  }
  return out;
}
function tracePts(ctx, out) {
  ctx.beginPath(); ctx.moveTo(out[0][0], out[0][1]);
  for (let i = 1; i < out.length; i++) ctx.lineTo(out[i][0], out[i][1]);
  ctx.closePath();
}
function bbox(out) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of out) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}

// Paint a region like gouache: base, light-to-shadow gradient, dry-brush strokes, flecks.
// o: { base, light, dark, seed, rough, strokes, len, width, angle, flecks, fleckCol, lightDir:[x,y], shade }
function paint(ctx, pts, o) {
  const R = rng(o.seed || 1);
  const out = outline(pts, R, o.rough ?? 6, o.sub || 6);
  const [x0, y0, x1, y1] = bbox(out);
  ctx.save();
  tracePts(ctx, out);
  ctx.fillStyle = o.base; ctx.fill();
  ctx.clip();
  const [lx, ly] = o.lightDir || [0.55, 0.83];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2;
  const sh = o.shade ?? 0.6;
  const g = ctx.createLinearGradient(cx - lx * r, cy - ly * r, cx + lx * r, cy + ly * r);
  g.addColorStop(0, rgba(o.light, sh)); g.addColorStop(0.42, rgba(o.light, 0));
  g.addColorStop(0.58, rgba(o.dark, 0)); g.addColorStop(1, rgba(o.dark, sh));
  ctx.fillStyle = g; ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  const n = o.strokes ?? 60, L = o.len || 30, W = o.width || 6, ang = o.angle ?? -1.0;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, R()), y = lerp(y0, y1, R());
    // strokes on the light side are light, on the shadow side dark
    const side = ((x - cx) * lx + (y - cy) * ly) / r + (R() - 0.5) * 0.9;
    const col = side < -0.15 ? o.light : side > 0.15 ? o.dark : (R() < 0.5 ? o.light : o.dark);
    const a = ang + (R() - 0.5) * 0.6, l = L * (0.5 + R());
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
    const w = W * (0.5 + R());
    for (let k = 0; k < 3; k++) { // dry brush: a few broken bristle lines
      const off = (k - 1) * w * 0.45, px = -Math.sin(a) * off, py = Math.cos(a) * off;
      ctx.strokeStyle = rgba(col, 0.12 + R() * 0.28);
      ctx.lineWidth = w * (0.25 + R() * 0.35);
      const s0 = R() * 0.3, s1 = 0.7 + R() * 0.3;
      ctx.beginPath();
      ctx.moveTo(x - dx + 2 * dx * s0 + px, y - dy + 2 * dy * s0 + py);
      ctx.lineTo(x - dx + 2 * dx * s1 + px, y - dy + 2 * dy * s1 + py);
      ctx.stroke();
    }
  }
  const nf = o.flecks ?? 0;
  for (let i = 0; i < nf; i++) {
    ctx.fillStyle = rgba(o.fleckCol || PAL.cream, 0.25 + R() * 0.6);
    const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()), s = 0.6 + R() * 2.4;
    ctx.fillRect(x, y, s, s * (0.6 + R()));
  }
  ctx.restore();
  return out;
}

// Shaggy painted edge: tapered tufts in the region's own colour, leaning with a direction.
function furEdge(ctx, out, o) {
  const R = rng(o.seed || 3);
  const n = out.length;
  let cx = 0, cy = 0; for (const p of out) { cx += p[0]; cy += p[1]; } cx /= n; cy /= n;
  ctx.save();
  const every = o.every || 1;
  for (let i = 0; i < n; i += every) {
    if (o.skip && o.skip(out[i])) continue;
    const [x, y] = out[i];
    const a = out[(i - 1 + n) % n], b = out[(i + 1) % n];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const td = Math.hypot(tx, ty) || 1; tx /= td; ty /= td;
    let nx = x - cx, ny = y - cy; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
    const dir = o.dir || [0, 1]; const m = o.dirMix ?? 0.45;
    nx = lerp(nx, dir[0], m); ny = lerp(ny, dir[1], m); const nd = Math.hypot(nx, ny) || 1; nx /= nd; ny /= nd;
    const L = o.len * (0.35 + R() * 0.8), w = (o.w || 6) * (0.6 + R() * 0.8), bend = (R() - 0.5) * 0.6;
    const tipx = x + nx * L + tx * L * bend, tipy = y + ny * L + ty * L * bend;
    const light = R() < (o.lightChance ?? 0.15);
    ctx.fillStyle = light ? rgba(o.light, 0.35 + R() * 0.3) : rgba(o.col, 0.85 + R() * 0.15);
    ctx.beginPath();
    ctx.moveTo(x - tx * w - nx * L * 0.25, y - ty * w - ny * L * 0.25);
    ctx.quadraticCurveTo(x - tx * w * 0.4 + nx * L * 0.5, y - ty * w * 0.4 + ny * L * 0.5, tipx, tipy);
    ctx.quadraticCurveTo(x + tx * w * 0.4 + nx * L * 0.5, y + ty * w * 0.4 + ny * L * 0.5, x + tx * w - nx * L * 0.25, y + ty * w - ny * L * 0.25);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function softDot(ctx, x, y, r, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
