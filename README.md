# TIDEWORDS

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tianchen0012/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tianchen0012/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**TIDEWORDS** is a word game where the board moves. You spell words on a
6×6 sea of letters — and after every word you spell, the tide rolls: your
tiles sink, fresh letters rain in from the top, and then every row of the
board slides one cell and wraps around. The board you just learned is gone;
your next word is on a new one.

## The twist

Most word games give you a fixed board and let you plan. Here the board is
a tide: it shifts under you after every single word. Even rows slide left,
odd rows slide right, so a word you were lining up may drift apart — or two
letters that were far away may suddenly touch. You are not just finding
words, you are reading a board that keeps moving, and the best players spell
fast, before the tide changes everything again.

Golden tiles are worth double letter value, and words spelled within 8
seconds of the last one build a streak multiplier (up to ×2), so speed and
flow pay.

## How to play

Serve `game/` with any static server (for example `node serve.ts` from the
repo root) and open `game/index.html` in desktop Chrome. No network
requests, no external assets, no build step, no install.

- **Spell a word** by clicking tiles that touch each other — sideways, up,
  down or diagonally. Each tile once per word, at least 3 letters.
- **ENTER or SPELL IT** scores the word. Only words in the game's wordbook
  count (common English words, 3–7 letters).
- **The tide rolls** after each accepted word: used tiles sink, new letters
  rain in, every row slides one cell.
- **90 seconds** on the clock. Most points wins the round.

### Controls

- **Mouse:** click tiles to spell; click the last tile again to take it back
- **Keyboard:** arrow keys move the cursor, **Space** picks a tile,
  **Backspace** takes one back, **Enter** spells the word, **Esc** clears it

### Scoring

Points = (letter values added up) × word length, × streak multiplier.
Common letters are worth 1, rare ones up to 5; a word that uses the golden
tile doubles its letter values first.

## The build

Plain HTML, CSS and vanilla JavaScript — no library, no build step. The
source is split by job so each file does one thing:

- `game/index.html` — the page shell
- `game/styles.css` — the deep-sea look
- `game/src/main.js` — wiring: input, clock, screen flow
- `game/src/game.js` — the round: state, timer, scoring, streaks
- `game/src/board.js` — the 6×6 sea: dealing, the tide slide, refills
- `game/src/letters.js` — the letter bag, letter values, seeded random
- `game/src/words.js` — the wordbook the game accepts
- `game/src/render.js` — everything the player sees, as plain DOM
- `game/src/shots.js` — the `?shot=start|play|end` screenshot states
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

Screenshots are real renders of the app in headless Chromium, one per state
(title with the rules, a round in progress, the results screen), taken with
`?shot=` states from `shots.json`.
