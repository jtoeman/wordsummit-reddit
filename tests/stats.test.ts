import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStats } from "../src/shared/game/stats";

const day = (dateKey: string, won = true) => ({ dateKey, won });

test("no plays", () => {
  assert.deepEqual(computeStats([], "2026-12-06"), { v: 1, played: 0, winPct: 0, currentStreak: 0, maxStreak: 0 });
});

test("today not played yet does not break the streak", () => {
  const s = computeStats([day("2026-12-04"), day("2026-12-05")], "2026-12-06");
  assert.equal(s.currentStreak, 2);
});

test("a missed day breaks the current streak but not the max", () => {
  const s = computeStats([day("2026-12-01"), day("2026-12-02"), day("2026-12-03"), day("2026-12-05")], "2026-12-06");
  assert.equal(s.currentStreak, 1);
  assert.equal(s.maxStreak, 3);
});

test("a loss still counts as played for streaks, and lowers win rate", () => {
  const s = computeStats([day("2026-12-04", false), day("2026-12-05", true), day("2026-12-06", true)], "2026-12-06");
  assert.equal(s.currentStreak, 3);
  assert.equal(s.played, 3);
  assert.equal(s.winPct, 67);
});

test("archive plays count toward streaks (same as the web version)", () => {
  const s = computeStats([day("2026-12-06"), day("2026-12-05"), day("2026-12-04")], "2026-12-06");
  assert.equal(s.currentStreak, 3);
});

test("streaks cross month and year boundaries", () => {
  const s = computeStats([day("2026-12-30"), day("2026-12-31"), day("2027-01-01")], "2027-01-01");
  assert.equal(s.currentStreak, 3);
  assert.equal(s.maxStreak, 3);
});
