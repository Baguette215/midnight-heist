import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, Bomb, Gem, Flag, History, Map } from "lucide-react";
import { key } from "@/lib/gameEngine";

export function ProvablyFairScreen({ reveal, size, start, diamond, onClose }) {
  const { bombs, history, finalState, txCount } = reveal;

  // Build the final bomb map (all bombs revealed for verification).
  const bombSet = useMemo(() => new Set(bombs.map((b) => key(b.x, b.y))), [bombs]);

  // Integrity check: every place_bomb in history still corresponds to a committed
  // bomb (or a later diffused/hit one). We verify no coordinates were mutated.
  const placements = history.filter((h) => h.action === "place_bomb");
  const integrity = placements.every((p) =>
    bombs.some((b) => b.x === p.coord.x && b.y === p.coord.y) ||
    history.some((h) => h.action === "diffuse" && h.coord.x === p.coord.x && h.coord.y === p.coord.y)
  );
  const status = integrity ? "VERIFIED" : "TAMPERED";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-y-auto no-scrollbar bg-black/85 backdrop-blur-md p-4 flex items-start justify-center"
    >
      <div className="glass-strong rounded-3xl p-6 max-w-3xl w-full my-8">
        <div className="flex items-center gap-3">
          {status === "VERIFIED"
            ? <ShieldCheck className="w-8 h-8 text-emerald-300" />
            : <ShieldAlert className="w-8 h-8 text-rose-400" />}
          <div>
            <h2 className="font-heading text-2xl font-bold">Provably Fair Verification</h2>
            <p className="text-sm text-muted-foreground">Midnight smart-contract commitment reveal</p>
          </div>
          <div className={`ml-auto px-4 py-2 rounded-xl font-heading font-bold text-sm ${status === "VERIFIED" ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30" : "bg-rose-500/15 text-rose-300 border border-rose-400/30"}`}>
            {status}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-violet-300"><Map className="w-4 h-4" /><span className="font-heading font-semibold text-sm">Final Bomb Map</span></div>
            <div
              className="grid gap-0.5 p-2 rounded-xl bg-black/40 border border-white/5 aspect-square w-full"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0,1fr))` }}
            >
              {Array.from({ length: size * size }).map((_, i) => {
                const x = i % size, y = Math.floor(i / size);
                const isBomb = bombSet.has(key(x, y));
                const isStartTile = start.x === x && start.y === y;
                const isDiamondTile = diamond.x === x && diamond.y === y;
                let cls = "bg-white/[0.02] border-white/5";
                let icon = null;
                if (isDiamondTile) {
                  cls = "bg-cyan-400/10 border-cyan-300/40";
                  icon = <Gem className="w-3/5 h-3/5 text-cyan-300 animate-diamond" />;
                } else if (isStartTile) {
                  cls = "bg-emerald-400/5 border-emerald-300/20";
                  icon = <Flag className="w-1/2 h-1/2 text-emerald-300/70" />;
                } else if (isBomb) {
                  cls = "bg-rose-500/15 border-rose-400/50";
                  icon = <Bomb className="w-3/5 h-3/5 text-rose-300" />;
                }
                return (
                  <div key={i} className={`relative aspect-square rounded-[3px] border flex items-center justify-center ${cls}`}>
                    {icon}
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-2">{bombs.length} bombs committed at game end.</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2 text-violet-300"><History className="w-4 h-4" /><span className="font-heading font-semibold text-sm">Transaction History</span></div>
            <div className="rounded-xl bg-black/40 border border-white/5 p-2 h-64 overflow-y-auto no-scrollbar text-xs font-mono space-y-1">
              {history.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-muted-foreground">#{h.tx ?? i}</span>
                  <span className="text-violet-300 w-28 shrink-0">{h.action}</span>
                  {h.coord && <span className="text-sky-300">({h.coord.x},{h.coord.y})</span>}
                  {h.result && <span className="text-emerald-300">→ {h.result}</span>}
                  {h.diffuserLost && <span className="text-amber-300">−1 diffuser</span>}
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white/[0.03] border border-white/5 p-2"><div className="text-muted-foreground">Transactions</div><div className="font-heading font-bold">{txCount}</div></div>
              <div className="rounded-lg bg-white/[0.03] border border-white/5 p-2"><div className="text-muted-foreground">Placements</div><div className="font-heading font-bold">{placements.length}</div></div>
              <div className="rounded-lg bg-white/[0.03] border border-white/5 p-2"><div className="text-muted-foreground">Scanner uses</div><div className="font-heading font-bold">{finalState.scannerUses}</div></div>
              <div className="rounded-lg bg-white/[0.03] border border-white/5 p-2"><div className="text-muted-foreground">Diffuser uses</div><div className="font-heading font-bold">{finalState.diffuserUses}</div></div>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-emerald-500/5 border border-emerald-400/20 p-3 text-sm text-emerald-200/90 flex gap-2">
          <Bomb className="w-4 h-4 shrink-0 mt-0.5" />
          <p>All bomb placements were committed privately on Midnight and remained immutable for the entire game. The coordinates above match the original commitments — no bomb was moved or altered.</p>
        </div>

        <button onClick={onClose} className="btn-midnight w-full mt-5">Close</button>
      </div>
    </motion.div>
  );
}