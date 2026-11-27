const T_CATCH = 23.2;
function whale6(t) {
  const u = clamp((t - 21.3) / 2.1);
  return { x: lerp(-650, 470, easeOut(u)) + 70 * Math.max(0, t - 23.4), y: 640 + 22 * Math.sin(t * 1.3), s: 1.15, rot: -0.16, flip: true, glow: 1.1 + 0.6 * sstep(23, 23.6, t) };
}
function scarfFree6(t) {
  const v = t - 21.2;
  return [540 + 120 * Math.sin(v * 1.3), lerp(1650, 980, easeOut(clamp(v / 1.6)))];
}
SHOT_DRAW[6] = (ctx, t) => {
  const a = clamp((t - 21.2) / 0.5), off = 1500 * (1 - easeOut(a)), offPrev = 1500 * (1 - easeOut(clamp((t - 21.2 - 1 / 30) / 0.5)));
  const w = whale6(t); w.y -= off;
  drawSky(ctx, t, { warm: 0.5 + 0.2 * sstep(23, 24.5, t), pan: -off, glow: { x: w.x, y: w.y, r: 950, a: 0.45 } });
  sparkleTrail(ctx, t, (ts) => { const o = whale6(ts); o.y -= off; return whalePoint(o, 540, 0, ts); }, 90, 1.8, 406);
  drawWhale(ctx, t, w);
  // the scarf flies up, then the whale takes it in its mouth and it turns to light
  const mouth = whalePoint(w, -470, 40, t);
  let p = scarfFree6(t); p[1] -= off;
  const k = ease(sstep(22.5, T_CATCH, t));
  p = [lerp(p[0], mouth[0], k), lerp(p[1], mouth[1], k)];
  const v = t - 21.2;
  const ang = lerp(Math.PI / 2 + 0.8 * Math.sin(v * 1.7) + 0.5 * v, Math.PI + 0.1, k);
  const gold = sstep(23.0, 23.8, t);
  const pal = { colD: mix('#5e1c18', '#d08a3a', gold), colM: mix('#a8413a', '#ffd690', gold), colL: mix('#e07a64', '#fff6e0', gold) };
  drawRibbon(ctx, ribbonCL(t, p[0], p[1], ang, 540, lerp(64, 36, k), 0), t, { ...pal, w0: 92, w1: 58, phase: 0, seed: 7, glow: 0.3 + 1.2 * gold });
  if (t > T_CATCH) { // burst of light
    const R = rng(601), age = t - T_CATCH;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    softDot(ctx, mouth[0], mouth[1], 300 * easeOut(clamp(age / 0.5)), '#fff0c8', 0.6 * Math.exp(-age * 2));
    for (let i = 0; i < 70; i++) {
      const an = R() * TAU, sp = 200 + R() * 700, d = sp * (1 - Math.exp(-age * 2.2)) / 2.2;
      const x = mouth[0] + Math.cos(an) * d, y = mouth[1] + Math.sin(an) * d + 40 * age * age;
      softDot(ctx, x, y, 8 + R() * 14, '#ffe6a8', Math.max(0, 1 - age / 1.6) * 0.8);
    }
    ctx.restore();
  }
  drawSnow(ctx, t, { amt: 0.6, pan: -off, warm: sstep(23.4, 24.4, t) > 0.5 ? 1 : 0 });
  return { smear: -(off - offPrev) };
};
