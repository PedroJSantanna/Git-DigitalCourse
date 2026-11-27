import React from 'react';
import { clamp, lerp, easeOut, backOut, sstep, spring } from './lib';
import { tiltAt } from './scenes';

const F = '"Inter Display", "Inter", "DejaVu Sans", sans-serif';
const stroke = (w, c = '#070a1c') => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill' });
const abs = (s) => ({ position: 'absolute', ...s });

const CAPS = [
  { t0: 0.25, t1: 3.0, lines: [['E', 'SE', 'A', 'LUA'], ['SUMISSE', 'DE', 'REPENTE?']], hl: ['SUMISSE', 'REPENTE?'] },
  { t0: 3.9, t1: 6.5, lines: [['SEM', 'LUA,', 'AS', 'MARÉS'], ['FICAM', '~70%', 'MENORES']], hl: ['~70%'] },
  { t0: 6.7, t1: 8.7, lines: [['SÓ', 'SOBRA'], ['A', 'FORÇA', 'DO', 'SOL']], hl: ['SOL'] },
  { t0: 9.4, t1: 11.8, lines: [['AS', 'NOITES', 'FICAM'], ['MUITO', 'MAIS', 'ESCURAS']], hl: ['ESCURAS'] },
  { t0: 12.0, t1: 13.8, lines: [['SÓ', 'AS', 'ESTRELAS'], ['ILUMINAM', 'O', 'CHÃO']], hl: ['ESTRELAS'] },
  { t0: 14.3, t1: 17.7, lines: [['O', 'EIXO', 'DA', 'TERRA'], ['PODERIA', 'OSCILAR']], hl: ['OSCILAR'] },
  { t0: 17.9, t1: 20.8, lines: [['E', 'O', 'CLIMA', 'SERIA'], ['UMA', 'MONTANHA-RUSSA']], hl: ['MONTANHA-RUSSA'] },
  { t0: 21.5, t1: 24.6, y: 1440, lines: [['A', 'LUA', 'NÃO', 'É', 'ENFEITE:'], ['ELA', 'ESTABILIZA', 'A', 'TERRA']], hl: ['ESTABILIZA'] },
  { t0: 25.2, t1: 28.4, y: 1290, lines: [['EP.', '2:', 'E', 'SE', 'O'], ['SOL', 'APAGASSE?']], hl: ['SOL', 'APAGASSE?'] },
];
function Captions({ t }) {
  const out = [];
  for (const c of CAPS) {
    if (t < c.t0 || t > c.t1 + 0.25) continue;
    const o = 1 - sstep(c.t1, c.t1 + 0.25, t); let wi = 0;
    out.push(<div key={c.t0} style={abs({ left: 40, right: 40, top: (c.y || 1385) - 60 * c.lines.length, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, opacity: o })}>
      {c.lines.map((ln, li) => <div key={li} style={{ display: 'flex', gap: 22, justifyContent: 'center', flexWrap: 'nowrap' }}>
        {ln.map((w, i) => { const u = clamp((t - (c.t0 + (wi++) * 0.2)) / 0.28), s = 0.6 + 0.4 * backOut(u), big = ln.join(' ').length > 18 ? 70 : 82;
          return <span key={i} style={{ fontFamily: F, fontWeight: 900, fontSize: big, lineHeight: 1.18, color: c.hl.includes(w) ? '#ffd23f' : '#fff', ...stroke(15),
            transform: `translateY(${24 * (1 - easeOut(u))}px) scale(${u > 0 ? s : 0})`, opacity: Math.min(1, u * 3), letterSpacing: 0.5, whiteSpace: 'nowrap', textShadow: '0 6px 24px rgba(0,0,0,0.45)' }}>{w}</span>; })}
      </div>)}
    </div>);
  }
  return <>{out}</>;
}
function Badge({ t }) {
  const a = easeOut(clamp(t / 0.6));
  return (<div style={abs({ left: 60, top: 250 - 20 * (1 - a), opacity: a, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px 12px 14px', borderRadius: 40, background: 'rgba(12,14,34,0.62)', backdropFilter: 'blur(6px)' })}>
    <div style={{ width: 46, height: 46, borderRadius: 23, background: '#ffd23f', color: '#2a1a08', fontFamily: F, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
    <div style={{ fontFamily: F, fontWeight: 900, fontSize: 30, color: '#fff', letterSpacing: 1 }}>E SE…&nbsp; EP. 1</div>
  </div>);
}
const CHAPS = [[3.9, 8.8, '1', 'MARÉS'], [9.4, 13.8, '2', 'NOITES ESCURAS'], [14.3, 20.8, '3', 'O EIXO DA TERRA']];
function Chapter({ t }) {
  return <>{CHAPS.map(([a, b, n, s]) => { if (t < a || t > b + 0.25) return null; const u = backOut(clamp((t - a) / 0.4)), o = Math.min(1, clamp((t - a) / 0.15)) * (1 - sstep(b, b + 0.25, t));
    return (<div key={n} style={abs({ left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', opacity: o })}>
      <div style={{ transform: `scale(${u})`, display: 'flex', alignItems: 'center', gap: 18, padding: '12px 34px 12px 14px', borderRadius: 50, background: 'rgba(10,20,50,0.72)', border: '2px solid rgba(79,209,255,0.35)' }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: '#4fd1ff', color: '#04122a', fontFamily: F, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 44, color: '#fff', letterSpacing: 1 }}>{s}</div>
      </div></div>); })}</>;
}
function Gauge({ t, label, pct, color, t0, t1 }) {
  if (t < t0 || t > t1 + 0.3) return null; const a = clamp((t - t0) / 0.5) * (1 - sstep(t1, t1 + 0.3, t));
  return (<div style={abs({ left: 110, right: 110, top: 1110, opacity: a })}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: F, fontWeight: 900 }}>
      <span style={{ fontSize: 38, color: '#cfe0ff', letterSpacing: 1 }}>{label}</span>{pct !== null && <span style={{ fontSize: 58, color }}>{pct}%</span>}</div>
    <div style={{ marginTop: 14, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}><div style={{ width: `${Math.max(4, pct ?? 0)}%`, height: '100%', borderRadius: 17, background: color, boxShadow: `0 0 24px ${color}` }} /></div>
  </div>);
}
function TideGauge({ t }) { const tb = t - 3.6, sp = clamp(spring(tb - 1.3, 5.5, 0.55)), pct = tb < 1.3 ? 100 : Math.round(lerp(100, 33, sp)); return <Gauge t={t} t0={3.8} t1={8.7} label="FORÇA DA MARÉ" pct={pct} color={pct < 60 ? '#ff8a6b' : '#4fd1ff'} />; }
function LightGauge({ t }) { const lit = 1 - clamp((t - 10.2) / 0.9); return <Gauge t={t} t0={9.4} t1={13.7} label={lit < 0.4 ? 'SÓ LUZ DAS ESTRELAS' : 'LUZ DO LUAR'} pct={Math.round(4 + 96 * lit)} color={lit > 0.4 ? '#cfe0ff' : '#ff8a6b'} />; }
function TiltReadout({ t }) {
  if (t < 14.3 || t > 21.0) return null; const tilt = tiltAt(t), a = clamp((t - 14.3) / 0.5) * (1 - sstep(20.7, 21.0, t)), col = tilt > 50 ? '#ff6b6b' : '#ffd23f';
  return (<div style={abs({ left: 0, right: 0, top: 1080, textAlign: 'center', opacity: a, fontFamily: F, fontWeight: 900 })}>
    <div style={{ fontSize: 40, color: '#cfe0ff', letterSpacing: 1 }}>INCLINAÇÃO DO EIXO</div>
    <div style={{ fontSize: 104, color: col, ...stroke(10), lineHeight: 1.05 }}>{tilt.toFixed(1).replace('.', ',')}°</div>
  </div>);
}
function Disclaimer({ t }) { if (t < 17.9 || t > 20.9) return null; const a = easeOut(clamp((t - 17.9) / 0.4)) * (1 - sstep(20.6, 20.9, t));
  return <div style={abs({ left: 0, right: 0, top: 1238, textAlign: 'center', opacity: a, fontFamily: F, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.85)' })}>(ao longo de milhões de anos)</div>; }
function Checklist({ t }) {
  const items = ['MARÉS EQUILIBRADAS', 'NOITES COM LUAR', 'CLIMA ESTÁVEL'];
  if (t < 22.3 || t > 25.2) return null;
  return <>{items.map((s, i) => { const u = clamp((t - (22.4 + i * 0.6)) / 0.4); if (u <= 0) return null; const b = backOut(u);
    return (<div key={i} style={abs({ left: 0, right: 0, top: 1000 + i * 92, display: 'flex', justifyContent: 'center', opacity: Math.min(1, u * 3) * (1 - sstep(24.9, 25.2, t)) })}>
      <div style={{ transform: `scale(${b})`, width: 660, height: 76, borderRadius: 38, background: 'rgba(10,20,50,0.72)', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 26, boxSizing: 'border-box' }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: '#35d07f', color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F }}>✓</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 38, color: '#fff', letterSpacing: 0.5 }}>{s}</div></div></div>); })}</>;
}
function NextEp({ t }) { if (t < 25.0) return null; const a = clamp((t - 25.0) / 0.5) * (1 - sstep(28.3, 28.6, t));
  return <div style={abs({ left: 0, right: 0, top: 1090, textAlign: 'center', opacity: a, fontFamily: F, fontWeight: 900, fontSize: 42, color: '#ffd23f', letterSpacing: 2 })}>PRÓXIMO EPISÓDIO</div>; }
function CTA({ t }) { const u = easeOut(clamp((t - 26.2) / 0.5)); if (u <= 0) return null; const p = 1 + 0.04 * Math.sin(t * 6);
  return (<div style={abs({ left: 0, right: 0, top: 1384 + 30 * (1 - u), display: 'flex', justifyContent: 'center', opacity: u * (1 - sstep(28.2, 28.6, t)) })}>
    <div style={{ transform: `scale(${p})`, padding: '20px 60px', borderRadius: 50, background: '#ff3b30', fontFamily: F, fontWeight: 900, fontSize: 38, color: '#fff', boxShadow: '0 10px 40px rgba(255,59,48,0.45)' }}>SEGUIR&nbsp; @seucanal</div></div>); }
function SunTag({ t }) { if (t < 3.8 || t > 8.9) return null; const a = clamp((t - 3.8) / 0.5) * (1 - sstep(8.6, 8.9, t));
  return <div style={abs({ right: 36, top: 690, opacity: a, fontFamily: F, fontWeight: 900, fontSize: 40, color: '#ffd23f', ...stroke(8) })}>SOL →</div>; }
export function Overlay({ t }) {
  return (<div style={abs({ inset: 0 })}>
    <div style={abs({ left: 0, right: 0, top: 1180, height: 420, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.5))' })} />
    <Badge t={t} /><Chapter t={t} /><SunTag t={t} /><TideGauge t={t} /><LightGauge t={t} /><TiltReadout t={t} /><Disclaimer t={t} /><Checklist t={t} /><NextEp t={t} /><Captions t={t} /><CTA t={t} />
  </div>);
}
