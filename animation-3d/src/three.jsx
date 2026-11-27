import * as THREE from 'three';
import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { earthVS, earthFS, moonFS, atmoVS, atmoFS, sunFS, starVS, starFS } from './shaders';
import { rng, TAU, clamp, easeOut } from './lib';

export function useTex(img) {
  return useMemo(() => { const t = new THREE.Texture(img); t.needsUpdate = true; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }, [img]);
}
let GLOW = null;
function glowTex() {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); GLOW = new THREE.CanvasTexture(c); return GLOW;
}
export function Glow({ position, scale = 1, color = '#ffffff', opacity = 1 }) {
  return (<sprite position={position} scale={[scale, scale, 1]}>
    <spriteMaterial map={glowTex()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
  </sprite>);
}
export function CamRig({ position, target, fov }) {
  const { camera } = useThree();
  camera.position.set(...position); camera.lookAt(new THREE.Vector3(...target));
  if (fov && camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();
  return null;
}
export function Earth({ imgs, t, spin = 0, tilt = 0, sunDir = [1, 0.2, 0.6], radius = 1, position = [0, 0, 0], nightGain = 1, dayGain = 1, atmo = 1, moonDir = [0, 0, 1], moonGain = 0, children }) {
  const day = useTex(imgs.earth_color), night = useTex(imgs.earth_night), spec = useTex(imgs.earth_spec), cloud = useTex(imgs.earth_clouds);
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: earthVS, fragmentShader: earthFS,
    uniforms: { dayT: { value: day }, nightT: { value: night }, specT: { value: spec }, cloudT: { value: cloud }, sunDir: { value: new THREE.Vector3() }, moonDir: { value: new THREE.Vector3(0, 0, 1) }, moonGain: { value: 0 }, cloudOff: { value: 0 }, nightGain: { value: 1 }, dayGain: { value: 1 } } }), []);
  const am = useMemo(() => new THREE.ShaderMaterial({ vertexShader: atmoVS, fragmentShader: atmoFS, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { color: { value: new THREE.Color('#5aa8ff') }, strength: { value: 1.4 }, sunDir: { value: new THREE.Vector3() } } }), []);
  mat.uniforms.sunDir.value.set(...sunDir).normalize(); am.uniforms.sunDir.value.set(...sunDir).normalize();
  mat.uniforms.moonDir.value.set(...moonDir).normalize(); mat.uniforms.moonGain.value = moonGain; mat.uniforms.cloudOff.value = t * 0.0035; mat.uniforms.nightGain.value = nightGain; mat.uniforms.dayGain.value = dayGain; am.uniforms.strength.value = 1.4 * atmo;
  return (<group position={position} rotation={[0, 0, tilt]}>
    <mesh rotation={[0, spin, 0]} material={mat}><sphereGeometry args={[radius, 160, 120]} /></mesh>
    <mesh material={am} scale={1.1}><sphereGeometry args={[radius, 96, 64]} /></mesh>
    {children}
  </group>);
}
export function Moon({ imgs, spin = 0, sunDir = [1, 0.2, 0.6], radius = 1, position = [0, 0, 0], scale = 1, gain = 1, amb = 0.03, rotZ = 0 }) {
  const map = useTex(imgs.moon);
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: earthVS, fragmentShader: moonFS, uniforms: { mapT: { value: map }, sunDir: { value: new THREE.Vector3() }, amb: { value: 0.03 }, gain: { value: 1 } } }), []);
  mat.uniforms.sunDir.value.set(...sunDir).normalize(); mat.uniforms.amb.value = amb; mat.uniforms.gain.value = gain;
  if (scale <= 0.001) return null;
  return (<mesh position={position} rotation={[0, spin, rotZ]} scale={scale} material={mat}><sphereGeometry args={[radius, 128, 96]} /></mesh>);
}
export function Stars({ t, bright = 1, count = 2400, radius = 60, seed = 3 }) {
  const geo = useMemo(() => {
    const R = rng(seed), pos = new Float32Array(count * 3), size = new Float32Array(count), ph = new Float32Array(count);
    for (let i = 0; i < count; i++) { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); pos.set([s * Math.cos(a) * radius, u * radius, s * Math.sin(a) * radius], i * 3); size[i] = 1.5 + Math.pow(R(), 4) * 6; ph[i] = R(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1)); g.setAttribute('phase', new THREE.BufferAttribute(ph, 1)); return g;
  }, []);
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: starVS, fragmentShader: starFS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { time: { value: 0 }, bright: { value: 1 } } }), []);
  mat.uniforms.time.value = t; mat.uniforms.bright.value = bright;
  return <points geometry={geo} material={mat} />;
}
export function Sky({ imgs, gain = 0.4, radius = 70 }) {
  const map = useTex(imgs.night_sky);
  return (<mesh scale={[-1, 1, 1]}><sphereGeometry args={[radius, 64, 32]} /><meshBasicMaterial map={map} side={THREE.BackSide} color={new THREE.Color(gain, gain, gain * 1.1)} toneMapped={false} depthWrite={false} /></mesh>);
}
export function Sun({ t, position = [0, 0, 0], radius = 1, dim = 0 }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: earthVS, fragmentShader: sunFS, uniforms: { time: { value: 0 }, dim: { value: 0 } } }), []);
  mat.uniforms.time.value = t; mat.uniforms.dim.value = dim;
  return (<group position={position}>
    <Glow position={[0, 0, 0]} scale={radius * 7.5} color={dim > 0.5 ? '#7a2a10' : '#ffb347'} opacity={0.75 * (1 - 0.8 * dim)} />
    <Glow position={[0, 0, 0]} scale={radius * 3.6} color="#fff2c2" opacity={0.6 * (1 - dim)} />
    <mesh material={mat} rotation={[0, t * 0.05, 0]}><sphereGeometry args={[radius, 128, 96]} /></mesh>
  </group>);
}
// vanish: flash + expanding ring + sparks (closed form in age)
export function Burst({ position, age, scale = 1 }) {
  const { camera } = useThree(); const ring = useRef();
  const N = 180;
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); return g; }, []);
  const dirs = useMemo(() => { const R = rng(77); return Array.from({ length: N }, () => { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a), 0.6 + R() * 1.4]; }); }, []);
  if (age < 0 || age > 1.6) return null;
  const p = geo.attributes.position.array;
  dirs.forEach((d, i) => { const k = d[3] * scale * 2.2 * (1 - Math.exp(-age * 2.8)); p[i * 3] = position[0] + d[0] * k; p[i * 3 + 1] = position[1] + d[1] * k - 0.3 * age * age * scale; p[i * 3 + 2] = position[2] + d[2] * k; });
  geo.attributes.position.needsUpdate = true;
  const u = easeOut(clamp(age / 0.9)), q = camera.quaternion;
  return (<group>
    {age < 0.45 && <Glow position={position} scale={scale * 6 * (0.5 + age)} color="#fff4cc" opacity={1 - age / 0.45} />}
    <mesh position={position} quaternion={q} scale={scale * (0.4 + 3.6 * u)}><ringGeometry args={[0.92, 1, 128]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.9 * (1 - u)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
    <points geometry={geo}><pointsMaterial size={0.06 * scale} color="#ffe6a0" transparent opacity={clamp(1 - age / 1.5)} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation toneMapped={false} /></points>
  </group>);
}
