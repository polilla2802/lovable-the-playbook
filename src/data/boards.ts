import type { Board, Place, PlayType } from "@/types";

const LONG = { x: 53, y: 34, w: 30, h: 5 };
const SQUARE = { x: 42, y: 39, w: 18, h: 9 };

const bar = { label: "BARRA", shape: LONG };
const table = { label: "MESA", shape: SQUARE };
const danceFloor = { label: "PISTA", shape: SQUARE };
const bench = { label: "BANCA", shape: LONG };

/** Qué hay en medio de cada lugar. */
const scenes: Record<Place, { label: string; shape: typeof LONG }> = {
  bar,
  antro: danceFloor,
  fiesta: danceFloor,
  posada: { label: "PIÑATA", shape: SQUARE },
  restaurante: table,
  cafe: table,
  calle: bench,
  parque: bench,
  playa: { label: "SOMBRILLA", shape: SQUARE },
  feria: { label: "TAQUILLA", shape: SQUARE },
  gym: bench,
  concierto: danceFloor,
  boda: danceFloor,
  super: { label: "CAJA", shape: LONG },
  "donde-sea": bar,
};
const paths = [
  "M 27 43 C 48 45, 40 13, 67 19",
  "M 25 42 Q 46 14 67 19",
  "M 27 44 C 39 43, 37 24, 67 20",
];

/** Pizarrón de una jugada escrita por un usuario: sale de su primer lugar y siempre es igual. */
export function boardFor(play: { id: string; type: PlayType; places: Place[] }): Board {
  const scene = scenes[play.places[0] ?? "donde-sea"];
  const seed = [...play.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    nodes: [
      { kind: "you", x: 22, y: 45 },
      { kind: "her", x: 75, y: 19 },
      { kind: "furniture", ...scene.shape, label: scene.label },
      ...(play.type === "situación"
        ? [
            { kind: "friend" as const, x: 14, y: 18 },
            { kind: "friend" as const, x: 25, y: 15 },
          ]
        : []),
    ],
    path: paths[seed % paths.length] ?? "M 25 42 Q 46 14 67 19",
  };
}
