// ?shot= presets: fixed, deterministic states for screenshots.
// start = title/how-to-play screen
// play  = a mid-game board (seeded falling letters, tray spelling a real
//         word, score 240, wave 2, 3 lives)
// end   = game-over screen with a final score
import { CONFIG } from './config.js';
import { createState, startGame } from './world.js';

export function applyShot(state, shot) {
  if (shot === 'start') {
    state.phase = 'start';
    return state;
  }
  if (shot === 'play') {
    startGame(state);
    state.phase = 'playing';
    state.score = 240;
    state.wave = 2;
    state.lives = 3;
    state.wordsFound = 6;
    state.validStreak = 2;
    state.combo = 1.5;
    state.bestWord = 'weave';
    state.bestWordScore = 120;
    state.knots = 2;
    state.shuttleCol = 3;
    // Tray holds letters spelling a real word: WEAVE.
    state.tray = ['W', 'E', 'A', 'V', 'E'];
    // Seeded falling letters, spread across the columns.
    const rng = state.rng;
    const cols = [0, 1, 2, 3, 4, 5, 6, 1, 4, 2];
    const ys = [120, 180, 150, 240, 200, 130, 260, 320, 300, 380];
    state.letters = cols.map((col, i) => ({
      col,
      letter: rng.letter(),
      y: ys[i],
    }));
    state.feedback = 'BRAVO! WEAVE +120';
    state.feedbackKind = 'good';
    state.feedbackUntilMs = Number.MAX_SAFE_INTEGER;
    return state;
  }
  if (shot === 'end') {
    startGame(state);
    state.phase = 'over';
    state.score = 486;
    state.wave = 4;
    state.wordsFound = 11;
    state.bestWord = 'weave';
    state.bestWordScore = 150;
    state.lives = 0;
    state.knots = 0;
    state.tray = [];
    state.letters = [];
    return state;
  }
  return state;
}

// Build a fresh state for a given shot + seed (used by main.js).
export function stateForShot(shot, seed) {
  const state = createState(seed);
  return applyShot(state, shot);
}

export function isShotName(name) {
  return name === 'start' || name === 'play' || name === 'end';
}

void CONFIG;
