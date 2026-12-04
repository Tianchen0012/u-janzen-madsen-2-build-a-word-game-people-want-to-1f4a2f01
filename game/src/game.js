// TIDEWORDS game: the round itself — state, timer, scoring and streaks.
// One round lasts 90 seconds. The player spells words from the board; each
// accepted word sinks its tiles, rains fresh letters in, and then the tide
// slides every row. Words spelled quickly in a row build a streak that
// multiplies the points, so the game rewards keeping the flow going.
import { newBoard, slideTide, refillUsed, pathWord, pathUsesGolden, isNeighbour } from "./board.js";
import { isWord } from "./words.js";
import { seededRandom, wordBaseScore } from "./letters.js";

export const ROUND_SECONDS = 90;
export const MIN_WORD = 3;
export const STREAK_WINDOW_MS = 8000;

/** A fresh game in its title state. `seed` fixes the opening board. */
export function newGame(seed) {
  const random = seededRandom(seed ?? Math.floor(Math.random() * 1e9));
  return {
    seed,
    random,
    screen: "title", // title | play | end
    board: newBoard(random),
    path: [], // cells of the word being spelled, in order
    cursor: [2, 2], // keyboard cursor cell
    score: 0,
    words: [], // { text, points } in the order they were spelled
    best: null, // the highest-scoring word so far
    streak: 0,
    streakMultiplier: 1,
    lastWordAt: 0,
    secondsLeft: ROUND_SECONDS,
    feedback: "",
    feedbackKind: "", // ok | bad | info
    tideCount: 0,
    startedAt: 0,
    endedAt: 0,
  };
}

/** Begin a round: fresh board, clock running. */
export function startRound(game) {
  game.board = newBoard(game.random);
  game.path = [];
  game.score = 0;
  game.words = [];
  game.best = null;
  game.streak = 0;
  game.streakMultiplier = 1;
  game.secondsLeft = ROUND_SECONDS;
  game.feedback = "Spell a word — tap tiles next to each other!";
  game.feedbackKind = "info";
  game.tideCount = 0;
  game.screen = "play";
  game.startedAt = Date.now();
}

/** Add a cell to the word being spelled, when the rules allow it:
 *  the first cell is always free, later cells must neighbour the last one
 *  and must not already be in the path. Returns true when it was added. */
export function addCell(game, row, col) {
  if (game.screen !== "play") return false;
  if (game.path.some(([r, c]) => r === row && c === col)) return false;
  if (game.path.length > 0) {
    const last = game.path[game.path.length - 1];
    if (!isNeighbour(last, [row, col])) return false;
  }
  game.path.push([row, col]);
  game.cursor = [row, col];
  return true;
}

/** Take the last cell back off the word being spelled. */
export function undoCell(game) {
  game.path.pop();
}

/** Clear the word being spelled. */
export function clearPath(game) {
  game.path = [];
}

/** The word the player has spelled so far, as text. */
export function currentWord(game) {
  return pathWord(game.board, game.path);
}

/** Submit the word being spelled. Scores it, sinks its tiles and lets the
 *  tide roll when it is a real word; otherwise says why it was refused. */
export function submitWord(game) {
  if (game.screen !== "play") return;
  const word = currentWord(game);
  if (word.length < MIN_WORD) {
    game.feedback = `Too short — words need at least ${MIN_WORD} letters.`;
    game.feedbackKind = "bad";
    game.path = [];
    return;
  }
  if (!isWord(word)) {
    game.feedback = `"${word}" is not in the wordbook — try another.`;
    game.feedbackKind = "bad";
    game.streak = 0;
    game.streakMultiplier = 1;
    game.path = [];
    return;
  }
  if (game.words.some((w) => w.text === word)) {
    game.feedback = `"${word}" was already spelled — find a new one.`;
    game.feedbackKind = "bad";
    game.path = [];
    return;
  }
  const golden = pathUsesGolden(game.board, game.path);
  const now = Date.now();
  if (now - game.lastWordAt <= STREAK_WINDOW_MS) {
    game.streak += 1;
  } else {
    game.streak = 1;
  }
  game.streakMultiplier = 1 + Math.min(game.streak - 1, 4) * 0.25;
  const base = wordBaseScore(word, golden);
  const points = Math.round(base * game.streakMultiplier);
  game.score += points;
  const entry = { text: word, points };
  game.words.push(entry);
  if (!game.best || points > game.best.points) game.best = entry;
  game.lastWordAt = now;
  refillUsed(game.board, game.path, game.random);
  slideTide(game.board);
  game.tideCount += 1;
  game.path = [];
  const streakText = game.streak > 1 ? ` Streak x${game.streakMultiplier.toFixed(2).replace(/\.?0+$/, "")} — keep going!` : "";
  const goldenText = golden ? " Golden tile! Double letters." : "";
  game.feedback = `"${word}" +${points} points! The tide rolls…${goldenText}${streakText}`;
  game.feedbackKind = "ok";
}

/** One clock tick (called once a second while playing). */
export function tickClock(game) {
  if (game.screen !== "play") return;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    endRound(game);
  }
}

/** End the round and show the results screen. */
export function endRound(game) {
  game.screen = "end";
  game.endedAt = Date.now();
  game.path = [];
}

/** The longest word spelled this round, or null. */
export function longestWord(game) {
  if (game.words.length === 0) return null;
  return game.words.reduce((a, b) => (b.text.length > a.text.length ? b : a));
}
