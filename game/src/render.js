// TIDEWORDS render: everything the player sees, as plain DOM.
// The board is a grid of buttons, so it is crisp at any size and readable
// when a screenshot is shrunk. The title screen carries the rules, the
// controls and the twist; the play screen shows the board, the word being
// spelled, the clock, the score and the words found; the end screen shows
// the round's results.
import { BOARD_SIZE } from "./board.js";
import { ROUND_SECONDS, currentWord, longestWord } from "./game.js";

const LETTER_HINT = {
  A: 1, B: 3, C: 2, D: 2, E: 1, F: 3, G: 2, H: 2, I: 1, J: 4,
  K: 3, L: 1, M: 2, N: 1, O: 1, P: 2, Q: 5, R: 1, S: 1, T: 1,
  U: 2, V: 4, W: 3, X: 5, Y: 2, Z: 5,
};

export function buildShell(root) {
  root.innerHTML = `
    <header class="topbar">
      <div class="brand"><span class="wave">🌊</span> TIDEWORDS</div>
      <div class="tagline">the word game where the board moves</div>
    </header>
    <main class="stage">
      <section id="title-screen" class="screen" hidden>
        <h1>TIDEWORDS</h1>
        <p class="subtitle">Spell words on a sea of letters — after every word, the tide rolls and the whole board shifts.</p>
        <div class="howto">
          <h2>How to play</h2>
          <ol>
            <li><b>Spell a word</b> by tapping tiles that touch each other — sideways, up, down or diagonally. Each tile once per word, at least 3 letters.</li>
            <li><b>Press ENTER or SPELL IT</b> to score. Real words only — the wordbook holds common English words.</li>
            <li><b>The tide rolls:</b> your tiles sink, fresh letters rain in, then every row slides one cell and wraps around. Your next word is on a new board.</li>
            <li><b>Golden tiles are worth double.</b> Spell fast: words within 8 seconds build a streak that multiplies your points.</li>
            <li>You have <b>90 seconds</b>. Most points wins — there is no losing, only a better tide.</li>
          </ol>
          <h2>Controls</h2>
          <p class="controls"><b>Mouse:</b> click tiles to spell · <b>Keyboard:</b> arrow keys move, <kbd>Space</kbd> picks a tile, <kbd>Backspace</kbd> takes one back, <kbd>Enter</kbd> spells the word, <kbd>Esc</kbd> clears it.</p>
        </div>
        <button id="start-button" class="big-button">▶ Start the tide — 90 seconds</button>
        <p class="fineprint">No account, no network, no timer but the one on screen. Words are scored by letter value × word length, times your streak.</p>
      </section>
      <section id="play-screen" class="screen" hidden>
        <div class="hud">
          <div class="hud-box"><span class="hud-label">SCORE</span><span id="score" class="hud-value">0</span></div>
          <div class="hud-box"><span class="hud-label">TIME</span><span id="clock" class="hud-value">1:30</span></div>
          <div class="hud-box"><span class="hud-label">WORDS</span><span id="word-count" class="hud-value">0</span></div>
          <div class="hud-box"><span class="hud-label">STREAK</span><span id="streak" class="hud-value">—</span></div>
        </div>
        <div class="play-area">
          <div class="board-wrap">
            <div id="board" class="board" role="grid" aria-label="Letter board"></div>
            <p class="tide-note">🌊 After each word the tide slides every row — even rows left, odd rows right.</p>
          </div>
          <aside class="side">
            <div class="word-box">
              <span class="hud-label">YOUR WORD</span>
              <div id="current-word" class="current-word">—</div>
              <div class="word-actions">
                <button id="spell-button" class="action-button">SPELL IT ⏎</button>
                <button id="clear-button" class="action-button ghost">Clear</button>
              </div>
              <p id="feedback" class="feedback" role="status"></p>
            </div>
            <div class="found-box">
              <span class="hud-label">WORDS FOUND</span>
              <ol id="found-list" class="found-list"></ol>
              <p id="no-words" class="muted">No words yet — spell your first!</p>
            </div>
          </aside>
        </div>
      </section>
      <section id="end-screen" class="screen" hidden>
        <h1>The tide goes out…</h1>
        <p class="subtitle">Your 90 seconds are up. Here is how the round went.</p>
        <div class="results">
          <div class="result-big"><span class="hud-label">FINAL SCORE</span><span id="final-score" class="big-score">0</span></div>
          <div class="result-grid">
            <div class="result-cell"><span class="hud-label">WORDS SPELLED</span><span id="final-count" class="result-value">0</span></div>
            <div class="result-cell"><span class="hud-label">LONGEST WORD</span><span id="final-longest" class="result-value">—</span></div>
            <div class="result-cell"><span class="hud-label">BEST WORD</span><span id="final-best" class="result-value">—</span></div>
            <div class="result-cell"><span class="hud-label">TIDES ROLLED</span><span id="final-tides" class="result-value">0</span></div>
          </div>
          <div class="found-box">
            <span class="hud-label">YOUR WORDS</span>
            <ol id="final-list" class="found-list"></ol>
          </div>
        </div>
        <button id="again-button" class="big-button">↻ Play again — new tide</button>
      </section>
    </main>
    <footer class="foot">TIDEWORDS · a word game where the board moves · letters: common = 1, rare = up to 5 · golden tile = double</footer>
  `;
  return {
    title: root.querySelector("#title-screen"),
    play: root.querySelector("#play-screen"),
    end: root.querySelector("#end-screen"),
    board: root.querySelector("#board"),
    score: root.querySelector("#score"),
    clock: root.querySelector("#clock"),
    wordCount: root.querySelector("#word-count"),
    streak: root.querySelector("#streak"),
    currentWord: root.querySelector("#current-word"),
    feedback: root.querySelector("#feedback"),
    foundList: root.querySelector("#found-list"),
    noWords: root.querySelector("#no-words"),
    startButton: root.querySelector("#start-button"),
    spellButton: root.querySelector("#spell-button"),
    clearButton: root.querySelector("#clear-button"),
    againButton: root.querySelector("#again-button"),
    finalScore: root.querySelector("#final-score"),
    finalCount: root.querySelector("#final-count"),
    finalLongest: root.querySelector("#final-longest"),
    finalBest: root.querySelector("#final-best"),
    finalTides: root.querySelector("#final-tides"),
    finalList: root.querySelector("#final-list"),
  };
}

