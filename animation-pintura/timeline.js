const FILM = { width: 1080, height: 1920, fps: 30, frames: 900 };
// One continuous camera move across the painting (ext coords: painting starts at y = 520).
const KEYS = [
  { t: 0.0, x: 520, y: 560, vw: 560 },
  { t: 4.5, x: 420, y: 700, vw: 520 },
  { t: 8.5, x: 420, y: 690, vw: 440 },
  { t: 12.5, x: 235, y: 900, vw: 560 },
  { t: 16.0, x: 790, y: 1010, vw: 520 },
  { t: 20.0, x: 800, y: 990, vw: 450 },
  { t: 24.0, x: 650, y: 790, vw: 760 },
  { t: 29.0, x: 540, y: 1000, vw: 1080 },
  { t: 30.0, x: 540, y: 1000, vw: 1080 },
];
const SHOTS = [
  { id: 1, start: 0, end: 4.5, name: 'ceu e cabelo' },
  { id: 2, start: 4.5, end: 8.5, name: 'rosto' },
  { id: 3, start: 8.5, end: 12.5, name: 'cachecol' },
  { id: 4, start: 12.5, end: 16, name: 'travessia ate o cao' },
  { id: 5, start: 16, end: 20, name: 'cao' },
  { id: 6, start: 20, end: 24, name: 'olhar para o ceu' },
  { id: 7, start: 24, end: 30, name: 'luz e titulo' },
];
const CUES = [
  { t: 0.6, kind: 'glow' }, { t: 10.6, kind: 'gust' }, { t: 14.2, kind: 'whoosh' },
  { t: 21.6, kind: 'whoosh' }, { t: 23.4, kind: 'shimmer' }, { t: 24.0, kind: 'hit' }, { t: 26.8, kind: 'chime' },
];
window.FILM = FILM;
