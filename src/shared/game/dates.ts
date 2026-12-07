import { ARCHIVE_LAUNCH_DATE } from "./constants";

export const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function addDays(dateKey: string, days: number): string {
  const t = new Date(`${dateKey}T00:00:00Z`).getTime() + days * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

// Wordsummit #1 is the first board (ARCHIVE_LAUNCH_DATE), then one per day.
export function puzzleNumberFor(dateKey: string): number {
  const ms = new Date(`${dateKey}T00:00:00Z`).getTime() - new Date(`${ARCHIVE_LAUNCH_DATE}T00:00:00Z`).getTime();
  return Math.round(ms / 86400000) + 1;
}

// "Sunday, Dec 6"
export function formatLongDate(dateKey: string): string {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

// Post title: "Wordsummit #66: Sunday, Dec 6"
export function postTitleFor(dateKey: string): string {
  return `Wordsummit #${puzzleNumberFor(dateKey)}: ${formatLongDate(dateKey)}`;
}

// Seconds until the next midnight in New York, when the next board appears.
export function secondsUntilMidnightET(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "0");
  const elapsed = (get("hour") % 24) * 3600 + get("minute") * 60 + get("second");
  return 86400 - elapsed;
}

export function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return "less than a minute";
}
