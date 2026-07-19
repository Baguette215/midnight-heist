import React, { useState } from "react";
import { motion } from "framer-motion";
import { Bomb, Shield, ArrowRight, Check } from "lucide-react";
import { GameBoard } from "./GameBoard";
import { key } from "@/lib/gameEngine";

export function BombPlacementPhase({
  contract, size, start, diamond, playerPos,
  bombsToPlace, onPlaced, onSkipInfo,
}) {
  const [placed, setPlaced] = useState([]);
  const [validTiles, setValidTiles] = useState(() => {
    const s = new Set();
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (contract.canPlaceBomb(x, y, playerPos, start, diamond).ok) s.add(key(x, y));
    }
    return s;
  });
  const remaining = bombsToPlace - placed.length;

  const handleClick = (x, y) => {
    if (remaining <= 0) return;
    const check = contract.canPlaceBomb(x, y, playerPos, start, diamond);
    if (!check.ok) return;
    contract.placeBomb(x, y, 0, "guard_p1");
    const next = [...placed, { x, y }];
    setPlaced(next);
    const s = new Set(validTiles);
    s.delete(key(x, y));
    setValidTiles(s);
    if (next.length >= bombsToPlace) {
      setTimeout(() => onPlaced(next.length), 250);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-4"
    >
      <div className="glass-strong rounded-2xl px-6 py-4 mb-4 flex items-center gap-3 max-w-xl w-full">
        <Shield className="w-8 h-8 text-violet-300" />
        <div>
          <h2 className="font-heading text-xl font-bold">Guard Phase — Secretly Plant Bombs</h2>
          <p className="text-sm text-muted-foreground">Click hidden tiles to place {bombsToPlace} bomb{bombsToPlace > 1 ? "s" : ""}. The thief sees nothing.</p>
        </div>
        <div className="ml-auto text-right">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Remaining</div>
          <div className="font-heading font-bold text-2xl text-rose-300">{remaining}</div>
        </div>
      </div>

      <GameBoard
        size={size}
        playerPos={playerPos}
        start={start}
        diamond={diamond}
        revealedBombs={new Set()}
        scanResults={new Map()}
        scannerPulseTile={null}
        explosionTile={null}
        placementMode
        validPlacementTiles={validTiles}
        onTileClick={handleClick}
      />

      {remaining <= 0 && (
        <motion.button
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => onPlaced(placed.length)}
          className="btn-midnight mt-5"
        >
          <Check className="w-4 h-4" /> Commit to Midnight — Start Thief Turn
        </motion.button>
      )}
      {onSkipInfo && remaining > 0 && (
        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
          <Bomb className="w-3 h-3" /> Bombs are stored privately on-chain. The thief cannot see them. <ArrowRight className="w-3 h-3" />
        </p>
      )}
    </motion.div>
  );
}