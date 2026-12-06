import type { TilePosition } from "./types";

export function isAdjacent(a: TilePosition, b: TilePosition): boolean {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1 && !(a.row === b.row && a.col === b.col);
}
