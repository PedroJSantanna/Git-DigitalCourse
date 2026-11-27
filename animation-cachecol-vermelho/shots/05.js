const T_DETACH = 19.7;
function whale5(t) { const u = (t - 16.8) / 4.4; return { x: lerp(1750, -950, u), y: 420 + 25 * Math.sin(t * 1.2), s: 1.55, rot: -0.07, glow: 1.3 }; }
function freeScarf5(t) {
  const v = t - T_DETACH;
  return { x: 660 - 260 * v - 40 * Math.sin(v * 3), y: 1148 - 520 * v * v - 150 * v, ang: Math.PI + 0.12 + 1.1 * v };
}
SHOT_DRAW[5] = (ctx, t) => {
  const tilt = sstep(20.75, 21.2, t), off = 1500 * easeIn(clamp((t - 20.75) / 0.45));
  const offPrev = 1500 * easeIn(clamp((t - 1 / 30 - 20.75) / 0.45));
  const w = whale5(t); w.y += off;
  drawSky(ctx, t, { warm: 0.4, pan: off * 0.8, glow: { x: w.x, y: w.y, r: 1000, a: 0.5 } });
  sparkleTrail(ctx, t, (ts) => { const o = whale5(ts); o.y += off; return whalePoint(o, 540, 0, ts); }, 90, 1.8, 405);
  drawWhale(ctx, t, w);
  ctx.save(); ctx.translate(0, off);
  // light pouring down from the whale's belly
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const lg = ctx.createLinearGradient(0, 500, 0, 1900);
  lg.addColorStop(0, 'rgba(255,214,150,0.32)'); lg.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = lg; ctx.beginPath();
  ctx.moveTo(w.x - 260, 560); ctx.lineTo(w.x + 340, 560); ctx.lineTo(w.x + 900, 1950); ctx.lineTo(w.x - 700, 1950); ctx.closePath(); ctx.fill();
  ctx.restore();
  // hill crest seen from below
  ctx.beginPath(); ctx.moveTo(-50, 2000);
  for (let x = -50; x <= 1130; x += 30) ctx.lineTo(x, 1760 + 40 * Math.sin(x * 0.004 + 1) + 5 * Math.sin(x * 0.05));
  ctx.lineTo(1130, 2000); ctx.closePath();
  const gg = ctx.createLinearGradient(0, 1720, 0, 1920); gg.addColorStop(0, '#d8c8a6'); gg.addColorStop(1, '#4a4c50');
  ctx.fillStyle = gg; ctx.fill();
  // the dog and the boy, from behind (mirrored), rim-lit
  ctx.save(); ctx.translate(320, 1990); ctx.scale(-1, 1); drawDog(ctx, t, { sil: true, headRot: -0.22 + 0.05 * Math.sin(t * 0.9) }); ctx.restore();
  ctx.save(); ctx.translate(700, 1990); ctx.scale(-1, 1);
  drawBoy(ctx, t, { sil: true, windSign: -1, headRot: -0.12 + 0.04 * sstep(17, 19, t), scarf: t < T_DETACH });
  ctx.restore();
  ctx.restore();
  if (t >= T_DETACH) {
    const s = freeScarf5(t);
    drawRibbon(ctx, ribbonCL(t, s.x, s.y + off, s.ang, 560, 60, 0), t, { ...SCARF.red, w0: 96, w1: 60, phase: 0, seed: 7, glow: 0.2 });
  }
  const gust = Math.exp(-((t - 19.75) ** 2) * 6);
  drawSnow(ctx, t, { amt: 0.8 + 0.8 * gust, pan: off });
  if (gust > 0.05) { ctx.save(); ctx.globalAlpha = gust * 0.6; drawSnow(ctx, t + 3.7, { amt: 1, speed: 1.6, pan: off }); ctx.restore(); }
  return { smear: -(off - offPrev) * -1 };
};
