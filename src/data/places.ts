import type { Place } from "@/types";

/**
 * Dónde se puede usar una jugada. firestore.rules repite estos valores porque es quien los hace
 * cumplir; una prueba avisa si dejan de coincidir.
 */
export const places = [
  { value: "bar", label: "Bar" },
  { value: "antro", label: "Antro" },
  { value: "fiesta", label: "Fiesta" },
  { value: "posada", label: "Posada del trabajo" },
  { value: "restaurante", label: "Restaurante" },
  { value: "cafe", label: "Café" },
  { value: "calle", label: "Calle" },
  { value: "parque", label: "Parque" },
  { value: "playa", label: "Playa" },
  { value: "feria", label: "Feria" },
  { value: "gym", label: "Gym" },
  { value: "concierto", label: "Concierto" },
  { value: "boda", label: "Boda" },
  { value: "super", label: "Súper" },
  { value: "donde-sea", label: "Donde sea" },
] as const;

const ANYWHERE = "donde-sea";

/** Los lugares que cumplen una búsqueda: el que se pidió y "donde sea", que también sirve ahí. */
export function placesFor(place: Place): Place[] {
  return place === ANYWHERE ? [ANYWHERE] : [place, ANYWHERE];
}

/** Marca o desmarca un lugar. "Donde sea" ya los incluye a todos, así que va solo. */
export function togglePlace(chosen: Place[], place: Place): Place[] {
  if (chosen.includes(place)) return chosen.filter((other) => other !== place);
  if (place === ANYWHERE) return [ANYWHERE];
  return [...chosen.filter((other) => other !== ANYWHERE), place];
}

/** "bar, café o fiesta", siempre en el orden de la lista. */
export function placesLabel(chosen: readonly Place[]) {
  const names = places.filter((place) => chosen.includes(place.value));
  return new Intl.ListFormat("es-MX", { type: "disjunction" }).format(
    names.map((place) => place.label.toLowerCase()),
  );
}
