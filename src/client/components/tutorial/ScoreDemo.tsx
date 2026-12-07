import { useState } from "react";
import { SAMPLE_BOARD, SAMPLE_SCORE_WORDS } from "../../tutorial/sample";
import { scoreBreakdown } from "../../tutorial/breakdown";
import type { SpecialTile } from "../../../shared/game/types";

type Special = Exclude<SpecialTile, null>;

const SPECIAL_LABEL: Record<Special, string> = { DL: "2L", TL: "3L", DW: "2W", TW: "3W" };
const SPECIAL_COLOR: Record<Special, string> = {
  DL: "bg-purple-700",
  TL: "bg-purple-500",
  DW: "bg-orange-700",
  TW: "bg-orange-500",
};
const SPECIAL_MEANING: Record<Special, string> = {
  DL: "2L doubles that letter",
  TL: "3L triples that letter",
  DW: "2W doubles the whole word",
  TW: "3W triples the whole word",
};

export function ScoreDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  const breakdown = selected === null ? null : scoreBreakdown(SAMPLE_SCORE_WORDS[selected].path, SAMPLE_BOARD);
  const usedSpecials = breakdown
    ? [...new Set(breakdown.letters.map((l) => l.special).filter((s): s is Special => s !== null))]
    : [];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Sample words">
        {SAMPLE_SCORE_WORDS.map(({ word }, i) => (
          <button
            key={word}
            type="button"
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
            className={`min-h-11 px-4 rounded-lg text-sm font-bold tracking-wider transition-colors ${
              selected === i ? "bg-amber-500 text-stone-900" : "bg-stone-700 text-stone-100 hover:bg-stone-600"
            }`}
          >
            {word}
          </button>
        ))}
      </div>

      <div role="status" className="rounded-lg bg-stone-900 p-3 text-sm text-stone-200 min-h-32">
        {breakdown ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {breakdown.letters.map((l, i) => (
                <div key={i} className="flex flex-col items-center gap-0.5">
                  <span
                    className={`w-10 h-11 rounded flex flex-col items-center justify-center font-bold text-white leading-none ${
                      l.special ? SPECIAL_COLOR[l.special] : "bg-stone-600"
                    }`}
                  >
                    <span className="text-base">{l.label}</span>
                    <span className="text-xs opacity-90">{l.value}</span>
                  </span>
                  <span className="text-xs text-stone-200 h-4">{l.special ? SPECIAL_LABEL[l.special] : ""}</span>
                </div>
              ))}
            </div>
            <p>
              Letters alone: <strong className="text-stone-50">{breakdown.lettersOnly} pts</strong>
            </p>
            {usedSpecials.length > 0 && <p>{usedSpecials.map((s) => SPECIAL_MEANING[s]).join(", ")}.</p>}
            <p>
              Final score: <strong className="text-amber-300">{breakdown.total} pts</strong>
            </p>
          </div>
        ) : (
          <p className="text-stone-300">Tap a word to see how its score adds up.</p>
        )}
      </div>
    </div>
  );
}
