import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, useCurrentFrame, staticFile, delayRender, continueRender, cancelRender } from 'remotion';
import { SceneA, SceneB, SceneC, SceneD, SceneE, SceneF } from './scenes';
import { Overlay } from './overlay';
import { clamp, ease, sstep, FPS } from './lib';

const FILES = { earth_color: 'earth_color.jpg', earth_night: 'earth_night.jpg', earth_spec: 'earth_spec.jpg', earth_clouds: 'earth_clouds.jpg', moon: 'moon.webp', night_sky: 'night_sky.png' };
const SC = [[0, SceneA], [3.6, SceneB], [9.0, SceneC], [14.0, SceneD], [21.0, SceneE], [25.0, SceneF]];
const TR = [{ b: 3.6, k: 'iris', x: 540, y: 960 }, { b: 9.0, k: 'push' }, { b: 14.0, k: 'iris', x: 540, y: 900 }, { b: 21.0, k: 'whip' }, { b: 25.0, k: 'iris', x: 540, y: 760 }];
const HW = 0.32, END = 28.67;

export const Episode = ({ only }) => {
  const f = useCurrentFrame(), t = f / FPS;
  const [imgs, setImgs] = useState(null);
  const [handle] = useState(() => delayRender('textures'));
  useEffect(() => {
    const out = {}; let left = Object.keys(FILES).length;
    for (const [k, n] of Object.entries(FILES)) { const im = new Image(); im.onload = () => { out[k] = im; if (--left === 0) { setImgs(out); continueRender(handle); } }; im.onerror = () => cancelRender(new Error('could not load ' + n)); im.src = staticFile(n); }
  }, []);
  if (!imgs) return null;
  const layers = [];
  SC.forEach(([s, Comp], i) => {
    const e = i + 1 < SC.length ? SC[i + 1][0] : END;
    if (only !== undefined && only !== i) return;
    if (t < s - HW || t > e + HW) return;
    let style = {};
    const tin = TR[i - 1], tout = TR[i];
    if (tin && t < tin.b + HW) { const u = ease(clamp((t - (tin.b - HW)) / (2 * HW)));
      if (tin.k === 'iris') style = { clipPath: `circle(${u * 1900}px at ${tin.x}px ${tin.y}px)` };
      if (tin.k === 'push') style = { transform: `translateY(${(1 - u) * 1920}px)`, boxShadow: '0 -20px 60px rgba(0,0,0,0.6)' };
      if (tin.k === 'whip') style = { transform: `translateX(${(1 - u) * 1100}px)`, filter: `blur(${18 * (1 - u) * (u > 0.02 ? 1 : 0)}px)` }; }
    if (tout && t > tout.b - HW) { const u = ease(clamp((t - (tout.b - HW)) / (2 * HW)));
      if (tout.k === 'push') style = { transform: `translateY(${-u * 640}px)` };
      if (tout.k === 'whip') style = { transform: `translateX(${-u * 1100}px)`, filter: `blur(${18 * u}px)` }; }
    layers.push(<AbsoluteFill key={i} style={style}><Comp t={t} imgs={imgs} /></AbsoluteFill>);
  });
  const ring = TR.filter((r) => r.k === 'iris' && Math.abs(t - r.b) < HW).map((r) => { const u = ease(clamp((t - (r.b - HW)) / (2 * HW))), d = u * 3800;
    return <div key={r.b} style={{ position: 'absolute', left: r.x - d / 2, top: r.y - d / 2, width: d, height: d, borderRadius: '50%', border: `${2 + 12 * (1 - u)}px solid rgba(255,255,255,${0.9 * (1 - u)})`, boxSizing: 'border-box' }} />; });
  const fade = (1 - sstep(0, 0.3, t)) + sstep(28.3, 28.65, t);
  return (<AbsoluteFill style={{ background: '#03050f' }}>
    {layers}{ring}
    {only === undefined && <Overlay t={t} />}
    <AbsoluteFill style={{ background: '#000', opacity: clamp(fade) }} />
    {only === undefined && <Audio src={staticFile('music.wav')} />}
  </AbsoluteFill>);
};
