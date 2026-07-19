import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Play, Users, BookOpen, Trophy, Wallet, Settings, Gem, ChevronRight } from "lucide-react";
import { sound } from "@/lib/sound";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const menu = [
  { label: "Play Single Player", to: "/difficulty?mode=single", icon: Play, desc: "Outsmart the AI Guard" },
  { label: "Multiplayer", to: "/difficulty?mode=multiplayer", icon: Users, desc: "Guard vs Thief, local hot-seat" },
  { label: "Rules", to: "/rules", icon: BookOpen, desc: "How the heist works" },
  { label: "Leaderboard", to: "/leaderboard", icon: Trophy, desc: "Top thieves worldwide" },
  { label: "Connect Midnight Wallet", to: "/wallet", icon: Wallet, desc: "Link your on-chain identity" },
  { label: "Settings", to: "/settings", icon: Settings, desc: "Sound & preferences" },
];

export default function MainMenu() {
  const [playerName, setPlayerName] = useState(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("mh_name") || "";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const trimmedName = playerName.trim();
      if (trimmedName) {
        window.localStorage.setItem("mh_name", trimmedName);
      } else {
        window.localStorage.removeItem("mh_name");
      }
    }
  }, [playerName]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* ambient floating gems */}
      <motion.div
        className="pointer-events-none absolute top-10 right-10 text-cyan-400/20"
        animate={{ y: [0, -18, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      >
        <Gem className="w-24 h-24" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-400/30 bg-violet-500/10 text-xs uppercase tracking-[0.3em] text-violet-300 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" /> Midnight Hackathon
        </div>
        <h1 className="font-heading text-6xl md:text-7xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent text-glow">Midnight</span>
          <br />
          <span className="text-foreground">Heist</span>
        </h1>
        <p className="text-muted-foreground mt-3 max-w-md mx-auto">
          Steal the world's most valuable diamond. Diffuse the dark. Powered by Midnight's private blockchain.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="w-full max-w-md space-y-4 mb-6"
      >
        <div className="glass rounded-2xl p-5">
          <Label htmlFor="player-name">Player Name</Label>
          <Input
            id="player-name"
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            placeholder="Enter your name"
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Your name is saved locally and used for leaderboard scores.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="w-full max-w-md space-y-2.5"
      >
        {menu.map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
            <Link
              to={m.to}
              onMouseEnter={() => sound.hover()}
              onClick={() => sound.click()}
              className="group flex items-center gap-4 glass rounded-xl px-5 py-3.5 hover:border-violet-400/50 transition-all duration-300 hover:translate-x-1"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/30 to-fuchsia-600/20 border border-violet-400/20 flex items-center justify-center">
                <m.icon className="w-5 h-5 text-violet-200" />
              </div>
              <div className="flex-1">
                <div className="font-heading font-semibold">{m.label}</div>
                <div className="text-xs text-muted-foreground">{m.desc}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-violet-300 group-hover:translate-x-1 transition-all" />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <p className="text-[11px] text-muted-foreground/60 mt-8">Privacy • Integrity • Verifiable Fairness</p>
    </div>
  );
}