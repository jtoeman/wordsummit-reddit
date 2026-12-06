import type { AttemptResult } from "../../shared/game/types";
import { describeFeedback } from "../../shared/game/feedbackLabels";
import { FEEDBACK_MARKS, HATCH_STYLE } from "../lib/feedbackStyle";

const FEEDBACK_COLORS = {
  green: "bg-green-700",
  yellow: "bg-yellow-600",
  gray: "bg-zinc-600",
  unused: "bg-stone-700",
};

type AttemptHistoryProps = {
  attempts: AttemptResult[];
};

// Only the guesses made so far. No placeholders for unused attempts.
export function AttemptHistory({ attempts }: AttemptHistoryProps) {
  if (attempts.length === 0) return null;

  return (
    <div className="w-full flex flex-col gap-2">
      {attempts.map((attempt, i) => (
        <div
          key={i}
          role="group"
          aria-label={`Attempt ${i + 1}, ${attempt.word}, ${attempt.score} points. ${attempt.path
            .map((_, j) => {
              const showHatch = attempt.hatch[j] && (attempt.feedback[j] === "green" || attempt.feedback[j] === "yellow");
              return `${attempt.word[j]}: ${describeFeedback(attempt.feedback[j] ?? null, Boolean(showHatch))}`;
            })
            .join(". ")}`}
          className="flex flex-col gap-1.5 bg-stone-800 rounded-lg px-3 py-2"
        >
          <div className="flex flex-wrap gap-1" aria-hidden="true">
            {attempt.path.map((_, j) => {
              const fb = attempt.feedback[j] ?? "unused";
              const showHatch = attempt.hatch[j] && (fb === "green" || fb === "yellow");
              return (
                <div
                  key={j}
                  className={`relative w-8 h-8 rounded ${FEEDBACK_COLORS[fb]} flex items-center justify-center overflow-hidden`}
                >
                  {showHatch && <span className="absolute inset-0 pointer-events-none" style={HATCH_STYLE} />}
                  <span className="relative text-sm font-bold text-white">{attempt.word[j]}</span>
                  <span className="absolute bottom-0 right-0.5 text-xs leading-none font-bold text-white">
                    {FEEDBACK_MARKS[fb] ?? ""}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-sm" aria-hidden="true">
            <span className="text-stone-200 font-semibold tracking-wide">{attempt.word}</span>
            <span className="text-amber-400 font-bold">{attempt.score}pt</span>
            {attempt.more ? <span className="text-stone-300 text-xs">+{attempt.more} more letters</span> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
