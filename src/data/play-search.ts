import { places, placesFor } from "@/data/places";
import type { Level, Place, Play, PlayType, TipCategory } from "@/types";

/** Filtros de /jugadas. Viven en la dirección para que se conserven al abrir y cerrar una ficha. */
export interface PlaySearch {
  /** Sin valor, son las jugadas del manual. */
  lista?: "comunidad" | "mias" | "guardadas";
  level?: Level;
  type?: PlayType;
  lugar?: Place;
}
/** Lo que se puede filtrar en cualquiera de las listas. */
export type PlayFilters = Omit<PlaySearch, "lista">;
export interface TipSearch {
  lista?: "mios";
  categoria?: TipCategory;
}

export const tipCategories: { value: TipCategory; label: string }[] = [
  { value: "seducción", label: "Seducción" },
  { value: "citas", label: "Citas" },
  { value: "sexo", label: "Sexo" },
  { value: "otros", label: "Otros" },
];

function oneOf<T>(value: unknown, options: readonly T[]) {
  return options.find((option) => option === value);
}

export function parsePlaySearch(search: Record<string, unknown>): PlaySearch {
  const lista = oneOf(search["lista"], ["comunidad", "mias", "guardadas"] as const);
  const level = oneOf(Number(search["level"]), [1, 2, 3, 4] as const);
  const type = oneOf(search["type"], ["piropo", "situación"] as const);
  const lugar = oneOf(
    search["lugar"],
    places.map((place) => place.value),
  );
  return {
    ...(lista && { lista }),
    ...(level && { level }),
    ...(type && { type }),
    ...(lugar && { lugar }),
  };
}

/** Lo mismo que listCommunityPlays le pide a Firestore, para las listas que ya están completas. */
export function matchesFilters(play: Play, { level, type, lugar }: PlayFilters) {
  return (
    (!level || play.level === level) &&
    (!type || play.type === type) &&
    (!lugar || placesFor(lugar).some((place) => play.places.includes(place)))
  );
}

export function parseTipSearch(search: Record<string, unknown>): TipSearch {
  const lista = oneOf(search["lista"], ["mios"] as const);
  const categoria = oneOf(
    search["categoria"],
    tipCategories.map((category) => category.value),
  );
  return { ...(lista && { lista }), ...(categoria && { categoria }) };
}
