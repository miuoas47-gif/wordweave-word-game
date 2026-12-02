// Wordweave canvas rendering — draws the loom, letters, shuttle, tray,
// HUD, start screen and game-over screen. Pure drawing from state.
import { CONFIG } from './config.js';
import { columnCenterX } from './world.js';

const C = CONFIG.colors;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTile(ctx, cx, y, letter, size) {
  const half = size / 2;
  ctx.fillStyle = C.tile;
  roundRect(ctx, cx - half, y - half, size, size, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a94a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = C.tileText;
  ctx.font = `bold ${Math.round(size * 0.58)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, cx, y + 1);
}

function drawLoom(ctx, state) {
  const { canvasWidth, canvasHeight, columns, colWidth, colOffsetX, hudHeight } = CONFIG;
  ctx.fillStyle = C.loom;
  ctx.fillRect(0, hudHeight, canvasWidth, CONFIG.bottomY - hudHeight + 40);
  // Vertical warp threads.
  ctx.strokeStyle = C.loomLine;
  ctx.lineWidth = 2;
  for (let c = 0; c <= columns; c++) {
    const x = colOffsetX + c * colWidth;
    ctx.beginPath();
    ctx.moveTo(x, hudHeight);
    ctx.lineTo(x, CONFIG.bottomY + 20);
    ctx.stroke();
  }
  // Bottom knot line.
  ctx.strokeStyle = '#6b5570';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.bottomY);
  ctx.lineTo(canvasWidth, CONFIG.bottomY);
  ctx.stroke();
  // Knots (missed letters) as small tangles at the bottom.
  ctx.fillStyle = C.bad;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < state.knots; i++) {
    const kx = 24 + i * 26;
    ctx.beginPath();
    ctx.arc(kx, CONFIG.bottomY + 12, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('X', kx - 5, CONFIG.bottomY + 12);
    ctx.fillStyle = C.bad;
  }
  ctx.fillStyle = C.hudText;
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (state.knots > 0) {
    ctx.fillText(`knots ${state.knots}/5`, 24 + state.knots * 26 + 8, CONFIG.bottomY + 12);
  }
}

function drawHud(ctx, state) {
  const { canvasWidth, hudHeight } = CONFIG;
  ctx.fillStyle = '#241b3d';
  ctx.fillRect(0, 0, canvasWidth, hudHeight);
  ctx.fillStyle = C.hudText;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`SCORE ${state.score}`, 20, hudHeight / 2);
  ctx.font = '16px sans-serif';
  ctx.fillText(`Wave ${state.wave}`, 260, hudHeight / 2);
  ctx.fillText(`Words ${state.wordsFound}`, 370, hudHeight / 2);
  ctx.fillText(`Combo x${state.combo.toFixed(2)}`, 500, hudHeight / 2);
  const best = state.bestWord ? `${state.bestWord.toUpperCase()} +${state.bestWordScore}` : '—';
  ctx.fillText(`Best: ${best}`, 640, hudHeight / 2);
  // Lives as hearts, top right.
  ctx.textAlign = 'right';
  ctx.font = '22px sans-serif';
  let hearts = '';
  for (let i = 0; i < CONFIG.lives; i++) {
    hearts += i < state.lives ? '♥' : '♡';
  }
  ctx.fillStyle = '#ff7a9e';
  ctx.fillText(hearts, canvasWidth - 20, hudHeight / 2);
}

function drawShuttle(ctx, state) {
  const cx = columnCenterX(state.shuttleCol);
  const y = CONFIG.bottomY - 14;
  ctx.fillStyle = C.shuttle;
  ctx.beginPath();
  ctx.moveTo(cx - 44, y - 16);
  ctx.lineTo(cx + 44, y - 16);
  ctx.lineTo(cx + 30, y + 16);
  ctx.lineTo(cx - 30, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1533';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHUTTLE', cx, y + 1);
  // Column highlight.
  ctx.strokeStyle = 'rgba(127,227,195,0.35)';
  ctx.lineWidth = 3;
  const x0 = CONFIG.colOffsetX + state.shuttleCol * CONFIG.colWidth;
  ctx.strokeRect(x0 + 2, CONFIG.hudHeight + 2, CONFIG.colWidth - 4, CONFIG.bottomY - CONFIG.hudHeight);
}

function drawTray(ctx, state) {
  const { canvasWidth, trayY, trayHeight, tileSize } = CONFIG;
  ctx.fillStyle = C.tray;
  ctx.fillRect(0, trayY, canvasWidth, trayHeight);
  ctx.fillStyle = C.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('WORD TRAY', 20, trayY + trayHeight / 2);
  // Tray letter slots.
  const slotSize = 44;
  const startX = 170;
  for (let i = 0; i < CONFIG.trayMax; i++) {
    const cx = startX + i * 52 + slotSize / 2;
    ctx.strokeStyle = '#6b5a94';
    ctx.lineWidth = 2;
    roundRect(ctx, cx - slotSize / 2, trayY + 6, slotSize, slotSize, 6);
    ctx.stroke();
    if (i < state.tray.length) {
      drawTile(ctx, cx, trayY + trayHeight / 2, state.tray[i], slotSize);
    }
  }
  // On-screen buttons.
  drawButton(ctx, 640, trayY + 8, 130, 40, 'CATCH', 'catch');
  drawButton(ctx, 790, trayY + 8, 130, 40, 'SUBMIT ⏎', 'submit');
  // Feedback line under the tray.
  if (state.feedback) {
    ctx.fillStyle = state.feedbackKind === 'good' ? C.good : C.bad;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.feedback, canvasWidth / 2, trayY + trayHeight + 18);
  }
}

export const BUTTONS = {
  catch: { x: 640, y: 568, w: 130, h: 40 },
  submit: { x: 790, y: 568, w: 130, h: 40 },
};

function drawButton(ctx, x, y, w, h, label, _id) {
  ctx.fillStyle = C.button;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = C.buttonText;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function drawStartScreen(ctx, state) {
  const { canvasWidth, canvasHeight } = CONFIG;
  ctx.fillStyle = C.background;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.tile;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('WORDWEAVE', canvasWidth / 2, 110);
  ctx.fillStyle = C.shuttle;
  ctx.font = 'italic 24px sans-serif';
  ctx.fillText('weave words from falling letters', canvasWidth / 2, 160);
  ctx.fillStyle = C.hudText;
  ctx.font = '19px sans-serif';
  const lines = [
    'Letters rain down the loom. Move the shuttle, catch letters,',
    'and weave them into real English words before they hit the floor.',
    '',
    '← → or A / D — move the shuttle    Click a column — jump there',
    'SPACE — catch a letter    BACKSPACE — drop a tray letter',
    'ENTER — submit your word    M — mute    R — restart',
    '',
    'Score = letter values × word length × combo.',
    'Every 5 words the wave rises and letters fall faster.',
    '5 knots on the floor cost a life. You have 3 lives.',
    '',
    'Press ENTER or click to start weaving!',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, canvasWidth / 2, 205 + i * 27);
  });
  // Decorative tiles.
  ['W', 'O', 'R', 'D'].forEach((ch, i) => {
    drawTile(ctx, canvasWidth / 2 - 120 + i * 80, 600, ch, 56);
  });
  void state;
}

function drawGameOverScreen(ctx, state) {
  const { canvasWidth, canvasHeight } = CONFIG;
  ctx.fillStyle = 'rgba(20,12,36,0.92)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.bad;
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('GAME OVER', canvasWidth / 2, 130);
  ctx.fillStyle = C.hudText;
  ctx.font = '26px sans-serif';
  const best = state.bestWord ? state.bestWord.toUpperCase() : '—';
  const lines = [
    `Final score: ${state.score}`,
    `Best word: ${best}  (+${state.bestWordScore})`,
    `Words found: ${state.wordsFound}`,
    `Wave reached: ${state.wave}`,
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, canvasWidth / 2, 230 + i * 44);
  });
  ctx.fillStyle = C.shuttle;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R to play again', canvasWidth / 2, 440);
}

export function render(ctx, state) {
  const { canvasWidth, canvasHeight } = CONFIG;
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = C.background;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  if (state.phase === 'start') {
    drawStartScreen(ctx, state);
    return;
  }
  drawLoom(ctx, state);
  // Falling letters.
  for (const l of state.letters) {
    drawTile(ctx, columnCenterX(l.col), l.y, l.letter, CONFIG.tileSize);
  }
  drawShuttle(ctx, state);
  drawHud(ctx, state);
  drawTray(ctx, state);
  if (state.phase === 'over') {
    drawGameOverScreen(ctx, state);
  }
}
