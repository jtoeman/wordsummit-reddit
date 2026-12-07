import { useState } from "react";
import { Tile } from "../Tile";
import { minSubmitLengthFor } from "../../../shared/game/constants";
import { getTodayKey } from "../../../shared/game/board";
import { pathToWord } from "../../../shared/game/pathToWord";
import { SAMPLE_BOARD } from "../../tutorial/sample";
import { nextTrace } from "../../tutorial/trace";
import type { TraceProblem } from "../../tutorial/trace";
import type { Path } from "../../../shared/game/types";

const PROBLEM_MESSAGES: Record<Exclude<TraceProblem, null>, string> = {
  notAdjacent: "That tile isn't touching your last one. Pick a neighbor; diagonals count.",
  reused: "Each tile counts once per word. Try a different one.",
};

export function TraceDemo() {
  const [path, setPath] = useState<Path>([]);
  const [problem, setProblem] = useState<TraceProblem>(null);

  const selection = new Map<number, number>();
  path.forEach(({ row, col }, i) => selection.set(row * 5 + col, i));

  const minLength = minSubmitLengthFor(getTodayKey());
  let message = "Tap a tile to start.";
  if (problem) message = PROBLEM_MESSAGES[problem];
  else if (path.length >= minLength) message = `Nice trace! Real words need at least ${minLength} letters.`;
  else if (path.length > 0) message = "Keep going. Tap the last tile again to undo.";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="grid grid-cols-5 gap-1.5 w-full max-w-[16rem]">
        {SAMPLE_BOARD.flat().map((tile) => {
          const key = tile.row * 5 + tile.col;
          const selectionIndex = selection.get(key) ?? null;
          return (
            <Tile
              key={key}
              tile={tile}
              selectionIndex={selectionIndex}
              feedbackColor={null}
              hatch={false}
              isInCurrentPath={selectionIndex !== null}
              isHintTile={false}
              onClick={() => {
                const result = nextTrace(path, { row: tile.row, col: tile.col });
                setPath(result.path);
                setProblem(result.problem);
              }}
            />
          );
        })}
      </div>
      <p className="h-7 text-lg font-bold tracking-widest text-amber-100" aria-hidden={path.length === 0}>
        {pathToWord(path, SAMPLE_BOARD)}
      </p>
      <p role="status" className="min-h-10 text-center text-xs text-stone-200">
        {message}
      </p>
      <button
        type="button"
        onClick={() => {
          setPath([]);
          setProblem(null);
        }}
        disabled={path.length === 0}
        className="min-h-11 px-5 rounded-lg bg-stone-700 text-stone-100 text-sm font-semibold disabled:opacity-40 hover:bg-stone-600 transition-colors"
      >
        Clear
      </button>
    </div>
  );
}
