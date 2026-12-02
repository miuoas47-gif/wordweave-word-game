# wordweave-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/miuoas47-gif/wordweave-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/miuoas47-gif/wordweave-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordweave** — weave words from falling letters. A small, original, playable word game built for the make.fun bounty "Build a Word Game People Want to Play".

## How to play

Letters rain down a 7-column loom. Move the shuttle under a column, catch letters into your word tray (up to 8), and submit real English words before the letters hit the floor.

- **Move the shuttle:** ← → or A / D, or click a column
- **Catch a letter:** SPACE (or the on-screen CATCH button)
- **Drop the last tray letter:** BACKSPACE
- **Submit your word:** ENTER (or the on-screen SUBMIT button)
- **Mute:** M — **Restart:** R

## Scoring

Each letter has a value (common letters 1, uncommon 2, rare J/Q/X/Z 5). A valid word scores `letter values × word length × combo`. The combo grows +0.25 per consecutive valid word, up to ×3. An invalid word tangles the loom and costs 1 life. Letters that reach the bottom become knots — 5 knots cost 1 life. Every 5 valid words the wave rises and letters fall faster. You have 3 lives.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network, no dependencies.

## Build the dossier

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into the output dir and writes `dossier.json` with the house library in `vendor/makefun-game.ts`.

---

Built for the make.fun bounty — play more at https://make.fun/?ref=6gvkzysc
