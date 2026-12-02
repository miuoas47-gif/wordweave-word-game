// Wordweave pure game logic — no DOM access, no Math.random, no wall clock.
// Deterministic: everything flows from the seeded RNG and explicit dt steps.
import { CONFIG } from './config.js';
import { createRng } from './random.js';
import { isWord } from './words.js';

export function createState(seed = 1) {
  const rng = createRng(seed);
  return {
    seed,
    rng,
    phase: 'start', // 'start' | 'playing' | 'over'
    score: 0,
    lives: CONFIG.lives,
    wave: 1,
    wordsFound: 0,
    validStreak: 0,
    combo: 1.0,
    bestWord: '',
    bestWordScore: 0,
    knots: 0,
    tray: [],
    shuttleCol: 3,
    letters: [], // { col, letter, y }
    spawnTimerMs: 0,
    feedback: '',
    feedbackKind: '', // 'good' | 'bad' | ''
    feedbackUntilMs: 0,
    elapsedMs: 0,
    muted: false,
    lastEvent: '', // 'catch' | 'valid' | 'invalid' | 'gameover' | 'knot' | ''
  };
}

export function startGame(state) {
  state.phase = 'playing';
  state.score = 0;
  state.lives = CONFIG.lives;
  state.wave = 1;
  state.wordsFound = 0;
  state.validStreak = 0;
  state.combo = 1.0;
  state.bestWord = '';
  state.bestWordScore = 0;
  state.knots = 0;
  state.tray = [];
  state.shuttleCol = 3;
  state.letters = [];
  state.spawnTimerMs = 0;
  state.feedback = '';
  state.feedbackKind = '';
  state.feedbackUntilMs = 0;
  state.elapsedMs = 0;
  state.lastEvent = '';
}

function fallSpeed(state) {
  return CONFIG.baseFallSpeed + (state.wave - 1) * CONFIG.fallSpeedPerWave;
}

function spawnIntervalMs(state) {
  return Math.max(320, CONFIG.spawnIntervalMs - (state.wave - 1) * CONFIG.spawnIntervalPerWave);
}

function spawnLetter(state) {
  const col = state.rng.int(0, CONFIG.columns - 1);
  state.letters.push({ col, letter: state.rng.letter(), y: CONFIG.hudHeight + 8 });
}

function setFeedback(state, text, kind, ms = 1800) {
  state.feedback = text;
  state.feedbackKind = kind;
  state.feedbackUntilMs = state.elapsedMs + ms;
}

function loseLife(state, reason) {
  state.lives -= 1;
  state.validStreak = 0;
  state.combo = 1.0;
  if (state.lives <= 0) {
    state.lives = 0;
    state.phase = 'over';
    state.lastEvent = 'gameover';
    setFeedback(state, 'GAME OVER', 'bad', 4000);
  } else if (reason === 'knots') {
    state.lastEvent = 'knot';
  }
}

export function moveShuttle(state, col) {
  state.shuttleCol = Math.max(0, Math.min(CONFIG.columns - 1, col));
}

export function moveShuttleDelta(state, delta) {
  moveShuttle(state, state.shuttleCol + delta);
}

// Catch the lowest letter in the shuttle's column into the tray.
export function catchLetter(state) {
  if (state.phase !== 'playing') return false;
  if (state.tray.length >= CONFIG.trayMax) return false;
  let bestIdx = -1;
  let bestY = -1;
  for (let i = 0; i < state.letters.length; i++) {
    const l = state.letters[i];
    if (l.col === state.shuttleCol && l.y > bestY) {
      bestY = l.y;
      bestIdx = i;
    }
  }
  if (bestIdx < 0) return false;
  const [caught] = state.letters.splice(bestIdx, 1);
  state.tray.push(caught.letter);
  state.lastEvent = 'catch';
  return true;
}

export function dropLastTrayLetter(state) {
  state.tray.pop();
}

export function letterValue(letter) {
  return CONFIG.letterValues[letter] || 1;
}

// Submit the tray as a word. Returns 'valid' | 'invalid' | 'empty'.
export function submitWord(state) {
  if (state.phase !== 'playing') return 'empty';
  const word = state.tray.join('');
  if (word.length === 0) return 'empty';
  if (word.length < 3) {
    state.tray = [];
    state.lastEvent = 'invalid';
    setFeedback(state, 'Too short! Need 3+ letters.', 'bad');
    loseLife(state, 'invalid');
    return 'invalid';
  }
  if (isWord(word)) {
    const base = word.split('').reduce((sum, ch) => sum + letterValue(ch), 0);
    const points = Math.round(base * word.length * state.combo);
    state.score += points;
    state.wordsFound += 1;
    state.validStreak += 1;
    state.combo = Math.min(CONFIG.comboCap, 1 + state.validStreak * CONFIG.comboStep);
    if (points > state.bestWordScore) {
      state.bestWordScore = points;
      state.bestWord = word;
    }
    state.tray = [];
    state.lastEvent = 'valid';
    setFeedback(state, `BRAVO! WEAVE +${points}`, 'good');
    if (state.wordsFound % CONFIG.wordsPerWave === 0) {
      state.wave += 1;
    }
    return 'valid';
  }
  state.tray = [];
  state.lastEvent = 'invalid';
  setFeedback(state, 'Not a word!', 'bad');
  loseLife(state, 'invalid');
  return 'invalid';
}

// Advance the simulation by dt milliseconds (fixed-step friendly).
export function update(state, dtMs) {
  if (state.phase !== 'playing') return;
  state.elapsedMs += dtMs;
  if (state.feedback && state.elapsedMs > state.feedbackUntilMs) {
    state.feedback = '';
    state.feedbackKind = '';
  }
  // Note: lastEvent is consumed (read then cleared) by main.js after each
  // frame, so input handlers between frames are not lost. update() only
  // sets it (knots / game over), never clears it.

  // Spawn.
  state.spawnTimerMs += dtMs;
  const interval = spawnIntervalMs(state);
  while (state.spawnTimerMs >= interval) {
    state.spawnTimerMs -= interval;
    spawnLetter(state);
  }

  // Fall.
  const dy = (fallSpeed(state) * dtMs) / 1000;
  const survivors = [];
  for (const l of state.letters) {
    l.y += dy;
    if (l.y >= CONFIG.bottomY) {
      state.knots += 1;
      if (state.knots >= CONFIG.knotsPerLife) {
        state.knots = 0;
        setFeedback(state, 'The loom tangled! -1 life', 'bad');
        loseLife(state, 'knots');
        if (state.phase !== 'playing') return;
      }
    } else {
      survivors.push(l);
    }
  }
  state.letters = survivors;
}

// Column x-center for a column index (internal canvas coordinates).
export function columnCenterX(col) {
  return CONFIG.colOffsetX + col * CONFIG.colWidth + CONFIG.colWidth / 2;
}

export function columnFromX(x) {
  const col = Math.floor((x - CONFIG.colOffsetX) / CONFIG.colWidth);
  return Math.max(0, Math.min(CONFIG.columns - 1, col));
}

export function trayWord(state) {
  return state.tray.join('');
}
