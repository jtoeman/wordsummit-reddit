// Color is never the only signal: a mark sits on every guessed tile.
export const FEEDBACK_MARKS: Record<string, string> = {
  green: "✓",
  yellow: "~",
  gray: "✕",
};

export const HATCH_STYLE = {
  backgroundImage:
    "repeating-linear-gradient(45deg, rgba(0,0,0,0.35) 0px, rgba(0,0,0,0.35) 3px, transparent 3px, transparent 8px)",
};
