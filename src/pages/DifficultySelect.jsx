import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Shield, Swords, Check } from "lucide-react";
import { DIFFICULTY_LIST } from "@/lib/difficulty";
import { sound } from "@/lib/sound";

const ACCENT = {
  emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  violet: "bg-violet-500/15 text-violet-300 border-violet-400/30",
  rose: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

export default function DifficultySelect() {
  const [params] = useSearchParams();
  const mode = params.get("mode") === "multiplayer" ? "multiplayer" : "single";
  const nav = useNavigate();

  const pick = (diffKey) => {
    sound.click();
    nav(`/game?mode=${mode}&difficulty=${diffKey}`);
  };

  return (
    <div className="min-h-screen p-4 flex flex-col items-center justify-center">
      <Link to="/" className="absolute top-5 left-5 btn-ghost px-4 py-2 text-sm" onClick={() => sound.hover()}>
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-400/30 bg-violet-500/10 text-xs uppercase tracking-widest text-violet-300 mb-3">
          {mode === "single" ? <Shield className="w-3.5 h-3.5" /> : <Swords className="w-3.5 h-3.5" />}
          {mode === "single" ? "Single Player — vs AI Guard" : "Multiplayer — Guard vs Thief"}
        </div>
        <h1 className="font-heading text-4xl font-bold">Choose Your Difficulty</h1>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-5 max-w-4xl w-full">
        {DIFFICULTY_LIST.map((d, i) => (
          <motion.button
            key={d.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -6 }}
            onMouseEnter={() => sound.hover()}
            onClick={() => pick(d.key)}
            className="glass rounded-2xl p-6 text-left hover:border-violet-400/50 transition-all duration-300 group"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-2xl font-bold">{d.name}</h2>
              <span className={`text-xs px-2 py-1 rounded-full border ${ACCENT[d.accent]}`}>{d.gridSize}×{d.gridSize}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{d.tagline}</p>
            <ul className="space-y-1.5 text-sm">
              {[
                `${d.startingBombs} starting bombs`,
                `${d.lives} lives`,
                `${d.diffusers} diffusers • ${d.scanners} scanners`,
                `New bomb ${d.intervalLabel}`,
              ].map((row) => (
                <li key={row} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-violet-300" /> {row}
                </li>
              ))}
            </ul>
            <div className="mt-5 btn-midnight w-full text-sm opacity-90 group-hover:opacity-100">Start Heist</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}