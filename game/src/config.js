// Wordweave configuration — all tunable constants in one place.
export const CONFIG = {
  canvasWidth: 960,
  canvasHeight: 640,
  columns: 7,
  trayMax: 8,
  lives: 3,
  knotsPerLife: 5,
  wordsPerWave: 5,
  // Fall speed in pixels per second for the current wave.
  baseFallSpeed: 55,
  fallSpeedPerWave: 14,
  // Spawn a new letter in a column every spawnIntervalMs (scaled by wave).
  spawnIntervalMs: 900,
  spawnIntervalPerWave: 45,
  // Letter values: common letters 1, uncommon 2, rare J/Q/X/Z 5.
  letterValues: {
    A: 1, B: 2, C: 2, D: 1, E: 1, F: 2, G: 2, H: 2, I: 1, J: 5,
    K: 2, L: 1, M: 2, N: 1, O: 1, P: 2, Q: 5, R: 1, S: 1, T: 1,
    U: 1, V: 2, W: 2, X: 5, Y: 2, Z: 5,
  },
  // Combo: x1.0 base, +0.25 per consecutive valid word, capped at x3.
  comboStep: 0.25,
  comboCap: 3.0,
  colors: {
    background: '#1d1533',
    loom: '#2b2145',
    loomLine: '#4a3a75',
    tile: '#f5d76e',
    tileText: '#241a10',
    shuttle: '#7fe3c3',
    tray: '#33254f',
    trayText: '#ffffff',
    hudText: '#f2ead8',
    good: '#8be28b',
    bad: '#ff7a7a',
    button: '#5b4a8a',
    buttonText: '#ffffff',
  },
  // Layout (internal 960x640 canvas).
  hudHeight: 56,
  trayY: 560,
  trayHeight: 56,
  bottomY: 540,
  tileSize: 56,
  colWidth: 120,
  colOffsetX: 60,
};
