SHOT_DRAW[2] = (ctx, t) => {
  const cam = camAt(CAM_A, t);
  const look = ease(sstep(5.6, 7.6, t));
  drawWorld(ctx, t, cam, {
    boy: { headRot: -0.09 * look },
    dog: { headRot: lerp(0.12, -0.1, ease(sstep(7.2, 8.4, t))), earTwitch: Math.exp(-((t - 6.3) ** 2) * 30), blink: Math.max(0, 1 - Math.abs(t - 5.4) * 9) },
  });
  drawSnow(ctx, t, { amt: 1, pan: cam.pan });
  return {};
};
