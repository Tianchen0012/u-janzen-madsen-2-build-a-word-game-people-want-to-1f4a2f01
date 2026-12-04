// TIDEWORDS shots: the ?shot= states the screenshots are taken in.
// ?shot=start shows the title screen with the rules; ?shot=play shows a
// round in progress with words already found and a word half-spelled;
// ?shot=end shows the results of a finished round. Each state is built by
// really playing the game (the play and end states spell words the solver
// finds on the board), so the screenshots are honest renders of the app.
import { BOARD_SIZE, isNeighbour } from "./board.js";
import { isWord, WORDS } from "./words.js";
import { startRound, addCell, submitWord, endRound } from "./game.js";

/** Find one path on the board spelling a word in the wordbook, up to 7
 *  letters, preferring longer words — the solver the screenshot states use
 *  to play real words. It stops early on a 6+ letter word: good enough for
 *  a lively board, and quick enough to run at page load. Returns the path
 *  or null when the board holds no word. */
export function findWordPath(board, exclude) {
  const seen = new Set(exclude ?? []);
  let best = null;
  const dirs = [-1, 0, 1];
  function walk(path, used) {
    const word = path.map(([r, c]) => board.tiles[r][c].letter).join("");
    if (word.length >= 3 && isWord(word) && !seen.has(word)) {
      if (!best || word.length > best.word.length) best = { word, path: [...path] };
    }
    if (word.length >= 7) return;
    const [lastR, lastC] = path[path.length - 1];
    for (const dr of dirs) {
      for (const dc of dirs) {
        if (dr === 0 && dc === 0) continue;
        const r = lastR + dr;
        const c = lastC + dc;
        if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) continue;
        if (used.has(`${r},${c}`)) continue;
        used.add(`${r},${c}`);
        path.push([r, c]);
        walk(path, used);
        path.pop();
        used.delete(`${r},${c}`);
      }
    }
  }
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      walk([[r, c]], new Set([`${r},${c}`]));
      if (best && best.word.length >= 6) return best;
    }
  }
  return best;
}

/** Play a few real words on the board so the shot shows a lived-in round. */
export function playSomeWords(game, count) {
  const spelled = [];
  for (let i = 0; i < count; i++) {
    const found = findWordPath(game.board, spelled);
    if (!found) break;
    for (const [r, c] of found.path) addCell(game, r, c);
    submitWord(game);
    spelled.push(found.word);
  }
  return spelled;
}

/** Put the game into the state named by the ?shot= query (?shot=start,
 *  ?shot=play or ?shot=end), using ?seed= for the board. */
export function applyShot(game, query) {
  const shot = query.get("shot") ?? "start";
  if (shot === "play") {
    startRound(game);
    playSomeWords(game, 3);
    game.secondsLeft = 47;
    game.streak = 2;
    game.streakMultiplier = 1.25;
    // Leave a word half-spelled on the board for the screenshot.
    const found = findWordPath(game.board, game.words.map((w) => w.text));
    if (found) {
      const half = found.path.slice(0, Math.max(3, found.path.length - 1));
      for (const [r, c] of half) addCell(game, r, c);
      game.feedback = `Spelling "${found.word.slice(0, half.length)}…" — one more tile!`;
      game.feedbackKind = "info";
    }
  } else if (shot === "end") {
    startRound(game);
    playSomeWords(game, 5);
    game.secondsLeft = 0;
    endRound(game);
  }
  // "start" (and anything else) leaves the title screen as it is.
}
