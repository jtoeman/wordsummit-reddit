# Wordsummit

A daily word game for Reddit. Trace a path. Score the letters. Chase the top score.

Work in progress for the Reddit Game of the Day Hackathon. The full README is written in Step 6.

## Run and playtest

Needs Node 22 or newer and a Reddit developer account.

```bash
npm install
npx devvit login
npm run dev
```

`npm run dev` bumps the build label and starts a playtest in the test subreddit. In the subreddit, use the moderator menu item "Create today's Wordsummit post".

## Add more days

```bash
npm run boards -- --from 2027-01-01 --to 2027-01-31
npm run deploy
```

See GAME.md for what is stored and where.
