export type Level = 1 | 2 | 3 | 4;
export type Outcome = "number" | "instagram" | "failure" | "pending";
export interface Stats {
  uses: number;
  successes: number;
  failures: number;
  pending: number;
}
export interface Board {
  nodes: {
    kind: "you" | "her" | "friend" | "furniture";
    x: number;
    y: number;
    w?: number;
    h?: number;
    label?: string;
  }[];
  path: string;
}
export interface Play {
  id: string;
  name: string;
  level: Level;
  type: "piropo" | "situación";
  place: string;
  line: string;
  steps?: string[];
  closing: string;
  exit: string;
  stats: Stats;
  board: Board;
}
export interface Entry {
  id: string;
  playId: string;
  outcome: Outcome;
  time: string;
}
export interface Chapter {
  id: string;
  title: string;
  content: string;
  note: string;
}
