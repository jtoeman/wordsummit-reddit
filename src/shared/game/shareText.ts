import type { AttemptResult } from "./types";

const FEEDBACK_EMOJI: Record<string, string> = {
  green: "🟩",
  yellow: "🟨",
  gray: "⬛",
  unused: "⬛",
};

export type ShareInput = {
  puzzleNumber: number;
  attempts: AttemptResult[];
  hard: boolean;
  bestScore: number;
  maxScore: number;
  won: boolean;
};

// Spoiler-free result: no answer, no outside link.
export function buildResultText({ puzzleNumber, attempts, hard, bestScore, maxScore, won }: ShareInput): string {
  const tries = won ? `${attempts.length}/5` : "X/5";
  const header = `Wordsummit #${puzzleNumber} ${tries}${hard ? " (Hard mode)" : ""}`;
  const grid = attempts.map((a) => a.feedback.map((f) => FEEDBACK_EMOJI[f]).join("")).join("\n");
  const score = `Score: ${bestScore}/${maxScore}${bestScore >= maxScore ? " (top score!)" : ""}`;
  return [header, score, "", grid].join("\n");
}
