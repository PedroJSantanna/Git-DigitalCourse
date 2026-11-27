import * as THREE from 'three';
import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { Earth, Moon, Stars, Sky, Sun, Glow, Burst, CamRig } from './three';
import { clamp, lerp, ease, easeOut, easeIn, sstep, spring, fbm2, rng, TAU } from './lib';

const W = 1080, H = 1920;
const Canvas = ({ children, fov = 40 }) => (
  <ThreeCanvas width={W} height={H} camera={{ fov, near: 0.05, far: 400, position: [0, 0, 10] }} gl={{ antialias: true }} style={{ background: '#03050f' }}>{children}</ThreeCanvas>
);

// A: the Moon, close and beautiful; at 2.75 s it collapses and bursts
export function SceneA({ t, imgs }) {
  const v = t < 2.75 ? 1 : 1 - easeIn(clamp((t - 2.75) / 0.32)), z = lerp(7.2, 6.2, ease(clamp(t / 3.6)));
  return (<Canvas fov={40}>
    <CamRig position={[0.35 * Math.sin(t * 0.3), 0.15, z]} target={[0, 0, 0]} />
    <Sky imgs={imgs} gain={0.28} /><Stars t={t} bright={0.9} />
    <Glow position={[0, 0, -0.5]} scale={6.5 * v} color="#9fb8ff" opacity={0.35} />
    <Moon imgs={imgs} spin={-1.2 + t * 0.12 + (t > 2.75 ? (t - 2.75) * 9 : 0)} sunDir={[1, 0.25, 0.55]} radius={1} scale={v} amb={0.025} />
    <Burst position={[0, 0, 0]} age={t - 2.92} scale={1.1} />
  </Canvas>);
}

// B: tides. Earth seen from above its orbital plane, the Moon pulls a water bulge; then it is gone
function Ellipse({ a, b, rot, opacity }) {
  const geo = useMemo(() => { const p = []; for (let i = 0; i <= 128; i++) { const q = i / 128 * TAU; p.push(Math.cos(q), 0, Math.sin(q)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); return g; }, []);
  return <lineLoop geometry={geo} rotation={[0, rot, 0]} scale={[a, 1, b]}><lineDashedMaterial color="#ffffff" transparent opacity={opacity} depthTest={false} /></lineLoop>;
}
export function SceneB({ t, imgs }) {
  const tb = Math.max(0, t - 3.6), popT = 1.3, moonOn = tb < popT;
  const ang = 2.3 + 0.28 * tb, angPop = 2.3 + 0.28 * popT, sp = clamp(spring(tb - popT, 5.5, 0.55), 0, 1.2);
  const bulge = lerp(0.42, 0.13, clamp(sp)), a0 = angPop % Math.PI, axis = moonOn ? ang : lerp(a0, Math.PI, clamp(sp));
  const ma = moonOn ? ang : angPop, OR = 2.9, mpos = [OR * Math.cos(ma), 0, -OR * Math.sin(ma)], R = 1.25;
  return (<Canvas fov={40}>
    <CamRig position={[0.5 * Math.sin(tb * 0.1), 12.2 - 0.25 * tb, 9.6 - 0.2 * tb]} target={[0, 0, 1.25]} />
    <Sky imgs={imgs} gain={0.22} /><Stars t={t} bright={0.8} />
    <Earth imgs={imgs} t={t} spin={tb * 0.6} tilt={0} sunDir={[1, 0.05, 0]} radius={R} nightGain={1.2} />
    <mesh rotation={[0, axis, 0]} scale={[1 + bulge, 1.02, 1 + bulge * 0.08]}>
      <sphereGeometry args={[R * 1.01, 96, 64]} /><meshStandardMaterial color="#3fc8ff" emissive="#0d6fa8" emissiveIntensity={0.7} transparent opacity={0.45} depthWrite={false} roughness={0.2} />
    </mesh>
    {!moonOn && <Ellipse a={R * 1.43} b={R * 1.04} rot={a0} opacity={0.75 * clamp((tb - popT) / 0.4)} />}
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[OR - 0.012, OR + 0.012, 256]} /><meshBasicMaterial color="#ffffff" transparent opacity={moonOn ? 0.3 : 0.3 * (1 - clamp((tb - popT) / 0.6))} side={THREE.DoubleSide} /></mesh>
    <Moon imgs={imgs} position={mpos} radius={0.34} spin={tb * 0.2} sunDir={[1, 0.05, 0]} scale={moonOn ? 1 : 0} amb={0.04} />
    <Burst position={mpos} age={tb - popT} scale={0.45} />
    <directionalLight position={[10, 2, 0]} intensity={2.2} /><ambientLight intensity={0.25} />
  </Canvas>);
}

// C: Earth's night side from space, lit by the Moon; the Moon goes and the night turns black (city lights remain)
export function SceneC({ t, imgs }) {
  const tc = Math.max(0, t - 9.0), lit = 1 - ease(clamp((t - 10.2) / 0.9)), mpos = [0.82, 0.62, 2.0];
  return (<Canvas fov={38}>
    <CamRig position={[0.35 * Math.sin(tc * 0.2), 0.3, 9.6 - 0.15 * tc]} target={[0, -0.55, 0]} />
    <Sky imgs={imgs} gain={0.22 + 0.25 * (1 - lit)} /><Stars t={t} bright={0.8 + 0.6 * (1 - lit)} />
    <Earth imgs={imgs} t={t} spin={-2.2 + tc * 0.12} tilt={-0.35} sunDir={[-1, 0.15, -0.9]} radius={1.12} nightGain={1.5} moonDir={[mpos[0], mpos[1], mpos[2]]} moonGain={lit} />
    {t < 10.2 && <group><Moon imgs={imgs} position={mpos} radius={0.3} spin={tc * 0.2} sunDir={[0.1, 0.1, 1]} gain={1.25} amb={0.15} /><Glow position={mpos} scale={2.2} color="#bcd0ff" opacity={0.45} /></group>}
    <Burst position={mpos} age={t - 10.2} scale={0.5} />
  </Canvas>);
}

