import type { Board, Path } from "./types";

export const LETTER_VALUES: Record<string, number> = {
  A: 1,  B: 3,  C: 3,  D: 2,  E: 1,  F: 4,  G: 2,  H: 4,
  I: 1,  J: 8,  K: 5,  L: 1,  M: 3,  N: 1,  O: 1,  P: 3,
  Q: 10, R: 1,  S: 1,  T: 1,  U: 1,  V: 4,  W: 4,  X: 8,
  Y: 4,  Z: 10,
};

export function scorePath(path: Path, board: Board): number {
  if (path.length === 0) return 0;

  let letterSum = 0;
  let wordMultiplier = 1;

  for (const { row, col } of path) {
    const tile = board[row][col];
    let letterVal = LETTER_VALUES[tile.letter] ?? 1;

    if (tile.special === "DL") letterVal *= 2;
    else if (tile.special === "TL") letterVal *= 3;
    else if (tile.special === "DW") wordMultiplier *= 2;
    else if (tile.special === "TW") wordMultiplier *= 3;

    letterSum += letterVal;
  }

  return letterSum * wordMultiplier;
}
