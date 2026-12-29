import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Copy, X, MapPin, ArrowRight, Check, Instagram, Phone, Clock } from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { useScoreboard } from "@/hooks/use-scoreboard";
import { levels } from "@/data/plays";
import type { Play, Outcome } from "@/types";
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
          <Icon size={19} />
          {text}
          <ArrowRight size={17} />
        </button>
      ))}
    </div>
  );
}
export function PlaySheet({ play }: { play: Play }) {
  const navigate = useNavigate();
  const score = useScoreboard();
  const [entry, setEntry] = useState<string | null>(null);
  const [stamp, setStamp] = useState("");
  const [copied, setCopied] = useState(false);
  const close = () => navigate({ to: "/jugadas" });
  const announce = (id: string) =>
    toast("Jugada registrada. Quedó pendiente.", {
      id,
      action: { label: "Deshacer", onClick: () => { score.undo(id); setEntry(null); setStamp(""); } },
    });
  const register = () => {
    const id = score.registerUse(play.id);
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
        if (!open) void close();
      }}
      shouldScaleBackground={false}
    >
      <DrawerContent className="play-sheet">
        <div className="sheet-scroll">
          <button className="close-button" aria-label="Cerrar jugada" onClick={() => void close()}>
            <X size={20} />
          </button>
          {entry ? (
            <ResultPicker onChoose={choose} />
          ) : (
            <>
              <TacticBoard play={play} animate />
              <div className="card-meta">
                <span>NIVEL {levels.find((l) => l.level === play.level)?.numeral}</span>
                <span>{play.type}</span>
              </div>
              <DrawerTitle className="sheet-title">{play.name}</DrawerTitle>
              <DrawerDescription className="place">
                <MapPin size={15} />
                {play.place}
              </DrawerDescription>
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
                  {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>
              {play.steps && (
                <section className="sheet-section">
                  <h3>EL PLAN</h3>
                  <ol>
                    {play.steps.map((step, i) => (
                      <li key={step}>
                        <span>{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              <section className="sheet-section">
                <h3>EL CIERRE</h3>
                <p>“{play.closing}”</p>
              </section>
              <section className="sheet-section exit-section">
                <h3>LA RETIRADA</h3>
                <p>“{play.exit}”</p>
                <small>Un no se acepta a la primera. Siempre.</small>
              </section>
              <StatStrip stats={score.getStats(play.id)} paper />
              {stamp && (
                <div className={`ink-stamp ${stamp === "BATEADO" ? "failed" : ""}`}>{stamp}</div>
              )}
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
              <Check size={19} /> LA USÉ <ArrowRight size={19} />
            </button>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
