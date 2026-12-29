import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Copy,
  X,
  MapPin,
  ArrowRight,
  Check,
  Instagram,
  Phone,
  Clock,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { useCloseSheet } from "@/hooks/use-close-sheet";
import { useScoreboard } from "@/hooks/use-scoreboard";
import { useUid } from "@/hooks/use-session";
import { useDeletePlay, useSavedState } from "@/hooks/use-user-plays";
import { placesLabel } from "@/data/places";
import { levels } from "@/data/plays";
import { errorMessage } from "@/lib/firebase/errors";
import type { Play, Outcome, UserPlay } from "@/types";
import { PlayRating } from "./play-rating";
import { Byline, InstantPhoto, OwnerTools } from "./user-content";
import { TacticBoard, StatStrip } from "./visuals";
export function ResultPicker({ onChoose }: { onChoose: (outcome: Outcome) => void }) {
  return (
    <div className="result-picker">
      <p className="eyebrow">UNA MÁS PARA LA HISTORIA</p>
      <h2>¿Cómo te fue?</h2>
      <p>Sea lo que sea, ya diste el primer paso.</p>
      {[
        { outcome: "number", text: "Me dio su número", Icon: Phone },
        { outcome: "instagram", text: "Me dio su Instagram", Icon: Instagram },
        { outcome: "failure", text: "Me batearon", Icon: X },
        { outcome: "pending", text: "Todavía no sé", Icon: Clock },
      ].map(({ outcome, text, Icon }) => (
        <button
          className="result-option"
          key={outcome}
          onClick={() => onChoose(outcome as Outcome)}
        >
          <Icon size={22} />
          {text}
          <ArrowRight size={20} />
        </button>
      ))}
    </div>
  );
}
function SaveButton({ playId }: { playId: string }) {
  const { saved, change } = useSavedState(playId);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <div className="sheet-tools">
      <button
        className="paper-button"
        aria-pressed={saved}
        disabled={saved === undefined || change.isPending}
        onClick={() =>
          change.mutate(!saved, {
            onSuccess: () => toast(saved ? "La quitaste de tus guardadas." : "Guardada."),
            onError: (error) => {
              console.error(error);
              toast(errorMessage(error));
            },
          })
        }
      >
        <Icon size={21} /> {saved ? "Guardada" : "Guardar"}
      </button>
    </div>
  );
}
function PlayOwnerTools({ play, onDeleted }: { play: UserPlay; onDeleted: () => void }) {
  const remove = useDeletePlay();
  return (
    <OwnerTools
      editLink={
        <Link className="paper-button" to="/jugadas/$id/editar" params={{ id: play.id }} search>
          Editar
        </Link>
      }
      warning="¿Borrarla para siempre? También se van sus calificaciones."
      onDelete={async () => {
        await remove.mutateAsync(play);
        toast("Jugada borrada.");
        onDeleted();
      }}
    />
  );
}
export function PlaySheet({ play }: { play: Play | UserPlay }) {
  const close = useCloseSheet("/jugadas");
  const uid = useUid();
  const userPlay = "ownerId" in play ? play : null;
  const score = useScoreboard();
  const [entry, setEntry] = useState<string | null>(null);
  const [stamp, setStamp] = useState("");
  const [copied, setCopied] = useState(false);
  const announce = (id: string) =>
    toast("Jugada registrada. Quedó pendiente.", {
      id,
      action: { label: "Deshacer", onClick: () => { score.undo(id); setEntry(null); setStamp(""); } },
    });
  const register = () => {
    const id = score.registerUse(play);
    setEntry(id);
    announce(id);
  };
  const choose = (outcome: Outcome) => {
    if (!entry) return;
    score.resolve(entry, outcome);
    setStamp(outcome === "failure" ? "BATEADO" : "ANOTADA");
    const id = entry;
    setEntry(null);
    toast(
      outcome === "pending" ? "Pendiente. Resuélvela en el Marcador." : "Resultado registrado.",
      { id, action: { label: "Deshacer", onClick: () => { score.undo(id); setEntry(null); setStamp(""); } } },
    );
  };
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
      shouldScaleBackground={false}
    >
      <DrawerContent className="play-sheet">
        <div className="sheet-scroll">
          <button className="close-button" aria-label="Cerrar jugada" onClick={close}>
            <X size={24} />
          </button>
          {entry ? (
            <ResultPicker onChoose={choose} />
          ) : (
            <>
              {userPlay?.image ? (
                <InstantPhoto image={userPlay.image} alt={`Foto de ${play.name}`} />
              ) : (
                <TacticBoard play={play} animate />
              )}
              <div className="card-meta">
                <span>NIVEL {levels.find((l) => l.level === play.level)?.numeral}</span>
                <span>{play.type}</span>
              </div>
              <DrawerTitle className="sheet-title">{play.name}</DrawerTitle>
              <DrawerDescription className="place">
                <MapPin size={18} />
                {placesLabel(play.places)}
              </DrawerDescription>
              {userPlay && <Byline content={userPlay} />}
              <div className="quote-block">
                <p className="play-quote">“{play.line}”</p>
                <button
                  className="copy-button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(play.line);
                      setCopied(true);
                      toast("Piropo copiado. Ahora hazlo tuyo.");
                    } catch {
                      toast("No se pudo copiar. Mantén presionado el texto para copiarlo.");
                    }
                  }}
                >
                  {copied ? <Check size={19} /> : <Copy size={19} />}{" "}
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>
              {play.steps && (
                <section className="sheet-section">
                  <h3>EL PLAN</h3>
                  <ol>
                    {play.steps.map((step, i) => (
                      <li key={i}>
                        <span>{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              {play.closing && (
                <section className="sheet-section">
                  <h3>EL CIERRE</h3>
                  <p>“{play.closing}”</p>
                </section>
              )}
              <section className="sheet-section exit-section">
                <h3>LA RETIRADA</h3>
                {play.exit && <p>“{play.exit}”</p>}
                <small>Un no se acepta a la primera. Siempre.</small>
              </section>
              <StatStrip stats={score.getStats(play.id)} paper />
              {stamp && (
                <div className={`ink-stamp ${stamp === "BATEADO" ? "failed" : ""}`}>{stamp}</div>
              )}
              <PlayRating playId={play.id} rating={userPlay?.rating} />
              {userPlay &&
                (userPlay.ownerId === uid ? (
                  <PlayOwnerTools play={userPlay} onDeleted={close} />
                ) : (
                  <SaveButton playId={play.id} />
                ))}
            </>
          )}
        </div>
        {entry ? (
          <>
            <DrawerTitle className="sr-only">¿Cómo te fue?</DrawerTitle>
            <DrawerDescription className="sr-only">
              Selecciona el resultado de tu jugada.
            </DrawerDescription>
          </>
        ) : (
          <div className="sheet-action">
            <button className="primary-button" onClick={register}>
              <Check size={22} /> LA USÉ <ArrowRight size={22} />
            </button>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
