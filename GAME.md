# GAME.md

Short record of the decisions for the Reddit build of Wordsummit and what is stored where.

## Exceptions to the Froobaloo convention (Reddit build only)

All approved by the owner for this build [Owner, this session]:

1. No outside links: no Froobaloo header or footer links, no Ko-fi, no cross-links to other games, no next-game prompt.
2. No analytics and no consent banner. Devvit blocks client calls to outside domains.
3. No outside services: no Google Sheets, Supabase, OneSignal, CDNs, or Google Fonts. Everything is bundled, including the word list.
4. Stats move from localStorage to Redis, keyed by Reddit user id, with a versioned shape.
5. Puzzles live on the server. The client only receives today's and past puzzles from `/api/`, and never the target word or its path until the player's day is finished.
6. No trademarked game names anywhere in the app, README, or listing.

Also decided during the build:

- The "Try a different puzzle" extras are cut from the Reddit build (they need a solver on the server) [Owner, this session].
- Day numbering: `Wordsummit #1` is 2026-10-03, the first archive board, then one per day.

## What stays from the web version

"Today" changes at midnight America/New_York. Streaks count days played to completion (win or lose). The word "Archive". Color is never the only signal on tiles (each guess has a mark: check, tilde, cross). Tap targets are at least 44 px. No player-facing text under 12 px. A visible build label (`0.1.0-bN`, bumped by `scripts/bump-build.mjs`).

## What is stored in Redis

Redis is per installation (per subreddit). No personal data beyond the Reddit user id Devvit gives the server.

| Key | Value | Added |
|---|---|---|
| `ws:v1:u:<userId>:d:<YYYY-MM-DD>` | JSON `{ v: 1, attempts, hard, won? }` for one player and one day. `won` is set only when the day is finished. | Step 1 |
| `ws:v1:u:<userId>:hard` | `"1"` or `"0"`, the player's hard mode preference | Step 1 |
| `ws:v1:u:<userId>:days` | Hash of finished days: field is the date, value is `"1"` (won) or `"0"` (lost). Stats and streaks are computed from it. | Step 2 |
| `ws:v1:u:<userId>:flair` | `"1"` or `"0"`, whether the player opted in to their streak as flair | Step 4 |
| `ws:v1:lb:<YYYY-MM-DD>` | Sorted set, one per day. Member is the Reddit username. Score packs best score, tries and finish time. Only finished players are added. | Step 4 |
| `ws:v1:u:<userId>:tut` | `"1"` once the player has finished or skipped the walkthrough | Step 5 |
| `ws:v1:posted:<YYYY-MM-DD>` | Hash of user id to the id of the result comment they posted, so nobody posts twice | Step 4 |
| `ws:v1:post:<YYYY-MM-DD>` | Id of the app's post for that day | Step 3 |
| `ws:v1:postlock:<YYYY-MM-DD>` | Counter so two overlapping runs never both create a day's post | Step 3 |

Signed-out players can play, but nothing is saved for them on the server. The only thing kept on the device is whether they have seen the walkthrough (local storage, when the Reddit frame allows it).

## Where the puzzle data lives

`src/server/data/boards/YYYY-MM-DD.json` (one snapshot per day: board, target word, path) and `src/server/data/words.txt`. Both are bundled into the server code only. See the README for how to add more days.

## The daily post

A scheduled task (`daily-post` in `devvit.json`) runs every hour on the hour. The hour boundary lines up with midnight in New York, so the post for the new day appears at midnight ET, and a missed run is made up by the next one. It does nothing if the day's post already exists (checked in Redis, then by title in the newest posts). The post is titled `Wordsummit #{n}: {Weekday, Mon D}`, stores its date in `postData.dateKey`, and gets a pinned comment from the app. The moderator menu item "Create today's Wordsummit post" runs the same code, so it never makes a second post.

## Reddit features (Step 4)

- **Leaderboard:** best score per player per day, ties broken by fewer tries, then the earlier finish. Top 10 and the player's own rank show on the end screen. A player can only see it after finishing that board, because the top score would hint at the answer. Archive boards have their own leaderboards.
- **Post my result:** adds a comment from the player's own account on that day's post (`runAs: 'USER'`, permission `SUBMIT_COMMENT`). The text is built on the server from the player's saved attempts: `Wordsummit #n`, tries, score vs. max, the emoji grid, no answer, no link. If Reddit would post it as the app instead, the comment is deleted and the client copies the result instead.
- **Streak flair:** opt-in toggle in Stats. Sets flair like `🔥 12` in the community where the app is installed, and updates it whenever the player finishes a board.

## First-time experience and polish (Step 5)

- **Walkthrough:** 5 steps (the goal, trace a path, score it, read the tiles, hints and Hard mode). It uses a fixed sample board, never today's. It opens by itself on a player's first board, has a Skip button on every step, and reopens from "How to play". Copy is rewritten so it names no other games.
- **Feed preview** (`splash.html`, inline): today's board (letters and special tiles, never the answer), how many players have finished it, the player's own progress or streak, and one button: "Play today's board", "Keep playing", or "See results and leaderboard". Data comes from `/api/teaser`.
- **End screen:** win or loss, the top word and its breakdown, your score vs. the top score, Post my result, Copy my result, a countdown to the next board at midnight ET, the leaderboard, and your stats.
- **Checked** at 375 and 430 px wide, on desktop, and with the device in light and dark mode (the app keeps its own dark colors in both). No sideways scroll, no player-facing text under 12 px, and every button is at least 44 px tall.
- **Local layout preview:** `npm run preview:local` serves the real client and the real `/api` routes with Reddit and Redis stubbed, at http://localhost:5199/splash.html and /game.html.
