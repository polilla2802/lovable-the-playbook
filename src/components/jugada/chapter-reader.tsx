import { useNavigate } from "@tanstack/react-router";
import { X, ArrowRight } from "lucide-react";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import type { Chapter } from "@/types";
import { Ornament } from "./visuals";
export function ChapterReader({ chapter }: { chapter: Chapter }) {
  const navigate = useNavigate();
  const close = () => navigate({ to: "/manual" });
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) void close();
      }}
      shouldScaleBackground={false}
    >
      <DrawerContent className="play-sheet chapter-sheet">
        <div className="sheet-scroll">
          <button
            className="close-button"
            aria-label="Cerrar capítulo"
            onClick={() => void close()}
          >
            <X size={24} />
          </button>
          <p className="eyebrow">CAPÍTULO {chapter.id} · EL MANUAL</p>
          <DrawerTitle className="sheet-title">{chapter.title}</DrawerTitle>
          <DrawerDescription className="sr-only">
            Consejos para acercarte con confianza y respeto.
          </DrawerDescription>
          <Ornament />
          <p className="chapter-body">{chapter.content}</p>
          {chapter.id === "4" && (
            <div className="traffic-signals">
              <p className="green">
                <b>VERDE</b> Hay interés. Sigue escuchando.
              </p>
              <p className="yellow">
                <b>AMARILLO</b> Baja la intensidad.
              </p>
              <p className="red">
                <b>ROJO</b> Toca retirarse.
              </p>
            </div>
          )}
          <p className="chapter-note handwritten">{chapter.note}</p>
          <span className="chapter-page">— {chapter.id.padStart(2, "0")} —</span>
        </div>
        <div className="sheet-action">
          <button className="primary-button" onClick={() => void close()}>
            ENTENDIDO <ArrowRight size={21} />
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
