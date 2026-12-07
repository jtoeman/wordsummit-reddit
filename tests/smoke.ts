// Runs the real server routes against an in-memory Redis. `npm run test:smoke`
import { test } from "node:test";
import assert from "node:assert/strict";
import { context, fake } from "@devvit/web/server";
import { api } from "../src/server/routes/api";
import { menu } from "../src/server/routes/menu";
import { scheduler } from "../src/server/routes/scheduler";
import { PINNED_COMMENT } from "../src/server/core/dailyPost";
import { postTitleFor } from "../src/shared/game/dates";
import { packScore, unpackScore } from "../src/server/core/leaderboard";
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

const runJob = () => scheduler.request("/daily-post", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
const runMenu = () => menu.request("/post-create", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });

test("the daily job creates today's post with its date, title and a pinned comment", async () => {
  const res = await runJob();
  assert.equal(res.status, 200);
  assert.equal(fake.posts.length, 1);
  assert.equal(fake.posts[0]!.title, postTitleFor(today));
  assert.deepEqual(fake.posts[0]!.postData, { dateKey: today });
  assert.equal(fake.comments.length, 1);
  assert.equal(fake.comments[0]!.postId, fake.posts[0]!.id);
  assert.equal(fake.comments[0]!.text, PINNED_COMMENT);
  assert.equal(fake.comments[0]!.stickied, true);
});

test("running the job again, or the menu item, never makes a second post", async () => {
  await runJob();
  await runJob();
  const res = await runMenu();
  assert.equal(res.status, 200);
  assert.equal(fake.posts.length, 1);
});

test("a post made before the index existed is found by its title", async () => {
  // Wipe the Redis record by checking a different day that only exists as a post title.
  const other = "2026-12-01";
  fake.posts.push({ id: "t3_old", title: postTitleFor(other), postData: { dateKey: other } });
  const { ensurePostFor } = await import("../src/server/core/dailyPost");
  const result = await ensurePostFor(other);
  assert.equal(result.status, "exists");
  assert.equal(result.postId, "t3_old");
  assert.equal(fake.posts.length, 2);
});

test("a failed pinned comment still leaves the post up", async () => {
  fake.failComments = true;
  const { ensurePostFor } = await import("../src/server/core/dailyPost");
  const result = await ensurePostFor("2026-12-02");
  fake.failComments = false;
  assert.equal(result.status, "created");
  assert.ok(fake.posts.some((p) => p.title === postTitleFor("2026-12-02")));
});

test("a failed post leaves the day open so the next run retries", async () => {
  const { ensurePostFor } = await import("../src/server/core/dailyPost");
  fake.failPosts = true;
  await assert.rejects(() => ensurePostFor("2026-12-03"));
  fake.failPosts = false;
  const retry = await ensurePostFor("2026-12-03");
  assert.equal(retry.status, "created");
});

test("an old post still opens its own day's board", async () => {
  context.postData = { dateKey: "2026-12-01" };
  const state = await (await get("/state")).json();
  context.postData = undefined;
  assert.equal(state.dateKey, "2026-12-01");
  assert.equal(state.isToday, false);
  assert.equal(state.todayKey, today);
});

test("leaderboard scores sort by points, then fewer tries, then earlier finish", () => {
  const t = Date.UTC(2026, 11, 6, 12);
  assert.ok(packScore(60, 5, t) > packScore(54, 1, t));
  assert.ok(packScore(60, 2, t + 10_000) > packScore(60, 3, t));
  assert.ok(packScore(60, 3, t) > packScore(60, 3, t + 1000));
  assert.deepEqual(unpackScore(packScore(342, 4, t)), { score: 342, tries: 4 });
});

test("the finished player appears on the leaderboard with their rank", async () => {
  const lb = await (await get(`/leaderboard?date=${today}`)).json();
  assert.equal(lb.locked, false);
  assert.equal(lb.total, 1);
  assert.equal(lb.entries[0].username, "tester");
  assert.equal(lb.entries[0].score, target.score);
  assert.equal(lb.you.rank, 1);
});

