import type { BoardTile, TileFeedback } from "../../shared/game/types";
import { LETTER_VALUES } from "../../shared/game/scoring";
import { describeTile } from "../../shared/game/feedbackLabels";
import { FEEDBACK_MARKS, HATCH_STYLE } from "../lib/feedbackStyle";

type TileProps = {
  tile: BoardTile;
  selectionIndex: number | null;
  feedbackColor: TileFeedback | null;
  hatch: boolean;
  isInCurrentPath: boolean;
  isHintTile: boolean;
  onClick: () => void;
};

const SPECIAL_COLORS: Record<string, string> = {
  DL: "bg-purple-700",
  TL: "bg-purple-500",
  DW: "bg-orange-700",
  TW: "bg-orange-500",
};

const SPECIAL_LABELS: Record<string, string> = {
  DL: "2L",
  TL: "3L",
  DW: "2W",
  TW: "3W",
};

export function Tile({ tile, selectionIndex, feedbackColor, hatch, isInCurrentPath, isHintTile, onClick }: TileProps) {
  let bg = "bg-amber-50 hover:bg-amber-100";

  if (isInCurrentPath) bg = "bg-blue-500";
  else if (feedbackColor === "green") bg = "bg-green-700";
  else if (feedbackColor === "yellow") bg = "bg-yellow-600";
  else if (feedbackColor === "gray") bg = "bg-zinc-600";
  else if (tile.special) bg = SPECIAL_COLORS[tile.special] ?? bg;

  const textColor = isInCurrentPath || feedbackColor || tile.special ? "text-white" : "text-stone-800";

  const hintRing =
    isHintTile && !isInCurrentPath && feedbackColor !== "green"
      ? "ring-2 ring-violet-400 ring-offset-1 ring-offset-stone-900 animate-pulse"
      : "";

  const showHatch = hatch && (feedbackColor === "green" || feedbackColor === "yellow");
  const value = LETTER_VALUES[tile.letter] ?? 1;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={describeTile({
        letter: tile.letter,
        value,
        special: tile.special,
        selectionIndex: isInCurrentPath ? selectionIndex : null,
        feedback: feedbackColor,
        hatch: showHatch,
        isHint: isHintTile && !isInCurrentPath,
      })}
      className={`relative w-full aspect-square min-h-11 rounded-lg font-bold select-none transition-all duration-150 cursor-pointer active:scale-95 shadow-md border-2 ${bg} ${textColor} ${hintRing} ${
        isInCurrentPath ? "border-blue-200" : "border-transparent"
      }`}
    >
      {showHatch && <span className="absolute inset-0 rounded-lg pointer-events-none z-0" style={HATCH_STYLE} />}
      <span className={`relative z-10 leading-none ${tile.letter === "Q" ? "text-xl" : "text-2xl"}`}>
        {tile.letter === "Q" ? "Qu" : tile.letter}
      </span>
      <span className="absolute z-10 bottom-0.5 right-1 text-xs font-semibold opacity-90 leading-none">{value}</span>
      {!isInCurrentPath && feedbackColor && FEEDBACK_MARKS[feedbackColor] && (
        <span className="absolute z-10 bottom-0.5 left-1 text-xs font-bold leading-none">
          {FEEDBACK_MARKS[feedbackColor]}
        </span>
      )}
      {!isInCurrentPath && tile.special && (
        <span className="absolute z-10 top-0.5 left-1 text-xs font-bold leading-none">{SPECIAL_LABELS[tile.special]}</span>
      )}
      {isInCurrentPath && selectionIndex !== null && (
        <span className="absolute z-10 top-0.5 left-1 text-xs font-bold leading-none">{selectionIndex + 1}</span>
      )}
    </button>
  );
}
