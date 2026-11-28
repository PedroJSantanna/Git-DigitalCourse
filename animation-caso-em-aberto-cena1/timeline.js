const FILM = { width: 1080, height: 1920, fps: 30, frames: 240 };
const SHOTS = [
  { id: 1, start: 0.0, end: 3.4, name: 'window rain' },
  { id: 2, start: 3.0, end: 8.0, name: 'suitcase reveal' },
];
const CAPTIONS = [
  { t: 1.0, text: 'Alguém esqueceu', y: 1270 },
  { t: 2.2, text: 'uma mala no café.', y: 1355 },
  { t: 4.7, text: 'Dentro, R$ 200 mil.', y: 1440, accent: 'R$ 200 mil' },
];
const CUES = [
  { t: 0.35, kind: 'thunder' }, { t: 1.2, kind: 'car' }, { t: 1.0, kind: 'bell', n: 76 },
  { t: 2.2, kind: 'bell', n: 72 }, { t: 2.6, kind: 'whoosh' }, { t: 4.5, kind: 'shimmer' },
  { t: 4.7, kind: 'hit' }, { t: 4.7, kind: 'bell', n: 69 },
];
const PULL = { start: 2.6, end: 4.3 };   // camera pull back
const FLASH = 0.35;                       // lightning
const GLINT = 4.5;                        // latch glint
