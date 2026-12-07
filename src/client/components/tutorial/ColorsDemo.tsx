import { useMemo, useState } from "react";
import { Tile } from "../Tile";
import { computeFeedback } from "../../../shared/game/feedback";
import { SAMPLE_BOARD, SAMPLE_GUESS, SAMPLE_TARGET } from "../../tutorial/sample";
import type { TileFeedback } from "../../../shared/game/types";

function explain(letter: string, feedback: TileFeedback, hatch: boolean): string {
  if (feedback === "green") {
    return hatch
      ? `${letter} is green (✓) with stripes: right spot, but the top word uses a different ${letter} tile.`
      : `${letter} is green (✓): the top word has ${letter} in this exact spot, on this exact tile.`;
  }
  if (feedback === "yellow") {
    return hatch
      ? `${letter} is yellow (~) with stripes: the top word has a ${letter} in a different spot, from a different ${letter} tile.`
      : `${letter} is yellow (~): the top word uses this tile, but in a different spot in the word.`;
  }
  return `${letter} is gray (✕): the top word has no ${letter}.`;
}

export function ColorsDemo() {
  const [selected, setSelected] = useState<number | null>(null);

  const result = useMemo(() => computeFeedback(SAMPLE_GUESS.path, SAMPLE_TARGET.path, SAMPLE_BOARD), []);

  let message = "Tap a tile to see why it got its color.";
  if (selected !== null) {
    const pos = SAMPLE_GUESS.path[selected];
    const feedback = result.tileFeedback[selected];
    message = explain(SAMPLE_BOARD[pos.row][pos.col].letter, feedback, result.tileHatch[selected] && feedback !== "gray");
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-xs text-stone-200">
        Sample top word (hidden in a real game): <strong className="text-stone-50 tracking-widest">{SAMPLE_TARGET.word}</strong>
      </p>
      <p className="text-xs text-stone-200">
        Sample guess: <strong className="text-stone-50 tracking-widest">{SAMPLE_GUESS.word}</strong>
      </p>
      <div className="grid grid-cols-5 gap-1.5 w-full max-w-[16rem]">
        {SAMPLE_GUESS.path.map((pos, i) => {
          const tile = SAMPLE_BOARD[pos.row][pos.col];
          const hatch = result.tileHatch[i] && result.tileFeedback[i] !== "gray";
          return (
            <Tile
              key={i}
              tile={{ ...tile, special: null }}
              selectionIndex={null}
              feedbackColor={result.tileFeedback[i]}
              hatch={hatch}
              isInCurrentPath={false}
              isHintTile={false}
              onClick={() => setSelected(i)}
            />
          );
        })}
      </div>
      <p role="status" className="min-h-14 text-center text-xs text-stone-200">
        {message}
      </p>
    </div>
  );
}
