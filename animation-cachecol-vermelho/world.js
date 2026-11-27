// world.js: sky, ground, snow, the characters with their live parts, the whale, overlays, grade.
const W = 1080, H = 1920;
const BOY_X = 0, DOG_X = 430;
const ground = (x) => 8 + 0.00009 * (x - 215) * (x - 215);

// ---------- sky ----------
function drawSky(ctx, t, o) {
  const warm = o.warm || 0, pan = o.pan || 0;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix('#2c333b', '#5a4a3e', warm));
  g.addColorStop(0.45, mix('#56626c', '#a98a66', warm));
  g.addColorStop(0.8, mix('#8d989e', '#e4c492', warm));
  g.addColorStop(1, mix('#b4b9b4', '#f3dfb6', warm));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // painted cloud layers, slow parallax
  for (let k = 0; k < 3; k++) {
    const x = -80 - (5 + 6 * k) * t - 60 * k;
    const y = clamp(-490 + pan * (0.25 + 0.22 * k), -980, 0);
    ctx.globalAlpha = (0.85 - 0.15 * k) * (1 - 0.55 * warm);
    ctx.drawImage(SPR.clouds[k], x, y);
  }
  ctx.globalAlpha = 1;
  // light beams from the upper left
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) {
    const a = 0.09 + 0.06 * Math.sin(t * 0.6 + i * 1.7) + 0.12 * warm;
    const cx = -100 + i * 260 + 40 * Math.sin(t * 0.2 + i), w = 90 + 60 * h1(i + 3);
    ctx.save(); ctx.translate(cx, -200 + pan * 0.2); ctx.rotate(-0.42);
    const lg = ctx.createLinearGradient(-w, 0, w, 0);
    lg.addColorStop(0, 'rgba(255,240,210,0)'); lg.addColorStop(0.5, `rgba(255,236,200,${a})`); lg.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = lg; ctx.fillRect(-w, 0, 2 * w, 2600);
    ctx.restore();
  }
  ctx.restore();
  if (o.glow) { // light hidden in the clouds
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    softDot(ctx, o.glow.x, o.glow.y, o.glow.r, '#ffdc9a', o.glow.a);
    softDot(ctx, o.glow.x, o.glow.y, o.glow.r * 0.35, '#fff3d6', o.glow.a * 0.8);
    ctx.restore();
  }
}

// ---------- ground (world units) ----------
function drawGround(ctx, t, warm) {
  ctx.save();
  // mist rising off the crest
  const mg = ctx.createLinearGradient(0, -420, 0, 40);
  mg.addColorStop(0, rgba('#d6d4cc', 0)); mg.addColorStop(1, rgba(warm > 0.5 ? '#f6e2bb' : '#d9d6cc', 0.55));
  ctx.fillStyle = mg; ctx.fillRect(-9000, -420, 18000, 460);
  ctx.beginPath(); ctx.moveTo(-9000, 9000);
  for (let x = -9000; x <= 9000; x += 60) ctx.lineTo(x, ground(x) + 6 * Math.sin(x * 0.013) + 4 * Math.sin(x * 0.041));
  ctx.lineTo(9000, 9000); ctx.closePath();
  const gg = ctx.createLinearGradient(0, -20, 0, 1600);
  gg.addColorStop(0, mix('#ece2cc', '#fbe9c6', warm)); gg.addColorStop(0.25, mix('#c9c8bf', '#e8cfa2', warm)); gg.addColorStop(1, mix('#7d878d', '#9f8a6c', warm));
  ctx.fillStyle = gg; ctx.fill();
  ctx.clip();
  // drift strokes
  const R = rng(91); ctx.lineCap = 'round';
  for (let i = 0; i < 160; i++) {
    const x = -2600 + R() * 5600, y = ground(x) + R() * 700;
    ctx.strokeStyle = R() < 0.6 ? rgba('#fffaf0', 0.15 + R() * 0.3) : rgba('#7f8a92', 0.12 + R() * 0.2);
    ctx.lineWidth = 4 + R() * 16;
    const l = 60 + R() * 260;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * 0.5, y - 8 - R() * 14, x + l, y + R() * 10); ctx.stroke();
  }
  ctx.restore();
  // soft contact shadows under the boy and the dog
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (const [x, w] of [[BOY_X, 230], [DOG_X + 10, 300]]) {
    ctx.save(); ctx.translate(x, ground(x) + 6); ctx.scale(1, 0.16);
    softDot(ctx, 0, 0, w, '#6a6f78', 0.6); ctx.restore();
  }
  ctx.restore();
}

