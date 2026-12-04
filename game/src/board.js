// TIDEWORDS board: the 6x6 sea of letters and the tide that moves it.
// A tile is { letter, golden } — golden tiles are worth double when used.
// The board keeps its own rows so the tide can slide them and fresh letters
// can rain in from the top after a word is spelled.
import { drawLetter } from "./letters.js";

export const BOARD_SIZE = 6;

/** Deal a fresh board from the random source. One tile starts golden. */
export function newBoard(random) {
  const tiles = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    const line = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      line.push({ letter: drawLetter(random), golden: false });
    }
    tiles.push(line);
  }
  const board = { tiles, goldenRow: 0, goldenCol: 0 };
  placeGolden(board, random);
  return board;
}

/** Pick a new golden tile at random and mark it. */
export function placeGolden(board, random) {
  board.tiles[board.goldenRow][board.goldenCol].golden = false;
  board.goldenRow = Math.floor(random() * BOARD_SIZE);
  board.goldenCol = Math.floor(random() * BOARD_SIZE);
  board.tiles[board.goldenRow][board.goldenCol].golden = true;
}

/** The tide: every row slides one cell and wraps around — even rows slide
 *  left, odd rows slide right. The golden tile rides along with its row. */
export function slideTide(board) {
  for (let row = 0; row < BOARD_SIZE; row++) {
    const line = board.tiles[row];
    if (row % 2 === 0) {
      const first = line.shift();
      line.push(first);
    } else {
      const last = line.pop();
      line.unshift(last);
    }
  }
  // The golden flag travels with its tile, so find where it landed.
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board.tiles[row][col].golden) {
        board.goldenRow = row;
        board.goldenCol = col;
      }
    }
  }
}

/** Sink the used tiles: each used cell is refilled by the tile above it,
 *  and a fresh letter rains into the top of that column. Columns are
 *  handled bottom-up so a column with several used cells collapses in one
 *  pass instead of leaving gaps. */
export function refillUsed(board, usedCells, random) {
  const usedByColumn = new Map();
  for (const [row, col] of usedCells) {
    if (!usedByColumn.has(col)) usedByColumn.set(col, []);
    usedByColumn.get(col).push(row);
  }
  for (const [col, rows] of usedByColumn) {
    rows.sort((a, b) => b - a);
    for (const row of rows) {
      for (let r = row; r > 0; r--) board.tiles[r][col] = board.tiles[r - 1][col];
      board.tiles[0][col] = { letter: drawLetter(random), golden: false };
    }
  }
  // If the golden tile sank, crown a new one.
  let goldenAlive = false;
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board.tiles[row][col].golden) goldenAlive = true;
    }
  }
  if (!goldenAlive) placeGolden(board, random);
}

/** Two cells are neighbours when they touch, even diagonally. */
export function isNeighbour(a, b) {
  const dr = Math.abs(a[0] - b[0]);
  const dc = Math.abs(a[1] - b[1]);
  return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
}

/** The word spelled by a path of cells, in order. */
export function pathWord(board, path) {
  return path.map(([row, col]) => board.tiles[row][col].letter).join("");
}

/** True when the path touches the golden tile. */
export function pathUsesGolden(board, path) {
  return path.some(([row, col]) => row === board.goldenRow && col === board.goldenCol);
}
