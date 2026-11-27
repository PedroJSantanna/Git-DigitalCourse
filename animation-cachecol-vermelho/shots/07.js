// Shots 7-8 share a slow pull-back on the hill after the storm.
const CAM_B = [
  { t: 25.0, x: 215, y: -600, z: 0.98, pan: 0 },
  { t: 30.0, x: 215, y: -1700, z: 0.33, pan: 300 },
];
function warmWorld(ctx, t) {
  const cam = camAt(CAM_B, t);
  drawWorld(ctx, t, cam, {
    warm: 1, spray: 0.4,
    boy: { scarf: false, headRot: -0.1 },
    dog: { headRot: -0.2, wag: 1, blink: Math.max(0, 1 - Math.abs(t - 26.2) * 9), earTwitch: 0.3 * Math.sin(t * 2) },
  });
  // golden threads of the scarf drift down like snow
  sparkleTrail(ctx, t, (ts) => [540 + 380 * Math.sin(ts * 0.7), -60 + 0 * ts], 70, 4.5, 701, '#ffd890');
  drawSnow(ctx, t, { amt: 0.7, warm: 1, speed: 0.3, pan: cam.pan });
  return cam;
}
SHOT_DRAW[7] = (ctx, t) => { warmWorld(ctx, t); return { warm: true }; };
