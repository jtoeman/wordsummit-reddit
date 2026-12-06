import type { Board, Path, TileFeedback, TilePosition } from "../../shared/game/types";
import { Tile } from "./Tile";

type BoardGridProps = {
  board: Board;
  currentPath: Path;
  latestTileState: TileFeedback[][] | null;
  latestTileHatch: boolean[][] | null;
  hintTilePos: TilePosition | null;
  onTileClick: (row: number, col: number) => void;
};

export function BoardGrid({ board, currentPath, latestTileState, latestTileHatch, hintTilePos, onTileClick }: BoardGridProps) {
  const pathIndexMap = new Map<number, number>();
  currentPath.forEach(({ row, col }, i) => pathIndexMap.set(row * 5 + col, i));
  const hintKey = hintTilePos ? hintTilePos.row * 5 + hintTilePos.col : -1;

  return (
    // Sized by the board area's own container: as large as fits, never taller than the space available.
    <div className="grid grid-cols-5 gap-1.5 w-full" style={{ width: "min(100cqw, 100cqh)" }}>
      {board.flatMap((row) =>
        row.map((tile) => {
          const key = tile.row * 5 + tile.col;
          const selIdx = pathIndexMap.get(key) ?? null;
          const inPath = pathIndexMap.has(key);
          const raw = latestTileState?.[tile.row]?.[tile.col] ?? null;
          const feedbackColor = raw === "unused" ? null : raw;
          const hatch = latestTileHatch?.[tile.row]?.[tile.col] ?? false;

          return (
            <Tile
              key={key}
              tile={tile}
              selectionIndex={selIdx}
              feedbackColor={inPath ? null : feedbackColor}
              hatch={inPath ? false : hatch}
              isInCurrentPath={inPath}
              isHintTile={key === hintKey}
              onClick={() => onTileClick(tile.row, tile.col)}
            />
          );
        }),
      )}
    </div>
  );
}
