import type { Board, ScoredWord, TilePosition } from "./types";
import { scorePath } from "./scoring";
import { isEligibleTarget } from "./wordEligibility";
import { MIN_TARGET_LENGTH } from "./constants";

const MAX_WORD_LENGTH = 10;

const DIRECTIONS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0,  -1],          [0,  1],
  [1,  -1], [1,  0], [1,  1],
];

export function buildPrefixSet(dict: Set<string>): Set<string> {
  const prefixes = new Set<string>();
  for (const word of dict) {
    for (let i = 1; i <= word.length; i++) {
      prefixes.add(word.slice(0, i));
    }
  }
  return prefixes;
}

export interface OptimizerResult {
  bestOverall: ScoredWord;
  bestEligible: ScoredWord;
}

// `minOverallLength` is the shortest word a player can submit for this puzzle.
// bestOverall must cover every submittable word, or a player could out-score
// the posted target. bestEligible (the target) always needs MIN_TARGET_LENGTH.
export function findOptimalWord(
  board: Board,
  dict: Set<string>,
  prefixes: Set<string>,
  mainstream: Set<string>,
  minOverallLength: number
): OptimizerResult {
  let bestOverall: ScoredWord = { word: "", path: [], score: -1 };
  let bestEligible: ScoredWord = { word: "", path: [], score: -1 };

  const path: TilePosition[] = [];
  const visited = new Set<number>();

  function dfs(letters: string) {
    if (letters.length >= minOverallLength && dict.has(letters)) {
      const score = scorePath(path, board);
      if (score > bestOverall.score) {
        bestOverall = { word: letters, path: [...path], score };
      }
      if (
        letters.length >= MIN_TARGET_LENGTH &&
        score > bestEligible.score &&
        isEligibleTarget(letters, dict, mainstream)
      ) {
        bestEligible = { word: letters, path: [...path], score };
      }
    }
    if (letters.length >= MAX_WORD_LENGTH) return;

    const { row, col } = path[path.length - 1];
    for (const [dr, dc] of DIRECTIONS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr > 4 || nc < 0 || nc > 4) continue;
      const key = nr * 5 + nc;
      if (visited.has(key)) continue;
      // Q tiles contribute "QU" to the word
      const contrib = board[nr][nc].letter === "Q" ? "QU" : board[nr][nc].letter;
      const nextLetters = letters + contrib;
      if (!prefixes.has(nextLetters)) continue;
      visited.add(key);
      path.push({ row: nr, col: nc });
      dfs(nextLetters);
      path.pop();
      visited.delete(key);
    }
  }

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const key = r * 5 + c;
      // Q tiles contribute "QU" as starting letters
      const startLetters = board[r][c].letter === "Q" ? "QU" : board[r][c].letter;
      if (!prefixes.has(startLetters)) continue;
      visited.add(key);
      path.push({ row: r, col: c });
      dfs(startLetters);
      path.pop();
      visited.delete(key);
    }
  }

  if (bestOverall.score === -1) {
    bestOverall = { word: "??", path: [], score: 0 };
  }
  if (bestEligible.score === -1) {
    bestEligible = { word: "??", path: [], score: 0 };
  }

  return { bestOverall, bestEligible };
}
