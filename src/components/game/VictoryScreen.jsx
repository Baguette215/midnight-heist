import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Trophy, Clock, Move, Heart, Crosshair, Bomb, Sparkles } from "lucide-react";
import { formatTime } from "@/lib/gameEngine";

function Row({ icon: Icon, label, value, accent }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className={`w-4 h-4 ${accent}`} />
        <span className="text-sm">{label}</span>
      </div>
      <span className="font-heading font-bold text-lg">{value}</span>
    </div>
  );
}

export function VictoryScreen({ stats, onPlayAgain, onLeaderboard, onVerify, onMenu }) {
  const [scoreAnim, setScoreAnim] = useState(0);
  useEffect(() => {
    confetti({ particleCount: 160, spread: 90, origin: { y: 0.4 }, colors: ["#a855f7", "#22d3ee", "#f0abfc"] });
    const t = setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 } }), 300);
    const t2 = setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 } }), 400);
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1200);
      setScoreAnim(Math.floor(stats.finalScore * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { clearTimeout(t); clearTimeout(t2); cancelAnimationFrame(raf); };
  }, [stats.finalScore]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
    >
      <div className="glass-strong rounded-3xl p-8 max-w-md w-full text-center animate-float-in">
        <motion.div
          initial={{ rotate: -20, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-500 flex items-center justify-center glow-purple"
        >
          <Trophy className="w-11 h-11 text-black" />
        </motion.div>
        <h1 className="mt-4 font-heading text-4xl font-bold text-glow">Mission Complete</h1>
        <p className="text-violet-300/80 text-sm mt-1">The diamond is yours, legend.</p>

        <div className="mt-6 rounded-2xl bg-black/30 p-4 text-left">
          <Row icon={Clock} label="Completion Time" value={formatTime(stats.completionTime)} accent="text-emerald-300" />
          <Row icon={Move} label="Total Moves" value={stats.moves} accent="text-violet-300" />
          <Row icon={Heart} label="Lives Remaining" value={stats.livesRemaining} accent="text-rose-300" />
          <Row icon={Crosshair} label="Scanner Usage" value={stats.scannerUses} accent="text-sky-300" />
          <Row icon={Bomb} label="Diffuser Usage" value={stats.diffuserUses} accent="text-amber-300" />
        </div>

        <div className="mt-4 rounded-2xl bg-gradient-to-r from-violet-600/30 to-fuchsia-600/20 border border-violet-400/30 p-4">
          <div className="text-xs uppercase tracking-widest text-violet-300/80">Final Score</div>
          <div className="font-heading text-5xl font-bold text-glow">{scoreAnim.toLocaleString()}</div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onVerify} className="btn-ghost col-span-2"><Sparkles className="w-4 h-4" /> Provably Fair Verification</button>
          <button onClick={onLeaderboard} className="btn-ghost">Leaderboard</button>
          <button onClick={onPlayAgain} className="btn-midnight">Play Again</button>
          <button onClick={onMenu} className="btn-ghost col-span-2">Main Menu</button>
        </div>
      </div>
    </motion.div>
  );
}