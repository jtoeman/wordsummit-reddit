// Writes one snapshot per day to src/server/data/boards/<date>.json: the board,
// the target word, and its path. These files only ever ship inside the server
// bundle.
//
//   npm run boards -- --from 2026-12-14 --to 2026-12-31
//   npm run boards -- --force            # rewrite existing snapshots (don't)
//
// Existing snapshots are skipped unless --force is given, so a published
// board never changes. After adding days, run `npm run deploy` to upload.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { solveDay } from "../src/shared/game/solveDay";
import { getTodayKey } from "../src/shared/game/board";
import { addDays } from "../src/shared/game/dates";
import { ARCHIVE_LAUNCH_DATE } from "../src/shared/game/constants";

const DATA_DIR = join(process.cwd(), "src", "server", "data");
const OUT_DIR = join(DATA_DIR, "boards");

function readWordList(file: string): string[] {
  return readFileSync(join(DATA_DIR, file), "utf8")
    .split("\n")
    .map((w) => w.trim().toUpperCase())
    .filter((w) => w.length <= 10 && /^[A-Z]+$/.test(w));
}

function parseArgs(argv: string[]) {
  const get = (flag: string) => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  return {
    from: get("--from") ?? ARCHIVE_LAUNCH_DATE,
    to: get("--to") ?? addDays(getTodayKey(), 7),
    force: argv.includes("--force"),
  };
}

const { from, to, force } = parseArgs(process.argv.slice(2));
mkdirSync(OUT_DIR, { recursive: true });

const words = readWordList("words.txt");
const mainstream = readWordList("mainstream-words.txt");

let written = 0;
let skipped = 0;
for (let date = from; date <= to; date = addDays(date, 1)) {
  const file = join(OUT_DIR, `${date}.json`);
  if (existsSync(file) && !force) {
    skipped++;
    continue;
  }
  const { board, optimalWord } = solveDay(date, words, mainstream);
  const snapshot = { version: 1, dateKey: date, board, optimalWord };
  writeFileSync(file, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`${date}  max ${optimalWord.score}  ${optimalWord.word}`);
  written++;
}
console.log(`done: ${written} written, ${skipped} skipped`);
