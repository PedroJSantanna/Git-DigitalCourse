const FILM = { width: 1080, height: 1920, fps: 30, frames: 860 };
const CUES = [
  { t: 2.2, kind: 'riser' }, { t: 2.8, kind: 'vanish' }, { t: 3.3, kind: 'whoosh' },
  { t: 4.9, kind: 'vanish' }, { t: 8.7, kind: 'whoosh' }, { t: 10.2, kind: 'vanish' },
  { t: 13.7, kind: 'whoosh' }, { t: 15.5, kind: 'vanish' }, { t: 20.7, kind: 'whoosh' },
  { t: 21.4, kind: 'return' }, { t: 22.6, kind: 'ding', n: 0 }, { t: 23.2, kind: 'ding', n: 1 }, { t: 23.8, kind: 'ding', n: 2 },
  { t: 24.7, kind: 'whoosh' }, { t: 26.0, kind: 'chime' },
];
window.FILM = FILM;
