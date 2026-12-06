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

Signed-out players can play, but nothing is saved for them.

## Where the puzzle data lives

`src/server/data/boards/YYYY-MM-DD.json` (one snapshot per day: board, target word, path) and `src/server/data/words.txt`. Both are bundled into the server code only. See the README for how to add more days.
