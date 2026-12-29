import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Shuffle,
  BookOpen,
  ChevronRight,
  Trophy,
  X,
  Clock,
  Check,
  Feather,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { plays, levels } from "@/data/plays";
import { chapters } from "@/data/tips";
import { useScoreboard, effectiveness, nextPlayIndex, totalStats } from "@/hooks/use-scoreboard";
import type { Entry, Outcome } from "@/types";
import { FoilTitle, Ornament, PlayCard, ScoreTile, StatStrip } from "./visuals";
import { ResultPicker } from "./play-sheet";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
export function HomeScreen() {
  const score = useScoreboard();
  const play = plays[score.current] ?? plays[0]!;
  const [turn, setTurn] = useState(0);
  const [flying, setFlying] = useState(false);
  const change = () => {
    setFlying(true);
    window.setTimeout(() => {
      score.setCurrent(nextPlayIndex(score.current, plays.length, Math.random()));
      setTurn((t) => t + 1);
      setFlying(false);
    }, 180);
  };
  return (
    <main className="home-screen">
      <div className="deco-frame">
        <span className="frame-corner tl" />
        <span className="frame-corner tr" />
        <span className="frame-corner bl" />
        <span className="frame-corner br" />
        <div className="cover-heading">
          <p className="eyebrow">EL MANUAL DE LAS BUENAS MALAS IDEAS</p>
          <FoilTitle>
            <span>LA</span> JUGADA
          </FoilTitle>
          <p className="tagline">Péinate. Respira. Salúdala.</p>
          <Ornament />
        </div>
        <div className={`card-stage ${flying ? "flying" : ""}`} key={turn}>
          <PlayCard play={play} stats={score.getStats(play.id)} />
        </div>
        <div className="home-actions">
          <button className="primary-button" disabled={flying} onClick={change}>
            <Shuffle size={19} /> DAME OTRA JUGADA <ArrowRight size={20} />
          </button>
          <Link to="/jugadas/$id" params={{ id: play.id }} className="text-link">
            Ver la jugada completa <ArrowRight size={16} />
          </Link>
        </div>
        <div className="session-strip">
          <span className="eyebrow">EL MARCADOR HASTA HOY</span>
          <StatStrip stats={score.totals} />
        </div>
      </div>
      <p className="home-footnote">
        <Feather size={14} /> No hay una frase perfecta. Hay un primer intento.
      </p>
    </main>
  );
}
export function PageHeading({
  label,
  title,
  subtitle,
}: {
  label: string;
  title: string;
  subtitle: string;
}) {
  return (
    <header className="page-heading">
      <p className="eyebrow">{label}</p>
      <FoilTitle>{title}</FoilTitle>
      <p>{subtitle}</p>
      <Ornament />
    </header>
  );
}
export function LevelTabs({
  level,
  onChange,
}: {
  level: string;
  onChange: (level: string) => void;
}) {
  return (
    <div className="level-tabs" role="group" aria-label="Filtrar por nivel">
      {[
        { value: "", label: "Todas" },
        ...levels.map((l) => ({ value: String(l.level), label: l.numeral })),
      ].map((o) => (
        <button
          key={o.value}
          className={level === o.value ? "selected" : ""}
          aria-pressed={level === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
export function PlaysScreen({ level = "", type = "" }: { level?: string; type?: string }) {
  const navigate = useNavigate({ from: "/jugadas/" });
  const score = useScoreboard();
  const filter = (l: string, t: string) =>
    navigate({ to: "/jugadas", search: { ...(l ? { level: l } : {}), ...(t ? { type: t } : {}) } });
  const shown = plays.filter(
    (p) => (!level || String(p.level) === level) && (!type || p.type === type),
  );
  return (
    <main className="section-screen">
      <PageHeading
        label="ELIGE TU ESTRATEGIA"
        title="Las jugadas"
        subtitle="Doce formas de dejar de pensarlo tanto."
      />
      <LevelTabs level={level} onChange={(l) => void filter(l, type)} />
      <div className="type-tabs" role="group" aria-label="Filtrar por tipo">
        {[
          { value: "", label: "Todo" },
          { value: "piropo", label: "Piropos" },
          { value: "situación", label: "Situaciones" },
        ].map((t) => (
          <button
            key={t.value}
            onClick={() => void filter(level, t.value)}
            className={type === t.value ? "selected" : ""}
            aria-pressed={type === t.value}
          >
            {t.label}
          </button>
        ))}
      </div>
      {levels.map((l) => {
        const group = shown.filter((p) => p.level === l.level);
        if (!group.length) return null;
        return (
          <section className="play-group" key={l.level}>
            <div className="level-heading">
              <span>{l.numeral}</span>
              <div>
                <h2>{l.name}</h2>
                <p>{l.description}</p>
              </div>
            </div>
            {group.map((p) => (
              <Link className="play-row" key={p.id} to="/jugadas/$id" params={{ id: p.id }}>
                <div className="row-main">
                  <h3>{p.name}</h3>
                  <p>{p.line}</p>
                  <div className="row-details">
                    <span className="type-label">{p.type}</span>
                    <StatStrip stats={score.getStats(p.id)} />
                  </div>
                </div>
                <ChevronRight size={19} />
              </Link>
            ))}
          </section>
        );
      })}
      {!shown.length && (
        <div className="empty-state">
          <BookOpen />
          <p>Aquí no hay jugadas todavía. Prueba otro nivel.</p>
        </div>
      )}
    </main>
  );
}
export function ManualScreen() {
  return (
    <main className="section-screen">
      <PageHeading
        label="ANTES DE IMPROVISAR, LEE ESTO"
        title="El manual"
        subtitle="La frase abre la puerta. Tú haces lo demás."
      />
      <div className="manual-preface">
        <Feather size={22} />
        <p>
          No se trata de conquistar a nadie.
          <br />
          <i>Se trata de atreverte a decir hola.</i>
        </p>
      </div>
      <div className="chapter-list">
        {chapters.map((c) => (
          <Link
            to="/manual/$capitulo"
            params={{ capitulo: c.id }}
            key={c.id}
            className="chapter-row"
          >
            <span className="chapter-number">{c.id.padStart(2, "0")}</span>
            <div>
              <span className="eyebrow">CAPÍTULO {c.id}</span>
              <h2>{c.title}</h2>
              <p>{c.content.split(". ")[0]}.</p>
            </div>
            <ChevronRight size={18} />
          </Link>
        ))}
      </div>
      <div className="manual-rule">
        <span className="eyebrow">LA ÚNICA REGLA INNEGOCIABLE</span>
        <p>Un no se acepta a la primera.</p>
        <span>La elegancia está en saber retirarse.</span>
      </div>
    </main>
  );
}
function PendingResult({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const score = useScoreboard();
  const play = plays.find((p) => p.id === entry.playId);
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      shouldScaleBackground={false}
    >
      <DrawerContent className="play-sheet">
        <div className="sheet-scroll">
          <button className="close-button" aria-label="Cerrar resultado" onClick={onClose}>
            <X size={20} />
          </button>
          <DrawerTitle className="sr-only">Resolver {play?.name}</DrawerTitle>
          <DrawerDescription>{play?.name}</DrawerDescription>
          <ResultPicker
            onChoose={(outcome: Outcome) => {
              score.resolve(entry.id, outcome);
              toast("Resultado actualizado.", {
                action: { label: "Deshacer", onClick: () => score.undo(entry.id, entry.outcome) },
              });
              onClose();
            }}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
export function ScoreboardScreen() {
  const score = useScoreboard();
  const [pending, setPending] = useState<Entry | null>(null);
  const eligible = plays.filter((p) => score.getStats(p.id).uses >= 3);
  const star = [...eligible].sort(
    (a, b) =>
      (effectiveness(score.getStats(b.id)) ?? -1) - (effectiveness(score.getStats(a.id)) ?? -1),
  )[0];
  const beaten = [...eligible].sort(
    (a, b) => score.getStats(b.id).failures - score.getStats(a.id).failures,
  )[0];
  const rate = effectiveness(score.totals);
  return (
    <main className="section-screen">
      <PageHeading
        label="HASTA LOS FALLOS SUMAN EXPERIENCIA"
        title="El marcador"
        subtitle="Aquí se anota todo. Sin editar la historia."
      />
      <div className="scoreboard">
        <div className="scoreboard-top">
          <span>LOCAL: TÚ</span>
          <span>VISITANTE: EL MIEDO</span>
        </div>
        <div className="score-grid">
          <ScoreTile value={score.totals.uses} label="USOS" />
          <ScoreTile value={score.totals.successes} label="ÉXITOS" className="success" />
          <ScoreTile value={score.totals.failures} label="FALLOS" className="failure" />
        </div>
        <div className="effectiveness">
          <span>EFECTIVIDAD</span>
          <b>{rate === null ? "Sin estrenar" : `${rate}%`}</b>
          <span>{score.totals.pending} PENDIENTES</span>
        </div>
      </div>
      <h2 className="section-label">EL PARTIDO, POR NIVEL</h2>
      <div className="level-breakdown">
        {levels.map((l) => {
          const s = totalStats(
            plays.filter((p) => p.level === l.level).map((p) => score.getStats(p.id)),
          );
          return (
            <div className="breakdown-row" key={l.level}>
              <div>
                <span>
                  NIVEL {l.numeral} · {l.name}
                </span>
                <small>{s.uses} usos</small>
              </div>
              <div className="result-bar">
                <span
                  className="success-bar"
                  style={{ width: `${s.uses ? (s.successes / s.uses) * 100 : 0}%` }}
                />
                <span
                  className="failure-bar"
                  style={{ width: `${s.uses ? (s.failures / s.uses) * 100 : 0}%` }}
                />
              </div>
              <p>
                <span className="success">{s.successes} éxitos</span>
                <span className="failure">{s.failures} fallos</span>
                {s.pending > 0 && <span>{s.pending} pendientes</span>}
              </p>
            </div>
          );
        })}
      </div>
      <div className="ranking-grid">
        {[
          { play: star, label: "JUGADA ESTRELLA", Icon: Trophy },
          { play: beaten, label: "LA MÁS BATEADA", Icon: X },
        ].map(({ play, label, Icon }) => (
          <div className="ranking" key={label}>
            <Icon size={20} />
            <span className="eyebrow">{label}</span>
            {play ? (
              <Link to="/jugadas/$id" params={{ id: play.id }}>
                {play.name}
                <ArrowRight size={15} />
              </Link>
            ) : (
              <p>Faltan más intentos.</p>
            )}
            <small>
              {play
                ? label === "JUGADA ESTRELLA"
                  ? `${effectiveness(score.getStats(play.id))}% de efectividad`
                  : `${score.getStats(play.id).failures} fallos`
                : "Mínimo 3 usos para calificar"}
            </small>
          </div>
        ))}
      </div>
      <h2 className="section-label">
        PENDIENTES POR RESOLVER <span>{score.totals.pending}</span>
      </h2>
      {score.entries
        .filter((e) => e.outcome === "pending")
        .map((e) => (
          <button key={e.id} className="history-row pending-row" onClick={() => setPending(e)}>
            <Clock size={18} />
            <span>
              <b>{plays.find((p) => p.id === e.playId)?.name}</b>
              <small>{e.time} · ¿Cómo terminó la historia?</small>
            </span>
            <ChevronRight size={18} />
          </button>
        ))}
      {!score.totals.pending && (
        <p className="quiet-empty">Todo al día. Ahora falta salir a jugar.</p>
      )}
      <h2 className="section-label">HISTORIAL DE LA SESIÓN</h2>
      {[...score.entries].reverse().map((e) => (
        <div className="history-row" key={e.id}>
          {e.outcome === "failure" ? (
            <X size={18} className="failure" />
          ) : e.outcome === "pending" ? (
            <Clock size={18} />
          ) : (
            <Check size={18} className="success" />
          )}
          <span>
            <b>{plays.find((p) => p.id === e.playId)?.name}</b>
            <small>
              {e.time} ·{" "}
              {e.outcome === "number"
                ? "Me dio su número"
                : e.outcome === "instagram"
                  ? "Me dio su Instagram"
                  : e.outcome === "failure"
                    ? "Me batearon"
                    : "Pendiente"}
            </small>
          </span>
          <button
            aria-label={`Deshacer uso de ${plays.find((p) => p.id === e.playId)?.name}`}
            onClick={() => score.undo(e.id)}
          >
            Deshacer
          </button>
        </div>
      ))}
      {!score.entries.length && (
        <p className="quiet-empty">
          Tu historia de hoy está por escribirse.
          <br />
          Las cifras de arriba incluyen las jugadas de ejemplo.
        </p>
      )}
      <p className="session-note">
        El marcador vive en esta sesión. Al recargar, vuelve al inicio.
      </p>
      {pending && <PendingResult entry={pending} onClose={() => setPending(null)} />}
    </main>
  );
}
