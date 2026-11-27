// "E SE...?" ep.1 demo, 16.5 s, 9:16
const FILM = { width: 1080, height: 1920, fps: 30, frames: 495 };
const CUES = [ // shared by picture and sound
  { t: 0.0, kind: 'riser' }, { t: 2.9, kind: 'whoosh' }, { t: 3.5, kind: 'hit' },
  { t: 6.2, kind: 'whoosh' }, { t: 9.3, kind: 'whoosh' }, { t: 9.9, kind: 'hit' },
  { t: 12.4, kind: 'whoosh' }, { t: 13.3, kind: 'chime' },
];
window.FILM = FILM;
