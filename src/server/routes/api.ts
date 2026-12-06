import { Hono } from "hono";
import { context, reddit } from "@devvit/web/server";
import type {
  ArchiveResponse,
  ErrorResponse,
  HardRequest,
  Phase,
  StateResponse,
  StatsResponse,
  SubmitRequest,
  SubmitResponse,
} from "../../shared/api";
import type { AttemptResult, Path, ScoredWord, TilePosition } from "../../shared/game/types";
import { HINT_TILE_AFTER_ATTEMPT, minSubmitLengthFor } from "../../shared/game/constants";
import { isAdjacent } from "../../shared/game/adjacency";
import { computeFeedback } from "../../shared/game/feedback";
import { pathToWord } from "../../shared/game/pathToWord";
import { scorePath } from "../../shared/game/scoring";
import { puzzleNumberFor } from "../../shared/game/dates";
import { BUILD_LABEL } from "../../shared/build";
import { isValidWord } from "../core/dictionary";
import { findPuzzle, playableDates, todayKey } from "../core/puzzles";
import { computeStats } from "../../shared/game/stats";
import {
  currentUserId,
  loadDay,
  loadFinished,
  loadHardPref,
  recordFinished,
  saveDay,
  saveHardPref,
} from "../core/saved";
import type { SavedDay } from "../core/saved";

const MAX_ATTEMPTS = 5;

export const api = new Hono();

const fail = (message: string) => ({ type: "error", message }) satisfies ErrorResponse;

function phaseOf(saved: Pick<SavedDay, "attempts" | "won"> | null): Phase {
  if (!saved) return "playing";
  if (saved.won === true) return "won";
  if (saved.attempts.length >= MAX_ATTEMPTS) return "lost";
  return "playing";
}

function hintFor(attemptCount: number, target: ScoredWord): TilePosition | null {
  return attemptCount >= HINT_TILE_AFTER_ATTEMPT ? (target.path[0] ?? null) : null;
}

// Which day this request is about: an explicit date (archive), else the day
// stored on the post, else today.
function requestedDate(query: string | undefined): string {
  if (query) return query;
  const fromPost = context.postData?.dateKey;
  return typeof fromPost === "string" ? fromPost : todayKey();
}

api.get("/state", async (c) => {
  const dateKey = requestedDate(c.req.query("date"));
  const found = findPuzzle(dateKey);
  if (!found.ok) return c.json(fail(found.message), 404);
  const { snapshot } = found;

  const userId = currentUserId();
  const [saved, hardPref, username] = await Promise.all([
    userId ? loadDay(userId, dateKey) : Promise.resolve(null),
    userId ? loadHardPref(userId) : Promise.resolve(false),
    userId ? reddit.getCurrentUsername() : Promise.resolve(undefined),
  ]);

  const phase = phaseOf(saved);
  const attempts = saved?.attempts ?? [];

  // Keep the finished-days index in step with the day saves (covers days finished before it existed).
  if (userId && phase !== "playing") await recordFinished(userId, dateKey, phase === "won");

  return c.json<StateResponse>({
    type: "state",
    dateKey,
    todayKey: todayKey(),
    isToday: dateKey === todayKey(),
    puzzleNumber: puzzleNumberFor(dateKey),
    username: username ?? null,
    signedIn: Boolean(userId),
    build: BUILD_LABEL,
    board: snapshot.board,
    maxScore: snapshot.optimalWord.score,
    minLength: minSubmitLengthFor(dateKey),
    maxAttempts: MAX_ATTEMPTS,
    attempts,
    hard: attempts.length > 0 ? (saved?.hard ?? false) : hardPref,
    hardPref,
    phase,
    hintTile: hintFor(attempts.length, snapshot.optimalWord),
    reveal: phase === "playing" ? null : snapshot.optimalWord,
  });
});

