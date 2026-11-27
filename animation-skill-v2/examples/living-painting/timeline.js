// Test scene (8 s): a gust arrives. The dog hears it first, then the wind hits, the scarf lifts,
// the boy closes his eyes into the wind and lifts his face; light sweeps over them; the wind settles.
const FILM = { width: 1080, height: 1920, fps: 30, frames: 240 };
const BEATS = { dogHears: 1.7, gust: 2.9, boyBlink: 4.35, boyLift: 4.5, dogLooksUp: 3.7, dogBlink: 6.4, light: 3.4 };
const CUES = [ { t: 1.7, kind: 'tick' }, { t: 2.7, kind: 'gust' }, { t: 3.4, kind: 'shimmer' } ];
window.FILM = FILM;
