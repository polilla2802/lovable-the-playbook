import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Shuffle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  MapPin,
  Trophy,
  X,
  Clock,
  Check,
  Feather,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { places } from "@/data/places";
import {
  matchesFilters,
  parsePlaySearch,
  type PlayFilters,
  type PlaySearch,
} from "@/data/play-search";
import { plays, levels } from "@/data/plays";
import { chapters } from "@/data/tips";
import { useScoreboard, effectiveness, nextPlayIndex, totalStats } from "@/hooks/use-scoreboard";
import { useSession, useUid } from "@/hooks/use-session";
import { useOfficialRatings } from "@/hooks/use-user-plays";
import { accountsEnabled } from "@/lib/firebase/config";
import type { Entry, Level, Outcome, Place, PlayType } from "@/types";
import { CommunityPlays, NoMatches, OwnPlays, PlayRow, SavedPlays } from "./play-lists";
import { FoilTitle, Ornament, PlayCard, ScoreTile, StatStrip } from "./visuals";
import { ResultPicker } from "./play-sheet";
import { LoadError, SignInLink, Waiting } from "./states";
import { RatingLabel } from "./user-content";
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
            <Shuffle size={22} /> DAME OTRA JUGADA <ArrowRight size={22} />
          </button>
          <Link to="/jugadas/$id" params={{ id: play.id }} className="text-link">
            Ver la jugada completa <ArrowRight size={19} />
          </Link>
        </div>
        <div className="session-strip">
          <span className="eyebrow">EL MARCADOR HASTA HOY</span>
          <StatStrip stats={score.totals} />
        </div>
      </div>
      <p className="home-footnote">
        <Feather size={18} /> No hay una frase perfecta. Hay un primer intento.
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
  level: Level | undefined;
  onChange: (level: Level | undefined) => void;
}) {
  return (
    <div className="level-tabs" role="group" aria-label="Filtrar por nivel">
      {[
        { value: undefined, label: "Todas" },
        ...levels.map((l) => ({ value: l.level, label: l.numeral })),
      ].map((o) => (
        <button
          key={o.label}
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
function PlaceFilter({
  place,
  onChange,
}: {
  place: Place | undefined;
  onChange: (place: Place | undefined) => void;
}) {
  return (
    <div className={`place-filter ${place ? "selected" : ""}`}>
      <MapPin size={21} />
      <select
        aria-label="Filtrar por lugar"
        value={place ?? ""}
        onChange={(event) => onChange(places.find((p) => p.value === event.target.value)?.value)}
      >
        <option value="">Todos los lugares</option>
        {places.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>
      <ChevronDown size={21} />
    </div>
  );
}
const playTypes: { value: PlayType | undefined; label: string }[] = [
  { value: undefined, label: "Todo" },
  { value: "piropo", label: "Piropos" },
  { value: "situación", label: "Situaciones" },
];
const playLists: {
  lista: PlaySearch["lista"];
  tab: string;
  label: string;
  subtitle: string;
}[] = [
  {
    lista: undefined,
    tab: "El manual",
    label: "ELIGE TU ESTRATEGIA",
    subtitle: `${plays.length} formas de dejar de pensarlo tanto.`,
  },
  {
    lista: "comunidad",
    tab: "Comunidad",
    label: "LO QUE OTROS YA SE ATREVIERON A DECIR",
    subtitle: "Unas funcionan. Todas tienen historia.",
  },
  {
    lista: "mias",
    tab: "Mías",
    label: "DE TU PUÑO Y LETRA",
    subtitle: "Las que ensayas en la regadera, por fin escritas.",
  },
  {
    lista: "guardadas",
    tab: "Guardadas",
    label: "COPIADAS CON PERMISO",
    subtitle: "Las de otros que un día de estos vas a usar.",
  },
];
function ManualPlays({ filters }: { filters: PlayFilters }) {
  const ratings = useOfficialRatings(true);
  const shown = plays.filter((play) => matchesFilters(play, filters));
  return (
    <>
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
            {group.map((p) => {
              const rating = ratings.data?.[p.id];
              return (
                <PlayRow key={p.id} play={p} caption={rating && <RatingLabel rating={rating} />} />
              );
            })}
          </section>
        );
      })}
      {!shown.length && <NoMatches />}
    </>
  );
}
export function PlaysScreen(props: PlaySearch) {
  // El router deja pasar lo que no existe ("?level=9"). Aquí solo quedan los filtros válidos.
  const search = parsePlaySearch({ ...props });
  const { lista, ...filters } = search;
  const navigate = useNavigate();
  const uid = useUid();
  const heading = playLists.find((l) => l.lista === lista) ?? playLists[0]!;
  const filter = (next: { [Key in keyof PlayFilters]: PlayFilters[Key] | undefined }) =>
    void navigate({ to: "/jugadas", search: parsePlaySearch({ ...search, ...next }) });
  return (
    <main className="section-screen">
      <PageHeading label={heading.label} title="Las jugadas" subtitle={heading.subtitle} />
      {accountsEnabled && (
        <nav className="list-tabs" aria-label="Elegir lista">
          {playLists.map((l) => (
            <Link
              key={l.tab}
              to="/jugadas"
              search={parsePlaySearch({ ...filters, lista: l.lista })}
              className={l === heading ? "selected" : ""}
              aria-current={l === heading ? "page" : undefined}
            >
              {l.tab}
            </Link>
          ))}
        </nav>
      )}
      {(!lista || uid) && (
        <>
          <PlaceFilter place={filters.lugar} onChange={(lugar) => filter({ lugar })} />
          <LevelTabs level={filters.level} onChange={(level) => filter({ level })} />
          <div className="type-tabs" role="group" aria-label="Filtrar por tipo">
            {playTypes.map((t) => (
              <button
                key={t.label}
                onClick={() => filter({ type: t.value })}
                className={filters.type === t.value ? "selected" : ""}
                aria-pressed={filters.type === t.value}
              >
                {t.label}
              </button>
            ))}
          </div>
        </>
      )}
      {lista === "comunidad" ? (
        <CommunityPlays filters={filters} />
      ) : lista === "mias" ? (
        <OwnPlays filters={filters} />
      ) : lista === "guardadas" ? (
        <SavedPlays filters={filters} />
      ) : (
        <ManualPlays filters={filters} />
      )}
    </main>
  );
}
export function ManualTabs({ current }: { current: "/manual" | "/tips" }) {
  if (!accountsEnabled) return null;
  return (
    <nav className="list-tabs" aria-label="Elegir sección">
      {(
        [
          { to: "/manual", label: "Capítulos" },
          { to: "/tips", label: "Tips" },
        ] as const
      ).map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          className={to === current ? "selected" : ""}
          aria-current={to === current ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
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
      <ManualTabs current="/manual" />
      <div className="manual-preface">
        <Feather size={25} />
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
            <ChevronRight size={21} />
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
            <X size={24} />
          </button>
          <DrawerTitle className="sr-only">Resolver {entry.playName}</DrawerTitle>
          <DrawerDescription>{entry.playName}</DrawerDescription>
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
const RECENT = 10;
/** Hora si fue hoy; si no, el día y la hora. */
function formatWhen(usedAt: number) {
  const date = new Date(usedAt);
  const time = { hour: "2-digit", minute: "2-digit" } as const;
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString("es-MX", time)
    : date.toLocaleDateString("es-MX", { day: "numeric", month: "short", ...time });
}
function ScoreboardNote() {
  const session = useSession();
  if (session.status === "signedIn")
    return <p className="session-note">Tu marcador está guardado en tu cuenta.</p>;
  return (
    <>
      <p className="session-note">
        El marcador vive en esta sesión. Al recargar, vuelve al inicio.
      </p>
      {session.status === "signedOut" && (
        <SignInLink className="text-link">
          Entra a tu cuenta para guardarlo <ArrowRight size={19} />
        </SignInLink>
      )}
    </>
  );
}
export function ScoreboardScreen() {
  const score = useScoreboard();
  const session = useSession();
  const [pending, setPending] = useState<Entry | null>(null);
  const [showAll, setShowAll] = useState(false);
  const eligible = score.scores.filter((s) => s.stats.uses >= 3);
  const star = [...eligible].sort(
    (a, b) => (effectiveness(b.stats) ?? -1) - (effectiveness(a.stats) ?? -1),
  )[0];
  const beaten = [...eligible].sort((a, b) => b.stats.failures - a.stats.failures)[0];
  const rate = effectiveness(score.totals);
  const history = [...score.entries].reverse();
  const heading = (
    <PageHeading
      label="HASTA LOS FALLOS SUMAN EXPERIENCIA"
      title="El marcador"
      subtitle="Aquí se anota todo. Sin editar la historia."
    />
  );
  if (score.status === "loading" || score.status === "error")
    return (
      <main className="section-screen">
        {heading}
        {score.status === "error" ? (
          <LoadError error={score.error} onRetry={score.retry} />
        ) : (
          <Waiting />
        )}
      </main>
    );
  return (
    <main className="section-screen">
      {heading}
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
            score.scores.filter((play) => play.level === l.level).map((play) => play.stats),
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
            <Icon size={24} />
            <span className="eyebrow">{label}</span>
            {play ? (
              <Link to="/jugadas/$id" params={{ id: play.id }}>
                {play.name}
                <ArrowRight size={18} />
              </Link>
            ) : (
              <p>Faltan más intentos.</p>
            )}
            <small>
              {play
                ? label === "JUGADA ESTRELLA"
                  ? `${effectiveness(play.stats)}% de efectividad`
                  : `${play.stats.failures} fallos`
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
            <Clock size={21} />
            <span>
              <b>{e.playName}</b>
              <small>{formatWhen(e.usedAt)} · ¿Cómo terminó la historia?</small>
            </span>
            <ChevronRight size={21} />
          </button>
        ))}
      {!score.totals.pending && (
        <p className="quiet-empty">Todo al día. Ahora falta salir a jugar.</p>
      )}
      <h2 className="section-label">
        {score.status === "saved" ? "HISTORIAL" : "HISTORIAL DE LA SESIÓN"}
      </h2>
      {(showAll ? history : history.slice(0, RECENT)).map((e) => (
        <div className="history-row" key={e.id}>
          {e.outcome === "failure" ? (
            <X size={21} className="failure" />
          ) : e.outcome === "pending" ? (
            <Clock size={21} />
          ) : (
            <Check size={21} className="success" />
          )}
          <span>
            <b>{e.playName}</b>
            <small>
              {formatWhen(e.usedAt)} ·{" "}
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
            aria-label={`Borrar uso de ${e.playName}`}
            onClick={() => {
              score.undo(e.id);
              toast("Registro borrado.", {
                action: { label: "Deshacer", onClick: () => score.restore(e) },
              });
            }}
          >
            Borrar
          </button>
        </div>
      ))}
      {!showAll && history.length > RECENT && (
        <button className="secondary-button" onClick={() => setShowAll(true)}>
          Ver los {history.length} registros
        </button>
      )}
      {!score.entries.length && (
        <p className="quiet-empty">
          Tu historia está por escribirse.
          {session.status === "off" && (
            <>
              <br />
              Las cifras de arriba incluyen las jugadas de ejemplo.
            </>
          )}
        </p>
      )}
      <ScoreboardNote />
      {pending && <PendingResult entry={pending} onClose={() => setPending(null)} />}
    </main>
  );
}
