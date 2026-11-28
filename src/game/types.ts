export type GhostType = {
  id: string;
  name: string;
  description: string;
  emfRange: [number, number];
  tempRange: [number, number]; // typical cold-spot range in °C
  signature: string; // hint signature
};

export type Room = {
  id: string;
  name: string;
  x: number; // grid position
  y: number;
  icon: string;
};

export type LogEntry = {
  id: number;
  time: string;
  text: string;
  level: "info" | "warn" | "danger" | "ghost";
};

export type GameState = "menu" | "hunting" | "identify" | "win" | "lose";
