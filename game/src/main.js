// Wordweave main — wires world, render, input and sound together.
// URL params: ?seed=N (default 1), ?shot=start|play|end (screenshot presets).
import { CONFIG } from './config.js';
import { createState, startGame, update, moveShuttle, moveShuttleDelta, catchLetter, dropLastTrayLetter, submitWord } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stateForShot, isShotName } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvasWidth;
canvas.height = CONFIG.canvasHeight;

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot') || '';

let state;
if (isShotName(shot)) {
  state = stateForShot(shot, seed);
} else {
  state = createState(seed);
}

// ---- Sound: tiny WebAudio oscillator blips, no audio files, no network. ----
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function blip(freq, durationMs, type = 'sine', gain = 0.12) {
  if (state.muted) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + durationMs / 1000);
  } catch (_e) {
    // Sound is decorative; never break the game.
  }
}
function playEventSound(event) {
  switch (event) {
    case 'catch':
      blip(520, 90, 'sine', 0.1);
      break;
    case 'valid':
      blip(660, 120, 'sine', 0.12);
      setTimeout(() => blip(880, 160, 'sine', 0.12), 110);
      break;
    case 'invalid':
      blip(180, 220, 'sawtooth', 0.08);
      break;
    case 'knot':
      blip(140, 180, 'square', 0.06);
      break;
    case 'gameover':
      blip(330, 250, 'sine', 0.12);
      setTimeout(() => blip(220, 350, 'sine', 0.12), 240);
      break;
    default:
      break;
  }
}

// ---- Input handlers ----
const handlers = {
  start() {
    if (state.phase === 'start') {
      ensureAudio();
      startGame(state);
    }
  },
  restart() {
    ensureAudio();
    startGame(state);
  },
  toggleMute() {
    state.muted = !state.muted;
  },
  moveShuttle(delta) {
    moveShuttleDelta(state, delta);
  },
  moveShuttleTo(col) {
    moveShuttle(state, col);
  },
  catchLetter() {
    ensureAudio();
    if (catchLetter(state)) playEventSound('catch');
  },
  dropLast() {
    dropLastTrayLetter(state);
  },
  submit() {
    ensureAudio();
    const result = submitWord(state);
    if (result === 'valid') playEventSound('valid');
    else if (result === 'invalid') playEventSound('invalid');
  },
};
attachInput(canvas, state, handlers);

// ---- Animation loop ----
// ?shot= states are frozen: render once, no updates, no wall-clock use.
const frozen = isShotName(shot);
if (frozen) {
  render(ctx, state);
} else {
  let lastTs = 0;
  function frame(ts) {
    const dt = lastTs === 0 ? 16 : Math.min(100, ts - lastTs);
    lastTs = ts;
    update(state, dt);
    // Consume the pending event (from input or update) and play its sound.
    const event = state.lastEvent;
    if (event) {
      state.lastEvent = '';
      playEventSound(event);
    }
    render(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