// snow spray kicked off the crest (world units, closed form)
function drawSpray(ctx, t, amt) {
  const R = rng(93);
  ctx.save();
  for (let i = 0; i < 260; i++) {
    const x0 = -1600 + R() * 3800, P = 1.2 + R() * 1.2, ph = R(), up = 60 + R() * 220, sx = 160 + R() * 340, sz = 1.5 + R() * 5;
    const age = fract(t / P + ph);
    const x = x0 - age * sx, y = ground(x0) - up * Math.sin(age * Math.PI) - 10 * age;
    ctx.fillStyle = rgba('#fbf4e6', amt * (1 - age) * (0.4 + 0.6 * h1(i)));
    ctx.fillRect(x, y, sz, sz * 0.7);
  }
  ctx.restore();
}

// ---------- scarf ----------
function ribbonCL(t, ax, ay, ang, L, amp, phase, N = 22, wave = 1) {
  const pts = [], ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const w = wave * (amp * Math.pow(s, 1.2) * Math.sin(t * 7.5 - s * 8 + phase) + amp * 0.45 * s * Math.sin(t * 3.1 - s * 3.2 + phase * 1.7));
    pts.push([ax + ca * L * s - sa * w, ay + sa * L * s + ca * w, s]);
  }
  return pts;
}
function drawRibbon(ctx, pts, t, o) {
  const n = pts.length, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    const s = pts[i][2], w = lerp(o.w0, o.w1, s) * (1 + 0.12 * Math.sin(t * 5 + s * 7 + o.phase)) / 2;
    Lp.push([pts[i][0] - ty * w, pts[i][1] + tx * w]); Rp.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
  }
  const R = rng(o.seed || 5);
  ctx.save();
  // base silhouette with a tattered end
  ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
  const e = pts[n - 1], pe = pts[n - 2];
  let ex = e[0] - pe[0], ey = e[1] - pe[1]; const ed = Math.hypot(ex, ey) || 1; ex /= ed; ey /= ed;
  for (let k = 0; k <= 6; k++) {
    const q = k / 6, bx = lerp(Lp[n - 1][0], Rp[n - 1][0], q), by = lerp(Lp[n - 1][1], Rp[n - 1][1], q);
    const f = (k % 2 ? 20 + R() * 40 : 4) * (1 + 0.3 * Math.sin(t * 9 + k));
    ctx.lineTo(bx + ex * f, by + ey * f);
  }
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
  ctx.closePath(); ctx.fillStyle = o.colM; ctx.fill();
  // folds: shade each slice by the phase of its wave
  for (let i = 0; i < n - 1; i++) {
    const s = pts[i][2];
    const sh = 0.5 + 0.5 * Math.cos(t * 7.5 - s * 8 + o.phase + 1.3);
    ctx.fillStyle = sh > 0.5 ? rgba(o.colL, (sh - 0.5) * 1.3) : rgba(o.colD, (0.5 - sh) * 1.3);
    ctx.beginPath(); ctx.moveTo(Lp[i][0], Lp[i][1]); ctx.lineTo(Lp[i + 1][0], Lp[i + 1][1]);
    ctx.lineTo(Rp[i + 1][0], Rp[i + 1][1]); ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); ctx.fill();
  }
  // dry-brush flecks and threads
  ctx.lineCap = 'round';
  for (let i = 0; i < n - 1; i++) {
    for (let k = 0; k < 3; k++) {
      const q = R(), x = lerp(Lp[i][0], Rp[i][0], q), y = lerp(Lp[i][1], Rp[i][1], q);
      ctx.strokeStyle = rgba(R() < 0.5 ? o.colL : '#f2d8c0', 0.2 + R() * 0.35); ctx.lineWidth = 1.5 + R() * 3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, pts[i + 1][0], 0.6), lerp(y, pts[i + 1][1], 0.6)); ctx.stroke();
    }
  }
  if (o.glow) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i += 2) softDot(ctx, pts[i][0], pts[i][1], 70, '#ffcf8a', 0.25 * o.glow);
  }
  ctx.restore();
}
const SCARF = { red: { colD: '#5e1c18', colM: '#a8413a', colL: '#e07a64' }, sil: { colD: '#2a0e0c', colM: '#5a1e1a', colL: '#e8805e' } };

