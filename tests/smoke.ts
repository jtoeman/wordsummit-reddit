// Runs the real server routes against an in-memory Redis. `npm run test:smoke`
import { test } from "node:test";
import assert from "node:assert/strict";
import { context } from "@devvit/web/server";
import { api } from "../src/server/routes/api";
import { findPuzzle, todayKey } from "../src/server/core/puzzles";
import { isAdjacent } from "../src/shared/game/adjacency";

const today = todayKey();
const found = findPuzzle(today);
assert.ok(found.ok, "today's board must exist in the bundled data");
const target = found.snapshot.optimalWord;

const get = (path: string) => api.request(path);
const post = (path: string, body: unknown) =>
  api.request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("state never leaks the answer before the day is finished", async () => {
  const res = await get("/state");
  assert.equal(res.status, 200);
  const text = await res.text();
  const body = JSON.parse(text);
  assert.equal(body.phase, "playing");
  assert.equal(body.reveal, null);
  assert.equal(body.hintTile, null);
  assert.equal(body.maxScore, target.score);
  assert.ok(!text.includes("optimalWord"));
  assert.ok(!text.includes(`"${target.word}"`));
});

test("future, ancient and malformed dates are refused", async () => {
  assert.equal((await get("/state?date=2099-01-01")).status, 404);
  assert.equal((await get("/state?date=2026-10-02")).status, 404);
  assert.equal((await get("/state?date=nope")).status, 404);
});

test("invalid paths and non-words are refused", async () => {
  const gap = await post("/submit", { dateKey: today, path: [{ row: 0, col: 0 }, { row: 3, col: 3 }, { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }], hard: false });
  assert.equal(gap.status, 400);
  const row = [0, 1, 2, 3, 4].map((col) => ({ row: 0, col }));
  assert.ok(row.every((t, i) => i === 0 || isAdjacent(row[i - 1]!, t)));
  const res = await post("/submit", { dateKey: today, path: row, hard: false });
  const body = await res.json();
  // A row of letters is almost never a word; if it is, it is a result, which is also fine.
  assert.ok(body.type === "rejected" || body.type === "result");
  const tooShort = await (await post("/submit", { dateKey: today, path: row.slice(0, 2), hard: false })).json();
  assert.equal(tooShort.type, "rejected");
});

test("finding the target wins, saves, reveals, and updates stats and archive", async () => {
  const before = await (await get("/state")).json();
  const res = await post("/submit", { dateKey: today, path: target.path, hard: true });
  const body = await res.json();
  assert.equal(body.type, "result");
  assert.equal(body.phase, "won");
  assert.equal(body.reveal.word, target.word);
  assert.ok(body.attempt.feedback.every((f: string) => f === "green"));

  const after = await (await get("/state")).json();
  assert.equal(after.phase, "won");
  assert.equal(after.attempts.length, before.attempts.length + 1);
  assert.equal(after.reveal.word, target.word);
  assert.equal(after.hard, before.attempts.length === 0 ? true : after.hard);

  const stats = await (await get("/stats")).json();
  assert.equal(stats.stats.played, 1);
  assert.equal(stats.stats.currentStreak, 1);
  assert.equal(stats.stats.winPct, 100);

  const archive = await (await get("/archive")).json();
  assert.equal(archive.days[0].dateKey, today);
  assert.equal(archive.days[0].result, "won");
  assert.ok(archive.days.length >= 60);
  assert.ok(archive.days.every((d: { dateKey: string }) => d.dateKey <= today));

  const again = await post("/submit", { dateKey: today, path: target.path, hard: false });
  assert.equal(again.status, 409);
});

test("signed-out players can play, and nothing is saved", async () => {
  context.userId = undefined;
  const state = await (await get("/state")).json();
  assert.equal(state.signedIn, false);
  assert.equal(state.phase, "playing");
  const res = await (await post("/submit", { dateKey: today, path: target.path, hard: false, priorAttempts: 0 })).json();
  assert.equal(res.phase, "won");
  const stats = await (await get("/stats")).json();
  assert.equal(stats.stats.played, 0);
  context.userId = "t2_tester";
});
