// Pure helpers for the game engine.
export const key = (x, y) => `${x},${y}`;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function isAdjacent(a, b) {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return (dx + dy) === 1; // 4-directional only
}

export const START = (size) => ({ x: 0, y: size - 1 }); // bottom-left
export const DIAMOND = (size) => ({ x: size - 1, y: 0 }); // top-right

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function computeScore({ difficulty, livesLeft, timeSec, moves, scannerUses, diffuserUses, won }) {
  if (!won) return 0;
  const mult = difficulty === "easy" ? 1 : difficulty === "medium" ? 1.5 : 2;
  let score = 10000;
  score += livesLeft * 1000;
  score -= timeSec * 5;
  score -= moves * 25;
  score -= scannerUses * 75;
  score -= diffuserUses * 150;
  score = Math.max(score, 1000);
  return Math.round(score * mult);
}

// Breadth-first shortest path from `start` to `goal` on a grid, treating
// tiles in `blocked` (Set of "x,y") as impassable. Returns array of coords
// (excluding start) or null if unreachable.
export function bfs(start, goal, size, blocked) {
  const queue = [start];
  const seen = new Set([key(start.x, start.y)]);
  const parent = new Map();
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = [];
      let c = cur;
      while (c && !(c.x === start.x && c.y === start.y)) {
        path.unshift(c);
        c = parent.get(key(c.x, c.y));
      }
      return path;
    }
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      const k = key(nx, ny);
      if (seen.has(k) || blocked.has(k)) continue;
      seen.add(k);
      parent.set(k, cur);
      queue.push({ x: nx, y: ny });
    }
  }
  return null;
}