// TIDEWORDS main: wire the game to the page.
// Builds the screens, starts the clock, and handles mouse and keyboard
// input. The ?shot= query (start, play, end) picks a screenshot state;
// without it the game opens on the title screen.
import { newGame, startRound, addCell, undoCell, clearPath, submitWord, tickClock } from "./game.js";
import { buildShell, renderAll } from "./render.js";
import { applyShot } from "./shots.js";
import { BOARD_SIZE } from "./board.js";

const query = new URLSearchParams(window.location.search);
const seed = Number(query.get("seed") ?? "") || Math.floor(Math.random() * 1e9);
const game = newGame(seed);
const els = buildShell(document.getElementById("app"));

let clockTimer = null;

function draw() {
  renderAll(els, game, onTile);
}

function onTile(row, col) {
  if (game.screen !== "play") return;
  // Tapping the last tile of the word takes it back off; tapping a tile
  // already in the word does nothing; otherwise the tile joins the word.
  const last = game.path[game.path.length - 1];
  if (last && last[0] === row && last[1] === col) {
    undoCell(game);
  } else {
    addCell(game, row, col);
  }
  draw();
}

function beginRound() {
  startRound(game);
  draw();
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = setInterval(() => {
    tickClock(game);
    draw();
    if (game.screen !== "play") clearInterval(clockTimer);
  }, 1000);
}

els.startButton.addEventListener("click", beginRound);
els.againButton.addEventListener("click", beginRound);
els.spellButton.addEventListener("click", () => {
  submitWord(game);
  draw();
});
els.clearButton.addEventListener("click", () => {
  clearPath(game);
  draw();
});

document.addEventListener("keydown", (event) => {
  if (game.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    beginRound();
    return;
  }
  if (game.screen === "end" && event.key === "Enter") {
    beginRound();
    return;
  }
  if (game.screen !== "play") return;
  const [row, col] = game.cursor;
  if (event.key.startsWith("Arrow")) {
    event.preventDefault();
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const [dr, dc] = moves[event.key];
    game.cursor = [
      Math.max(0, Math.min(BOARD_SIZE - 1, row + dr)),
      Math.max(0, Math.min(BOARD_SIZE - 1, col + dc)),
    ];
  } else if ((event.key === " " || event.key === "Enter") && game.path.length === 0) {
    // Space (or Enter with no word started) picks the cursor's tile.
    event.preventDefault();
    onTile(row, col);
  } else if (event.key === "Enter") {
    event.preventDefault();
    submitWord(game);
  } else if (event.key === "Backspace") {
    event.preventDefault();
    undoCell(game);
  } else if (event.key === "Escape") {
    clearPath(game);
  }
  draw();
});

// Screenshot states open straight into the state the query names.
applyShot(game, query);
draw();
