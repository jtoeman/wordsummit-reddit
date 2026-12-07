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
  // Signed-in players: stored in Redis. Signed out: always false (the client also checks local storage).
  tutorialSeen: boolean;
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
  flairOn: boolean;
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

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  tries: number;
};

export type LeaderboardResponse = {
  type: "leaderboard";
  dateKey: string;
  // true until the player has finished this board (the top score would give the answer away)
  locked: boolean;
  total: number;
  entries: LeaderboardEntry[]; // top 10
  you: LeaderboardEntry | null;
};

export type PostResultRequest = { dateKey: string };

export type PostResultResponse = {
  type: "post-result";
  // fallback: the comment could not be made from the player's account, so copy instead
  status: "posted" | "already" | "no-post" | "fallback";
  message: string;
};

export type FlairRequest = { enabled: boolean };

export type FlairResponse = {
  type: "flair";
  enabled: boolean;
  ok: boolean;
  message: string;
};

// Small, fast summary for the inline feed preview. Never includes the answer.
export type TeaserResponse = {
  type: "teaser";
  dateKey: string;
  isToday: boolean;
  puzzleNumber: number;
  longDate: string;
  board: Board;
  // How many players have finished this board in this community.
  finishedCount: number;
  signedIn: boolean;
  // This player's progress on the board.
  you: { phase: Phase; triesUsed: number; best: number; currentStreak: number } | null;
};
