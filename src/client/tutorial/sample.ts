import type { Board, Path, SpecialTile } from "../../shared/game/types";

// Fixed demo data for the walkthrough. Never today's board, so a new player
// can't spoil the real one. Same sample as the web version.

const LETTERS = ["TRTAE", "SOUDL", "NYACK", "MILPE", "BROGF"];

const SPECIALS: SpecialTile[][] = [
  [null, null, "DL", null, null],
  [null, "DW", null, "DL", null],
  ["DL", null, "TL", null, "DL"],
  [null, "DL", null, "DW", null],
  [null, null, "TW", null, null],
];

export const SAMPLE_BOARD: Board = LETTERS.map((row, r) =>
  [...row].map((letter, c) => ({ row: r, col: c, letter, special: SPECIALS[r][c] })),
);

function path(...pairs: [number, number][]): Path {
  return pairs.map(([row, col]) => ({ row, col }));
}

export type SampleWord = {
  word: string;
  path: Path;
};

// The sample target word used by the colors demo.
export const SAMPLE_TARGET: SampleWord = {
  word: "STONY",
  path: path([1, 0], [0, 0], [1, 1], [2, 0], [2, 1]),
};

// A guess against the sample target that shows every state:
// S green, N yellow, O green, U gray, T yellow with stripes (a different T tile).
export const SAMPLE_GUESS: SampleWord = {
  word: "SNOUT",
  path: path([1, 0], [2, 0], [1, 1], [1, 2], [0, 2]),
};

// Words offered in the scoring demo.
export const SAMPLE_SCORE_WORDS: SampleWord[] = [
  { word: "TROUT", path: path([0, 0], [0, 1], [1, 1], [1, 2], [0, 2]) },
  { word: "ROYAL", path: path([0, 1], [1, 1], [2, 1], [2, 2], [3, 2]) },
  { word: "PLAIN", path: path([3, 3], [3, 2], [2, 2], [3, 1], [2, 0]) },
];
