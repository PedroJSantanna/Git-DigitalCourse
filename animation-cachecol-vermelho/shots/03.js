SHOT_DRAW[3] = (ctx, t) => {
  const cam = camAt(CAM_A, t), prev = camAt(CAM_A, t - 1 / 30);
  const lit = sstep(10.3, 11.4, t);
  drawWorld(ctx, t, cam, {
    glow: { x: 900, y: 200 + cam.pan * 0.4, r: 700, a: 0.55 * lit },
    boy: { headRot: -0.09 },
    dog: {
      headRot: lerp(-0.1, -0.3, ease(sstep(10.2, 11.3, t))),
      earTwitch: Math.exp(-((t - 9.9) ** 2) * 40) + 0.6 * Math.exp(-((t - 10.6) ** 2) * 30),
      blink: Math.max(0, 1 - Math.abs(t - 9.55) * 9, 1 - Math.abs(t - 11.0) * 9),
    },
  });
  // warm light sweeps across the dog's face from above
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const sx = lerp(-200, 1300, sstep(10.3, 11.7, t));
  softDot(ctx, sx, 500, 700, '#ffd28a', 0.5 * lit);
  ctx.restore();
  drawSnow(ctx, t, { amt: 0.9, pan: cam.pan });
  return { smear: (cam.y - prev.y) * cam.z * -1 };
};
