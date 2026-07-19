import React from "react";
import { motion } from "framer-motion";
import { Skull, RotateCcw, Home } from "lucide-react";

export function DefeatScreen({ stats, onPlayAgain, onVerify, onMenu }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="glass-strong rounded-3xl p-8 max-w-md w-full text-center border-rose-500/30"
      >
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180 }}
          className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 flex items-center justify-center"
        >
          <Skull className="w-11 h-11 text-white" />
        </motion.div>
        <h1 className="mt-4 font-heading text-4xl font-bold text-rose-300" style={{ textShadow: "0 0 20px hsl(0 84% 60% / 0.6)" }}>Mission Failed</h1>
        <p className="text-rose-300/70 text-sm mt-1">The heist is over. Every trap has been revealed.</p>

        <div className="mt-6 rounded-2xl bg-black/30 p-4 text-sm text-muted-foreground">
          <div className="flex justify-between py-1.5"><span>Moves survived</span><span className="font-heading font-bold text-foreground">{stats.moves}</span></div>
          <div className="flex justify-between py-1.5"><span>Scanners used</span><span className="font-heading font-bold text-foreground">{stats.scannerUses}</span></div>
          <div className="flex justify-between py-1.5"><span>Diffusers used</span><span className="font-heading font-bold text-foreground">{stats.diffuserUses}</span></div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onVerify} className="btn-ghost col-span-2">Provably Fair Verification</button>
          <button onClick={onPlayAgain} className="btn-midnight"><RotateCcw className="w-4 h-4" /> Retry</button>
          <button onClick={onMenu} className="btn-ghost"><Home className="w-4 h-4" /> Menu</button>
        </div>
      </motion.div>
    </motion.div>
  );
}