import type { SpecialTile, TileFeedback } from "./types";

// Plain-language description of a guess color, including the diagonal-stripe
// state, so it can be announced by screen readers (color alone is not enough).
export function describeFeedback(feedback: TileFeedback | null, hatch: boolean): string | null {
  switch (feedback) {
    case "green":
      return hatch
        ? "green with diagonal stripes, right letter in the right spot but a different tile of it is the one used"
        : "green, right letter in the right spot";
    case "yellow":
      return hatch
        ? "yellow with diagonal stripes, right letter in the wrong spot and a different tile of it is the one used"
        : "yellow, right letter in the wrong spot";
    case "gray":
      return "gray, not in the word";
    default:
      return null;
  }
}

const SPECIAL_NAMES: Record<Exclude<SpecialTile, null>, string> = {
  DL: "double letter",
  TL: "triple letter",
  DW: "double word",
  TW: "triple word",
};

interface TileLabelInput {
  letter: string;
  value: number;
  special: SpecialTile;
  selectionIndex: number | null;
  feedback: TileFeedback | null;
  hatch: boolean;
  isHint: boolean;
}

export function describeTile({ letter, value, special, selectionIndex, feedback, hatch, isHint }: TileLabelInput): string {
  const parts = [letter === "Q" ? "Qu" : letter, `${value} ${value === 1 ? "point" : "points"}`];
  if (special) parts.push(SPECIAL_NAMES[special]);
  if (selectionIndex !== null) parts.push(`selected, number ${selectionIndex + 1} in your word`);
  const color = describeFeedback(feedback, hatch);
  if (color) parts.push(color);
  if (isHint) parts.push("hint tile, the target word starts here");
  return parts.join(", ");
}
