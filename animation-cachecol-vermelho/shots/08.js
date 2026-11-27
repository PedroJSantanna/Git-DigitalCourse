const TITLE = 'O Cachecol Vermelho';
function constellation(ctx, t) {
  const show = sstep(27.6, 29.2, t);
  if (show <= 0) return;
  const o = { x: 560, y: 430, s: 0.5, rot: 0.08, flip: false };
  const pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, x = -500 + 1000 * u; pts.push([x, -150 * whaleShape(u)]); }
  pts.push([700, -220], [620, 0], [700, 220]);
  for (let i = 10; i >= 0; i--) { const u = i / 10, x = -500 + 1000 * u; pts.push([x, 125 * whaleShape(u)]); }
  const sp = pts.map(([x, y]) => whalePoint(o, x, y, 0));
  const n = Math.floor(show * sp.length);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,230,180,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(sp[i][0], sp[i][1]) : ctx.moveTo(sp[i][0], sp[i][1]); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const tw = 0.6 + 0.4 * Math.sin(t * 5 + i * 1.7);
    softDot(ctx, sp[i][0], sp[i][1], 16, '#ffe2a8', 0.6 * tw);
    ctx.fillStyle = `rgba(255,250,235,${0.9 * tw})`; ctx.fillRect(sp[i][0] - 1.5, sp[i][1] - 1.5, 3, 3);
  }
  ctx.restore();
}
function title(ctx, t) {
  ctx.save();
  ctx.font = 'italic 600 88px Georgia, "Times New Roman", serif';
  ctx.textBaseline = 'alphabetic';
  const total = ctx.measureText(TITLE).width;
  let x = 540 - total / 2;
  for (let i = 0; i < TITLE.length; i++) {
    const ch = TITLE[i], cw = ctx.measureText(ch).width;
    const a = easeOut(clamp((t - 27.9 - i * 0.045) / 0.6));
    if (a > 0) {
      const y = 800 + 50 * (1 - backOut(a)) + 4 * Math.sin(t * 1.5 + i * 0.5);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(40,24,12,0.35)'; ctx.fillText(ch, x + 3, y + 4);
      ctx.fillStyle = '#fff3dc'; ctx.fillText(ch, x, y);
    }
    x += cw;
  }
  // a thin red thread underlines the title
  const lw = easeOut(clamp((t - 28.6) / 0.8));
  ctx.globalAlpha = 1; ctx.strokeStyle = '#c4503f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 40 * lw; i++) { const q = i / 40, px = 540 - 260 + 520 * q, py = 845 + 6 * Math.sin(q * 9 + t * 4); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke();
  ctx.restore();
}
SHOT_DRAW[8] = (ctx, t) => {
  warmWorld(ctx, t);
  constellation(ctx, t);
  title(ctx, t);
  return { warm: true, fade: sstep(29.35, 30.0, t) };
};