function drawCollar(ctx, t, pal) {
  const base = [[-88, -884], [-40, -910], [40, -910], [92, -880], [102, -832], [72, -790], [0, -774], [-72, -786], [-106, -830]];
  const pts = base.map(([x, y], i) => [x + 3 * Math.sin(t * 5 + i), y + 2 * Math.cos(t * 4 + i * 2)]);
  paint(ctx, pts, { base: pal.colM, light: pal.colL, dark: pal.colD, seed: 101, strokes: 45, len: 26, width: 7, angle: 0.2, rough: 7, flecks: 12, fleckCol: '#f0c8b0' });
}

// ---------- boy ----------
function drawBoy(ctx, t, o = {}) {
  const sil = !!o.sil, pal = sil ? SCARF.sil : SCARF.red, wind = o.windSign ?? 1;
  const br = 1 + 0.006 * Math.sin(t * 2.2);
  ctx.save(); ctx.scale(1, br);
  if (o.scarf !== false) { // the long tail of the scarf flies behind with the wind
    const ang = wind > 0 ? Math.PI + 0.12 + 0.05 * Math.sin(t * 1.7) : -0.12 - 0.05 * Math.sin(t * 1.7);
    drawRibbon(ctx, ribbonCL(t, -40 * wind, -842, ang, 470, 44, 0), t, { ...pal, w0: 92, w1: 64, phase: 0, seed: 7 });
  }
  drawSprite(ctx, sil ? SPR.boyBodySil : SPR.boyBody);
  if (o.scarf !== false) {
    const ang = wind > 0 ? Math.PI - 0.25 + 0.06 * Math.sin(t * 2.1) : 0.25 - 0.06 * Math.sin(t * 2.1);
    drawRibbon(ctx, ribbonCL(t, -10 * wind, -812, ang, 300, 30, 2.1), t, { ...pal, w0: 70, w1: 50, phase: 2.1, seed: 8 });
    drawCollar(ctx, t, pal);
  }
  ctx.translate(0, -890 - 3 * Math.sin(t * 2.2));
  ctx.rotate((o.headRot || 0) + 0.025 * Math.sin(t * 1.3));
  drawSprite(ctx, sil ? SPR.boyHeadSil : SPR.boyHead);
  // loose strands of hair in the wind
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const bx = -100 + i * 18, by = -235 + 30 * Math.abs(i - 6) / 6;
    const L = 40 + 30 * h1(i + 50), sw = Math.sin(t * 6 + i * 0.9) * 10;
    ctx.strokeStyle = sil ? rgba('#ffd9a0', 0.7) : rgba(i % 3 ? '#6a4020' : '#c89058', 0.9);
    ctx.lineWidth = 3 + 2 * h1(i);
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx - L * 0.5 * wind, by - L * 0.4 + sw * 0.5, bx - L * wind, by - L * 0.1 + sw);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- dog ----------
function drawDog(ctx, t, o = {}) {
  const sil = !!o.sil;
  // tail lying on the snow, its tip sweeps when the dog wags
  const wag = o.wag || 0;
  const tp = [];
  for (let i = 0; i <= 14; i++) {
    const s = i / 14;
    const sway = (6 + 50 * wag) * s * s * Math.sin(t * (wag ? 11 : 2.5) - s * 2);
    tp.push([-215 - 170 * s + 40 * s * s, -70 + 90 * s - 40 * s * s * s + sway, s]);
  }
  const tpal = sil ? { colD: '#0c0d10', colM: '#16181c', colL: '#ffe2a8' } : { colD: '#060608', colM: '#1f1f22', colL: '#5a5a62' };
  drawRibbon(ctx, tp, 0, { ...tpal, w0: 62, w1: 30, phase: 0, seed: 9 });
  if (!sil) { // white tip
    const e = tp[14];
    paint(ctx, [[e[0] - 10, e[1] - 22], [e[0] + 40, e[1] - 20], [e[0] + 46, e[1] + 14], [e[0] - 14, e[1] + 22], [e[0] - 30, e[1]]], { base: PAL.white, light: '#fff', dark: '#9a958c', seed: 111, strokes: 16, rough: 10 });
  }
  const br = 1 + 0.008 * Math.sin(t * 3.1 + 1);
  ctx.save(); ctx.scale(br, 1 / br);
  drawSprite(ctx, sil ? SPR.dogBodySil : SPR.dogBody);
  ctx.restore();
  ctx.save();
  ctx.translate(80, -520 - 2 * Math.sin(t * 3.1));
  ctx.rotate((o.headRot || 0) + 0.02 * Math.sin(t * 1.1 + 2));
  // ears (live: they twitch and flutter)
  const tw = o.earTwitch || 0;
  for (const [ex, ey, a, s, seed] of [[-10, -200, -0.15, 0.9, 121], [45, -215, 0.05, 1, 122]]) {
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(a + 0.06 * Math.sin(t * 7 + seed) + tw * (seed === 122 ? -0.35 : -0.15)); ctx.scale(s, s);
    const ear = [[-30, 10], [-30, -46], [-14, -100], [6, -124], [30, -84], [32, -36], [30, 10]];
    const out = paint(ctx, ear, sil ? { base: '#16181c', light: '#ffe2a8', dark: '#000', seed, strokes: 10, rough: 6, shade: 0.9 } : { base: PAL.dog, light: '#606068', dark: '#000', seed, strokes: 30, len: 16, width: 4, rough: 6, angle: -1.3 });
    if (!sil) furEdge(ctx, out, { col: PAL.dog, light: '#3a3a40', len: 12, w: 6, seed: seed + 5, every: 3, lightChance: 0.1, dir: [-1, 0], dirMix: 0.5 });
    // folded tip
    paint(ctx, [[-12, -100], [6, -124], [34, -96], [22, -84], [0, -88]], sil ? { base: '#2a2620', light: '#ffe2a8', dark: '#000', seed: seed + 1, strokes: 0, rough: 3 } : { base: '#2c2c31', light: '#7a7a82', dark: '#000', seed: seed + 1, strokes: 12, rough: 3 });
    ctx.restore();
  }
  drawSprite(ctx, sil ? SPR.dogHeadSil : SPR.dogHead);
  if (!sil) { // the eye, with a blink
    const ex = 100, ey = -170, blink = o.blink || 0;
    ctx.fillStyle = '#8a5520'; ctx.beginPath(); ctx.ellipse(ex, ey, 14, 12.5, -0.2, 0, TAU); ctx.fill();
    const ig = ctx.createRadialGradient(ex + 3, ey - 3, 2, ex, ey, 14);
    ig.addColorStop(0, '#f0b058'); ig.addColorStop(1, '#6a3a12'); ctx.fillStyle = ig; ctx.fill();
    ctx.fillStyle = '#0c0806'; ctx.beginPath(); ctx.arc(ex + 4, ey - 3, 6.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(ex + 7, ey - 7, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba('#fff4da', 0.6); ctx.beginPath(); ctx.arc(ex - 4, ey + 5, 1.6, 0, TAU); ctx.fill();
    if (blink > 0) { ctx.fillStyle = '#1a1a1d'; ctx.beginPath(); ctx.ellipse(ex, ey - 13 + 13 * blink, 17, 14 * blink + 1, -0.2, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = rgba('#000', 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ex, ey, 15, 13.5, -0.2, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

// ---------- the world camera: hill, boy, dog ----------
function drawWorld(ctx, t, cam, o = {}) {
  drawSky(ctx, t, { warm: o.warm || 0, pan: cam.pan || 0, glow: o.glow });
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  drawGround(ctx, t, o.warm || 0);
  ctx.save(); ctx.translate(DOG_X, ground(DOG_X)); drawDog(ctx, t, o.dog || {}); ctx.restore();
  ctx.save(); ctx.translate(BOY_X, ground(BOY_X)); drawBoy(ctx, t, o.boy || {}); ctx.restore();
  drawSpray(ctx, t, o.spray ?? 1);
  ctx.restore();
}

// ---------- snow (screen space, closed form) ----------
function drawSnow(ctx, t, o = {}) {
  const amt = o.amt ?? 1, warm = o.warm || 0, sp = o.speed ?? 1, pan = o.pan || 0;
  const R = rng(201);
  ctx.save();
  for (let i = 0; i < 280; i++) { // far
    const x0 = R() * 1300, y0 = R() * 2200, vx = -(120 + R() * 140) * sp, vy = (40 + R() * 70) * sp, s = 1 + R() * 2.4, p = R() * TAU;
    const x = wrap(x0 + vx * t + 18 * Math.sin(t * 1.3 + p), 1300) - 110, y = wrap(y0 + vy * t + pan * 0.4, 2200) - 140;
    ctx.fillStyle = warm ? rgba('#ffe7b0', amt * (0.4 + 0.5 * Math.sin(t * 4 + p) ** 2)) : rgba('#f4efe4', amt * (0.35 + 0.4 * h1(i)));
    ctx.fillRect(x, y, s, s);
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) { // streaks
    const x0 = R() * 1500, y0 = R() * 2300, vx = -(520 + R() * 400) * sp, vy = (110 + R() * 160) * sp, len = (0.03 + R() * 0.03), w = 1.5 + R() * 2.5;
    const x = wrap(x0 + vx * t, 1500) - 210, y = wrap(y0 + vy * t + pan * 0.7, 2300) - 190;
    ctx.strokeStyle = rgba(warm ? '#fff0c8' : '#f8f3ea', amt * (0.25 + 0.4 * h1(i + 9)) * (warm ? 0.5 : 1));
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx * len, y - vy * len); ctx.stroke();
  }
  for (let i = 0; i < 26; i++) { // near, big and soft
    const x0 = R() * 1500, y0 = R() * 2400, vx = -(800 + R() * 600) * sp, vy = (200 + R() * 260) * sp, s = 18 + R() * 46, p = R() * TAU;
    const x = wrap(x0 + vx * t + 40 * Math.sin(t * 2 + p), 1500) - 210, y = wrap(y0 + vy * t + pan * 1.2, 2400) - 240;
    ctx.globalAlpha = amt * (0.25 + 0.35 * h1(i + 30));
    ctx.drawImage(SPR.flake, x - s, y - s, 2 * s, 2 * s);
  }
  ctx.restore();
}

// ---------- the whale of light ----------
function whaleShape(u) { return Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 0.5) * (1 - 0.74 * u); }
function drawWhale(ctx, t, o) {
  const ph = t * 2.4, N = 48, glow = o.glow ?? 1;
  const spine = (u) => 34 * u * u * Math.sin(ph - u * 4);
  ctx.save();
  ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -o.s : o.s, o.s);
  ctx.globalAlpha = o.alpha ?? 1;
  if (glow > 0) { // aura
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    softDot(ctx, 0, 0, 900, '#ffcf88', 0.22 * glow); softDot(ctx, -150, 0, 520, '#ffe6b8', 0.25 * glow);
    ctx.restore();
  }
  const top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = -500 + 1000 * u, y = spine(u), th = whaleShape(u);
    top.push([x, y - 175 * th - 14 * Math.sin(u * 60) * Math.max(0, 0.3 - u)]); bot.push([x, y + 150 * th]);
  }
  // pectoral fin (behind body edge, drawn first)
  const fu = 0.27, fb = [-500 + 1000 * fu, spine(fu) + 130 * whaleShape(fu)];
  ctx.save(); ctx.translate(fb[0], fb[1]); ctx.rotate(0.25 * Math.sin(ph * 0.8) - 0.1);
  ctx.beginPath(); ctx.moveTo(-40, -10);
  ctx.bezierCurveTo(-30, 160, 110, 330, 250, 400);
  for (let k = 0; k < 6; k++) { const q = k / 6; ctx.quadraticCurveTo(lerp(240, 70, q) + 22, lerp(370, 0, q) - 10, lerp(232, 70, q + 1 / 6), lerp(355, -10, q + 1 / 6)); }
  ctx.closePath();
  const fg = ctx.createLinearGradient(0, 0, 200, 340); fg.addColorStop(0, '#fff0d0'); fg.addColorStop(1, '#e8b870');
  ctx.fillStyle = fg; ctx.fill(); ctx.restore();
  // flukes
  const tail = [500, spine(1)], flap = 0.35 * Math.sin(ph - 4);
  // flukes are horizontal: seen from the side they spread back as a swallow tail that opens and closes with each beat
  const open = 0.45 + 0.55 * Math.abs(Math.sin(ph - 4));
  ctx.save(); ctx.translate(tail[0] - 40, tail[1]); ctx.rotate(flap * 0.5);
  ctx.beginPath(); ctx.moveTo(0, -14);
  ctx.bezierCurveTo(90, -30, 200, -120 * open, 330, -150 * open); ctx.bezierCurveTo(280, -90 * open, 230, -30 * open, 190, -4);
  ctx.quadraticCurveTo(182, 0, 190, 4);
  ctx.bezierCurveTo(230, 30 * open, 280, 90 * open, 330, 150 * open); ctx.bezierCurveTo(200, 120 * open, 90, 30, 0, 14); ctx.closePath();
  const tg = ctx.createLinearGradient(0, 0, 330, 0); tg.addColorStop(0, '#fbe6c0'); tg.addColorStop(1, '#e8b468');
  ctx.fillStyle = tg; ctx.fill(); ctx.restore();
  // body
  ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
  for (const p of top) ctx.lineTo(p[0], p[1]);
  for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, -180, 0, 160);
  bg.addColorStop(0, '#d9a868'); bg.addColorStop(0.4, '#fff1d6'); bg.addColorStop(0.75, '#fff6e4'); bg.addColorStop(1, '#efc888');
  ctx.fillStyle = bg; ctx.fill();
  ctx.save(); ctx.clip();
  softDot(ctx, -150, 20, 380, '#fffaf0', 0.55);
  // belly grooves
  ctx.strokeStyle = rgba('#d6a060', 0.45); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    ctx.beginPath();
    for (let i = 2; i <= 22; i++) { const u = i / N, x = -500 + 1000 * u, y = spine(u) + 125 * whaleShape(u) * (0.45 + k * 0.08); i === 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // dry-brush texture on the back
  const R = rng(301);
  for (let i = 0; i < 60; i++) {
    const u = 0.05 + R() * 0.8, x = -500 + 1000 * u, y = spine(u) - 150 * whaleShape(u) * (0.2 + R() * 0.7);
    ctx.strokeStyle = rgba(R() < 0.6 ? '#c99a5c' : '#fff8ea', 0.08 + R() * 0.14); ctx.lineWidth = 2 + R() * 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 6, x + 60 + R() * 90, y + (R() - 0.5) * 12); ctx.stroke();
  }
  ctx.restore();
  // rim glow on the outline
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba('#ffdca0', 0.55 * glow); ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
  // glowing spots
  const R2 = rng(302);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const u = 0.1 + R2() * 0.75, v = -0.75 + R2() * 0.5, x = -500 + 1000 * u, y = spine(u) + 175 * whaleShape(u) * v;
    const a = (0.15 + 0.3 * Math.sin(t * 3 + i * 1.3) ** 2) * glow;
    softDot(ctx, x, y, 6 + R2() * 10, '#fff6dc', a);
  }
  ctx.restore();
  // mouth line
  ctx.strokeStyle = rgba('#b07a3c', 0.6); ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-492, spine(0) + 8); ctx.quadraticCurveTo(-420, spine(0.1) + 60, -330, spine(0.17) + 62); ctx.stroke();
  // eye
  const eu = 0.13, exy = [-500 + 1000 * eu, spine(eu) + 40];
  ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.ellipse(exy[0], exy[1], 11, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(exy[0] - 3, exy[1] - 3, 3, 0, TAU); ctx.fill();
  ctx.restore();
}
// whale-local point to screen (for trails and the scarf)
function whalePoint(o, lx, ly, t) {
  const ph = t * 2.4, u = (lx + 500) / 1000, y = 34 * u * u * Math.sin(ph - u * 4) + ly;
  const sx = (o.flip ? -lx : lx) * o.s, sy = y * o.s, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0);
  return [o.x + sx * c - sy * s, o.y + sx * s + sy * c];
}
function sparkleTrail(ctx, t, posAt, n = 80, life = 1.6, seed = 401, col = '#ffe7b0') {
  const R = rng(seed);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ph = R(), dx = (R() - 0.5) * 140, dy = (R() - 0.5) * 140, vx = (R() - 0.5) * 60, vy = 20 + R() * 60, s = 3 + R() * 9;
    const age = fract(t / life + ph), ts = t - age * life;
    const p = posAt(ts);
    const x = p[0] + dx + vx * age * life, y = p[1] + dy + vy * age * life;
    const a = (1 - age) * (0.5 + 0.5 * Math.sin(t * 12 + i) ** 2);
    softDot(ctx, x, y, s * 3, col, a * 0.5);
    ctx.fillStyle = rgba('#ffffff', a * 0.9); ctx.fillRect(x - 1, y - 1, 2.5, 2.5);
  }
  ctx.restore();
}

