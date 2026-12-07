# Wordsummit

**Trace a path. Score the letters. Chase the top score.**

Wordsummit is a daily word game that lives inside a Reddit post. Every day at midnight Eastern there is one new 5 by 5 board, and somewhere in it is one top-scoring word. You get 5 tries to find a word that scores as much as it does. Everyone in the community plays the same board, then compares results in the comments and on the leaderboard.

Built with Devvit Web for the Reddit Game of the Day Hackathon. Demo community: [r/wordsummit](https://www.reddit.com/r/wordsummit/).

## How to play

1. **Trace a path.** Tap touching letters in any direction, diagonals too, to spell a word. Each tile counts once per word. Words need at least 4 letters. Tap the last tile again to undo it.
2. **Score it.** Every letter is worth the points shown in its corner. Special tiles multiply: 2L and 3L double or triple that letter, 2W and 3W double or triple the whole word.
3. **Read the tiles.** After each try, every tile in your word gets a color and a mark:
   - Green with a check (✓): right letter, right spot
   - Yellow with a tilde (~): right letter, wrong spot
   - Diagonal stripes: right letter, but the top word uses a different tile of that letter
   - Gray with a cross (✕): not in the top word
4. **Win.** Match the top score within 5 tries. After your 4th try, the first tile of the top word gets a pulsing violet ring as a hint.
5. **Hard mode** hides the top score until you finish. Switch it on above the board before your first guess.

New players see a 5-step walkthrough on a sample board the first time they open the game. It can be skipped and reopened any time from **How to play**.

## Reddit features

- **A new post every day.** A scheduled job posts `Wordsummit #N: Weekday, Mon D` at midnight Eastern with a pinned comment explaining the game. Moderators also get a menu item, "Create today's Wordsummit post", that runs the same code and never makes a duplicate.
- **Feed preview.** In the feed, the post shows today's board, how many players have finished it, and your own progress or streak, with one button to play.
- **Your stats follow your Reddit account.** Games played, win rate, current streak and best streak are saved per Reddit user. A streak counts days played to completion, win or lose.
- **Community leaderboard.** Each day has its own leaderboard: best score, then fewer tries, then the earlier finish. The end screen shows the top 10 and your own rank.
- **Post my result.** One tap adds a comment from your account with your tries, score and colored grid. It never includes the answer.
- **Streak flair (opt in).** Turn it on in Stats to show your streak as user flair in the community, like `🔥 12`.
- **Archive.** Every past board since #1 (October 3, 2026) can be played inside the post, each with its own leaderboard.
- **Signed-out players can play too.** Nothing is saved for them, and the game asks them to log in to join the leaderboard.

## The fairness promise

- **Everyone gets the same board.** The board for a date is fixed when it is generated and is the same for every player and every community.
- **The top word is a real, everyday word.** Before a board ships, the generator checks every word on it. If an obscure word would outscore the best common word, the board is repaired until the top score belongs to a common word of 5 or more letters. You never lose to a word nobody has heard of.
- **The answer stays on the server.** Your phone never receives the top word or its path until your day is finished. Every guess is checked on the server: the path, the dictionary and the score.
- **Results can't be faked.** Leaderboard entries and posted results are built on the server from your saved tries, not from anything the app sends.
- **No spoilers.** The leaderboard stays locked until you finish the board, because the top score would hint at the answer. Posted results show colors only.

## Ported from the web

Wordsummit is a live web game (its archive starts October 3, 2026). This Reddit version was built during the hackathon submission period (December 6 to 8, 2026). What changed:

- **Rebuilt on Devvit Web** as an interactive post, with a phone-first layout that also works on desktop.
- **Play moved to the server.** On the web the whole game ran in the browser. Here the server holds the boards and the answers, checks every guess, and only reveals the answer when a player is done.
- **Stats moved from the browser to the player's Reddit account,** stored in Redis with a versioned shape, so they follow the player across devices.
- **New: daily post with a pinned comment,** posted automatically at midnight Eastern.
- **New: per-day community leaderboard.**
- **New: Post my result** as a comment from the player's account, with a copy fallback.
- **New: opt-in streak flair.**
- **New: feed preview** with the day's board, finished count and the player's progress.
- **New: end screen** with a countdown to the next board, the leaderboard and posting.
- **Walkthrough rewritten** in plain words, with tappable demos on a sample board.
- **Accessibility pass:** every guessed tile carries a mark as well as a color, buttons are at least 44 px tall, and no player-facing text is under 12 px.
- **Removed for Reddit:** outside links, analytics and the consent banner, every outside service (fonts and word lists are bundled), and the "Try a different puzzle" extras.
- **Boards extended** through December 31, 2026, with the same generator, so every day matches the web version.

## Run and playtest

Needs Node 22 or newer and a Reddit developer account.

```bash
npm install
npx devvit login
```

Upload a new version and install it in your test community:

```bash
npm run deploy
npx devvit install r/YOUR_TEST_SUBREDDIT
```

`npm run deploy` bumps the build label (shown at the bottom of the game), checks types, lints and runs `devvit upload`. Then, in the community, open the moderator menu and choose "Create today's Wordsummit post".

`npm run dev` starts a live `devvit playtest`. On our machine it stopped with "Error upgrading installation", so the steps above (upload, then install) are the reliable path.

Checks that run without Reddit:

```bash
npm run test:types
npm run lint
npm run test:unit      # stats and streaks
npm run test:smoke     # the real server routes against an in-memory Redis and Reddit
npm run preview:local  # the real client and server, Reddit stubbed, at http://localhost:5199/game.html
```

`npm run launch` is blocked on purpose: the app is not published until hackathon judging ends.

## Add more puzzles

Boards are bundled with the server, one JSON file per day in `src/server/data/boards/YYYY-MM-DD.json`. Generate more days, then deploy:

```bash
npm run boards -- --from 2027-01-01 --to 2027-01-31
npm run deploy
```

The generator skips days that already exist (add `--force` to rebuild them), so past boards never change. It uses `src/server/data/words.txt` for valid words and `mainstream-words.txt` to decide which words are common enough to be the target.

## Project layout

- `src/client`: the game (`game.html`) and the feed preview (`splash.html`), React and Tailwind
- `src/server`: Hono routes for the game API, the daily post job and the moderator menu
- `src/shared`: game logic shared by both sides (board, scoring, feedback, stats)
- `GAME.md`: design decisions, and exactly what is stored in Redis

## Privacy

Wordsummit stores only what the game needs, keyed by Reddit user id: your saved tries per day, finished days, your Hard mode and flair choices, and whether you have seen the walkthrough. There are no analytics, no outside services and no links out of Reddit.
