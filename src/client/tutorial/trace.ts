import { isAdjacent } from "../../shared/game/adjacency";
import type { Path, TilePosition } from "../../shared/game/types";

export type TraceProblem = "notAdjacent" | "reused" | null;

export type TraceResult = {
  path: Path;
  problem: TraceProblem;
};

// Same rules as the real board: tapping the last tile undoes it, a tile can
// only be used once, and each tile must touch the previous one (diagonals count).
export function nextTrace(path: Path, tapped: TilePosition): TraceResult {
  if (path.length === 0) return { path: [tapped], problem: null };

  const last = path[path.length - 1];
  if (last.row === tapped.row && last.col === tapped.col) {
    return { path: path.slice(0, -1), problem: null };
  }
  if (path.some((p) => p.row === tapped.row && p.col === tapped.col)) {
    return { path, problem: "reused" };
  }
  if (!isAdjacent(last, tapped)) {
    return { path, problem: "notAdjacent" };
  }
  return { path: [...path, tapped], problem: null };
}
