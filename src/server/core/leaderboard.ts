import { redis } from "@devvit/web/server";
import { ARCHIVE_LAUNCH_DATE } from "../../shared/game/constants";
import type { LeaderboardEntry, LeaderboardResponse } from "../../shared/api";

// One sorted set per day, member = Reddit username, higher score = better rank.
// Redis key: ws:v1:lb:<YYYY-MM-DD>
//
// The score packs three things into one number so Redis sorts them for us:
//   best score          (higher is better)
//   tries used          (fewer is better)
//   finish time         (earlier is better, seconds since the first board)
// score = best * 1e9 + (5 - tries) * 1e8 + (1e8 - 1 - finishSeconds)
const lbKey = (dateKey: string) => `ws:v1:lb:${dateKey}`;
const TRIES_STEP = 1e8;
const POINTS_STEP = 1e9;
const MAX_TRIES = 5;
const EPOCH_MS = new Date(`${ARCHIVE_LAUNCH_DATE}T00:00:00Z`).getTime();

export function packScore(best: number, tries: number, finishedAtMs: number): number {
  const finishSec = Math.max(0, Math.min(TRIES_STEP - 1, Math.floor((finishedAtMs - EPOCH_MS) / 1000)));
  return best * POINTS_STEP + (MAX_TRIES - tries) * TRIES_STEP + (TRIES_STEP - 1 - finishSec);
}

export function unpackScore(packed: number): { score: number; tries: number } {
  const score = Math.floor(packed / POINTS_STEP);
  const rest = packed - score * POINTS_STEP;
  const tries = MAX_TRIES - Math.floor(rest / TRIES_STEP);
  return { score, tries };
}

// Only finished players are ever added. A player keeps their first entry for the day.
export async function recordScore(username: string, dateKey: string, best: number, tries: number): Promise<void> {
  const existing = await redis.zScore(lbKey(dateKey), username);
  if (existing !== undefined) return;
  await redis.zAdd(lbKey(dateKey), { member: username, score: packScore(best, tries, Date.now()) });
}

export async function loadLeaderboard(dateKey: string, username: string | null): Promise<LeaderboardResponse> {
  const key = lbKey(dateKey);
  const total = await redis.zCard(key);
  const top = await redis.zRange(key, 0, 9, { by: "rank", reverse: true });

  const entries: LeaderboardEntry[] = top.map((row, i) => ({
    rank: i + 1,
    username: row.member,
    ...unpackScore(row.score),
  }));

  let you: LeaderboardEntry | null = null;
  if (username) {
    const mine = await redis.zScore(key, username);
    const asc = await redis.zRank(key, username);
    if (mine !== undefined && asc !== undefined) {
      you = { rank: total - asc, username, ...unpackScore(mine) };
    }
  }
  return { type: "leaderboard", dateKey, locked: false, total, entries, you };
}

// How many players have finished this board in this community.
export async function finishedCount(dateKey: string): Promise<number> {
  return redis.zCard(lbKey(dateKey));
}
