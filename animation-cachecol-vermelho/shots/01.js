// Shots 1-3 share one continuous world camera: sky tilt-down, the boy and dog, push into the dog.
const CAM_A = [
  { t: 0.0, x: 215, y: -7200, z: 0.2, pan: 650 },
  { t: 4.4, x: 215, y: -950, z: 0.42, pan: 0 },
  { t: 4.4001, x: 225, y: -570, z: 0.88, pan: 0 },
  { t: 8.3, x: 240, y: -585, z: 0.97, pan: 0, ease: (x) => x },
  { t: 9.4, x: 578, y: -640, z: 2.3, pan: -60 },
  { t: 11.55, x: 588, y: -660, z: 2.45, pan: -80, ease: (x) => x },
  { t: 12.0, x: 588, y: -2600, z: 2.45, pan: -900, ease: easeIn },
];
SHOT_DRAW[1] = (ctx, t) => {
  const pulse = (0.45 + 0.55 * sstep(0.6, 2.0, t)) * (0.6 + 0.4 * Math.sin(t * 2.3) ** 2);
  const cam = camAt(CAM_A, t);
  drawWorld(ctx, t, cam, {
    glow: { x: 760 - 30 * t, y: 520 + cam.pan * 0.5, r: 520, a: 0.6 * pulse },
    boy: { headRot: 0 }, dog: { headRot: 0.1 },
  });
  drawSnow(ctx, t, { amt: 1, pan: cam.pan });
  return {};
};
