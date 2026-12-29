import { useState, type ReactNode } from "react";
import { Globe, Lock, Star } from "lucide-react";
import { toast } from "sonner";
import { useUid } from "@/hooks/use-session";
import { firebaseConfig } from "@/lib/firebase/config";
import { errorMessage } from "@/lib/firebase/errors";
import { averageRating } from "@/lib/rating";
import type { Rating, StoredImage, UserContent } from "@/types";

/** Quién lo escribió o, si es de quien lo ve, quién más puede verlo. */
export function Byline({ content }: { content: UserContent }) {
  const uid = useUid();
  if (content.ownerId !== uid) return <span className="byline">Por {content.authorName}</span>;
  return content.visibility === "private" ? (
    <span className="byline">
      <Lock size={17} /> Solo tú
    </span>
  ) : (
    <span className="byline">
      <Globe size={17} /> Visible para todos
    </span>
  );
}

export function RatingLabel({ rating }: { rating: Rating | undefined }) {
  const average = rating && averageRating(rating);
  if (!average) return null;
  return (
    <span className="rating-label" aria-label={`${average} de 5, ${rating.count} calificaciones`}>
      <Star size={17} /> {average} <small>({rating.count})</small>
    </span>
  );
}

/** Solo muestra imágenes de nuestro Storage: la dirección la escribe el autor en la base. */
export function InstantPhoto({ image, alt }: { image: StoredImage; alt: string }) {
  const bucket = `https://firebasestorage.googleapis.com/v0/b/${firebaseConfig?.storageBucket}/o/`;
  if (!image.url.startsWith(bucket)) return null;
  return (
    <figure className="instant-photo">
      <span className="tape" aria-hidden="true" />
      <img src={image.url} alt={alt} />
    </figure>
  );
}

/** Editar y borrar lo propio. Borrar pide confirmación en el mismo lugar. */
export function OwnerTools({
  editLink,
  warning,
  onDelete,
}: {
  editLink: ReactNode;
  warning: string;
  onDelete: () => Promise<unknown>;
}) {
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const confirm = async () => {
    setDeleting(true);
    try {
      await onDelete();
    } catch (error) {
      console.error(error);
      toast(errorMessage(error));
      setDeleting(false);
    }
  };
  if (!asking)
    return (
      <div className="sheet-tools">
        {editLink}
        <button className="paper-button danger" onClick={() => setAsking(true)}>
          Borrar
        </button>
      </div>
    );
  return (
    <div className="delete-confirm">
      <p>{warning}</p>
      <div className="sheet-tools">
        <button className="paper-button" autoFocus onClick={() => setAsking(false)}>
          Mejor no
        </button>
        <button className="paper-button danger" disabled={deleting} onClick={() => void confirm()}>
          {deleting ? "Borrando…" : "Sí, borrar"}
        </button>
      </div>
    </div>
  );
}
