// GLSL for the lit Earth (day/night/clouds/ocean glint), the Moon, the Sun surface, atmosphere and stars.
export const earthVS = `
varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.); vP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
export const earthFS = `
uniform sampler2D dayT, nightT, specT, cloudT; uniform vec3 sunDir, moonDir; uniform float cloudOff, nightGain, dayGain, moonGain;
varying vec2 vUv; varying vec3 vN; varying vec3 vP;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  vec3 n = normalize(vN), l = normalize(sunDir), v = normalize(cameraPosition - vP);
  float ndl = dot(n, l);
  vec3 day = lin(texture2D(dayT, vUv).rgb);
  float cl = texture2D(cloudT, vUv + vec2(cloudOff, 0.)).r; cl = smoothstep(0.15, 0.95, cl);
  float lit = smoothstep(-0.08, 0.35, ndl) * max(ndl + 0.15, 0.) / 1.15;
  vec3 col = day * lit * 1.35 * dayGain;
  float ocean = texture2D(specT, vUv).r; vec3 h = normalize(l + v);
  col += vec3(1.0, 0.92, 0.75) * pow(max(dot(n, h), 0.), 60.) * ocean * 0.9 * (1. - cl) * step(0., ndl) * dayGain;
  col = mix(col, vec3(1.) * lit * 1.1 * dayGain, cl * 0.92);
  vec3 night = lin(texture2D(nightT, vUv).rgb) * (1. - smoothstep(-0.2, 0.12, ndl)) * (1. - cl * 0.7);
  col += night * vec3(1.0, 0.8, 0.5) * 3.0 * nightGain;
  float mn = max(dot(n, normalize(moonDir)), 0.) * (1. - smoothstep(-0.1, 0.3, ndl)) * moonGain;
  col += (day * vec3(0.45, 0.6, 1.0) * 0.22 + vec3(0.008, 0.014, 0.04)) * mn * (1. - cl * 0.3) + vec3(0.4, 0.5, 0.75) * cl * mn * 0.06;
  float rim = pow(1. - max(dot(n, v), 0.), 3.);
  col += vec3(0.25, 0.55, 1.0) * rim * 0.9 * (smoothstep(-0.35, 0.5, ndl) * dayGain + 0.35 * moonGain);
  col = col / (col + 0.85) * 1.6;
  gl_FragColor = vec4(pow(col, vec3(1. / 2.2)), 1.);
}`;
export const moonFS = `
uniform sampler2D mapT; uniform vec3 sunDir; uniform float amb, gain;
varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main(){
  vec3 n = normalize(vN); float ndl = dot(n, normalize(sunDir));
  vec3 c = pow(texture2D(mapT, vUv).rgb, vec3(2.2));
  float lit = smoothstep(-0.03, 0.25, ndl) * (0.35 + 0.65 * max(ndl, 0.));
  vec3 col = c * (lit * 1.6 + amb) * gain; col = col / (col + 0.9) * 1.7;
  gl_FragColor = vec4(pow(col, vec3(1. / 2.2)), 1.);
}`;
export const atmoVS = `varying vec3 vN; varying vec3 vV; void main(){ vec4 wp = modelMatrix * vec4(position,1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`;
export const atmoFS = `uniform vec3 color; uniform float strength; uniform vec3 sunDir; varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(clamp(1. - abs(dot(vN, vV)), 0., 1.), 2.6); float s = smoothstep(-0.5, 0.6, dot(vN, normalize(sunDir)));
  gl_FragColor = vec4(color * f * strength * (0.25 + 0.75 * s), 1.); }`;
export const sunFS = `
uniform float time, dim; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0., m = 0.5; for (int i = 0; i < 5; i++){ a += m * n3(p); p *= 2.03; m *= 0.5; } return a; }
void main(){
  vec3 p = normalize(vP) * 3.2; float g = fbm(p + vec3(0., time * 0.25, time * 0.12)); float g2 = fbm(p * 2.6 - vec3(time * 0.3));
  float v = clamp(g * 0.7 + g2 * 0.5, 0., 1.);
  vec3 col = mix(vec3(1.0, 0.35, 0.05), vec3(1.0, 0.92, 0.55), smoothstep(0.35, 0.85, v));
  float limb = pow(max(dot(normalize(vN), normalize(cameraPosition - vP)), 0.), 0.45);
  col *= 0.55 + 0.75 * limb;
  col = mix(col, vec3(0.35, 0.06, 0.03) * (0.4 + 0.6 * v), dim);
  gl_FragColor = vec4(col, 1.);
}`;
export const starVS = `attribute float size; attribute float phase; uniform float time, bright; varying float vA;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vA = bright * (0.45 + 0.55 * pow(sin(time * (1.0 + phase) + phase * 6.28), 2.)); gl_PointSize = size; gl_Position = projectionMatrix * mv; }`;
export const starFS = `varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * a * vA, 1.); }`;