// D: the axis. Tilt 23.5° held by the Moon; then the Moon goes and the tilt wanders
export function tiltAt(t) { const tau = t - 15.5; if (tau <= 0) return 23.5; const k = sstep(0, 1.4, tau); return clamp(23.5 + k * (28 * Math.sin(1.25 * tau) + 18 * Math.sin(2.1 * tau + 1.2) + 9 * Math.sin(3.7 * tau)) * (0.7 + 0.1 * tau), 2, 86); }
function Arc({ tilt, r }) {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pts = []; const n = 48, a1 = -tilt * Math.PI / 180;
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + a1 * i / n; pts.push(r * Math.cos(a), r * Math.sin(a), 0); }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
  return <line geometry={geo}><lineBasicMaterial color={tilt > 50 ? '#ff6b6b' : '#ffd23f'} depthTest={false} transparent /></line>;
}
export function SceneD({ t, imgs }) {
  const td = Math.max(0, t - 14.0), tilt = tiltAt(t), tr = -tilt * Math.PI / 180, mA = td * 0.55 + 0.4, popAge = t - 15.5;
  const mpos = [2.3 * Math.cos(mA), 0.25 * Math.sin(mA), 2.3 * Math.sin(mA)], col = tilt > 50 ? '#ff6b6b' : '#ffd23f';
  return (<Canvas fov={38}>
    <CamRig position={[0.3 * Math.sin(td * 0.2), 0.45, 10.2 - 0.1 * td]} target={[0, -0.62, 0]} />
    <Sky imgs={imgs} gain={0.22} /><Stars t={t} bright={0.8} />
    <Earth imgs={imgs} t={t} spin={td * 0.9} tilt={tr} sunDir={[-1, 0.3, 0.7]} radius={1.25} nightGain={1.2}>
      <mesh><cylinderGeometry args={[0.022, 0.022, 3.7, 16]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>
      <mesh position={[0, 1.85, 0]}><sphereGeometry args={[0.06, 16, 16]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>
      <mesh position={[0, -1.85, 0]}><sphereGeometry args={[0.06, 16, 16]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>
    </Earth>
    <mesh position={[0, 1.15, 0]}><boxGeometry args={[0.012, 2.3, 0.012]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
    <group position={[0, 0, 1.3]}><Arc tilt={tilt} r={1.55} /></group>
    {popAge < 0 && <Moon imgs={imgs} position={mpos} radius={0.3} spin={td * 0.2} sunDir={[-1, 0.3, 0.7]} />}
    <Burst position={mpos} age={popAge} scale={0.45} />
  </Canvas>);
}

// E: the Moon flies back; everything settles
export function SceneE({ t, imgs }) {
  const te = Math.max(0, t - 21.0), u = clamp((te - 0.35) / 1.0), e = easeOut(u);
  const mA = 0.35 + te * 0.18, target = [1.6 * Math.cos(mA), 0.8, 1.6 * Math.sin(mA) * 0.6];
  const mp = [lerp(5, target[0], e), lerp(-7, target[1], e), lerp(3, target[2], e)];
  return (<Canvas fov={38}>
    <CamRig position={[0.4 * Math.sin(te * 0.25), 0.7, 9.4 - 0.12 * te]} target={[0, -0.6, 0]} />
    <Sky imgs={imgs} gain={0.22} /><Stars t={t} bright={0.9} />
    <Earth imgs={imgs} t={t} spin={te * 0.7 + 2} tilt={-23.5 * Math.PI / 180} position={[0, 0.6, 0]} sunDir={[-1, 0.3, 0.7]} radius={1.15} nightGain={1.2} />
    <Moon imgs={imgs} position={mp} radius={0.32} spin={te * 0.2} sunDir={[-1, 0.3, 0.7]} />
    {u > 0 && u < 1 && [0.08, 0.16, 0.24, 0.32].map((d, i) => { const e2 = easeOut(clamp(u - d)); return <Glow key={i} position={[lerp(5, target[0], e2), lerp(-7, target[1], e2), lerp(3, target[2], e2)]} scale={0.9 - i * 0.15} color="#cfe0ff" opacity={0.5 - i * 0.1} />; })}
    {u >= 1 && <Glow position={mp} scale={1.6} color="#cfe0ff" opacity={0.25} />}
  </Canvas>);
}

// F: the Sun, then it flickers and dims (next episode)
export function SceneF({ t, imgs }) {
  const tf = Math.max(0, t - 25.0), dim = tf > 1.4 ? ease(clamp((tf - 1.4) / 1.6)) * 0.85 : 0, fl = tf > 1.2 ? 0.08 * Math.sin(tf * 40) * Math.exp(-(tf - 1.2) * 0.6) : 0;
  return (<Canvas fov={40}>
    <CamRig position={[0, 0.35, 10.2 - 0.3 * tf]} target={[0, -0.85, 0]} />
    <Sky imgs={imgs} gain={0.15} /><Stars t={t} bright={0.7} />
    <Sun t={t} position={[0, 0.35, 0]} radius={1.25} dim={clamp(dim + fl)} />
  </Canvas>);
}