/** (Re)build the board buttons for the current game state. */
export function renderBoard(els, game, onTile) {
  els.board.innerHTML = "";
  const pathSet = new Set(game.path.map(([r, c]) => `${r},${c}`));
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const tile = game.board.tiles[row][col];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tile";
      button.dataset.row = String(row);
      button.dataset.col = String(col);
      if (tile.golden) button.classList.add("golden");
      if (pathSet.has(`${row},${col}`)) {
        button.classList.add("picked");
        const step = game.path.findIndex(([r, c]) => r === row && c === col) + 1;
        button.classList.add(`pick-${step}`);
        // The corner shows the tile's step in the word, so the order you
        // spelled is visible at a glance.
        button.innerHTML = `<span class="letter">${tile.letter}</span><span class="value step">${step}</span>`;
      } else {
        button.innerHTML = `<span class="letter">${tile.letter}</span><span class="value">${LETTER_HINT[tile.letter] ?? 1}</span>`;
      }
      if (game.cursor[0] === row && game.cursor[1] === col) button.classList.add("cursor");
      button.setAttribute("aria-label", `Letter ${tile.letter}, worth ${LETTER_HINT[tile.letter] ?? 1}${tile.golden ? ", golden, double" : ""}`);
      button.addEventListener("click", () => onTile(row, col));
      els.board.appendChild(button);
    }
  }
}

/** Refresh the HUD, the word being spelled, the feedback and the found list. */
export function renderHud(els, game) {
  const minutes = Math.floor(game.secondsLeft / 60);
  const seconds = game.secondsLeft % 60;
  els.clock.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`;
  els.clock.classList.toggle("urgent", game.secondsLeft <= 10 && game.screen === "play");
  els.score.textContent = String(game.score);
  els.wordCount.textContent = String(game.words.length);
  els.streak.textContent = game.streak > 1 ? `x${game.streakMultiplier.toFixed(2).replace(/\.?0+$/, "")} · ${game.streak}` : "—";
  const word = currentWord(game);
  els.currentWord.textContent = word === "" ? "—" : word;
  els.currentWord.classList.toggle("ready", word.length >= 3);
  els.feedback.textContent = game.feedback;
  els.feedback.className = `feedback ${game.feedbackKind}`;
  els.spellButton.disabled = word.length < 3;
  if (game.words.length === 0) {
    els.foundList.innerHTML = "";
    els.noWords.hidden = false;
  } else {
    els.noWords.hidden = true;
    els.foundList.innerHTML = game.words
      .map((w) => `<li><span class="found-word">${w.text}</span><span class="found-points">+${w.points}</span></li>`)
      .join("");
  }
}

/** Fill in the end screen with the round's results. */
export function renderEnd(els, game) {
  els.finalScore.textContent = String(game.score);
  els.finalCount.textContent = String(game.words.length);
  const longest = longestWord(game);
  els.finalLongest.textContent = longest ? `${longest.text} (${longest.text.length})` : "—";
  els.finalBest.textContent = game.best ? `${game.best.text} (+${game.best.points})` : "—";
  els.finalTides.textContent = String(game.tideCount);
  els.finalList.innerHTML = game.words.length === 0
    ? `<li class="muted">No words this round — the tide is patient. Try again!</li>`
    : game.words.map((w) => `<li><span class="found-word">${w.text}</span><span class="found-points">+${w.points}</span></li>`).join("");
}

/** Show exactly one screen: title, play or end. */
export function showScreen(els, screen) {
  els.title.hidden = screen !== "title";
  els.play.hidden = screen !== "play";
  els.end.hidden = screen !== "end";
}

/** Redraw everything for the current game state. */
export function renderAll(els, game, onTile) {
  showScreen(els, game.screen);
  if (game.screen === "play") {
    renderBoard(els, game, onTile);
    renderHud(els, game);
  } else if (game.screen === "end") {
    renderEnd(els, game);
  }
}
