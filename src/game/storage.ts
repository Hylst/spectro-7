import type { GhostId, Rank, Settings, Stats } from "./types";

const STATS_KEY = "spectro7.stats.v1";
const SETTINGS_KEY = "spectro7.settings.v1";
const TUTORIAL_KEY = "spectro7.tutorial.v1";

const EMPTY_STATS: Stats = {
  wins: 0,
  losses: 0,
  bestTime: null,
  discovered: [],
  lastRank: null,
};

const DEFAULT_SETTINGS: Settings = { volume: 0.7, muted: false };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Un mode prive ou un quota plein ne doit jamais bloquer la partie.
  }
}

export function loadStats(): Stats {
  const stats = read<Partial<Stats>>(STATS_KEY, {});
  return {
    wins: typeof stats.wins === "number" ? stats.wins : 0,
    losses: typeof stats.losses === "number" ? stats.losses : 0,
    bestTime: typeof stats.bestTime === "number" ? stats.bestTime : null,
    discovered: Array.isArray(stats.discovered) ? (stats.discovered as GhostId[]) : [],
    lastRank: (stats.lastRank as Rank | null) ?? null,
  };
}

export function saveStats(stats: Stats) {
  write(STATS_KEY, stats);
}

export function loadSettings(): Settings {
  const settings = read<Partial<Settings>>(SETTINGS_KEY, {});
  return {
    volume:
      typeof settings.volume === "number"
        ? Math.max(0, Math.min(1, settings.volume))
        : DEFAULT_SETTINGS.volume,
    muted: typeof settings.muted === "boolean" ? settings.muted : DEFAULT_SETTINGS.muted,
  };
}

export function saveSettings(settings: Settings) {
  write(SETTINGS_KEY, settings);
}

export function hasSeenTutorial() {
  return read<boolean>(TUTORIAL_KEY, false) === true;
}

export function markTutorialSeen() {
  write(TUTORIAL_KEY, true);
}

export { EMPTY_STATS };
