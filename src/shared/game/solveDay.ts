import type { Board, ScoredWord } from "./types";
import { buildPrefixSet, findOptimalWord } from "./optimizer";
import { generateDailyBoard, repairBoard } from "./board";
import { minSubmitLengthFor } from "./constants";

// Repairing (swapping just the offending word's tiles elsewhere on the
// board) converges far faster than reshuffling the whole board and hoping
// for a lucky draw, so this is a generous safety margin, not an expected
// ceiling - most boards should resolve in a handful of attempts.
const MAX_REPAIR_ATTEMPTS = 50;

export interface SolvedDay {
  board: Board;
  optimalWord: ScoredWord;
}

// Builds a day's board and its target. Shared by the browser worker and the
// snapshot script so both produce the same result for the same date.
export function solveDay(dateKey: string, words: string[], mainstreamWords: string[]): SolvedDay {
  const dict = new Set(words);
  const mainstream = new Set(mainstreamWords);
  const prefixes = buildPrefixSet(dict);
  const minOverall = minSubmitLengthFor(dateKey);

  let board = generateDailyBoard(dateKey);
  let { bestOverall, bestEligible } = findOptimalWord(board, dict, prefixes, mainstream, minOverall);

  let attempt = 0;
  while (
    bestOverall.score !== bestEligible.score &&
    bestOverall.path.length > 0 &&
    attempt < MAX_REPAIR_ATTEMPTS
  ) {
    board = repairBoard(board, bestOverall.path, `${dateKey}-repair${attempt}`);
    ({ bestOverall, bestEligible } = findOptimalWord(board, dict, prefixes, mainstream, minOverall));
    attempt++;
  }

  return { board, optimalWord: bestEligible };
}
