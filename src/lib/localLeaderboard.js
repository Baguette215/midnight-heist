const STORAGE_KEY = "mh_leaderboard";

function getLeaderboardRows() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function loadLeaderboard() {
  const rows = getLeaderboardRows();
  return rows.sort((a, b) => (b.final_score || 0) - (a.final_score || 0));
}

export function saveLeaderboardScore(score) {
  const rows = getLeaderboardRows();
  const entry = {
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
    ...score,
  };

  rows.push(entry);
  rows.sort((a, b) => (b.final_score || 0) - (a.final_score || 0));
  const nextRows = rows.slice(0, 100);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRows));
  return entry;
}
