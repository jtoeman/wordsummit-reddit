export type SpecialTile = "DL" | "TL" | "DW" | "TW" | null;

export interface BoardTile {
  row: number;
  col: number;
  letter: string;
  special: SpecialTile;
}

export type Board = BoardTile[][];

export interface TilePosition {
  row: number;
  col: number;
}

export type Path = TilePosition[];

export interface ScoredWord {
  word: string;
  path: Path;
  score: number;
}

export type TileFeedback = "green" | "yellow" | "gray" | "unused";

export interface AttemptResult {
  path: Path;
  word: string;
  score: number;
  feedback: TileFeedback[];
  tileState: TileFeedback[][];
  hatch: boolean[];
  hatchState: boolean[][];
  // Set when every tile was right but the target is longer: how many more tiles it has.
  more?: number;
}

export type GamePhase = "loading" | "playing" | "won" | "lost";

export interface GameState {
  board: Board;
  optimalWord: ScoredWord;
  attempts: AttemptResult[];
  maxAttempts: number;
  currentPath: Path;
  phase: GamePhase;
  dateKey: string;
}
