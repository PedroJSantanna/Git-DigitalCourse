// sprites.js: the boy, the dog and the textures, painted once into offscreen canvases.
const SPR = {};

function makeSprite(x0, y0, x1, y1, res, fn) {
  const c = mkCanvas((x1 - x0) * res, (y1 - y0) * res);
  const g = c.getContext('2d');
  g.setTransform(res, 0, 0, res, -x0 * res, -y0 * res);
  fn(g);
  return { c, x0, y0, w: x1 - x0, h: y1 - y0 };
}
function drawSprite(ctx, s, x = 0, y = 0) { ctx.drawImage(s.c, x + s.x0, y + s.y0, s.w, s.h); }

// Rim-lit silhouette version of a sprite (for the backlit shot under the whale).
function silhouette(s, dark, rim, dx, dy) {
  const c = mkCanvas(s.c.width, s.c.height), g = c.getContext('2d');
  const k = s.c.width / s.w;
  g.drawImage(s.c, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = rim; g.fillRect(0, 0, c.width, c.height);
  const d = mkCanvas(s.c.width, s.c.height), h = d.getContext('2d');
  h.drawImage(s.c, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = dark; h.fillRect(0, 0, d.width, d.height);
  g.globalCompositeOperation = 'source-atop'; g.drawImage(d, dx * k, dy * k);
  return { c, x0: s.x0, y0: s.y0, w: s.w, h: s.h };
}

function buildBoy() {
  const L = { lightDir: [0.55, 0.83] };
  SPR.boyBody = makeSprite(-280, -915, 280, 20, 2, (g) => {
    // neck
    paint(g, [[-30, -905], [30, -905], [34, -830], [-34, -830]], { base: PAL.skin, light: PAL.skinL, dark: PAL.skinD, seed: 11, strokes: 10, rough: 2 });
    // shirt sleeves (behind vest)
    const sh = { base: '#d8ccb0', light: '#f3ead6', dark: '#8f8268', strokes: 70, len: 26, width: 7, flecks: 40, rough: 7 };
    paint(g, [[-140, -838], [-188, -800], [-205, -700], [-200, -640], [-140, -638], [-128, -760]], { ...sh, seed: 12 });
    paint(g, [[140, -838], [188, -800], [205, -700], [200, -640], [140, -638], [128, -760]], { ...sh, seed: 13 });
    // forearms and hands
    const sk = { base: PAL.skin, light: PAL.skinL, dark: PAL.skinD, strokes: 25, len: 18, width: 5, rough: 3 };
    paint(g, [[-195, -650], [-145, -650], [-140, -570], [-148, -528], [-186, -530], [-198, -580]], { ...sk, seed: 14 });
    paint(g, [[195, -650], [145, -650], [140, -570], [148, -528], [186, -530], [198, -580]], { ...sk, seed: 15 });
    paint(g, [[-190, -545], [-145, -548], [-138, -505], [-160, -478], [-188, -490]], { ...sk, seed: 16 });
    paint(g, [[190, -545], [145, -548], [138, -505], [160, -478], [188, -490]], { ...sk, seed: 17 });
    // rolled cuffs
    paint(g, [[-212, -680], [-138, -680], [-134, -640], [-205, -632]], { ...sh, seed: 18, strokes: 30 });
    paint(g, [[212, -680], [138, -680], [134, -640], [205, -632]], { ...sh, seed: 19, strokes: 30 });
    // trousers
    const pt = { base: '#857d6a', light: '#bdb399', dark: '#4b463b', strokes: 120, len: 40, width: 9, angle: 1.45, flecks: 70, rough: 8 };
    paint(g, [[-118, -575], [-8, -575], [-6, -420], [-28, -300], [-38, -205], [-132, -205], [-148, -320], [-142, -480]], { ...pt, seed: 21 });
    paint(g, [[4, -575], [118, -575], [138, -470], [142, -330], [128, -210], [28, -205], [18, -310], [8, -420]], { ...pt, seed: 22 });
    g.strokeStyle = rgba('#3a362d', 0.5); g.lineWidth = 4; g.lineCap = 'round';
    for (const [x, y, s] of [[-90, -330, 1], [-70, -300, 1], [80, -340, -1], [60, -305, -1], [-100, -250, 1], [90, -250, -1]]) {
      g.beginPath(); g.moveTo(x - 30 * s, y - 10); g.quadraticCurveTo(x, y + 12, x + 32 * s, y - 4); g.stroke();
    }
    // boots with folded cuffs
    const bt = { base: '#6b4a2e', light: '#a88158', dark: '#2f2014', strokes: 70, len: 24, width: 8, flecks: 30, rough: 6 };
    paint(g, [[-132, -215], [-34, -215], [-28, -80], [-12, -20], [-30, 4], [-110, 8], [-158, -8], [-150, -60], [-130, -90]], { ...bt, seed: 23 });
    paint(g, [[28, -212], [128, -212], [132, -90], [150, -60], [160, -8], [118, 8], [36, 4], [20, -22], [30, -80]], { ...bt, seed: 24 });
    paint(g, [[-150, -250], [-24, -252], [-20, -196], [-148, -190]], { ...bt, base: '#7d5a38', seed: 25, strokes: 40 });
    paint(g, [[20, -250], [146, -248], [150, -192], [24, -194]], { ...bt, base: '#7d5a38', seed: 26, strokes: 40 });
    g.fillStyle = rgba('#d9cbb0', 0.35); g.fillRect(-150, -6, 140, 6); g.fillRect(24, -6, 140, 6);
    // shirt torso and hem
    paint(g, [[-140, -840], [140, -840], [150, -700], [160, -540], [120, -515], [40, -530], [-40, -512], [-130, -525], [-158, -545], [-150, -700]], { ...sh, seed: 27, strokes: 90 });
    // vest panels
    const vs = { base: '#7b5433', light: '#b0804f', dark: '#33220f', strokes: 110, len: 30, width: 8, flecks: 50, rough: 8, angle: 1.3 };
    paint(g, [[-138, -838], [-42, -812], [-20, -700], [-14, -575], [-142, -588], [-156, -700]], { ...vs, seed: 28 });
    paint(g, [[138, -838], [42, -812], [20, -700], [14, -575], [142, -588], [156, -700]], { ...vs, seed: 29 });
    for (let i = 0; i < 5; i++) { // buttons
      softDot(g, -22, -770 + i * 40, 7, '#2a1a0c', 0.9); softDot(g, -24, -772 + i * 40, 3, '#d8b080', 0.8);
    }
    // bag strap (right shoulder to left hip)
    paint(g, [[108, -842], [138, -828], [-120, -470], [-152, -488]], { base: '#9a7040', light: '#d2a868', dark: '#4a3218', seed: 30, strokes: 40, len: 30, width: 6, angle: 2.2, rough: 3 });
    // satchel
    const bg = { base: '#a8823f', light: '#dcb468', dark: '#563c18', strokes: 120, len: 26, width: 8, flecks: 40, rough: 7 };
    paint(g, [[-268, -545], [-118, -560], [-104, -470], [-112, -380], [-250, -368], [-270, -450]], { ...bg, seed: 31 });
    paint(g, [[-272, -548], [-114, -563], [-106, -505], [-160, -478], [-262, -488]], { ...bg, base: '#b58e49', seed: 32, strokes: 70 });
    paint(g, [[-200, -498], [-178, -500], [-176, -470], [-198, -468]], { base: '#5a3c18', light: '#c09a58', dark: '#2a1a0a', seed: 33, strokes: 6, rough: 2 });
  });

  // Head: pivot (0,0) is the base of the neck; the face looks up and to the right like the reference.
  SPR.boyHead = makeSprite(-150, -300, 150, 20, 3, (g) => {
    // back hair mass
    const hairO = paint(g, [[-118, -95], [-128, -170], [-90, -240], [-10, -275], [80, -255], [128, -190], [120, -110], [70, -150], [-70, -150]], { base: '#6e4526', light: '#b07a42', dark: '#2e1a0c', seed: 41, strokes: 120, len: 34, width: 6, angle: -1.2, rough: 14 });
    furEdge(g, hairO, { col: '#6a4222', light: '#b8834a', len: 30, w: 9, seed: 42, lightChance: 0.3, dir: [-1, -0.3], dirMix: 0.35 });
    // ear
    paint(g, [[-104, -130], [-88, -150], [-80, -100], [-96, -82]], { base: PAL.skin, light: PAL.skinL, dark: PAL.skinD, seed: 43, strokes: 6, rough: 2 });
    // face
    const face = [[-86, -150], [-40, -200], [30, -205], [86, -160], [92, -100], [70, -42], [25, -12], [-25, -16], [-70, -48], [-90, -100]];
    paint(g, face, { base: PAL.skin, light: PAL.skinL, dark: '#b9785e', seed: 44, strokes: 60, len: 16, width: 6, rough: 3, lightDir: [0.35, 0.94], shade: 0.5 });
    softDot(g, -48, -78, 30, '#e07c6a', 0.4); softDot(g, 55, -82, 26, '#e07c6a', 0.35);
    // freckles
    const R = rng(45);
    for (let i = 0; i < 18; i++) { g.fillStyle = rgba('#9a5a3c', 0.35 + R() * 0.3); g.beginPath(); g.arc((R() < 0.5 ? -48 : 50) + (R() - 0.5) * 40, -90 + (R() - 0.5) * 22, 1.4 + R() * 1.4, 0, TAU); g.fill(); }
    // eyes looking up
    for (const [ex, s] of [[-36, 1], [38, 1]]) {
      g.fillStyle = rgba('#f6ecdc', 0.95); g.beginPath(); g.ellipse(ex, -122, 16, 9, 0, 0, TAU); g.fill();
      g.fillStyle = '#4a2e1c'; g.beginPath(); g.ellipse(ex + 3, -127, 8.5, 8, 0, 0, TAU); g.fill();
      g.fillStyle = '#140c08'; g.beginPath(); g.arc(ex + 3, -128, 4, 0, TAU); g.fill();
      g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(ex + 6, -131, 2.3, 0, TAU); g.fill();
      g.strokeStyle = '#3a2214'; g.lineWidth = 3.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - 17, -121); g.quadraticCurveTo(ex, -136, ex + 17, -124); g.stroke();
      g.strokeStyle = rgba('#7a4a2a', 0.8); g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(ex - 18, -150); g.quadraticCurveTo(ex, -160, ex + 18, -152); g.stroke();
    }
    // nose and smile
    g.strokeStyle = rgba('#a0604a', 0.8); g.lineWidth = 3;
    g.beginPath(); g.moveTo(6, -112); g.quadraticCurveTo(14, -88, 2, -84); g.stroke();
    softDot(g, 8, -86, 10, '#c47a62', 0.35);
    g.strokeStyle = '#8a3e30'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(-14, -56); g.quadraticCurveTo(6, -46, 24, -58); g.stroke();
    softDot(g, 6, -46, 10, '#d07a66', 0.3);
    // fringe tufts over the forehead
    const fr = paint(g, [[-92, -150], [-70, -210], [0, -232], [70, -215], [96, -160], [60, -175], [30, -150], [0, -180], [-30, -160], [-60, -178]], { base: '#7a4c28', light: '#c48e52', dark: '#33200f', seed: 46, strokes: 80, len: 30, width: 5, angle: 1.9, rough: 12 });
    furEdge(g, fr, { col: '#7a4c28', light: '#d49a5a', len: 26, w: 8, seed: 47, lightChance: 0.35, dir: [-0.4, 1], dirMix: 0.55 });
  });
}

function buildDog() {
  // Dog local: paws at y = 0, facing right.
  SPR.dogBody = makeSprite(-300, -620, 260, 30, 2, (g) => {
    const blk = { base: PAL.dog, light: '#5a5a60', dark: '#08080a', strokes: 160, len: 34, width: 6, angle: 1.8, flecks: 30, fleckCol: '#c8c2b6', rough: 12 };
    const wht = { base: PAL.white, light: '#fffaf0', dark: '#8c8880', strokes: 130, len: 30, width: 6, angle: 1.7, flecks: 20, rough: 12 };
    // haunch and body
    const body = paint(g, [[60, -585], [-40, -500], [-150, -390], [-230, -250], [-250, -110], [-215, -10], [-100, 6], [70, 4], [150, -150], [175, -330], [165, -480], [120, -560]], { ...blk, seed: 51 });
    furEdge(g, body, { col: PAL.dog, light: '#3c3c42', len: 26, w: 10, seed: 52, every: 1, lightChance: 0.1, dir: [-0.5, 0.8], skip: (p) => p[1] > -20 });
    // white socks on the hind leg
    paint(g, [[-150, -40], [-60, -50], [-30, 0], [-160, 6]], { ...wht, seed: 53, strokes: 40 });
    // white chest ruff
    const ruff = paint(g, [[90, -560], [175, -500], [196, -380], [172, -240], [128, -150], [86, -250], [62, -420]], { ...wht, seed: 54 });
    furEdge(g, ruff, { col: PAL.white, light: '#ffffff', len: 26, w: 10, seed: 55, lightChance: 0.15, dir: [0.2, 1], skip: (p) => p[0] < 90 });
    // front legs
    paint(g, [[52, -270], [98, -272], [104, -50], [118, -4], [50, 4], [58, -50]], { ...wht, seed: 56, strokes: 60, angle: 1.57 });
    paint(g, [[112, -250], [160, -262], [160, -50], [188, -4], [116, 4], [118, -50]], { ...wht, seed: 57, strokes: 60, angle: 1.57 });
    g.strokeStyle = rgba('#6b665c', 0.6); g.lineWidth = 2;
    for (const x of [62, 76, 90, 128, 144, 160, 172]) { g.beginPath(); g.moveTo(x, -16); g.lineTo(x + 2, 2); g.stroke(); }
  });

  // Head: pivot (0,0) at the neck; snout to the right and a little up.
  SPR.dogHead = makeSprite(-130, -330, 260, 60, 4, (g) => {
    const blk = { base: PAL.dog, light: '#5d5d64', dark: '#060608', strokes: 120, len: 22, width: 5, angle: 0.4, flecks: 20, fleckCol: '#c8c2b6', rough: 8 };
    const wht = { base: PAL.white, light: '#fffaf0', dark: '#8c8880', strokes: 90, len: 18, width: 5, angle: 0.2, rough: 6 };
    const skull = paint(g, [[-90, -40], [-88, -165], [-30, -240], [50, -250], [112, -218], [150, -202], [198, -194], [214, -172], [206, -134], [160, -108], [112, -72], [60, 0], [-40, 30]], { ...blk, seed: 61 });
    furEdge(g, skull, { col: PAL.dog, light: '#3a3a40', len: 18, w: 9, seed: 62, lightChance: 0.08, dir: [-0.6, 0.6], skip: (p) => p[0] > 110 });
    // white blaze and muzzle
    paint(g, [[38, -246], [62, -246], [92, -206], [140, -190], [196, -186], [210, -150], [196, -126], [150, -106], [112, -122], [74, -176], [46, -210]], { ...wht, seed: 63 });
    // cheek ruff (white) below the jaw
    const chk = paint(g, [[70, -112], [140, -100], [116, -36], [60, 20], [20, -20], [34, -80]], { ...wht, seed: 64, strokes: 70 });
    furEdge(g, chk, { col: PAL.white, light: '#ffffff', len: 20, w: 9, seed: 65, lightChance: 0.15, dir: [0, 1], dirMix: 0.6 });
    // nose, mouth
    paint(g, [[188, -196], [214, -192], [220, -170], [204, -158], [186, -172]], { base: '#151214', light: '#5a5458', dark: '#000', seed: 66, strokes: 10, rough: 2 });
    softDot(g, 204, -186, 5, '#cfc8c0', 0.7);
    g.strokeStyle = '#2a2224'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(204, -150); g.quadraticCurveTo(185, -122, 145, -114); g.stroke();
    // eye socket (the eye itself is drawn live so it can blink)
    softDot(g, 100, -172, 26, '#000000', 0.5);
  });
}

function buildTextures() {
  // Paper grain (multiplied over everything).
  const P = mkCanvas(540, 960), pg = P.getContext('2d');
  const id = pg.createImageData(540, 960), R = rng(71);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = 205 + R() * 50;
    id.data[i] = v; id.data[i + 1] = v * 0.97; id.data[i + 2] = v * 0.9; id.data[i + 3] = 255;
  }
  pg.putImageData(id, 0, 0);
  SPR.paper = P;

  // Salt spatter: light flecks like the spray in the painting.
  const S = mkCanvas(1300, 2300), sg = S.getContext('2d'), R2 = rng(72);
  for (let i = 0; i < 5200; i++) {
    const x = R2() * 1300, y = R2() * 2300, s = Math.pow(R2(), 3) * 7 + 0.6;
    sg.fillStyle = rgba(R2() < 0.8 ? '#f3e8d2' : '#c9cfd2', 0.15 + R2() * 0.5);
    sg.beginPath(); sg.ellipse(x, y, s, s * (0.5 + R2() * 0.6), R2() * 3, 0, TAU); sg.fill();
  }
  SPR.spatter = S;

  // Painted cloud layers: long diagonal brush sweeps in slate and mist.
  SPR.clouds = [0, 1, 2].map((k) => {
    const C = mkCanvas(1700, 2900), cg = C.getContext('2d'), R3 = rng(80 + k);
    cg.lineCap = 'round';
    cg.filter = 'blur(14px)';
    for (let i = 0; i < 90; i++) {
      const x = R3() * 1700, y = R3() * 2900, a = -1.15 + (R3() - 0.5) * 0.5, l = 300 + R3() * 700;
      cg.strokeStyle = rgba([PAL.deep, PAL.slate, PAL.mist, '#7c8790', '#c4c6c0'][Math.floor(R3() * 5)], 0.1 + R3() * 0.22 + k * 0.03);
      cg.lineWidth = 60 + R3() * 160;
      cg.beginPath(); cg.moveTo(x, y); cg.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 60, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); cg.stroke();
    }
    cg.filter = 'none';
    for (let i = 0; i < 700; i++) { // dry brush on top
      const x = R3() * 1700, y = R3() * 2900, a = -1.15 + (R3() - 0.5) * 0.4, l = 60 + R3() * 220;
      cg.strokeStyle = rgba([PAL.slate, PAL.mist, '#d8d6cc', PAL.deep][Math.floor(R3() * 4)], 0.05 + R3() * 0.12);
      cg.lineWidth = 3 + R3() * 14;
      cg.beginPath(); cg.moveTo(x, y); cg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); cg.stroke();
    }
    return C;
  });

  // Soft snowflake sprite.
  const F = mkCanvas(64, 64), fg = F.getContext('2d');
  const gr = fg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,250,240,1)'); gr.addColorStop(0.35, 'rgba(255,250,240,0.6)'); gr.addColorStop(1, 'rgba(255,250,240,0)');
  fg.fillStyle = gr; fg.fillRect(0, 0, 64, 64);
  SPR.flake = F;
}

function buildAll() {
  buildTextures(); buildBoy(); buildDog();
  SPR.boyBodySil = silhouette(SPR.boyBody, '#1c2026', '#ffe2a8', 0, 10);
  SPR.boyHeadSil = silhouette(SPR.boyHead, '#1c2026', '#ffe2a8', 0, 8);
  SPR.dogBodySil = silhouette(SPR.dogBody, '#16181c', '#ffe2a8', 0, 10);
  SPR.dogHeadSil = silhouette(SPR.dogHead, '#16181c', '#ffe2a8', 0, 8);
}
