import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Volume2, VolumeX, Wallet, Shield } from "lucide-react";
import { setSoundEnabled, sound } from "@/lib/sound";

export default function Settings() {
  const [soundOn, setSoundOn] = useState(true);
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    const s = localStorage.getItem("mh_settings");
    if (s) { const p = JSON.parse(s); setSoundOn(p.sound !== false); setSoundEnabled(p.sound !== false); }
    setWallet(localStorage.getItem("mh_wallet"));
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    localStorage.setItem("mh_settings", JSON.stringify({ sound: next }));
    if (next) sound.toggle();
  };

  return (
    <div className="min-h-screen p-4 max-w-xl mx-auto flex flex-col justify-center">
      <Link to="/" className="btn-ghost px-4 py-2 text-sm inline-flex mb-6 w-fit"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <h1 className="font-heading text-4xl font-bold mb-6 text-glow">Settings</h1>

      <div className="space-y-4">
        <div className="glass rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-violet-500/15 border border-violet-400/20 flex items-center justify-center">
            {soundOn ? <Volume2 className="w-5 h-5 text-violet-300" /> : <VolumeX className="w-5 h-5 text-muted-foreground" />}
          </div>
          <div className="flex-1">
            <div className="font-heading font-semibold">Sound Effects</div>
            <div className="text-sm text-muted-foreground">Procedural audio feedback</div>
          </div>
          <button onClick={toggleSound} className={`relative w-14 h-7 rounded-full transition-colors ${soundOn ? "bg-violet-500" : "bg-white/10"}`}>
            <span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${soundOn ? "left-8" : "left-1"}`} />
          </button>
        </div>

        <div className="glass rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-emerald-500/15 border border-emerald-400/20 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="flex-1">
            <div className="font-heading font-semibold">Midnight Wallet</div>
            <div className="text-sm text-muted-foreground">{wallet ? `${wallet.slice(0, 8)}…${wallet.slice(-6)}` : "Not connected"}</div>
          </div>
          <Link to="/wallet" className="btn-ghost px-4 py-2 text-sm">{wallet ? "Manage" : "Connect"}</Link>
        </div>

        <div className="glass rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-cyan-500/15 border border-cyan-400/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-cyan-300" />
          </div>
          <div className="flex-1">
            <div className="font-heading font-semibold">Provably Fair Mode</div>
            <div className="text-sm text-muted-foreground">Always on — bomb placements are committed privately on Midnight and revealed for verification after every game.</div>
          </div>
          <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">Active</span>
        </div>
      </div>
    </div>
  );
}