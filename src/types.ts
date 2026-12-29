import type { places } from "@/data/places";
export type Level = 1 | 2 | 3 | 4;
export type PlayType = "piropo" | "situación";
export type Place = (typeof places)[number]["value"];
export type Outcome = "number" | "instagram" | "failure" | "pending";
export type Visibility = "public" | "private";
export type TipCategory = "seducción" | "citas" | "sexo" | "otros";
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
  type: PlayType;
  places: Place[];
  line: string;
  steps?: string[];
  closing: string;
  exit: string;
  /** Números de ejemplo. Solo se usan en modo demostración, sin Firebase configurado. */
  stats: Stats;
  board: Board;
}
/** Suma y cantidad de calificaciones de 1 a 5. El promedio se calcula al mostrarlo. */
export interface Rating {
  sum: number;
  count: number;
}
/** Imagen en Firebase Storage: `url` sirve para mostrarla y `path` para borrarla. */
export interface StoredImage {
  path: string;
  url: string;
}
/** Lo que comparten las jugadas y los tips que escriben los usuarios. */
export interface UserContent {
  id: string;
  ownerId: string;
  authorName: string;
  visibility: Visibility;
  image: StoredImage | null;
}
export interface UserPlay extends Play, UserContent {
  rating: Rating;
}
export interface Tip extends UserContent {
  category: TipCategory;
  title: string;
  content: string;
}
export interface Entry {
  id: string;
  playId: string;
  /** Nombre y nivel al usarla: la jugada puede borrarse o volverse privada después. */
  playName: string;
  level: Level;
  outcome: Outcome;
  /** Fecha en milisegundos. */
  usedAt: number;
}
export interface Chapter {
  id: string;
  title: string;
  content: string;
  note: string;
}
