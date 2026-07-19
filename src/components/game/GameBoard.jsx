import React from "react";
import { Tile } from "./Title";
import { key } from "@/lib/gameEngine";

export function GameBoard({
  size, playerPos, start, diamond,
  revealedBombs, scanResults, scannerPulseTile, explosionTile,
  placementMode, validPlacementTiles, onTileClick,
}) {
  const tiles = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = key(x, y);
      const isPlayer = playerPos.x === x && playerPos.y === y;
      const isStart = start.x === x && start.y === y;
      const isDiamond = diamond.x === x && diamond.y === y;
      const revealedBomb = revealedBombs.has(k);
      const scanInfo = scanResults.get(k);
      const scannerPulse = scannerPulseTile === k;
      const explosion = explosionTile === k;
      const clickable = placementMode
        ? validPlacementTiles?.has(k)
        : !!onTileClick;
      tiles.push(
        <Tile
          key={k}
          x={x} y={y} size={size}
          isPlayer={isPlayer}
          isStart={isStart}
          isDiamond={isDiamond}
          revealedBomb={revealedBomb}
          scanInfo={scanInfo}
          scannerPulse={scannerPulse}
          explosion={explosion}
          onTileClick={onTileClick}
          clickable={clickable}
        />
      );
    }
  }
  return (
    <div
      className="grid gap-1 p-3 rounded-2xl glass"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {tiles}
    </div>
  );
}