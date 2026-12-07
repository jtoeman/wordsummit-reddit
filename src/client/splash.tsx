import "./index.css";

import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { requestExpandedMode } from "@devvit/web/client";
import type { TeaserResponse } from "../shared/api";
import type { Board } from "../shared/game/types";
import { fetchTeaser } from "./lib/api";

const SPECIAL_BG: Record<string, string> = {
  DL: "bg-purple-700 text-white",
  TL: "bg-purple-500 text-white",
  DW: "bg-orange-700 text-white",
  TW: "bg-orange-500 text-white",
};
const SPECIAL_LABEL: Record<string, string> = { DL: "2L", TL: "3L", DW: "2W", TW: "3W" };

// A look at the board, not playable here. Letters only; never the answer.
function MiniBoard({ board }: { board: Board | null }) {
  const cells = board ? board.flat() : Array.from({ length: 25 }, () => null);
  return (
    <div className="grid grid-cols-5 gap-1 w-[min(15rem,62vw)]" aria-hidden="true">
      {cells.map((tile, i) => (
        <div
          key={i}
          className={`relative aspect-square rounded-md flex items-center justify-center font-bold text-lg leading-none shadow ${
            tile ? (tile.special ? SPECIAL_BG[tile.special] : "bg-amber-50 text-stone-800") : "bg-stone-700 animate-pulse"
          }`}
        >
          {tile ? (tile.letter === "Q" ? "Qu" : tile.letter) : ""}
          {tile?.special && (
            <span className="absolute top-0 left-0.5 text-xs font-semibold leading-none opacity-95">
              {SPECIAL_LABEL[tile.special]}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function statusLine(t: TeaserResponse): string {
  const you = t.you;
  if (you && you.phase !== "playing") {
    const streak = you.currentStreak > 0 ? ` Streak: ${you.currentStreak} 🔥` : "";
    return `${you.phase === "won" ? "You found it" : "Done for today"} with ${you.best} pts.${streak}`;
  }
  if (you && you.triesUsed > 0) return `You've used ${you.triesUsed} of 5 tries. Best so far: ${you.best} pts.`;
  if (t.finishedCount === 1) return "1 player has finished this board. Your turn.";
  if (t.finishedCount > 1) return `${t.finishedCount} players have finished this board. Your turn.`;
  return "Find the top-scoring word in 5 tries.";
}

function buttonLabel(t: TeaserResponse | null): string {
  if (!t) return "Play today's board";
  if (t.you && t.you.phase !== "playing") return "See results and leaderboard";
  if (t.you && t.you.triesUsed > 0) return "Keep playing";
  return t.isToday ? "Play today's board" : `Play board #${t.puzzleNumber}`;
}

export const Splash = () => {
  const [teaser, setTeaser] = useState<TeaserResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchTeaser()
      .then((t) => {
        if (!cancelled) setTeaser(t);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col justify-center items-center h-dvh gap-3 bg-stone-900 px-4 py-3 text-center overflow-hidden">
      <div className="flex flex-col items-center gap-0.5">
        <h1 className="text-2xl font-bold text-amber-100 tracking-tight leading-tight">Wordsummit</h1>
        <p className="text-sm text-stone-200 min-h-5">
          {teaser ? `#${teaser.puzzleNumber} · ${teaser.longDate}` : "A daily word climb"}
        </p>
      </div>

      <MiniBoard board={teaser?.board ?? null} />

      <p className="text-sm text-stone-100 max-w-xs min-h-10 flex items-center" role="status">
        {teaser ? statusLine(teaser) : "Trace a path. Score the letters. Chase the top score."}
      </p>

      <button
        type="button"
        className="min-h-12 px-6 rounded-xl bg-amber-500 text-stone-900 font-bold text-lg hover:bg-amber-400 transition-colors"
        onClick={(e) => requestExpandedMode(e.nativeEvent, "game")}
      >
        {buttonLabel(teaser)}
      </button>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Splash />
  </StrictMode>,
);
