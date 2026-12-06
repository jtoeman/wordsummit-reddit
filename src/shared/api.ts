import type { AttemptResult, Board, Path, ScoredWord, TilePosition } from "./game/types";
import type { PersonalStats } from "./game/stats";

export type Phase = "playing" | "won" | "lost";

// What the client may know about a board. It never includes the target word or
// its path until the player's day is finished (reveal).
export type StateResponse = {
  type: "state";
  dateKey: string;
  todayKey: string;
  isToday: boolean;
  puzzleNumber: number;
  username: string | null;
  signedIn: boolean;
  build: string;
  board: Board;
  maxScore: number;
  minLength: number;
  maxAttempts: number;
  attempts: AttemptResult[];
  hard: boolean;
  hardPref: boolean;
  phase: Phase;
  hintTile: TilePosition | null;
  reveal: ScoredWord | null;
};

export type SubmitRequest = {
  dateKey: string;
  path: Path;
  hard: boolean;
  // Only used when signed out (nothing is saved on the server).
  priorAttempts?: number;
};

export type SubmitResponse =
  | { type: "rejected"; message: string }
  | {
      type: "result";
      attempt: AttemptResult;
      attemptCount: number;
      phase: Phase;
      hintTile: TilePosition | null;
      reveal: ScoredWord | null;
    };

export type HardRequest = { value: boolean };

export type ErrorResponse = { type: "error"; message: string };

export type StatsResponse = {
  type: "stats";
  signedIn: boolean;
  stats: PersonalStats;
};

export type ArchiveDay = {
  dateKey: string;
  puzzleNumber: number;
  // null = not finished yet
  result: "won" | "lost" | null;
};

export type ArchiveResponse = {
  type: "archive";
  todayKey: string;
  signedIn: boolean;
  days: ArchiveDay[]; // newest first
  stats: PersonalStats;
};
