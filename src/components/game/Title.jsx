import React, { memo } from "react";
import { motion } from "framer-motion";
import { Bomb, Gem, Flag, Crosshair, Footprints } from "lucide-react";
import { key } from "@/lib/gameEngine";

function TileInner({
  x, y, size, isPlayer, isStart, isDiamond,
  revealedBomb, scanInfo, scannerPulse, explosion,
  dimmed, onTileClick, clickable,
}) {
  const tileSize = `min(${Math.floor(560 / size)}px, calc((100vw - 3rem) / ${size}))`;

  let content = null;
  let bg = "bg-white/[0.02]";
  let border = "border-white/5";

  if (isDiamond) {
    bg = "bg-cyan-400/10";
    border = "border-cyan-300/40";
    content = <Gem className="w-[55%] h-[55%] text-cyan-300 animate-diamond" />;
  } else if (isStart) {
    bg = "bg-emerald-400/5";
    border = "border-emerald-300/20";
    content = <Flag className="w-[45%] h-[45%] text-emerald-300/70" />;
  } else if (revealedBomb) {
    bg = "bg-rose-500/15";
    border = "border-rose-400/50";
    content = <Bomb className="w-[50%] h-[50%] text-rose-300" />;
  } else if (scanInfo) {
    border = "border-violet-400/40";
    bg = "bg-violet-500/10";
    if (scanInfo.bombPresent) {
      content = <Bomb className="w-[45%] h-[45%] text-rose-300" />;
    } else {
      const n = scanInfo.adjacentCount;
      const colorMap = ["text-slate-300", "text-sky-300", "text-emerald-300", "text-yellow-300", "text-orange-300", "text-rose-300", "text-fuchsia-300", "text-red-400", "text-red-500"];
      content = <span className={`font-heading font-bold ${colorMap[n] || "text-red-500"}`} style={{ fontSize: `calc(${Math.floor(560 / size)}px * 0.5)` }}>{n}</span>;
    }
  }

  return (
    <motion.button
      type="button"
      disabled={!clickable}
      onClick={() => onTileClick && onTileClick(x, y)}
      whileHover={clickable ? { scale: 1.06 } : undefined}
      whileTap={clickable ? { scale: 0.94 } : undefined}
      className={`relative flex items-center justify-center rounded-md border ${bg} ${border} transition-colors ${clickable ? "cursor-pointer hover:border-violet-400/60" : "cursor-default"} ${dimmed ? "opacity-50" : ""}`}
      style={{ width: tileSize, height: tileSize }}
      animate={explosion ? { scale: [1, 1.35, 1], rotate: [0, -3, 3, 0] } : { scale: 1 }}
      transition={{ duration: 0.45 }}
    >
      {scannerPulse && <span className="absolute inset-0 rounded-md animate-scanner" />}
      {content}
      {isPlayer && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="absolute inset-1 rounded-full bg-violet-500/30 blur-md" />
          <Footprints className="relative w-[50%] h-[50%] text-violet-200 drop-shadow-[0_0_8px_hsl(271_91%_65%)]" />
        </motion.span>
      )}
      {isDiamond && (
        <span className="absolute -inset-px rounded-md ring-1 ring-cyan-300/30" />
      )}
    </motion.button>
  );
}

export const Tile = memo(TileInner);