import { LETTER_VALUES, scorePath } from "../../shared/game/scoring";
import type { Board, Path, SpecialTile } from "../../shared/game/types";

export type BreakdownLetter = {
  label: string;
  value: number;
  special: SpecialTile;
};

export type ScoreBreakdown = {
  letters: BreakdownLetter[];
  lettersOnly: number;
  total: number;
};

// Every number comes from the game's own scorePath; "lettersOnly" is the same
// function run on a copy of the board with the special tiles stripped.
export function scoreBreakdown(path: Path, board: Board): ScoreBreakdown {
  const plainBoard: Board = board.map((row) => row.map((tile) => ({ ...tile, special: null })));

  return {
    letters: path.map(({ row, col }) => {
      const tile = board[row][col];
      return {
        label: tile.letter === "Q" ? "Qu" : tile.letter,
        value: LETTER_VALUES[tile.letter] ?? 1,
        special: tile.special,
      };
    }),
    lettersOnly: scorePath(path, plainBoard),
    total: scorePath(path, board),
  };
}
