import { Star } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/hooks/use-session";
import { useMyVote, useOfficialRatings } from "@/hooks/use-user-plays";
import { errorMessage } from "@/lib/firebase/errors";
import { averageRating, noRating } from "@/lib/rating";
import type { Rating } from "@/types";
import { SignInLink } from "./states";

function ratingSummary(rating: Rating) {
  if (!rating.count) return "Nadie la ha calificado todavía.";
  return `${averageRating(rating)} de 5 con ${rating.count} ${rating.count === 1 ? "calificación" : "calificaciones"}.`;
}

/** Calificación de una jugada. Las del manual no traen `rating`: se lee aparte. */
export function PlayRating({ playId, rating }: { playId: string; rating?: Rating | undefined }) {
  const session = useSession();
  const official = rating === undefined;
  const officialRatings = useOfficialRatings(official);
  const { vote, rate } = useMyVote(playId, official);
  if (session.status === "off" || session.status === "loading") return null;
  if (session.status === "signedOut")
    return (
      <section className="sheet-section">
        <h3>¿QUÉ TAN BUENA ES?</h3>
        <SignInLink className="paper-button">Entra para calificarla</SignInLink>
      </section>
    );
  const total = rating ?? officialRatings.data?.[playId] ?? noRating;
  // Mientras se guarda, se ve la que acaba de tocar.
  const mine = rate.isPending ? rate.variables : (vote.data ?? 0);
  return (
    <section className="sheet-section">
      <h3>¿QUÉ TAN BUENA ES?</h3>
      <div className="stars" role="group" aria-label="Tu calificación">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            className={value <= mine ? "on" : ""}
            aria-label={`${value} de 5`}
            aria-pressed={value === mine}
            disabled={rate.isPending || vote.data === undefined}
            onClick={() => {
              if (value === mine) return;
              rate.mutate(value, {
                onSuccess: () => toast(`La calificaste con ${value} de 5.`),
                onError: (error) => {
                  console.error(error);
                  toast(errorMessage(error));
                },
              });
            }}
          >
            <Star size={28} strokeWidth={1.4} />
          </button>
        ))}
      </div>
      <p className="rating-summary">
        {vote.error ? errorMessage(vote.error) : ratingSummary(total)}
      </p>
    </section>
  );
}
