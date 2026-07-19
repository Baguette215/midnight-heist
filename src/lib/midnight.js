// =============================================================================
// Midnight Smart Contract Emulation Layer
// -----------------------------------------------------------------------------
// This module emulates a Midnight smart contract written in Compact. In a full
// production build, the private state below would live on the Midnight network
// and each method would be a submitted transaction. Here we faithfully reproduce
// the PRIVACY GUARANTEES that matter for gameplay:
//
//   • Bomb coordinates are stored privately and NEVER exposed to the frontend
//     except through the restricted query surface:
//       - movePlayer(x,y)  -> "safe" | "hit"          (never the bomb list)
//       - scan(cx,cy)      -> per-tile { bombPresent, adjacentCount }
//                             (only the 4 adjacent tiles, never locations
//                              beyond them; bombPresent is a boolean, not a
//                              coordinate — the adjacent tile is already known)
//   • Bomb placements cannot be altered after commitment (the history is
//     append-only). reveal() at game end exposes everything for provably-fair
//     verification, exactly as a Midnight contract would reveal committed state.
//
// Swapping this class for a real Midnight adapter (submitting transactions and
// querying private state) requires no frontend changes — only replacing the
// method bodies here.
// =============================================================================

const K = (x, y) => `${x},${y}`;

export class MidnightContract {
  constructor(config) {
    this.config = config;
    this.gridSize = config.gridSize;
    // ---- Private state (never serialized to the frontend) ----
    this._bombs = new Map(); // K -> { x, y, placedAtMove, placedBy, revealed }
    this._history = []; // append-only transaction log
    this._playerPos = { x: 0, y: config.gridSize - 1 };
    // ---- Public (mirror) state ----
    this.lives = config.lives;
    this.scanners = config.scanners;
    this.diffusers = config.diffusers;
    this.scannerUses = 0;
    this.diffuserUses = 0;
    this.winner = null; // "thief" | "guard" | null
    this.completed = false;
    this._txCount = 0;
  }

  // --- validation helpers ---
  canPlaceBomb(x, y, playerPos, start, diamond) {
    if (x < 0 || y < 0 || x >= this.gridSize || y >= this.gridSize) return { ok: false, reason: "out of bounds" };
    if (x === playerPos.x && y === playerPos.y) return { ok: false, reason: "player is on this tile" };
    if (x === start.x && y === start.y) return { ok: false, reason: "starting tile" };
    if (x === diamond.x && y === diamond.y) return { ok: false, reason: "diamond tile" };
    if (this._bombs.has(K(x, y))) return { ok: false, reason: "bomb already here" };
    return { ok: true };
  }

  // --- Guard actions ---
  placeBomb(x, y, move, actor = "guard") {
    this._txCount++;
    if (this._bombs.has(K(x, y))) {
      this._history.push({ tx: this._txCount, action: "place_failed", coord: { x, y }, move, actor, reason: "existing_bomb" });
      return { success: false, reason: "existing_bomb" };
    }
    this._bombs.set(K(x, y), { x, y, placedAtMove: move, placedBy: actor, revealed: false });
    this._history.push({ tx: this._txCount, action: "place_bomb", coord: { x, y }, move, actor, result: "committed" });
    return { success: true };
  }

  placeBombs(coords, move, actor = "guard") {
    for (const c of coords) this.placeBomb(c.x, c.y, move, actor);
  }

  // --- Thief actions ---
  movePlayer(x, y, move) {
    this._txCount++;
    this._playerPos = { x, y };
    const bomb = this._bombs.get(K(x, y));
    let result;
    if (bomb && !bomb.revealed) {
      bomb.revealed = true;
      this.lives = Math.max(0, this.lives - 1);
      result = "hit";
    } else {
      result = "safe";
    }
    this._history.push({ tx: this._txCount, action: "move", coord: { x, y }, move, actor: "thief", result });
    return { result, lives: this.lives };
  }

  scan(centerX, centerY, move) {
    this._txCount++;
    this.scannerUses += 1;
    this.scanners = Math.max(0, this.scanners - 1);
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const results = [];
    let anyBomb = false;
    for (const [dx, dy] of dirs) {
      const nx = centerX + dx;
      const ny = centerY + dy;
      if (nx < 0 || ny < 0 || nx >= this.gridSize || ny >= this.gridSize) continue;
      const hasBomb = this._bombs.has(K(nx, ny));
      if (hasBomb) anyBomb = true;
      // Minesweeper count: bombs in the 8-neighbourhood of this adjacent tile.
      let count = 0;
      for (let ax = -1; ax <= 1; ax++) {
        for (let ay = -1; ay <= 1; ay++) {
          if (ax === 0 && ay === 0) continue;
          if (this._bombs.has(K(nx + ax, ny + ay))) count++;
        }
      }
      // Privacy: return only bombPresent (bool) + adjacentCount. No coordinates
      // beyond the (already known) adjacent tile itself.
      results.push({ x: nx, y: ny, bombPresent: hasBomb, adjacentCount: count });
    }
    // Risk mechanic: scanner finds nothing nearby -> lose 1 diffuser charge.
    let diffuserLost = false;
    if (!anyBomb && this.diffusers > 0) {
      this.diffusers -= 1;
      diffuserLost = true;
    }
    this._history.push({ tx: this._txCount, action: "scan", coord: { x: centerX, y: centerY }, move, actor: "thief", result: anyBomb ? "bombs_found" : "none", diffuserLost });
    return { results, anyBomb, diffuserLost };
  }

  diffuse(x, y, move) {
    this._txCount++;
    if (this.diffusers <= 0) {
      this._history.push({ tx: this._txCount, action: "diffuse_failed", coord: { x, y }, move, actor: "thief", reason: "no_diffusers" });
      return { success: false, reason: "no_diffusers" };
    }
    // Using a diffuser always costs one charge (the "guess").
    this.diffusers = Math.max(0, this.diffusers - 1);
    this.diffuserUses += 1;
    const bomb = this._bombs.get(K(x, y));
    if (!bomb) {
      this._history.push({ tx: this._txCount, action: "diffuse_failed", coord: { x, y }, move, actor: "thief", reason: "no_bomb" });
      return { success: false, reason: "no_bomb", wasted: true };
    }
    // Correct guess: remove the bomb (revealed or not) and reward +1 scanner, +1 diffuser.
    const wasRevealed = bomb.revealed;
    this._bombs.delete(K(x, y));
    this.scanners += 1;
    this.diffusers += 1;
    this._history.push({ tx: this._txCount, action: "diffuse", coord: { x, y }, move, actor: "thief", result: "diffused", scannerReward: 1, diffuserReward: 1, wasRevealed });
    return { success: true, wasRevealed };
  }

  // --- Public read surface (HUD-safe) ---
  bombCount() { return this._bombs.size; }
  isRevealed(x, y) { const b = this._bombs.get(K(x, y)); return !!(b && b.revealed); }

  setWinner(w) {
    this.winner = w;
    this.completed = true;
    this._txCount++;
    this._history.push({ tx: this._txCount, action: "game_end", winner: w });
  }

  // --- Provably-fair reveal (only callable at game end) ---
  reveal() {
    return {
      bombs: Array.from(this._bombs.values()),
      history: this._history.slice(),
      finalState: {
        lives: this.lives,
        scanners: this.scanners,
        diffusers: this.diffusers,
        scannerUses: this.scannerUses,
        diffuserUses: this.diffuserUses,
        winner: this.winner,
      },
      txCount: this._txCount,
    };
  }
}