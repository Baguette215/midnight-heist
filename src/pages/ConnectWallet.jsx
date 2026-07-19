import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Wallet, Shield, Link2, Check, Zap } from "lucide-react";
import { sound } from "@/lib/sound";

function randomAddr() {
  const hex = "0123456789abcdef";
  let a = "0x";
  for (let i = 0; i < 40; i++) a += hex[Math.floor(Math.random() * 16)];
  return a;
}

export default function ConnectWallet() {
  const nav = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => { setWallet(localStorage.getItem("mh_wallet")); }, []);

  const connect = () => {
    setConnecting(true);
    sound.click();
    setTimeout(() => {
      const addr = randomAddr();
      localStorage.setItem("mh_wallet", addr);
      setWallet(addr);
      setConnecting(false);
      sound.victory();
    }, 1400);
  };

  const disconnect = () => {
    localStorage.removeItem("mh_wallet");
    setWallet(null);
    sound.toggle();
  };

  return (
    <div className="min-h-screen p-4 flex flex-col items-center justify-center max-w-lg mx-auto">
      <Link to="/" className="btn-ghost px-4 py-2 text-sm inline-flex mb-6 absolute top-5 left-5"><ArrowLeft className="w-4 h-4" /> Back</Link>

      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8">
        <motion.div
          animate={connecting ? { rotate: 360 } : {}}
          transition={connecting ? { duration: 1, repeat: Infinity, ease: "linear" } : {}}
          className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center glow-purple mb-4"
        >
          <Wallet className="w-12 h-12 text-white" />
        </motion.div>
        <h1 className="font-heading text-3xl font-bold text-glow">Midnight Wallet</h1>
        <p className="text-muted-foreground text-sm mt-2">Connect to sign bomb commitments, moves, and ability transactions on-chain.</p>
      </motion.div>

      {wallet ? (
        <div className="glass-strong rounded-2xl p-6 w-full text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-xs mb-3">
            <Check className="w-3.5 h-3.5" /> Connected
          </div>
          <div className="font-mono text-sm text-violet-200 break-all">{wallet}</div>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <Link to="/difficulty?mode=single" className="btn-midnight"><Zap className="w-4 h-4" /> Play Now</Link>
            <button onClick={disconnect} className="btn-ghost">Disconnect</button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 w-full">
          <button onClick={connect} disabled={connecting} className="btn-midnight w-full text-lg py-4">
            {connecting ? (
              <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Connecting…</>
            ) : (
              <><Link2 className="w-5 h-5" /> Connect Midnight Wallet</>
            )}
          </button>
          <div className="glass rounded-2xl p-4 flex gap-3 text-sm text-muted-foreground">
            <Shield className="w-5 h-5 text-cyan-300 shrink-0" />
            <p>Your wallet signs transactions privately via Midnight's zero-knowledge runtime. Bomb coordinates are never exposed — only Safe/Hit results and scan counts return to the game.</p>
          </div>
        </div>
      )}
    </div>
  );
}