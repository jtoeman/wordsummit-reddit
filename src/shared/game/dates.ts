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
