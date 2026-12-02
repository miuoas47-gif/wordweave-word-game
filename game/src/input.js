// Wordweave input — keyboard + mouse. Calls back into world.js actions
// through the handlers object supplied by main.js.
import { CONFIG } from './config.js';
import { columnFromX } from './world.js';
import { BUTTONS } from './render.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Convert a mouse event to internal canvas coordinates (960x640 space).
function toCanvasCoords(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CONFIG.canvasWidth / rect.width;
  const scaleY = CONFIG.canvasHeight / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY,
  };
}

export function attachInput(canvas, state, handlers) {
  window.addEventListener('keydown', (evt) => {
    const key = evt.key;
    if (key === 'r' || key === 'R') {
      handlers.restart();
      return;
    }
    if (key === 'm' || key === 'M') {
      handlers.toggleMute();
      return;
    }
    if (state.phase === 'start') {
      if (key === 'Enter' || key === ' ') {
        evt.preventDefault();
        handlers.start();
      }
      return;
    }
    if (state.phase === 'over') return;
    switch (key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        evt.preventDefault();
        handlers.moveShuttle(-1);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        evt.preventDefault();
        handlers.moveShuttle(1);
        break;
      case ' ':
        evt.preventDefault();
        handlers.catchLetter();
        break;
      case 'Backspace':
        evt.preventDefault();
        handlers.dropLast();
        break;
      case 'Enter':
        evt.preventDefault();
        handlers.submit();
        break;
      default:
        break;
    }
  });

  canvas.addEventListener('click', (evt) => {
    const { x, y } = toCanvasCoords(canvas, evt);
    if (state.phase === 'start') {
      handlers.start();
      return;
    }
    if (state.phase === 'over') return;
    if (inRect(x, y, BUTTONS.catch)) {
      handlers.catchLetter();
      return;
    }
    if (inRect(x, y, BUTTONS.submit)) {
      handlers.submit();
      return;
    }
    // Clicking a column moves the shuttle there.
    if (y < CONFIG.bottomY) {
      handlers.moveShuttleTo(columnFromX(x));
    }
  });
}
