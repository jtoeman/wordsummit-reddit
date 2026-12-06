type WordBarProps = {
  word: string;
  score: number;
  invalidFlash: boolean;
  rejection: string | null;
  minLength: number;
  attemptsLeft: number;
  submitting: boolean;
  onSubmit: () => void;
  onClear: () => void;
};

export function WordBar({ word, score, invalidFlash, rejection, minLength, attemptsLeft, submitting, onSubmit, onClear }: WordBarProps) {
  const canSubmit = word.length >= minLength && !submitting;
  // Why Submit is not available (or why the last try was refused), so a dead button never looks broken.
  const reason = rejection ?? (word && word.length < minLength ? `Too short: needs ${minLength} letters` : null);

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div
        className={`min-h-14 w-full rounded-xl bg-stone-800 border-2 flex flex-col items-center justify-center px-4 py-1 transition-colors ${
          invalidFlash ? "border-red-500 animate-shake" : "border-stone-600"
        }`}
      >
        {word ? (
          <>
            <span className="text-xl font-bold tracking-widest text-amber-100 leading-tight">{word}</span>
            <span className="text-stone-300 text-xs leading-tight">
              Score: <strong className="text-amber-300">{score}</strong> · {word.length} letters
            </span>
          </>
        ) : (
          <span className="text-stone-300 text-sm">Tap touching tiles to spell a word</span>
        )}
      </div>

      <div className="flex gap-3 w-full">
        <button
          type="button"
          onClick={onClear}
          disabled={word.length === 0}
          className="flex-1 min-h-11 py-2 rounded-lg bg-stone-700 text-stone-100 font-semibold disabled:opacity-40 hover:bg-stone-600 transition-colors"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="flex-[2] min-h-11 py-2 rounded-lg bg-amber-500 text-stone-900 font-bold disabled:opacity-40 hover:bg-amber-400 transition-colors"
        >
          {submitting ? "Checking..." : `Submit (${attemptsLeft} left)`}
        </button>
      </div>
      <p role="status" className="min-h-4 text-xs text-amber-300 text-center">
        {reason ?? ""}
      </p>
    </div>
  );
}
