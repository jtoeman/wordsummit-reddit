import { useState } from "react";
import { showToast } from "@devvit/web/client";
import type { AttemptResult, Board, ScoredWord } from "../../shared/game/types";
import type { Phase } from "../../shared/api";
import { LETTER_VALUES } from "../../shared/game/scoring";
import { buildResultText } from "../../shared/game/shareText";
import type { PersonalStats } from "../../shared/game/stats";
import { StatsBlock } from "./StatsBlock";
import { Leaderboard } from "./Leaderboard";
import { postResult } from "../lib/api";
import { MidnightCountdown } from "./MidnightCountdown";

type ResultModalProps = {
  phase: Phase;
  reveal: ScoredWord;
  bestAttempt: AttemptResult | null;
  attempts: AttemptResult[];
  board: Board;
  puzzleNumber: number;
  dateKey: string;
  hard: boolean;
  stats: PersonalStats | null;
  signedIn: boolean;
  isToday: boolean;
  onOpenArchive: () => void;
  // Set when this is not today's board.
  onOpenToday: (() => void) | null;
  onDismiss: () => void;
};

const SPECIAL_BG: Record<string, string> = {
  TW: "bg-orange-500",
  DW: "bg-orange-700",
  TL: "bg-purple-500",
  DL: "bg-purple-700",
};
const SPECIAL_LABEL: Record<string, string> = { DL: "2L", TL: "3L", DW: "2W", TW: "3W" };

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function ResultModal({ phase, reveal, bestAttempt, attempts, board, puzzleNumber, dateKey, hard, stats, signedIn, isToday, onOpenArchive, onOpenToday, onDismiss }: ResultModalProps) {
  const [copied, setCopied] = useState(false);
  const won = phase === "won";
  const bestScore = bestAttempt?.score ?? 0;
  const bestWord = bestAttempt?.word ?? "";
  const gotTopScore = bestScore >= reveal.score;

  const breakdown = reveal.path.map(({ row, col }) => {
    const tile = board[row]![col]!;
    return { letter: tile.letter, special: tile.special };
  });

  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);

  async function copyResult() {
    const text = buildResultText({ puzzleNumber, attempts, hard, bestScore, maxScore: reveal.score, won });
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      void showToast("Result copied. Paste it in the comments.");
    } else {
      void showToast("Could not copy. Try again.");
    }
  }

  async function handlePost() {
    setPosting(true);
    try {
      const res = await postResult(dateKey);
      if (res.status === "posted" || res.status === "already") {
        setPosted(true);
        void showToast(res.message);
      } else {
        void showToast(res.message);
        if (res.status === "fallback") await copyResult();
      }
    } catch {
      void showToast("Could not post. Copy it instead.");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-start justify-center z-50 p-4 overflow-y-auto"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Results"
    >
      <div
        className="bg-stone-800 rounded-2xl p-5 w-full max-w-sm flex flex-col gap-4 border border-stone-600 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-amber-100">{won ? "You found it!" : "Out of tries"}</h2>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close results"
            className="min-w-11 min-h-11 text-stone-300 hover:text-white text-3xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="text-center">
          <p className="text-stone-300 text-sm mb-1">The top-scoring word was</p>
          <p className="text-3xl font-bold tracking-widest text-white">{reveal.word}</p>
          <p className="text-amber-400 font-semibold mt-1">{reveal.score} points</p>
        </div>

        <div className="bg-stone-900 rounded-xl p-3">
          <p className="text-stone-300 text-xs mb-2 uppercase tracking-wider">Score breakdown</p>
          <div className="flex flex-wrap gap-1 mb-2">
            {breakdown.map(({ letter, special }, i) => (
              <div key={i} className="flex flex-col items-center">
                <span
                  className={`w-9 h-9 rounded flex items-center justify-center font-bold text-white text-sm ${
                    special ? SPECIAL_BG[special] : "bg-stone-600"
                  }`}
                >
                  {letter === "Q" ? "Qu" : letter}
                </span>
                {special && <span className="text-xs text-stone-300 mt-0.5">{SPECIAL_LABEL[special]}</span>}
              </div>
            ))}
          </div>
          <p className="text-stone-300 text-xs">
            Letters: {breakdown.map((b) => `${b.letter === "Q" ? "Qu" : b.letter}=${LETTER_VALUES[b.letter]}`).join(" + ")}
          </p>
        </div>

        <div className="text-sm border-t border-stone-700 pt-3">
          {gotTopScore ? (
            <p className="text-center text-green-400 font-semibold">
              Your score: {bestScore}pt [{bestWord}] <span className="text-amber-300">(top score!)</span>
            </p>
          ) : (
            <div className="flex justify-between gap-2 text-stone-200">
              <span>
                Your best: <strong className="text-amber-300">{bestScore}pt [{bestWord}]</strong>
              </span>
              <span>
                Top: <strong className="text-green-400">{reveal.score}pt</strong>
              </span>
            </div>
          )}
        </div>

        {signedIn && (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void handlePost()}
              disabled={posting || posted}
              className="w-full min-h-12 py-3 rounded-xl bg-amber-500 text-stone-900 font-bold text-lg hover:bg-amber-400 disabled:opacity-60 transition-colors"
            >
              {posted ? "Posted!" : posting ? "Posting..." : "Post my result"}
            </button>
            <p className="text-stone-200 text-xs text-center">
              This adds a comment from your account with your score and colors. It does not include the answer.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => void copyResult()}
          className="w-full min-h-11 py-2 rounded-xl bg-stone-700 text-stone-100 font-semibold hover:bg-stone-600 transition-colors"
        >
          {copied ? "Copied!" : "Copy my result"}
        </button>

        {isToday && <MidnightCountdown />}

        <div className="border-t border-stone-700 pt-3">
          <Leaderboard dateKey={dateKey} />
        </div>

        {stats && (
          <div className="border-t border-stone-700 pt-3">
            <StatsBlock stats={stats} signedIn={signedIn} />
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onOpenArchive}
            className="flex-1 min-h-11 py-2 rounded-lg bg-stone-700 text-stone-100 font-semibold hover:bg-stone-600 transition-colors"
          >
            Archive
          </button>
          {onOpenToday && (
            <button
              type="button"
              onClick={onOpenToday}
              className="flex-1 min-h-11 py-2 rounded-lg bg-stone-700 text-stone-100 font-semibold hover:bg-stone-600 transition-colors"
            >
              Today's board
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
