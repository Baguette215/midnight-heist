import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Gem, Bomb, Crosshair, Shield, Footprints, Heart, Swords } from "lucide-react";

function Section({ icon: Icon, title, children }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-400/20 flex items-center justify-center">
          <Icon className="w-4 h-4 text-violet-300" />
        </div>
        <h2 className="font-heading text-lg font-bold">{title}</h2>
      </div>
      <div className="text-sm text-muted-foreground space-y-2 leading-relaxed">{children}</div>
    </div>
  );
}

export default function Rules() {
  return (
    <div className="min-h-screen p-4 max-w-3xl mx-auto">
      <Link to="/" className="btn-ghost px-4 py-2 text-sm inline-flex mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <h1 className="font-heading text-4xl font-bold mb-6 text-glow">How to Play</h1>

      <div className="space-y-4">
        <Section icon={Gem} title="The Objective">
          <p>You are a legendary thief. The diamond sits at the <b className="text-foreground">top-right</b> corner. You begin at the <b className="text-foreground">bottom-left</b>. Navigate the grid and reach the diamond before losing all your lives.</p>
        </Section>

        <Section icon={Footprints} title="Movement">
          <p>Move <b className="text-foreground">one tile per turn</b> — up, down, left, or right. No diagonals. Click an adjacent tile or use the arrow keys. Every step counts.</p>
        </Section>

        <Section icon={Bomb} title="Bombs">
          <p>The Guard secretly plants bombs across the building. They stay <b className="text-foreground">hidden</b> until you step on one — then it explodes, you lose a life, and that bomb stays revealed forever.</p>
        </Section>

        <Section icon={Crosshair} title="Scanner">
          <p>Scans the <b className="text-foreground">four adjacent tiles</b> around you. Each tile shows either a bomb icon (if one is there) or a Minesweeper-style number (how many bombs surround that tile). <b className="text-rose-300">Risk:</b> if none of the four tiles contain a bomb, you lose 1 Diffuser charge.</p>
        </Section>

        <Section icon={Shield} title="Diffuser">
          <p>Diffuses a <b className="text-foreground">revealed</b> bomb — removing it permanently and granting <b className="text-emerald-300">+2 Scanner charges</b>. Use scanners to reveal, diffusers to clear.</p>
        </Section>

        <Section icon={Swords} title="Multiplayer">
          <p>Player 1 is the Guard and secretly places all starting bombs. Player 2 (Thief) then moves. After the difficulty's move threshold, the turn returns to the Guard to place one more bomb — repeating until victory or defeat. The Guard cannot place bombs on the thief's tile, the start, the diamond, or existing bombs.</p>
        </Section>

        <Section icon={Heart} title="The Guard">
          <p>In single player, the AI Guard places bombs intelligently along your likely path to the diamond and at chokepoints — but it never knows your future decisions. After every N moves (5/3/1 on Easy/Medium/Hard), it commits one new bomb to the Midnight contract.</p>
        </Section>
      </div>
    </div>
  );
}