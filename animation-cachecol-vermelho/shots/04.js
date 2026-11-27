function whale4(t) {
  const u = clamp((t - 12) / 4.8);
  return { x: lerp(1000, 500, easeOut(u)) - 60 * u, y: lerp(1250, 740, ease(u)), s: lerp(0.8, 0.98, u), rot: 0.55 - 0.12 * u, glow: 1 };
}
SHOT_DRAW[4] = (ctx, t) => {
  const a = clamp((t - 12) / 0.55), off = 1700 * (1 - easeOut(a)), offPrev = 1700 * (1 - easeOut(clamp((t - 12 - 1 / 30) / 0.55)));
  const u = clamp((t - 12) / 4.8);
  const w = whale4(t); w.y -= off;
  drawSky(ctx, t, { warm: 0.15 + 0.2 * u, pan: -off * 1.2, glow: { x: w.x - 100, y: w.y, r: 900, a: 0.35 + 0.3 * sstep(12.2, 13.5, t) } });
  sparkleTrail(ctx, t, (ts) => { const o = whale4(ts); o.y -= off; return whalePoint(o, 540, 0, ts); }, 90, 1.8);
  drawWhale(ctx, t, w);
  // the whale swims out of a bank of cloud: foreground cloud thins away
  ctx.save(); ctx.globalAlpha = 0.9 * (1 - sstep(12.3, 14.8, t));
  ctx.drawImage(SPR.clouds[1], -300 - 40 * (t - 12), -700 - off * 0.9 + 120 * (t - 12));
  ctx.restore();
  drawSnow(ctx, t, { amt: 0.7, pan: -off });
  return { smear: -(off - offPrev) };
};
