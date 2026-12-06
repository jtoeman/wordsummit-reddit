import { addDays } from "./dates";

// One finished day. Win or lose, a finished day counts as played.
export type DayOutcome = {
  dateKey: string;
  won: boolean;
};

export type PersonalStats = {
  v: 1;
  played: number;
  winPct: number;
  currentStreak: number;
  maxStreak: number;
};

// Same rules as the web version: every finished official day counts, including
// past days played from the Archive. The current streak walks back from today;
// if today isn't finished yet that is not a break, so it starts from yesterday.
export function computeStats(outcomes: DayOutcome[], todayKey: string): PersonalStats {
  const playedDates = new Set(outcomes.map((o) => o.dateKey));

  const played = playedDates.size;
  const wins = outcomes.filter((o) => o.won).length;
  const winPct = played > 0 ? Math.round((wins / played) * 100) : 0;

  let cursor = todayKey;
  if (!playedDates.has(cursor)) cursor = addDays(cursor, -1);
  let currentStreak = 0;
  while (playedDates.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  const sorted = [...playedDates].sort();
  let maxStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const date of sorted) {
    run = prev && addDays(prev, 1) === date ? run + 1 : 1;
    maxStreak = Math.max(maxStreak, run);
    prev = date;
  }

  return { v: 1, played, winPct, currentStreak, maxStreak };
}
