// =============================================================================
// AI Guard — intelligent bomb placement without cheating.
// -----------------------------------------------------------------------------
// The AI never sees the thief's future decisions. It estimates the thief's
// LIKELY route (shortest path to the diamond, avoiding already-revealed bombs)
// and places a bomb a few steps ahead on that route, preferring chokepoints
// (tiles whose neighbourhood is constrained). It also avoids placing on tiles
// adjacent to the thief's current position (too obvious / easily scanned).
// =============================================================================
import { key, bfs, START, DIAMOND } from "./gameEngine";

// Count open (non-blocked) neighbours — a chokepoint heuristic.
function openness(x, y, size, blocked) {
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  let n = 0;
  for (const [dx, dy] of dirs) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
    if (!blocked.has(key(nx, ny))) n++;
  }
  return n;
}

// Place one additional bomb during play. `revealedBombs` is the set of bombs
// the thief already knows about (the AI won't re-bomb those tiles).
export function aiPlaceBomb(contract, playerPos, start, diamond, move, revealedBombs = new Set()) {
  const size = contract.gridSize;
  const blocked = new Set(contract._bombs.keys());
  const path = bfs(playerPos, diamond, size, blocked);

  const candidates = [];
  if (path && path.length > 1) {
    // Consider tiles 2..5 steps ahead on the estimated route.
    for (let i = Math.min(2, path.length - 1); i <= Math.min(5, path.length - 1); i++) {
      const t = path[i];
      candidates.push({ x: t.x, y: t.y, score: 10 - i });
    }
    // Also consider tiles adjacent to the route (flanking).
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (let i = 1; i <= Math.min(4, path.length - 1); i++) {
      const p = path[i];
      for (const [dx, dy] of dirs) {
        candidates.push({ x: p.x + dx, y: p.y + dy, score: 4 - i });
      }
    }
  }

  // Always add a handful of random fallbacks.
  for (let i = 0; i < 12; i++) {
    candidates.push({ x: Math.floor(Math.random() * size), y: Math.floor(Math.random() * size), score: 1 });
  }

  // Score & filter.
  let best = null;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const check = contract.canPlaceBomb(c.x, c.y, playerPos, start, diamond);
    if (!check.ok) continue;
    if (revealedBombs.has(key(c.x, c.y))) continue;
    // Avoid tiles directly adjacent to the thief (trivially scannable).
    const adjToPlayer = Math.abs(c.x - playerPos.x) + Math.abs(c.y - playerPos.y) <= 1;
    const open = openness(c.x, c.y, size, blocked);
    const chokeBonus = (4 - open) * 2; // fewer open neighbours = better chokepoint
    let s = c.score + chokeBonus - (adjToPlayer ? 8 : 0);
    if (s > bestScore) { bestScore = s; best = c; }
  }

  if (best) {
    contract.placeBomb(best.x, best.y, move, "ai_guard");
    return { x: best.x, y: best.y };
  }
  return null;
}

// Place the initial bomb set at game start. Spread along likely thief routes
// from the start tile to the diamond, plus a few random.
export function aiInitialBombs(contract, start, diamond, count, move = 0) {
  const size = contract.gridSize;
  const blocked = new Set();
  const path = bfs(start, diamond, size, blocked);
  const placed = [];
  let attempts = 0;
  while (placed.length < count && attempts < count * 30) {
    attempts++;
    let target;
    if (path && path.length > 2 && Math.random() < 0.6) {
      // pick a path tile in the middle third
      const idx = Math.floor(path.length * (0.3 + Math.random() * 0.5));
      target = path[Math.min(idx, path.length - 1)];
      // nudge off-path sometimes
      if (Math.random() < 0.4) {
        const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
        const d = dirs[Math.floor(Math.random() * 4)];
        target = { x: target.x + d[0], y: target.y + d[1] };
      }
    } else {
      target = { x: Math.floor(Math.random() * size), y: Math.floor(Math.random() * size) };
    }
    const check = contract.canPlaceBomb(target.x, target.y, start, start, diamond);
    if (!check.ok) continue;
    if (contract._bombs.has(key(target.x, target.y))) continue;
    contract.placeBomb(target.x, target.y, move, "ai_guard");
    placed.push(target);
  }
  return placed;
}