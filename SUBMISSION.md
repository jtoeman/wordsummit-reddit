# Submission notes

Working notes for the Reddit Game of the Day Hackathon entry. Do not run `devvit publish` or submit for public review before judging ends.

## Links

- App page: https://developers.reddit.com/apps/wordsummit
- Repo: https://github.com/jtoeman/wordsummit-reddit
- Demo community: https://www.reddit.com/r/wordsummit/
- Demo post: today's daily post in r/wordsummit (add its link here)

## Before submitting

- [ ] Open the demo post in a private browser window, logged out: the feed preview shows the board, the game opens, a guess works, and the end screen asks you to log in for the leaderboard.
- [ ] Open it with an account that has never played: the walkthrough opens by itself, Skip works, How to play reopens it.
- [ ] Open it in the Reddit app on a phone, light and dark mode.
- [ ] Paste the app listing copy into the app page.
- [ ] The Devpost "what changed" text can come from the "Ported from the web" section of README.md.

## 60-second demo video shot list

Record on a phone (screen recording in the Reddit app). Play an Archive board you already know for the winning shots, so the video does not spoil today's answer.

| Time | Shot | On-screen caption |
|---|---|---|
| 0:00 to 0:05 | r/wordsummit feed, scroll to the daily post. The feed preview shows the board and "N players have finished this board." | A new board every day at midnight ET |
| 0:05 to 0:14 | Tap "Play today's board". The walkthrough opens: show step 2 (trace on the sample board) and step 4 (the colors), then tap Skip. | Learn it in 20 seconds |
| 0:14 to 0:28 | Trace a word on the real board and submit. Tiles turn green, yellow, striped or gray, each with its mark. Make a second, better guess. | Trace a path. Score the letters. |
| 0:28 to 0:38 | On the Archive board you know, find the top word. End screen: "You found it!", the top word, the score breakdown, and "New board in ... at midnight ET". | Match the top score to win |
| 0:38 to 0:47 | Scroll to the leaderboard (top 10 and your rank). Tap "Post my result", then cut to your comment in the thread: the colored grid, no answer. | Compare with your community, no spoilers |
| 0:47 to 0:54 | Open Stats: streak and the streak flair toggle. Then Archive: the list of past boards. | Streaks follow your Reddit account |
| 0:54 to 1:00 | Back to the feed. The preview now reads "You found it with N pts. Streak: N 🔥". End card: Wordsummit, "Trace a path. Score the letters. Chase the top score." | Play today's board in r/wordsummit |

## App listing copy

Written from the README (the submission kit's section 3 was not available). Paste each part into the matching field on the app page.

**Name:** Wordsummit

**Tagline (short):** Trace a path. Score the letters. Chase the top score.

**Description:**

Wordsummit is a daily word game that lives in a post. Every day at midnight Eastern there is one new 5 by 5 board with one top-scoring word hidden in it. Tap touching letters to spell words, score points with special tiles, and use the colored, marked tiles to close in on the top score in 5 tries. Everyone in the community plays the same board.

- A new post every day, created automatically, with a pinned comment explaining how to play
- A feed preview that shows today's board and how many players have finished it
- A 5-step walkthrough for first-timers, on a sample board so nothing is spoiled
- A daily leaderboard for your community, locked until you finish so it never gives the answer away
- Post your result as a comment: your colors and score, never the answer
- Stats and streaks saved to your Reddit account, plus optional streak flair
- An Archive of every past board, each with its own leaderboard
- Hard mode for players who want the top score hidden until the end

Fair by design: the top word is always a common word, every guess is checked on the server, and the answer never reaches your device until you are done.

**For moderators:** Install the app and the daily post appears at midnight Eastern. To post today's board right away, use the moderator menu item "Create today's Wordsummit post". It never makes a duplicate.
