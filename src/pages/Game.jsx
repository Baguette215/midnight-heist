import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Crosshair, Shield, Home, RotateCcw, Sparkles, Bomb, Gem, Swords, MousePointerClick } from "lucide-react";
import { DIFFICULTIES } from "@/lib/difficulty";
import { MidnightContract } from "@/lib/midnight";
import { aiInitialBombs, aiPlaceBomb } from "@/lib/aiGuard";
import { sound } from "@/lib/sound";
import { key, isAdjacent, START, DIAMOND, computeScore, formatTime } from "@/lib/gameEngine";
import { saveLeaderboardScore } from "@/lib/localLeaderboard";
import { useToast } from "@/components/ui/use-toast";
import { GameBoard } from "@/components/game/GameBoard";
import { HUD } from "@/components/game/HUD";
import { VictoryScreen } from "@/components/game/VictoryScreen";
import { DefeatScreen } from "@/components/game/DefeatScreen";
import { ProvablyFairScreen } from "@/components/game/ProvablyFairScreen";
import { BombPlacementPhase } from "@/components/game/BombPlacementPhase";

export default function Game() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { toast } = useToast();

  const mode = params.get("mode") === "multiplayer" ? "multiplayer" : "single";
  const diffKey = params.get("difficulty") || "easy";
  const config = DIFFICULTIES[diffKey] || DIFFICULTIES.easy;
  const size = config.gridSize;
  const start = useMemo(() => START(size), [size]);
  const diamond = useMemo(() => DIAMOND(size), [size]);

  const contractRef = useRef(null);
  if (!contractRef.current) contractRef.current = new MidnightContract(config);

  const [phase, setPhase] = useState(mode === "multiplayer" ? "placing" : "playing");
  const [playerPos, setPlayerPos] = useState(start);
  const [lives, setLives] = useState(config.lives);
  const [scanners, setScanners] = useState(config.scanners);
  const [diffusers, setDiffusers] = useState(config.diffusers);
  const [bombCount, setBombCount] = useState(mode === "single" ? config.startingBombs : 0);
  const [moveCount, setMoveCount] = useState(0);
  const [movesSinceBomb, setMovesSinceBomb] = useState(0);
  const [revealedBombs, setRevealedBombs] = useState(() => new Set());
  const [scanResults, setScanResults] = useState(() => new Map());
  const [scannerPulseTile, setScannerPulseTile] = useState(null);
  const [explosionTile, setExplosionTile] = useState(null);
  const [shake, setShake] = useState(false);
  const [diffuseMode, setDiffuseMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showVerify, setShowVerify] = useState(false);
  const [revealData, setRevealData] = useState(null);
  const [finalStats, setFinalStats] = useState(null);
  const [saved, setSaved] = useState(false);

  // initial AI bomb placement (single player)
  useEffect(() => {
    if (mode === "single") {
      aiInitialBombs(contractRef.current, start, diamond, config.startingBombs, 0);
      setBombCount(contractRef.current.bombCount());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // timer
  useEffect(() => {
    if (phase !== "playing") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const wallet = localStorage.getItem("mh_wallet");

  const finishGame = useCallback((winner) => {
    const c = contractRef.current;
    c.setWinner(winner);
    const stats = {
      difficulty: diffKey,
      completionTime: elapsed,
      moves: moveCount,
      livesRemaining: c.lives,
      scannerUses: c.scannerUses,
      diffuserUses: c.diffuserUses,
      finalScore: computeScore({ difficulty: diffKey, livesLeft: c.lives, timeSec: elapsed, moves: moveCount, scannerUses: c.scannerUses, diffuserUses: c.diffuserUses, won: winner === "thief" }),
      won: winner === "thief",
    };
    setFinalStats(stats);
    setRevealData(c.reveal());
    if (winner === "thief") { setPhase("won"); sound.victory(); }
    else { setPhase("lost"); sound.defeat(); }

    if (!saved) {
      setSaved(true);
      const name = window.localStorage.getItem("mh_name") || (wallet ? `${wallet.slice(0, 6)}…${wallet.slice(-4)}` : "Anonymous Thief");
      saveLeaderboardScore({
        player_name: name,
        difficulty: diffKey,
        mode,
        completion_time: stats.completionTime,
        moves: stats.moves,
        lives_remaining: stats.livesRemaining,
        scanner_uses: stats.scannerUses,
        diffuser_uses: stats.diffuserUses,
        final_score: stats.finalScore,
        winner: stats.won,
      });
    }
  }, [diffKey, elapsed, mode, moveCount, saved, wallet]);

  const triggerGuard = useCallback((move) => {
    if (mode === "single") {
      const placed = aiPlaceBomb(contractRef.current, playerPos, start, diamond, move, revealedBombs);
      if (placed) {
        sound.place();
        setBombCount(contractRef.current.bombCount());
        toast({ title: "Guard committed a new bomb", description: "A trap was placed on-chain. Stay sharp.", className: "bg-rose-950/80 border-rose-500/30 text-rose-100" });
      }
    } else {
      setPhase("guard_turn");
    }
  }, [mode, playerPos, start, diamond, revealedBombs, toast]);

  const moveTo = useCallback((x, y) => {
    if (phase !== "playing" || diffuseMode) return;
    if (!isAdjacent(playerPos, { x, y })) return;
    const c = contractRef.current;
    const move = moveCount + 1;
    const { result, lives: newLives } = c.movePlayer(x, y, move);
    setPlayerPos({ x, y });
    setMoveCount(move);
    setScanResults(new Map()); // scan info is stale after moving

    if (result === "hit") {
      sound.explode();
      setExplosionTile(key(x, y));
      setShake(true);
      setRevealedBombs((prev) => new Set(prev).add(key(x, y)));
      setLives(newLives);
      setTimeout(() => setExplosionTile(null), 600);
      setTimeout(() => setShake(false), 500);
      toast({ title: "💥 Boom!", description: `You hit a bomb. ${newLives} ${newLives === 1 ? "life" : "lives"} left.`, className: "bg-rose-950/80 border-rose-500/40 text-rose-100" });
      if (newLives <= 0) { setTimeout(() => finishGame("guard"), 700); return; }
    } else {
      sound.move();
    }

    // victory check
    if (x === diamond.x && y === diamond.y) {
      setTimeout(() => finishGame("thief"), 300);
      return;
    }

    // guard placement cadence
    const nextSince = movesSinceBomb + 1;
    setMovesSinceBomb(nextSince);
    if (nextSince >= config.bombInterval) {
      setMovesSinceBomb(0);
      setTimeout(() => triggerGuard(move), 350);
    }
  }, [phase, diffuseMode, playerPos, moveCount, movesSinceBomb, config.bombInterval, diamond, triggerGuard, finishGame, toast]);

  // keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (phase !== "playing" || diffuseMode) return;
      const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
      const d = dirs[e.key];
      if (!d) return;
      e.preventDefault();
      moveTo(playerPos.x + d[0], playerPos.y + d[1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, diffuseMode, playerPos, moveTo]);

  const useScanner = () => {
    if (phase !== "playing") return;
    const c = contractRef.current;
    if (c.scanners <= 0) { toast({ title: "No scanners left", className: "bg-rose-950/80 border-rose-500/30" }); return; }
    const { results, anyBomb, diffuserLost } = c.scan(playerPos.x, playerPos.y, moveCount);
    const m = new Map();
    results.forEach((r) => m.set(key(r.x, r.y), { bombPresent: r.bombPresent, adjacentCount: r.adjacentCount }));
    setScanResults(m);
    setScanners(c.scanners);
    setDiffusers(c.diffusers);
    setScannerPulseTile(key(playerPos.x, playerPos.y));
    setTimeout(() => setScannerPulseTile(null), 900);
    if (anyBomb) {
      sound.scan();
      toast({ title: "Scanner active", description: "Threats detected in the 4 adjacent tiles.", className: "bg-sky-950/80 border-sky-500/30 text-sky-100" });
    } else {
      sound.scanEmpty();
      if (diffuserLost) {
        setBombCount(c.bombCount());
        toast({ title: "Scanner empty — diffuser lost", description: "No adjacent bombs. -1 Diffuser charge.", className: "bg-amber-950/80 border-amber-500/30 text-amber-100" });
      } else {
        toast({ title: "Scanner empty", description: "No adjacent bombs. (No diffusers to lose.)", className: "bg-slate-900/80 border-white/10" });
      }
    }
  };

  const tryDiffuse = (x, y) => {
    if (!diffuseMode) return;
    const c = contractRef.current;
    const wasRevealed = revealedBombs.has(key(x, y));
    const res = c.diffuse(x, y, moveCount);
    setScanners(c.scanners);
    setDiffusers(c.diffusers);
    setBombCount(c.bombCount());
    if (res.success) {
      sound.diffuse();
      if (wasRevealed) {
        setRevealedBombs((prev) => { const n = new Set(prev); n.delete(key(x, y)); return n; });
      }
      setScanResults(new Map());
      setDiffuseMode(false);
      toast({ title: "🎯 Bomb diffused!", description: "Correct guess — bomb removed. +1 Scanner, +1 Diffuser.", className: "bg-emerald-950/80 border-emerald-500/30 text-emerald-100" });
    } else if (res.wasted) {
      setDiffuseMode(false);
      toast({ title: "No bomb there", description: "Diffuser wasted on an empty tile.", className: "bg-rose-950/80 border-rose-500/30 text-rose-100" });
    } else {
      setDiffuseMode(false);
      toast({ title: "Diffuse failed", description: res.reason, className: "bg-rose-950/80 border-rose-500/30" });
    }
  };

  const onTileClick = (x, y) => {
    if (diffuseMode) { tryDiffuse(x, y); return; }
    if (phase === "playing") moveTo(x, y);
  };

  const onPlacementDone = () => {
    setBombCount(contractRef.current.bombCount());
    setPhase("playing");
    setMovesSinceBomb(0);
    toast({ title: mode === "multiplayer" && phase === "guard_turn" ? "Bomb committed" : "Bombs committed", description: "Thief's turn — move toward the diamond.", className: "bg-violet-950/80 border-violet-500/30 text-violet-100" });
  };

  const restart = () => {
    sound.click();
    contractRef.current = new MidnightContract(config);
    setPhase(mode === "multiplayer" ? "placing" : "playing");
    setPlayerPos(start);
    setLives(config.lives);
    setScanners(config.scanners);
    setDiffusers(config.diffusers);
    setBombCount(mode === "single" ? config.startingBombs : 0);
    setMoveCount(0);
    setMovesSinceBomb(0);
    setRevealedBombs(new Set());
    setScanResults(new Map());
    setScannerPulseTile(null);
    setExplosionTile(null);
    setShake(false);
    setDiffuseMode(false);
    setElapsed(0);
    setShowVerify(false);
    setRevealData(null);
    setFinalStats(null);
    setSaved(false);
    if (mode === "single") {
      aiInitialBombs(contractRef.current, start, diamond, config.startingBombs, 0);
      setBombCount(contractRef.current.bombCount());
    }
  };

  const turnLabel = phase === "placing" || phase === "guard_turn" ? "Guard" : "Thief";
  const showPlacement = phase === "placing" || phase === "guard_turn";
  const bombsToPlace = phase === "placing" ? config.startingBombs : 1;

  return (
    <div className={`min-h-screen p-3 md:p-5 max-w-5xl mx-auto ${shake ? "animate-shake" : ""}`}>
      <div className="flex items-center gap-2 mb-3">
        <Link to="/" className="btn-ghost px-3 py-2 text-sm"><ArrowLeft className="w-4 h-4" /> Menu</Link>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-400/30 flex items-center gap-1">
            {mode === "single" ? <Shield className="w-3 h-3" /> : <Swords className="w-3 h-3" />} {mode === "single" ? "Single Player" : "Multiplayer"}
          </span>
          <button onClick={restart} className="btn-ghost px-3 py-2 text-sm"><RotateCcw className="w-4 h-4" /> Restart</button>
        </div>
      </div>

      <HUD
        lives={lives}
        scanners={scanners}
        diffusers={diffusers}
        difficulty={`${config.name} • ${size}×${size}`}
        turn={turnLabel}
        moveCount={moveCount}
        bombCount={bombCount}
        wallet={!!wallet}
        elapsed={elapsed}
        mode={mode}
      />

      <div className="grid lg:grid-cols-[1fr_220px] gap-4 mt-4">
        <div className="flex justify-center">
          <div className="w-full max-w-[600px]">
            <GameBoard
              size={size}
              playerPos={playerPos}
              start={start}
              diamond={diamond}
              revealedBombs={revealedBombs}
              scanResults={scanResults}
              scannerPulseTile={scannerPulseTile}
              explosionTile={explosionTile}
              onTileClick={onTileClick}
            />
            {diffuseMode && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 glass rounded-xl p-3 text-center text-sm text-amber-200 flex items-center justify-center gap-2">
                <MousePointerClick className="w-4 h-4" /> Click <b>any tile</b> to guess. A bomb there is diffused → <b>+1 Scanner, +1 Diffuser</b>. Wrong guess wastes the charge.
                <button onClick={() => setDiffuseMode(false)} className="ml-2 underline text-muted-foreground">Cancel</button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Action panel */}
        <div className="space-y-3">
          <div className="glass rounded-2xl p-4">
            <h3 className="font-heading font-semibold text-sm mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4 text-violet-300" /> Abilities</h3>
            <button
              onClick={useScanner}
              disabled={phase !== "playing" || scanners <= 0}
              className="w-full btn-ghost mb-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Crosshair className="w-4 h-4 text-sky-300" /> Scan ({scanners})
            </button>
            <button
              onClick={() => { setDiffuseMode((v) => !v); sound.toggle(); }}
              disabled={phase !== "playing" || diffusers <= 0}
              className={`w-full disabled:opacity-40 disabled:cursor-not-allowed ${diffuseMode ? "btn-midnight" : "btn-ghost"}`}
            >
              <Shield className="w-4 h-4 text-amber-300" /> Diffuse ({diffusers})
            </button>
            <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed">
              Scanner reveals 4 adjacent tiles (bomb icon or neighbor count). Empty scan costs a diffuser. Diffuse guesses any tile — a bomb there is removed and you earn +1 Scanner & +1 Diffuser; a miss wastes the charge.
            </p>
          </div>

          <div className="glass rounded-2xl p-4">
            <h3 className="font-heading font-semibold text-sm mb-2 flex items-center gap-2"><Gem className="w-4 h-4 text-cyan-300" /> Objective</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Reach the glowing diamond at the top-right. Move with arrow keys / WASD or by clicking an adjacent tile. New bomb every <b className="text-foreground">{config.intervalLabel}</b>.
            </p>
          </div>

          <div className="glass rounded-2xl p-4">
            <h3 className="font-heading font-semibold text-sm mb-2 flex items-center gap-2"><Bomb className="w-4 h-4 text-rose-300" /> Midnight Chain</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every move, scan, diffuse, and bomb placement is a private transaction. Bomb coordinates never leave the contract — only Safe/Hit and scan counts return here.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showPlacement && (
          <BombPlacementPhase
            contract={contractRef.current}
            size={size}
            start={start}
            diamond={diamond}
            playerPos={playerPos}
            bombsToPlace={bombsToPlace}
            onPlaced={onPlacementDone}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "won" && finalStats && (
          <VictoryScreen
            stats={finalStats}
            onPlayAgain={restart}
            onLeaderboard={() => nav("/leaderboard")}
            onVerify={() => setShowVerify(true)}
            onMenu={() => nav("/")}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "lost" && finalStats && (
          <DefeatScreen
            stats={finalStats}
            onPlayAgain={restart}
            onVerify={() => setShowVerify(true)}
            onMenu={() => nav("/")}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVerify && revealData && (
          <ProvablyFairScreen
            reveal={revealData}
            size={size}
            start={start}
            diamond={diamond}
            onClose={() => setShowVerify(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}