function parsePath(raw: unknown): Path | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 25) return null;
  const path: Path = [];
  const seen = new Set<number>();
  for (const item of raw) {
    const row = (item as { row?: unknown })?.row;
    const col = (item as { col?: unknown })?.col;
    if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
    const r = row as number;
    const col2 = col as number;
    if (r < 0 || r > 4 || col2 < 0 || col2 > 4) return null;
    const key = r * 5 + col2;
    if (seen.has(key)) return null;
    seen.add(key);
    const tile = { row: r, col: col2 };
    const prev = path[path.length - 1];
    if (prev && !isAdjacent(prev, tile)) return null;
    path.push(tile);
  }
  return path;
}

api.post("/submit", async (c) => {
  const body = await c.req.json<SubmitRequest>().catch(() => null);
  if (!body) return c.json(fail("Bad request."), 400);

  const found = findPuzzle(body.dateKey);
  if (!found.ok) return c.json(fail(found.message), 404);
  const { snapshot } = found;

  const path = parsePath(body.path);
  if (!path) return c.json(fail("That path is not valid."), 400);

  const userId = currentUserId();
  const saved = userId ? await loadDay(userId, body.dateKey) : null;
  const priorAttempts = userId
    ? (saved?.attempts.length ?? 0)
    : Math.max(0, Math.min(MAX_ATTEMPTS - 1, Math.floor(Number(body.priorAttempts) || 0)));

  if (phaseOf(saved) !== "playing") return c.json(fail("This board is already finished."), 409);

  const minLength = minSubmitLengthFor(body.dateKey);
  if (path.length < minLength) {
    return c.json<SubmitResponse>({ type: "rejected", message: `Too short: needs ${minLength} letters` });
  }

  const board = snapshot.board;
  const word = pathToWord(path, board);
  if (!isValidWord(word)) {
    return c.json<SubmitResponse>({ type: "rejected", message: `"${word}" isn't in the word list` });
  }

  const target = snapshot.optimalWord;
  const score = scorePath(path, board);
  const { tileFeedback, tileState, tileHatch, tileHatchState } = computeFeedback(path, target.path, board);

  const attempt: AttemptResult = {
    path,
    word,
    score,
    feedback: tileFeedback,
    tileState,
    hatch: tileHatch,
    hatchState: tileHatchState,
  };
  if (tileFeedback.every((f) => f === "green") && path.length < target.path.length) {
    attempt.more = target.path.length - path.length;
  }

  const attemptCount = priorAttempts + 1;
  const won = score >= target.score;
  const concluded = won || attemptCount >= MAX_ATTEMPTS;
  const phase: Phase = won ? "won" : concluded ? "lost" : "playing";

  if (userId) {
    const hard = priorAttempts > 0 ? (saved?.hard ?? false) : Boolean(body.hard);
    const next: SavedDay = { v: 1, attempts: [...(saved?.attempts ?? []), attempt], hard };
    if (concluded) next.won = won;
    await saveDay(userId, body.dateKey, next);
    if (concluded) await recordFinished(userId, body.dateKey, won);
  }

  return c.json<SubmitResponse>({
    type: "result",
    attempt,
    attemptCount,
    phase,
    hintTile: hintFor(attemptCount, target),
    reveal: concluded ? target : null,
  });
});

api.post("/hard", async (c) => {
  const body = await c.req.json<HardRequest>().catch(() => null);
  const userId = currentUserId();
  if (userId && body) await saveHardPref(userId, Boolean(body.value));
  return c.json({ type: "ok" });
});

api.get("/stats", async (c) => {
  const userId = currentUserId();
  const outcomes = userId ? await loadFinished(userId) : [];
  return c.json<StatsResponse>({
    type: "stats",
    signedIn: Boolean(userId),
    stats: computeStats(outcomes, todayKey()),
  });
});

api.get("/archive", async (c) => {
  const userId = currentUserId();
  const outcomes = userId ? await loadFinished(userId) : [];
  const byDate = new Map(outcomes.map((o) => [o.dateKey, o.won]));
  return c.json<ArchiveResponse>({
    type: "archive",
    todayKey: todayKey(),
    signedIn: Boolean(userId),
    days: playableDates().map((dateKey) => {
      const won = byDate.get(dateKey);
      return { dateKey, puzzleNumber: puzzleNumberFor(dateKey), result: won === undefined ? null : won ? "won" : "lost" };
    }),
    stats: computeStats(outcomes, todayKey()),
  });
});
