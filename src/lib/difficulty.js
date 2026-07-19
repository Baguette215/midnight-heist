// Difficulty configuration for Midnight Heist.
export const DIFFICULTIES = {
  easy: {
    key: "easy",
    name: "Easy",
    tagline: "Casual infiltration",
    gridSize: 8,
    startingBombs: 3,
    lives: 1,
    diffusers: 5,
    scanners: 3,
    bombInterval: 5, // guard places 1 bomb every N thief moves
    intervalLabel: "every 5 moves",
    accent: "emerald",
  },
  medium: {
    key: "medium",
    name: "Medium",
    tagline: "Professional crew",
    gridSize: 12,
    startingBombs: 5,
    lives: 3,
    diffusers: 10,
    scanners: 5,
    bombInterval: 3,
    intervalLabel: "every 3 moves",
    accent: "violet",
  },
  hard: {
    key: "hard",
    name: "Hard",
    tagline: "Ghost protocol",
    gridSize: 16,
    startingBombs: 10,
    lives: 5,
    diffusers: 15,
    scanners: 10,
    bombInterval: 1,
    intervalLabel: "every move",
    accent: "rose",
  },
};

export const DIFFICULTY_LIST = Object.values(DIFFICULTIES);