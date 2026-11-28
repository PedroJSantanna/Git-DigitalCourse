// Window: city outside, rain, drops, car lights, lightning. World coords.
const WIN = { x: 120, y: 340, w: 840, h: 570 };
const Rw = rng(11);
const BOKEH = Array.from({ length: 34 }, () => ({
  x: WIN.x + Rw() * WIN.w, y: WIN.y + 220 + Rw() * 330, r: 14 + Rw() * 46,
  c: ['255,180,90', '120,200,220', '255,90,80', '255,220,150'][Math.floor(Rw() * 4)], a: 0.15 + Rw() * 0.35,
  p: Rw() * 6.28, v: (Rw() - 0.5) * 6 }));
const BUILD = Array.from({ length: 9 }, (_, i) => ({ x: WIN.x - 40 + i * 110 + Rw() * 30, w: 80 + Rw() * 70, h: 180 + Rw() * 260 }));
const STREAKS = Array.from({ length: 260 }, () => ({ x: Rw() * (WIN.w + 200), y: Rw() * WIN.h, l: 24 + Rw() * 30,
  v: 900 + Rw() * 600, a: 0.25 + Rw() * 0.45 }));
const DROPS = Array.from({ length: 46 }, () => ({ x: WIN.x + 20 + Rw() * (WIN.w - 40), y: WIN.y + Rw() * WIN.h,
  r: 3 + Rw() * 6, v: 8 + Rw() * 40, w: Rw() * 6.28 }));

function drawWindow(ctx, t) {
  const fl = flash(t);
  ctx.save();
  rrect(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 20); ctx.clip();
  // night sky outside
  const sky = ctx.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h);
  sky.addColorStop(0, '#0b1528'); sky.addColorStop(0.6, '#162644'); sky.addColorStop(1, '#22304a');
  ctx.fillStyle = sky; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  if (fl > 0) { ctx.fillStyle = `rgba(190,210,255,${0.75 * fl})`; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h); }
  // buildings silhouettes with windows (parallax: slow drift)
  const bx = -6 * t;
  for (const b of BUILD) {
    ctx.fillStyle = fl > 0.2 ? '#3a4a6a' : '#0c1220';
    ctx.fillRect(b.x + bx, WIN.y + WIN.h - b.h, b.w, b.h);
    for (let yy = WIN.y + WIN.h - b.h + 20; yy < WIN.y + WIN.h - 20; yy += 34)
      for (let xx = b.x + 12; xx < b.x + b.w - 14; xx += 24) {
        const on = Math.sin(xx * 12.9 + yy * 78.2) > 0.35;
        if (on) { ctx.fillStyle = 'rgba(255,200,120,0.55)'; ctx.fillRect(xx + bx, yy, 9, 13); }
      }
  }
  // bokeh street lights
  for (const k of BOKEH) {
    const a = k.a * (0.75 + 0.25 * Math.sin(t * 1.7 + k.p));
    glow(ctx, k.x + k.v * t + bx, k.y + 4 * Math.sin(t + k.p), k.r, k.c, a);
  }
  // car headlights sweep
  const cs = clamp((t - 1.2) / 1.4);
  if (cs > 0 && cs < 1) {
    const cx = lerp(WIN.x - 300, WIN.x + WIN.w + 300, cs), cy = WIN.y + WIN.h - 70;
    glow(ctx, cx, cy, 260, '255,240,200', 0.55 * Math.sin(cs * Math.PI));
    glow(ctx, cx, cy, 70, '255,255,240', 0.9 * Math.sin(cs * Math.PI));
    glow(ctx, cx - 180, cy + 6, 40, '255,60,40', 0.7 * Math.sin(cs * Math.PI));
  }
  // rain streaks (closed form)
  ctx.lineCap = 'round';
  for (const s of STREAKS) {
    const yy = WIN.y + ((s.y + s.v * t) % (WIN.h + 60)) - 30;
    const xx = WIN.x - 100 + ((s.x - 0.25 * s.v * t) % (WIN.w + 200) + WIN.w + 200) % (WIN.w + 200);
    ctx.strokeStyle = `rgba(150,180,220,${s.a * (1 + fl)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - s.l * 0.28, yy + s.l); ctx.stroke();
  }
  // glass sheen
  const sh = ctx.createLinearGradient(WIN.x, WIN.y, WIN.x + WIN.w, WIN.y + WIN.h);
  sh.addColorStop(0, 'rgba(255,255,255,0.06)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)');
  sh.addColorStop(0.55, 'rgba(255,255,255,0.05)'); sh.addColorStop(1, 'rgba(255,170,90,0.10)');
  ctx.fillStyle = sh; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  // drops sliding on the glass with trails
  for (const d of DROPS) {
    const yy = WIN.y + ((d.y - WIN.y + d.v * t + 6 * Math.sin(t * 3 + d.w)) % WIN.h);
    const xx = d.x + 3 * Math.sin(yy * 0.03 + d.w);
    ctx.strokeStyle = 'rgba(170,200,235,0.18)'; ctx.lineWidth = d.r * 0.8;
    ctx.beginPath(); ctx.moveTo(xx, yy - d.v * 1.4 - 10); ctx.lineTo(xx, yy); ctx.stroke();
    const g = ctx.createRadialGradient(xx - d.r * 0.3, yy - d.r * 0.3, 0, xx, yy, d.r);
    g.addColorStop(0, 'rgba(235,245,255,0.85)'); g.addColorStop(0.5, 'rgba(120,160,210,0.45)'); g.addColorStop(1, 'rgba(20,30,50,0.6)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xx, yy, d.r, 0, 6.283); ctx.fill();
  }
  ctx.restore();
  // frame and mullions, rim lit by lamp on the right
  const fg = ctx.createLinearGradient(WIN.x, 0, WIN.x + WIN.w, 0);
  fg.addColorStop(0, '#3a4a62'); fg.addColorStop(0.7, '#4c5e78'); fg.addColorStop(1, '#a07858');
  ctx.strokeStyle = fg; ctx.lineWidth = 12; rrect(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 20); ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(WIN.x + WIN.w / 2, WIN.y); ctx.lineTo(WIN.x + WIN.w / 2, WIN.y + WIN.h);
  ctx.moveTo(WIN.x, WIN.y + WIN.h / 2); ctx.lineTo(WIN.x + WIN.w, WIN.y + WIN.h / 2); ctx.stroke();
  // sill
  const sg = ctx.createLinearGradient(0, WIN.y + WIN.h, 0, WIN.y + WIN.h + 34);
  sg.addColorStop(0, '#5a6a80'); sg.addColorStop(1, '#1a2232');
  ctx.fillStyle = sg; ctx.fillRect(WIN.x - 30, WIN.y + WIN.h + 4, WIN.w + 60, 30);
}
