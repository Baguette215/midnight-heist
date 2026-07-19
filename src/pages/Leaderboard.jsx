import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trophy, Crown, Medal } from "lucide-react";
import { loadLeaderboard } from "@/lib/localLeaderboard";
import { formatTime } from "@/lib/gameEngine";

const DIFF_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" };
const DIFF_COLOR = { easy: "text-emerald-300", medium: "text-violet-300", hard: "text-rose-300" };

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    setRows(loadLeaderboard());
    setLoading(false);
  }, []);

  const filtered = filter === "all" ? rows : rows.filter((r) => r.difficulty === filter);

  return (
    <div className="min-h-screen p-4 max-w-3xl mx-auto">
      <Link to="/" className="btn-ghost px-4 py-2 text-sm inline-flex mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>

      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-8 h-8 text-amber-300" />
        <h1 className="font-heading text-4xl font-bold text-glow">Leaderboard</h1>
      </div>

      <div className="flex gap-2 mb-4">
        {["all", "easy", "medium", "hard"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-heading font-semibold capitalize transition-all ${filter === f ? "btn-midnight" : "btn-ghost"}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading rankings…</div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-muted-foreground">No scores yet. Be the first thief.</div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="grid grid-cols-12 gap-2 px-4 py-3 text-[10px] uppercase tracking-widest text-muted-foreground border-b border-white/5">
            <div className="col-span-1">#</div>
            <div className="col-span-3">Player</div>
            <div className="col-span-2">Diff</div>
            <div className="col-span-2">Time</div>
            <div className="col-span-1">Moves</div>
            <div className="col-span-3 text-right">Score</div>
          </div>
          {filtered.map((r, i) => (
            <div key={r.id} className={`grid grid-cols-12 gap-2 px-4 py-3 items-center text-sm border-b border-white/5 last:border-0 ${i < 3 ? "bg-violet-500/5" : ""}`}>
              <div className="col-span-1 font-heading font-bold">
                {i === 0 ? <Crown className="w-4 h-4 text-amber-300" /> : i === 1 ? <Medal className="w-4 h-4 text-slate-300" /> : i === 2 ? <Medal className="w-4 h-4 text-amber-700" /> : i + 1}
              </div>
              <div className="col-span-3 font-semibold truncate">{r.player_name}</div>
              <div className={`col-span-2 ${DIFF_COLOR[r.difficulty]}`}>{DIFF_LABEL[r.difficulty]}</div>
              <div className="col-span-2 text-muted-foreground">{formatTime(r.completion_time)}</div>
              <div className="col-span-1 text-muted-foreground">{r.moves}</div>
              <div className="col-span-3 text-right font-heading font-bold text-glow">{(r.final_score || 0).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}