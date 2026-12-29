import type { Rating } from "@/types";

export const noRating: Rating = { sum: 0, count: 0 };

/** Cómo queda el total cuando alguien califica, o cambia la calificación que ya había puesto. */
export function applyRating(rating: Rating, previous: number | null, value: number): Rating {
  return {
    sum: rating.sum - (previous ?? 0) + value,
    count: rating.count + (previous === null ? 1 : 0),
  };
}

export function averageRating({ sum, count }: Rating) {
  return count ? (sum / count).toFixed(1) : null;
}