test("the leaderboard stays locked until the player finishes, and for signed-out players", async () => {
  context.userId = "t2_newbie";
  context.username = "newbie";
  let lb = await (await get(`/leaderboard?date=${today}`)).json();
  assert.equal(lb.locked, true);
  assert.deepEqual(lb.entries, []);
  context.userId = undefined;
  context.username = undefined;
  lb = await (await get(`/leaderboard?date=${today}`)).json();
  assert.equal(lb.locked, true);
  context.userId = "t2_tester";
  context.username = "tester";
});

test("a second finisher is ranked below, ties go to fewer tries", async () => {
  context.userId = "t2_second";
  context.username = "second";
  // A wrong-but-valid first try is not needed: finishing in one try with the top score ties on points.
  // Slower finish (later time) must rank below the first player.
  await new Promise((r) => setTimeout(r, 1100));
  await post("/submit", { dateKey: today, path: target.path, hard: false });
  const lb = await (await get(`/leaderboard?date=${today}`)).json();
  assert.equal(lb.total, 2);
  assert.deepEqual(lb.entries.map((e: { username: string }) => e.username), ["tester", "second"]);
  assert.equal(lb.you.rank, 2);
  context.userId = "t2_tester";
  context.username = "tester";
});

const postResultCall = () => post("/post-result", { dateKey: today });

test("post my result comments from the player's account, once, with no answer in it", async () => {
  const before = fake.comments.length;
  const res = await (await postResultCall()).json();
  assert.equal(res.status, "posted");
  assert.equal(fake.comments.length, before + 1);
  const text = fake.comments[fake.comments.length - 1]!.text;
  assert.ok(text.startsWith(`Wordsummit #`));
  assert.ok(text.includes("🟩"));
  assert.ok(!text.includes(target.word));
  assert.ok(!text.includes("http"));
  const again = await (await postResultCall()).json();
  assert.equal(again.status, "already");
  assert.equal(fake.comments.length, before + 1);
});

test("if Reddit would post it as the app, the comment is removed and the client copies instead", async () => {
  context.userId = "t2_second";
  context.username = "second";
  fake.commentAuthor = "wordsummit-app";
  const res = await (await postResultCall()).json();
  fake.commentAuthor = undefined;
  assert.equal(res.status, "fallback");
  assert.equal(fake.deletedComments.length, 1);
  context.userId = "t2_tester";
  context.username = "tester";
});

test("post my result is refused before the board is finished", async () => {
  context.userId = "t2_newbie";
  context.username = "newbie";
  const res = await postResultCall();
  assert.equal(res.status, 409);
  context.userId = "t2_tester";
  context.username = "tester";
});

test("streak flair is opt-in, and a refusal leaves it off", async () => {
  fake.failFlair = true;
  const refused = await (await post("/flair", { enabled: true })).json();
  assert.equal(refused.ok, false);
  assert.equal((await (await get("/stats")).json()).flairOn, false);
  fake.failFlair = false;
  const on = await (await post("/flair", { enabled: true })).json();
  assert.equal(on.ok, true);
  assert.equal(fake.flairs.at(-1)?.text, "🔥 1");
  assert.equal((await (await get("/stats")).json()).flairOn, true);
  const off = await (await post("/flair", { enabled: false })).json();
  assert.equal(off.enabled, false);
});

test("teaser shows the board and progress, never the answer", async () => {
  const res = await get("/teaser");
  assert.equal(res.status, 200);
  const text = await res.text();
  const body = JSON.parse(text);
  assert.equal(body.type, "teaser");
  assert.equal(body.board.length, 5);
  assert.ok(body.puzzleNumber > 0);
  assert.equal(typeof body.finishedCount, "number");
  assert.ok(!text.includes("optimalWord"));
  assert.ok(!text.includes(`"${target.word}"`));
  assert.ok(!text.includes('"path"'));
});

test("walkthrough is remembered once seen", async () => {
  context.userId = "t2_newbie";
  context.username = "newbie";
  const before = await (await get("/state")).json();
  assert.equal(before.tutorialSeen, false);
  assert.equal((await post("/tutorial-seen", {})).status, 200);
  const after = await (await get("/state")).json();
  assert.equal(after.tutorialSeen, true);
  context.userId = undefined;
  const anon = await (await get("/state")).json();
  assert.equal(anon.tutorialSeen, false);
  context.userId = "t2_tester";
  context.username = "tester";
});
