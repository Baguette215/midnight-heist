import React from "react";
import { Heart, Crosshair, Bomb, Gem, Wallet, Move, Clock } from "lucide-react";
import { formatTime } from "@/lib/gameEngine";
import { motion } from "framer-motion";

function Stat({ icon: Icon, label, value, accent = "text-violet-300" }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-2">
      <Icon className={`w-4 h-4 ${accent}`} />
      <div className="leading-tight">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
        <div className="font-heading font-bold text-sm">{value}</div>
      </div>
    </div>
  );
}

export function HUD({ lives, scanners, diffusers, difficulty, turn, moveCount, bombCount, wallet, elapsed, mode }) {
  return (
    <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2 pr-3 mr-1 border-r border-white/10">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center glow-purple">
          <Gem className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="font-heading font-bold text-sm">Midnight Heist</div>
          <div className="text-[10px] uppercase tracking-widest text-violet-300/80">{difficulty}</div>
        </div>
      </div>

      <Stat icon={Heart} label="Lives" value={"♥".repeat(lives) + "·".repeat(Math.max(0, 5 - lives))} accent="text-rose-300" />
      <Stat icon={Crosshair} label="Scanners" value={scanners} accent="text-sky-300" />
      <Stat icon={Bomb} label="Diffusers" value={diffusers} accent="text-amber-300" />
      <Stat icon={Bomb} label="Bombs Left" value={bombCount} accent="text-rose-400" />
      <Stat icon={Move} label="Moves" value={moveCount} accent="text-violet-300" />
      <Stat icon={Clock} label="Time" value={formatTime(elapsed)} accent="text-emerald-300" />

      <div className="ml-auto flex items-center gap-2">
        <motion.div
          key={turn}
          initial={{ scale: 0.9, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-lg px-3 py-2 border border-violet-400/30 bg-violet-500/10"
        >
          <div className="text-[10px] uppercase tracking-widest text-violet-300/80">Turn</div>
          <div className="font-heading font-bold text-sm capitalize">{turn}</div>
        </motion.div>
        <div className="flex items-center gap-1.5 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-2">
          <Wallet className={`w-4 h-4 ${wallet ? "text-emerald-300" : "text-muted-foreground"}`} />
          <div className="leading-tight">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Wallet</div>
            <div className="font-heading font-bold text-xs">{wallet ? "Connected" : "Guest"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}