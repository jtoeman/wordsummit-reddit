import type { Board, Path, TileFeedback } from "./types";
import { expansionStarts } from "./pathToWord";

// Maps each expanded char index to the index of the tile (in `path`) it came from
function charToTileIndex(starts: number[], charLen: number): number[] {
  const map = new Array(charLen).fill(0);
  for (let t = 0; t < starts.length; t++) {
    const start = starts[t];
    const end = t + 1 < starts.length ? starts[t + 1] : charLen;
    for (let c = start; c < end; c++) map[c] = t;
  }
  return map;
}

export function computeFeedback(
  submittedPath: Path,
  optimalPath: Path,
  board: Board
): { tileFeedback: TileFeedback[]; tileState: TileFeedback[][]; tileHatch: boolean[]; tileHatchState: boolean[][] } {
  // Expand Q → QU for both paths
  const submittedChars = submittedPath.flatMap(({ row, col }) => {
    const l = board[row][col].letter;
    return l === "Q" ? ["Q", "U"] : [l];
  });
  const optimalChars = optimalPath.flatMap(({ row, col }) => {
    const l = board[row][col].letter;
    return l === "Q" ? ["Q", "U"] : [l];
  });

  // Per-letter comparison on expanded char arrays
  const charFeedback: TileFeedback[] = new Array(submittedChars.length).fill("gray") as TileFeedback[];
  const matchedOptIdx: number[] = new Array(submittedChars.length).fill(-1);
  const optimalUsed = new Array(optimalChars.length).fill(false);

  // First pass: exact position matches → green
  for (let i = 0; i < submittedChars.length; i++) {
    if (submittedChars[i] === optimalChars[i]) {
      charFeedback[i] = "green";
      optimalUsed[i] = true;
      matchedOptIdx[i] = i;
    }
  }

  // Second pass: letter in optimal word at a different position → yellow
  for (let i = 0; i < submittedChars.length; i++) {
    if (charFeedback[i] === "green") continue;
    for (let j = 0; j < optimalChars.length; j++) {
      if (!optimalUsed[j] && submittedChars[i] === optimalChars[j]) {
        charFeedback[i] = "yellow";
        optimalUsed[j] = true;
        matchedOptIdx[i] = j;
        break;
      }
    }
  }

  // For each matched char, check whether it came from the *same physical board tile*
  // as the optimal path's match, or merely a same-letter duplicate elsewhere on the board
  const subStarts = expansionStarts(submittedPath, board);
  const optStarts = expansionStarts(optimalPath, board);
  const subCharTile = charToTileIndex(subStarts, submittedChars.length);
  const optCharTile = charToTileIndex(optStarts, optimalChars.length);

  const charExact: boolean[] = new Array(submittedChars.length).fill(false);
  for (let i = 0; i < submittedChars.length; i++) {
    const j = matchedOptIdx[i];
    if (j === -1) continue;
    const subTile = submittedPath[subCharTile[i]];
    const optTile = optimalPath[optCharTile[j]];
    charExact[i] = subTile.row === optTile.row && subTile.col === optTile.col;
  }

  // Aggregate char-level feedback to tile-level
  const tileFeedback: TileFeedback[] = submittedPath.map(({ row, col }, i) => {
    const len = board[row][col].letter === "Q" ? 2 : 1;
    const start = subStarts[i];
    const chars = charFeedback.slice(start, start + len);
    if (chars.every((c) => c === "green")) return "green";
    if (chars.some((c) => c === "yellow" || c === "green")) return "yellow";
    return "gray";
  });

  // Hatch = matched (green/yellow) but not every matched char traces back to the
  // exact same physical tile the optimal path used (i.e. a duplicate letter elsewhere)
  const tileHatch: boolean[] = submittedPath.map(({ row, col }, i) => {
    const len = board[row][col].letter === "Q" ? 2 : 1;
    const start = subStarts[i];
    let anyMatched = false;
    let allExact = true;
    for (let k = start; k < start + len; k++) {
      if (charFeedback[k] !== "gray") {
        anyMatched = true;
        if (!charExact[k]) allExact = false;
      }
    }
    return anyMatched && !allExact;
  });

  // Build 5×5 grid state
  const submittedSet = new Map<number, TileFeedback>();
  const submittedHatchSet = new Map<number, boolean>();
  submittedPath.forEach(({ row, col }, i) => {
    submittedSet.set(row * 5 + col, tileFeedback[i]);
    submittedHatchSet.set(row * 5 + col, tileHatch[i]);
  });

  const tileState: TileFeedback[][] = [];
  const tileHatchState: boolean[][] = [];
  for (let r = 0; r < 5; r++) {
    tileState[r] = [];
    tileHatchState[r] = [];
    for (let c = 0; c < 5; c++) {
      tileState[r][c] = submittedSet.get(r * 5 + c) ?? "unused";
      tileHatchState[r][c] = submittedHatchSet.get(r * 5 + c) ?? false;
    }
  }

  return { tileFeedback, tileState, tileHatch, tileHatchState };
}
