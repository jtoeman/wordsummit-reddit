import { context, redis } from "@devvit/web/server";
import type { AttemptResult } from "../../shared/game/types";
import type { DayOutcome } from "../../shared/game/stats";

// Per-player, per-day save. Versioned so the shape can change later.
// Redis key: ws:v1:u:<reddit user id>:d:<YYYY-MM-DD>
export type SavedDay = {
  v: 1;
  attempts: AttemptResult[];
  hard: boolean;
  won?: boolean; // absent while the day is in progress
};

const dayKey = (userId: string, dateKey: string) => `ws:v1:u:${userId}:d:${dateKey}`;
// Index of finished days, one hash per player: field = date, value = "1" (won) or "0" (lost).
// Redis key: ws:v1:u:<reddit user id>:days
const daysKey = (userId: string) => `ws:v1:u:${userId}:days`;
const flairKey = (userId: string) => `ws:v1:u:${userId}:flair`;
const postedKey = (dateKey: string) => `ws:v1:posted:${dateKey}`;
const hardKey = (userId: string) => `ws:v1:u:${userId}:hard`;
const tutorialKey = (userId: string) => `ws:v1:u:${userId}:tut`;

export function currentUserId(): string | undefined {
  return context.userId;
}

export async function loadDay(userId: string, dateKey: string): Promise<SavedDay | null> {
  const raw = await redis.get(dayKey(userId, dateKey));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SavedDay;
    return parsed.v === 1 && Array.isArray(parsed.attempts) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveDay(userId: string, dateKey: string, saved: SavedDay): Promise<void> {
  await redis.set(dayKey(userId, dateKey), JSON.stringify(saved));
}

export async function loadHardPref(userId: string): Promise<boolean> {
  return (await redis.get(hardKey(userId))) === "1";
}

export async function saveHardPref(userId: string, value: boolean): Promise<void> {
  await redis.set(hardKey(userId), value ? "1" : "0");
}

export async function recordFinished(userId: string, dateKey: string, won: boolean): Promise<void> {
  await redis.hSet(daysKey(userId), { [dateKey]: won ? "1" : "0" });
}

export async function loadFinished(userId: string): Promise<DayOutcome[]> {
  const all = await redis.hGetAll(daysKey(userId));
  return Object.entries(all).map(([dateKey, v]) => ({ dateKey, won: v === "1" }));
}

export async function loadFlairPref(userId: string): Promise<boolean> {
  return (await redis.get(flairKey(userId))) === "1";
}

export async function saveFlairPref(userId: string, value: boolean): Promise<void> {
  await redis.set(flairKey(userId), value ? "1" : "0");
}

// Redis key: ws:v1:posted:<YYYY-MM-DD>, hash of user id -> id of the result comment they posted
export async function loadPostedComment(userId: string, dateKey: string): Promise<string | undefined> {
  return redis.hGet(postedKey(dateKey), userId);
}

export async function savePostedComment(userId: string, dateKey: string, commentId: string): Promise<void> {
  await redis.hSet(postedKey(dateKey), { [userId]: commentId });
}

// Redis key: ws:v1:u:<reddit user id>:tut, "1" once the player has seen or skipped the walkthrough
export async function loadTutorialSeen(userId: string): Promise<boolean> {
  return (await redis.get(tutorialKey(userId))) === "1";
}

export async function saveTutorialSeen(userId: string): Promise<void> {
  await redis.set(tutorialKey(userId), "1");
}
