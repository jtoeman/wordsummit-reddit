// Shortest word a player can submit, from FOUR_LETTER_RULE_START on.
export const MIN_WORD_LENGTH = 4;
// Shortest word a player could submit before FOUR_LETTER_RULE_START.
export const LEGACY_MIN_WORD_LENGTH = 5;
// Shortest word that can be the posted target. Stays at 5 so the Max possible
// for a day never changes when the submit rule does.
export const MIN_TARGET_LENGTH = 5;
// First date (ET) that allows 4-letter submissions. Earlier dates keep the
// 5-letter rule, so puzzles already in progress or in the archive don't change.
export const FOUR_LETTER_RULE_START = "2026-10-26";

// Minimum submittable length for a puzzle. Accepts a bare date key or a
// puzzle key with a suffix (e.g. "2026-10-26-1").
export function minSubmitLengthFor(dateKey: string): number {
  return dateKey.slice(0, 10) >= FOUR_LETTER_RULE_START ? MIN_WORD_LENGTH : LEGACY_MIN_WORD_LENGTH;
}

// Total plays (win or lose) needed before "par" is revealed for a puzzle.
// Low for testing; raise before considering the daily-puzzle feature launched.
export const PAR_REVEAL_THRESHOLD = 3;

// First ET date included in the Playable Archive (this feature's ship date).
// Earlier dates were generated under older scoring/eligibility logic and
// would regenerate differently today, so they're intentionally excluded.
export const ARCHIVE_LAUNCH_DATE = "2026-10-03";

// First date (ET) whose board uses randomized special tiles. Earlier dates keep
// the fixed layout in board.ts, so existing puzzles and archives don't change.
export const BOARD_RANDOMIZATION_START = "2026-10-29";


// Attempts that must be used before the first tile of the target is highlighted.
// The How to play copy describes this timing, so update both together.
export const HINT_TILE_AFTER_ATTEMPT = 4;
