import type { Board, ScoredWord } from "../../shared/game/types";
import { ARCHIVE_LAUNCH_DATE } from "../../shared/game/constants";
import { getTodayKey } from "../../shared/game/board";
import { DATE_KEY_RE } from "../../shared/game/dates";

// One snapshot per day, made by scripts/generate-boards.ts. These stay in the
// server bundle: the client only ever gets today's and past boards through /api/.
export type Snapshot = {
  version: number;
  dateKey: string;
  board: Board;
  optimalWord: ScoredWord;
};

const modules = import.meta.glob<Snapshot>("../data/boards/*.json", { eager: true, import: "default" });

const snapshots = new Map<string, Snapshot>();
for (const snap of Object.values(modules)) snapshots.set(snap.dateKey, snap);

export function todayKey(): string {
  return getTodayKey();
}

export type PuzzleLookup = { ok: true; snapshot: Snapshot } | { ok: false; message: string };

// Only today's board and past boards (back to the archive start) can be played.
export function findPuzzle(dateKey: string): PuzzleLookup {
  if (!DATE_KEY_RE.test(dateKey)) return { ok: false, message: "That board date is not valid." };
  if (dateKey < ARCHIVE_LAUNCH_DATE) return { ok: false, message: "That board is not in the archive." };
  if (dateKey > todayKey()) return { ok: false, message: "That board is not out yet." };
  const snapshot = snapshots.get(dateKey);
  if (!snapshot) return { ok: false, message: "That board is not available." };
  return { ok: true, snapshot };
}

// Every playable day (archive start through today) that has a board, newest first.
export function playableDates(): string[] {
  const today = todayKey();
  return [...snapshots.keys()].filter((d) => d >= ARCHIVE_LAUNCH_DATE && d <= today).sort().reverse();
}
