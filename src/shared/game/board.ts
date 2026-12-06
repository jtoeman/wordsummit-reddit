import type { Board, SpecialTile, TilePosition } from "./types";
import { BOARD_RANDOMIZATION_START } from "./constants";

// Letter bag distribution - 98 tiles
const LETTER_BAG = [
  ...Array(9).fill("A"), ...Array(2).fill("B"), ...Array(2).fill("C"),
  ...Array(4).fill("D"), ...Array(12).fill("E"), ...Array(2).fill("F"),
  ...Array(3).fill("G"), ...Array(2).fill("H"), ...Array(9).fill("I"),
  ...Array(1).fill("J"), ...Array(1).fill("K"), ...Array(4).fill("L"),
  ...Array(2).fill("M"), ...Array(6).fill("N"), ...Array(8).fill("O"),
  ...Array(2).fill("P"), ...Array(1).fill("Q"), ...Array(6).fill("R"),
  ...Array(4).fill("S"), ...Array(6).fill("T"), ...Array(4).fill("U"),
  ...Array(2).fill("V"), ...Array(2).fill("W"), ...Array(1).fill("X"),
  ...Array(2).fill("Y"), ...Array(1).fill("Z"),
];

// Fixed special tile layout - 1×TW, 2×DW, 1×TL, 5×DL
const SPECIAL_LAYOUT: (SpecialTile)[][] = [
  [null,  null, "DL", null,  null],
  [null,  "DW", null, "DL",  null],
  ["DL",  null, "TL", null,  "DL"],
  [null,  "DL", null, "DW",  null],
  [null,  null, "TW", null,  null],
];

// Randomized boards: how many of each special tile to place (inclusive range).
const SPECIAL_COUNTS: Record<Exclude<SpecialTile, null>, [number, number]> = {
  TW: [1, 2],
  DW: [1, 3],
  TL: [1, 2],
  DL: [2, 3],
};

// Places specials on distinct random cells. Continues the board's seeded
// random stream, so the same date always gets the same layout.
function randomSpecialLayout(rand: () => number): SpecialTile[][] {
  const cells: TilePosition[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) cells.push({ row: r, col: c });
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const layout: SpecialTile[][] = Array.from({ length: 5 }, () => Array<SpecialTile>(5).fill(null));
  let next = 0;
  for (const type of ["TW", "DW", "TL", "DL"] as const) {
    const [min, max] = SPECIAL_COUNTS[type];
    const count = min + Math.floor(rand() * (max - min + 1));
    for (let n = 0; n < count; n++) {
      const { row, col } = cells[next++];
      layout[row][col] = type;
    }
  }
  return layout;
}

function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let s = seed;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDailyBoard(dateKey: string): Board {
  const seed = djb2(dateKey);
  const rand = mulberry32(seed);
  const bag = [...LETTER_BAG];

  // Fisher-Yates shuffle the bag
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }

  const layout =
    dateKey.slice(0, 10) >= BOARD_RANDOMIZATION_START ? randomSpecialLayout(rand) : SPECIAL_LAYOUT;

  const board: Board = [];
  let idx = 0;
  for (let row = 0; row < 5; row++) {
    board[row] = [];
    for (let col = 0; col < 5; col++) {
      board[row][col] = {
        row,
        col,
        letter: bag[idx++],
        special: layout[row][col],
      };
    }
  }
  return board;
}

// Swaps the letters on `offendingPath` with letters from elsewhere on the
// board (deterministically, via seedKey), leaving every other tile as-is.
// Preserves the exact 25-letter draw - just rearranges it - so the board
// stays a valid shuffle of the same bag, rather than pulling in unrelated
// fresh letters. Used to break a specific word that's scoring higher than
// the eligible target, without gambling on a whole new random board.
export function repairBoard(board: Board, offendingPath: TilePosition[], seedKey: string): Board {
  const rand = mulberry32(djb2(seedKey));
  const newBoard: Board = board.map((row) => row.map((tile) => ({ ...tile })));

  const offendingKeys = new Set(offendingPath.map(({ row, col }) => row * 5 + col));
  const swapPool: TilePosition[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (!offendingKeys.has(r * 5 + c)) swapPool.push({ row: r, col: c });
    }
  }

  for (const { row, col } of offendingPath) {
    if (swapPool.length === 0) break;
    const idx = Math.floor(rand() * swapPool.length);
    const [partner] = swapPool.splice(idx, 1);
    const tmp = newBoard[row][col].letter;
    newBoard[row][col].letter = newBoard[partner.row][partner.col].letter;
    newBoard[partner.row][partner.col].letter = tmp;
  }

  return newBoard;
}

// en-CA formats as YYYY-MM-DD; the IANA zone name handles DST automatically
const ET_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getTodayKey(): string {
  return ET_DATE_FORMATTER.format(new Date());
}
