import type { ReactNode } from "react";
import { FEEDBACK_MARKS, HATCH_STYLE } from "../lib/feedbackStyle";

function Swatch({ className, children }: { className: string; children?: ReactNode }) {
  return (
    <span
      className={`relative w-10 h-10 rounded-md flex-shrink-0 flex items-center justify-center font-bold text-white text-sm overflow-hidden ${className}`}
    >
      {children}
    </span>
  );
}

function Row({ swatch, children }: { swatch: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {swatch}
      <span className="text-stone-200 text-sm">{children}</span>
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-stone-300 text-xs uppercase tracking-wider">{children}</p>;
}

// Step 5 replaces this with the 5-step walkthrough. Until then: plain-words rules and the tile legend.
export function HelpModal({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-start justify-center z-50 p-4 overflow-y-auto"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label="How to play"
    >
      <div
        className="bg-stone-800 rounded-2xl p-5 w-full max-w-sm flex flex-col gap-4 border border-stone-600 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-amber-100">How to play</h2>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close how to play"
            className="min-w-11 min-h-11 text-stone-300 hover:text-white text-3xl leading-none"
          >
            &times;
          </button>
        </div>

        <ul className="list-disc pl-5 space-y-1 text-stone-200 text-sm">
          <li>Trace a path of touching tiles, diagonals too. Each tile counts once per word.</li>
          <li>Each letter has a point value. Special tiles double or triple a letter or the whole word.</li>
          <li>Find a word that scores as much as the top score, in 5 tries. Tie or beat it to win.</li>
          <li>After each try, the tiles show how close you are.</li>
        </ul>

        <div className="border-t border-stone-700 pt-3 flex flex-col gap-3">
          <SectionLabel>After you submit a word</SectionLabel>
          <Row swatch={<Swatch className="bg-green-700">{FEEDBACK_MARKS.green}</Swatch>}>Green ✓: right letter, right position</Row>
          <Row swatch={<Swatch className="bg-yellow-600">{FEEDBACK_MARKS.yellow}</Swatch>}>Yellow ~: right letter, wrong position</Row>
          <Row swatch={<Swatch className="bg-zinc-600">{FEEDBACK_MARKS.gray}</Swatch>}>Gray ✕: not in the top-scoring word</Row>
          <Row
            swatch={
              <Swatch className="bg-yellow-600">
                <span className="absolute inset-0 pointer-events-none" style={HATCH_STYLE} />
                <span className="relative">~</span>
              </Swatch>
            }
          >
            Diagonal stripes: right letter, but a different tile on the board is the one the top word uses
          </Row>
        </div>

        <div className="border-t border-stone-700 pt-3 flex flex-col gap-3">
          <SectionLabel>Special tiles</SectionLabel>
          <Row swatch={<Swatch className="bg-purple-700">2L</Swatch>}>Double letter score</Row>
          <Row swatch={<Swatch className="bg-purple-500">3L</Swatch>}>Triple letter score</Row>
          <Row swatch={<Swatch className="bg-orange-700">2W</Swatch>}>Double word score</Row>
          <Row swatch={<Swatch className="bg-orange-500">3W</Swatch>}>Triple word score</Row>
        </div>

        <div className="border-t border-stone-700 pt-3">
          <Row
            swatch={
              <Swatch className="bg-amber-50 !text-stone-800 ring-2 ring-violet-400 ring-offset-1 ring-offset-stone-900">A</Swatch>
            }
          >
            Pulsing violet ring: a hint, shown after your 4th try
          </Row>
        </div>
      </div>
    </div>
  );
}
