import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { TraceDemo } from "./TraceDemo";
import { ScoreDemo } from "./ScoreDemo";
import { ColorsDemo } from "./ColorsDemo";
import { FEEDBACK_MARKS } from "../../lib/feedbackStyle";

type Step = {
  title: string;
  body: ReactNode;
};

// All demos use a fixed sample board, never today's.
const STEPS: Step[] = [
  {
    title: "The goal",
    body: (
      <>
        <p>Every day there is one new board with one top-scoring word hidden in it.</p>
        <p>
          You get 5 tries to find a real word that scores as much as the top score. Match it to win. Everyone in the
          community plays the same board.
        </p>
      </>
    ),
  },
  {
    title: "Trace a path",
    body: (
      <>
        <p>Tap touching letters in any direction, diagonals too. Each tile counts once per word.</p>
        <TraceDemo />
      </>
    ),
  },
  {
    title: "Score it",
    body: (
      <>
        <p>
          Each letter is worth the points in its corner. Special tiles double or triple one letter (2L, 3L) or the whole
          word (2W, 3W).
        </p>
        <ScoreDemo />
      </>
    ),
  },
  {
    title: "Read the tiles",
    body: (
      <>
        <p>After each guess, every tile gets a color and a mark, so you can tell them apart without color.</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-green-400">Green {FEEDBACK_MARKS.green}</strong> right letter, right spot
          </li>
          <li>
            <strong className="text-yellow-400">Yellow {FEEDBACK_MARKS.yellow}</strong> right letter, wrong spot
          </li>
          <li>
            <strong className="text-yellow-200">Stripes</strong> right letter, but a different tile of it
          </li>
          <li>
            <strong className="text-zinc-300">Gray {FEEDBACK_MARKS.gray}</strong> not in the top word
          </li>
        </ul>
        <ColorsDemo />
      </>
    ),
  },
  {
    title: "Hints, Hard mode, and bragging",
    body: (
      <>
        <p>After your 4th try, the first tile of the top word gets a pulsing violet ring.</p>
        <p>Hard mode hides the top score until you finish. Switch it on above the board before your first guess.</p>
        <p>
          When you finish, see where you landed on today's leaderboard and post your result in the comments. It shows
          your colors, never the answer.
        </p>
      </>
    ),
  },
];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type TutorialModalProps = {
  onClose: () => void;
};

export function TutorialModal({ onClose }: TutorialModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Focus trap, Escape to close, and focus restore on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    headingRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (!dialogRef.current.contains(active) || (e.shiftKey && (active === first || active === headingRef.current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, []);

  // After moving between steps, put focus on the new step's heading.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-start justify-center z-50 p-3 overflow-y-auto" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
        className="bg-stone-800 rounded-2xl p-4 w-full max-w-sm flex flex-col gap-3 border border-stone-600 my-auto max-h-[calc(100dvh-1.5rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-stone-200 text-xs uppercase tracking-wider" aria-live="polite">
            How to play · Step {stepIndex + 1} of {STEPS.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-3 -mr-2 text-stone-200 hover:text-white text-sm font-semibold underline underline-offset-2"
          >
            Skip
          </button>
        </div>

        <div className="flex gap-1.5" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.title} className={`h-1.5 flex-1 rounded-full ${i <= stepIndex ? "bg-amber-400" : "bg-stone-600"}`} />
          ))}
        </div>

        <h2 id="tutorial-title" ref={headingRef} tabIndex={-1} className="text-xl font-bold text-amber-100 outline-none">
          {step.title}
        </h2>

        <div className="text-stone-200 text-sm flex flex-col gap-3 break-words flex-1 min-h-0 overflow-y-auto">{step.body}</div>

        <div className="flex gap-3 pt-1 shrink-0">
          <button
            type="button"
            onClick={() => setStepIndex((i) => i - 1)}
            disabled={isFirst}
            className="flex-1 min-h-12 rounded-lg bg-stone-700 text-stone-100 font-semibold disabled:opacity-40 hover:bg-stone-600 transition-colors"
          >
            Back
          </button>
          {isLast ? (
            <button
              type="button"
              onClick={onClose}
              className="flex-[2] min-h-12 px-2 rounded-lg bg-amber-500 text-stone-900 font-bold hover:bg-amber-400 transition-colors"
            >
              Play the board
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((i) => i + 1)}
              className="flex-[2] min-h-12 rounded-lg bg-amber-500 text-stone-900 font-bold hover:bg-amber-400 transition-colors"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
