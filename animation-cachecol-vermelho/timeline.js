const FILM = { width: 1080, height: 1920, fps: 30, frames: 900 };
const SHOTS = [
  { id: 1, start: 0.0, end: 4.4, name: 'tempestade' },
  { id: 2, start: 4.4, end: 8.8, name: 'menino e cao' },
  { id: 3, start: 8.8, end: 12.0, name: 'olhar do cao' },
  { id: 4, start: 12.0, end: 16.8, name: 'baleia de luz' },
  { id: 5, start: 16.8, end: 21.2, name: 'por baixo' },
  { id: 6, start: 21.2, end: 25.0, name: 'cachecol voa' },
  { id: 7, start: 25.0, end: 27.4, name: 'luz dourada' },
  { id: 8, start: 27.4, end: 30.0, name: 'titulo' },
];
const CUES = [
  { t: 1.2, kind: 'glow' },
  { t: 4.1, kind: 'gust' },
  { t: 8.4, kind: 'whoosh' },
  { t: 11.6, kind: 'whip' },
  { t: 12.0, kind: 'hit' },
  { t: 12.6, kind: 'whale' },
  { t: 13.8, kind: 'shimmer' },
  { t: 15.4, kind: 'whale' },
  { t: 16.5, kind: 'pass' },
  { t: 17.2, kind: 'rumble' },
  { t: 19.6, kind: 'gust' },
  { t: 21.0, kind: 'whoosh' },
  { t: 23.2, kind: 'shimmer' },
  { t: 23.4, kind: 'whale' },
  { t: 24.7, kind: 'pass' },
  { t: 25.0, kind: 'hit' },
  { t: 27.9, kind: 'chime' },
];
window.FILM = FILM;
