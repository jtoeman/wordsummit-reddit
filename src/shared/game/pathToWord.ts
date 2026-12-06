import type { Board, Path } from "./types";

export function pathToWord(path: Path, board: Board): string {
  return path
    .map(({ row, col }) => {
      const l = board[row][col].letter;
      return l === "Q" ? "QU" : l;
    })
    .join("");
}

// Returns the starting index in the expanded string for each tile
export function expansionStarts(path: Path, board: Board): number[] {
  const starts: number[] = [];
  let pos = 0;
  for (const { row, col } of path) {
    starts.push(pos);
    pos += board[row][col].letter === "Q" ? 2 : 1;
  }
  return starts;
}
