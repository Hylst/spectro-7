export type GhostId = "dame-blanche" | "poltergeist" | "ombre" | "revenant" | "demon";

export type GhostType = {
  id: GhostId;
  name: string;
  epithet: string;
  description: string;
  emfRange: [number, number];
  tempRange: [number, number];
  signature: string;
  portrait: string;
  color: string;
  phrase: string;
  weakness: string;
};

export type Room = {
  id: string;
  name: string;
  x: number;
  y: number;
  icon: string;
  image: string;
  blurb: string;
};

export type LogLevel = "info" | "warn" | "danger" | "ghost" | "success";

export type LogEntry = {
  id: number;
  time: string;
  text: string;
  level: LogLevel;
};

export type GameState = "menu" | "briefing" | "hunting" | "paused" | "identify" | "win" | "lose";

export type DifficultyId = "enquete" | "chasse" | "cauchemar";

export type Difficulty = {
  id: DifficultyId;
  name: string;
  tagline: string;
  description: string;
  sanityDrain: number;
  ghostMoveInterval: number;
  maxMistakes: number;
  scanNoise: number;
  showHints: boolean;
  color: string;
};

export type Evidence = {
  emfReadings: number[];
  tempReadings: number[];
  spiritResponses: number;
};

export type Objective = {
  id: string;
  label: string;
  done: boolean;
  hint: string;
};

export type Rank = "S" | "A" | "B" | "C";

export type Stats = {
  wins: number;
  losses: number;
  bestTime: number | null;
  discovered: GhostId[];
  lastRank: Rank | null;
};

export type Settings = {
  volume: number;
  muted: boolean;
};

export type GameView = {
  ghost: GhostType;
  currentRoom: string;
  emf: number;
  temp: number;
  spike: boolean;
  logs: LogEntry[];
  spiritOn: boolean;
  sanity: number;
  elapsed: number;
  evidence: Evidence;
  ghostScans: number;
  scans: number;
  nearGhost: boolean;
  proximity: number;
  scanCooldown: number;
  difficulty: Difficulty;
  paused: boolean;
  muted: boolean;
  volume: number;
  objectives: Objective[];
  emfPerRoom: Record<string, number>;
  hint: string;
  mistakes: number;
  scanFlash: boolean;
};

export type GameActions = {
  onSelectRoom: (id: string) => void;
  onScan: () => void;
  onToggleSpirit: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onIdentify: () => void;
  onVolume: (value: number) => void;
  onSpiritPhrase: (phrase: string) => void;
};
