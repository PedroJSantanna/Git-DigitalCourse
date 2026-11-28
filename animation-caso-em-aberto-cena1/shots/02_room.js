// Room: wall, lamp, table, suitcase, cup, steam, dust, foreground chair. World coords.
const TABLE_Y = 1180;
const Rr = rng(23);
const GRAIN_LINES = Array.from({ length: 40 }, () => ({ y: TABLE_Y + 20 + Rr() * 760, a: Rr() * 6.28, f: 0.004 + Rr() * 0.01, k: 2 + Rr() * 8, o: 0.05 + Rr() * 0.12 }));
const MOTES = Array.from({ length: 60 }, () => ({ x: 560 + Rr() * 440, y: 380 + Rr() * 820, r: 1 + Rr() * 2.5, p: Rr() * 6.28, s: 0.2 + Rr() * 0.6 }));
const LAMP = { x: 850, top: -400, len: 760 };

function lampPos(t) {
  const a = 0.035 * Math.sin(t * 1.1) + 0.012 * Math.sin(t * 2.3);
  return { x: LAMP.x + Math.sin(a) * LAMP.len, y: LAMP.top + Math.cos(a) * LAMP.len, a };
}

function drawWall(ctx, t) {
  const fl = flash(t);
  const g = ctx.createLinearGradient(0, -400, 0, TABLE_Y);
  g.addColorStop(0, '#0b1222'); g.addColorStop(0.6, '#16192a'); g.addColorStop(1, '#2a1f1f');
  ctx.fillStyle = g; ctx.fillRect(-400, -500, 1880, TABLE_Y + 520);
  // wainscot panel lines
  ctx.strokeStyle = 'rgba(255,200,150,0.05)'; ctx.lineWidth = 4;
  for (let x = -300; x < 1400; x += 180) { ctx.beginPath(); ctx.moveTo(x, 1010); ctx.lineTo(x, TABLE_Y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-400, 1000, 1880, 10);
  // cold window light spilling onto the wall + lightning
  glow(ctx, 540, 640, 760, '90,130,200', 0.10 + 0.35 * fl);
  // warm lamp spill on the wall
  const L = lampPos(t);
  glow(ctx, L.x, L.y + 220, 620, '240,150,70', 0.30 + 0.02 * Math.sin(t * 7));
}

function drawLamp(ctx, t) {
  const L = lampPos(t);
  ctx.strokeStyle = '#0a0a0c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(LAMP.x, LAMP.top); ctx.lineTo(L.x, L.y - 40); ctx.stroke();
  ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(-L.a);
  // shade
  const sg = ctx.createLinearGradient(-90, 0, 90, 0);
  sg.addColorStop(0, '#1e1a16'); sg.addColorStop(0.7, '#3c2c1c'); sg.addColorStop(1, '#6a4a2a');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.moveTo(-26, -44); ctx.lineTo(26, -44); ctx.lineTo(96, 40); ctx.lineTo(-96, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.ellipse(0, 40, 96, 14, 0, 0, 6.283); ctx.fill();
  ctx.restore();
  // light cone down to the table
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createLinearGradient(0, L.y, 0, TABLE_Y);
  cg.addColorStop(0, 'rgba(255,190,110,0.22)'); cg.addColorStop(1, 'rgba(255,170,90,0.02)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(L.x - 90, L.y + 40); ctx.lineTo(L.x + 90, L.y + 40);
  ctx.lineTo(L.x + 220, TABLE_Y); ctx.lineTo(L.x - 380, TABLE_Y); ctx.closePath(); ctx.fill();
  glow(ctx, L.x, L.y + 44, 200, '255,210,140', 0.7);
  // dust motes in the cone
  for (const m of MOTES) {
    const x = m.x + 30 * Math.sin(t * m.s + m.p), y = m.y + ((-14 * t * m.s) % 60) + 20 * Math.cos(t * 0.7 + m.p);
    ctx.fillStyle = `rgba(255,220,170,${0.25 + 0.25 * Math.sin(t * 2 + m.p)})`;
    ctx.beginPath(); ctx.arc(x, y, m.r, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}

function drawTable(ctx, t) {
  const L = lampPos(t);
  const g = ctx.createLinearGradient(0, TABLE_Y, 0, 1920);
  g.addColorStop(0, '#6a4428'); g.addColorStop(0.35, '#4a2f1b'); g.addColorStop(1, '#22160d');
  ctx.fillStyle = g; ctx.fillRect(-400, TABLE_Y, 1880, 1300);
  for (const l of GRAIN_LINES) {
    ctx.strokeStyle = `rgba(20,10,4,${l.o})`; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -400; x <= 1480; x += 40) { const y = l.y + l.k * Math.sin(x * l.f + l.a); x === -400 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // warm pool of light
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.translate(L.x - 220, TABLE_Y + 70); ctx.scale(1, 0.3);
  glow(ctx, 0, 0, 640, '255,150,60', 0.32);
  ctx.restore();
  // table edge highlight
  ctx.fillStyle = '#9a6a3e'; ctx.fillRect(-400, TABLE_Y, 1880, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-400, TABLE_Y + 5, 1880, 6);
}

function drawSuitcase(ctx, t) {
  const x = 260, y = 915, w = 560, h = 265;
  // contact shadow
  ctx.save(); ctx.translate(x + w / 2 - 30, TABLE_Y + 4); ctx.scale(1, 0.14);
  glow(ctx, 0, 0, 380, '0,0,0', 0.75); ctx.restore();
  // handle
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 20; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 6, 120, 76, 0, Math.PI, 2 * Math.PI); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,160,80,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 6, 130, 84, 0, Math.PI * 1.55, 2 * Math.PI); ctx.stroke();
  // body
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#0c0c0e'); bg.addColorStop(0.6, '#18181c'); bg.addColorStop(1, '#2a2220');
  ctx.fillStyle = bg; rrect(ctx, x, y, w, h, 26); ctx.fill();
  // top bevel + seam
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; rrect(ctx, x + 10, y + 8, w - 20, 26, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 12, y + 48); ctx.lineTo(x + w - 12, y + 48); ctx.stroke();
  // rim light on right edge from the lamp, flickering slightly
  const rim = ctx.createLinearGradient(x + w - 70, 0, x + w, 0);
  rim.addColorStop(0, 'rgba(240,150,70,0)'); rim.addColorStop(1, `rgba(250,170,90,${0.55 + 0.05 * Math.sin(t * 7)})`);
  ctx.fillStyle = rim; rrect(ctx, x, y, w, h, 26); ctx.fill();
  // cold window reflection on its top, with lightning
  ctx.fillStyle = `rgba(140,170,220,${0.06 + 0.4 * flash(t)})`; rrect(ctx, x + 20, y + 12, w * 0.5, 18, 9); ctx.fill();
  // rain reflections drifting on the shell
  for (let i = 0; i < 7; i++) {
    const yy = y + 60 + ((i * 23 + t * 40) % 130);
    ctx.strokeStyle = 'rgba(140,170,220,0.06)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 40 + i * 50, yy); ctx.lineTo(x + 36 + i * 50, yy + 22); ctx.stroke();
  }
  // gold latches + glint
  for (const lx of [x + 120, x + w - 180]) {
    const lg = ctx.createLinearGradient(lx, y + 40, lx, y + 74);
    lg.addColorStop(0, '#e8cf8a'); lg.addColorStop(0.5, '#b89a5a'); lg.addColorStop(1, '#6a5430');
    ctx.fillStyle = lg; rrect(ctx, lx, y + 38, 60, 34, 6); ctx.fill();
    ctx.fillStyle = '#3a2c18'; ctx.fillRect(lx + 24, y + 50, 12, 12);
  }
  const gl = t - GLINT;
  if (gl > -0.2 && gl < 0.8) {
    const gx = x + w - 150, gy = y + 52, a = Math.sin(clamp((gl + 0.2) / 1.0) * Math.PI);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, gx, gy, 90, '255,230,170', 0.8 * a);
    ctx.strokeStyle = `rgba(255,245,210,${a})`; ctx.lineWidth = 3;
    const s = 70 * a;
    ctx.beginPath(); ctx.moveTo(gx - s, gy); ctx.lineTo(gx + s, gy); ctx.moveTo(gx, gy - s * 0.7); ctx.lineTo(gx, gy + s * 0.7); ctx.stroke();
    ctx.restore();
  }
}

function drawCup(ctx, t) {
  const cx = 950, cy = TABLE_Y;
  ctx.save(); ctx.translate(cx, cy + 4); ctx.scale(1, 0.18); glow(ctx, 0, 0, 120, '0,0,0', 0.6); ctx.restore();
  ctx.fillStyle = '#d8d0c4'; ctx.beginPath(); ctx.ellipse(cx, cy - 4, 92, 16, 0, 0, 6.283); ctx.fill(); // saucer
  const cg = ctx.createLinearGradient(cx - 50, 0, cx + 50, 0);
  cg.addColorStop(0, '#8a8278'); cg.addColorStop(0.6, '#e8e0d4'); cg.addColorStop(1, '#ffd8a8');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(cx - 50, cy - 90); ctx.lineTo(cx + 50, cy - 90); ctx.lineTo(cx + 40, cy - 12); ctx.lineTo(cx - 40, cy - 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8c0b4'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx - 56, cy - 56, 20, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#2a170c'; ctx.beginPath(); ctx.ellipse(cx, cy - 90, 50, 9, 0, 0, 6.283); ctx.fill();
  // steam: closed-form wisps
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, yy = cy - 100 - u * 220;
      const xx = cx - 18 + k * 18 + 22 * u * Math.sin(u * 7 - t * 2.2 + k * 2);
      i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.strokeStyle = `rgba(230,220,210,${0.10 + 0.03 * Math.sin(t * 3 + k)})`; ctx.lineWidth = 9 - k * 2; ctx.stroke();
  }
}