// ---------- overlays and transitions ----------
function gustWipe(ctx, t, t0, t1) {
  if (t < t0 || t > t1) return;
  const u = (t - t0) / (t1 - t0), cx = lerp(1080 + 950, -950, u);
  ctx.save();
  const g = ctx.createLinearGradient(cx - 950, 0, cx + 950, 0);
  g.addColorStop(0, 'rgba(236,230,216,0)'); g.addColorStop(0.3, 'rgba(236,230,216,1)'); g.addColorStop(0.7, 'rgba(232,226,212,1)'); g.addColorStop(1, 'rgba(236,230,216,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 950, 0, 1900, H);
  const R = rng(501); ctx.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = cx + (R() - 0.5) * 2400, y = R() * H, l = 80 + R() * 300;
    ctx.strokeStyle = R() < 0.5 ? rgba('#ffffff', 0.5 + R() * 0.5) : rgba('#9aa6ad', 0.2 + R() * 0.3);
    ctx.lineWidth = 2 + R() * 10;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - l * 0.18); ctx.stroke();
  }
  ctx.restore();
}
// A giant whale glides right past the lens: its luminous body wipes the frame.
function whaleWipe(ctx, t, t0, t1, dir = -1) {
  if (t < t0 || t > t1) return;
  const u = (t - t0) / (t1 - t0);
  // body centre (local x = -120 is the thickest part) crosses the frame centre at u = 0.5
  const s = 12, span = 9000;
  const cxs = W / 2 + (dir < 0 ? 1 : -1) * span * (0.5 - u);
  const x = dir < 0 ? cxs + 120 * s : cxs - 120 * s;
  drawWhale(ctx, t, { x, y: H / 2, s, rot: 0.04 * dir, flip: dir > 0, glow: 0.6 });
}
function smear(ctx, canvas, k, dy, n = 5, a = 0.18) {
  if (Math.abs(dy) < 1) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 1; i <= n; i++) { ctx.globalAlpha = a; ctx.drawImage(canvas, 0, (dy * i / n) * k); }
  ctx.restore();
}

function post(ctx, t, o = {}) {
  ctx.save();
  ctx.globalAlpha = o.spatter ?? 0.45;
  ctx.drawImage(SPR.spatter, -110 - 5 * t, -190 + 3 * t);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.55; ctx.drawImage(SPR.paper, 0, 0, W, H);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = rgba(o.warm ? '#e0a860' : '#c89a64', 0.45); ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.48, 380, W / 2, H * 0.5, 1250);
  v.addColorStop(0, 'rgba(20,18,16,0)'); v.addColorStop(1, 'rgba(20,18,16,0.6)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (o.fade) { ctx.fillStyle = `rgba(0,0,0,${o.fade})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

// camera keyframe interpolation
function camAt(keys, t) {
  if (t <= keys[0].t) return { ...keys[0] };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      const u = (b.ease || ease)((t - a.t) / (b.t - a.t));
      const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), u));
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z, pan: lerp(a.pan || 0, b.pan || 0, u) };
    }
  }
  return { ...keys[keys.length - 1] };
}
