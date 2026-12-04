// TIDEWORDS letter bag: how letters are drawn, and what each letter is worth.
// Frequencies follow ordinary English text, so common letters show up often
// and rare letters stay rare — and pay more when you use them.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 2, D: 2, E: 1, F: 3, G: 2, H: 2, I: 1, J: 4,
  K: 3, L: 1, M: 2, N: 1, O: 1, P: 2, Q: 5, R: 1, S: 1, T: 1,
  U: 2, V: 4, W: 3, X: 5, Y: 2, Z: 5,
};

// A weighted bag: each letter appears as many times as its rough frequency
// in English, so common letters show up often and rare letters stay rare.
// Rare letters appear at least once, so every letter can be spelled.
const BAG =
  "EEEEEEEEEEEE" + "AAAAAAAAA" + "IIIIIIIII" + "OOOOOOOO" + "NNNNNN" +
  "RRRRRR" + "TTTTTT" + "LLLL" + "SSSS" + "UUUU" + "DDDD" + "GGGG" +
  "BB" + "CC" + "MM" + "PP" + "FF" + "HH" + "VV" + "WW" + "YY" +
  "KK" + "JJ" + "XX" + "QQ" + "ZZ";

/** Draw one random letter from the bag. */
export function drawLetter(random) {
  return BAG[Math.floor(random() * BAG.length)];
}

/** A tiny seeded random generator (mulberry32) so screenshot states are
 *  repeatable: the same seed always deals the same opening board. */
export function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Score for a word: letter values added up, times the word's length. */
export function wordBaseScore(word, goldenUsed) {
  let sum = 0;
  for (const ch of word.toUpperCase()) sum += LETTER_VALUES[ch] ?? 1;
  if (goldenUsed) sum *= 2;
  return sum * word.length;
}
