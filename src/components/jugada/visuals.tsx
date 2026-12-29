import type { ReactNode } from "react";
import { Check, X, Footprints } from "lucide-react";
import { plays, levels } from "@/data/plays";
import type { Play, Stats } from "@/types";
export function LeatherSurface({ children }: { children: ReactNode }) {
  return <div className="leather-surface">{children}</div>;
}
export function FoilTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <h1 className={`foil-title ${className}`}>{children}</h1>;
}
export function Ornament() {
  return (
    <div className="ornament" aria-hidden="true">
      <span />
      <svg viewBox="0 0 50 24">
        <path d="M25 2 31 12 25 22 19 12Z M13 12H1 M37 12H49 M25 7V17" />
      </svg>
      <span />
    </div>
  );
}
/** El pizarrón en palabras, para quien usa lector de pantalla. */
function describeBoard({ name, board }: Play) {
  const labels = board.nodes.flatMap((node) => (node.label ? [node.label.toLowerCase()] : []));
  const friends = board.nodes.some((node) => node.kind === "friend") ? ["tus amigos"] : [];
  const around = new Intl.ListFormat("es-MX").format([...new Set(labels), ...friends]);
  return `Plan de ${name}: tú te acercas de frente a ella. Alrededor: ${around}.`;
}
export function TacticBoard({ play, animate = false }: { play: Play; animate?: boolean }) {
  return (
    <div className="tactic-board">
      <svg viewBox="0 0 100 60" role="img" aria-label={describeBoard(play)}>
        <defs>
          <marker
            id={`arrow-${play.id}`}
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M1 1L6 4L1 7" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </marker>
        </defs>
        <path
          className={`tactic-path ${animate ? "draw" : ""}`}
          d={play.board.path}
          pathLength="100"
          markerEnd={`url(#arrow-${play.id})`}
        />
        {play.board.nodes.map((node, i) => (
          <g key={i} className={`node-${node.kind}`}>
            {node.kind === "you" ? (
              <>
                <circle cx={node.x} cy={node.y} r="4" />
                <text x={node.x} y={node.y + 11.2}>
                  TÚ
                </text>
              </>
            ) : node.kind === "her" ? (
              <>
                <path d={`M${node.x - 3} ${node.y - 3}l6 6m0-6-6 6`} />
                <text x={node.x} y={node.y - 6.4}>
                  ELLA
                </text>
              </>
            ) : node.kind === "friend" ? (
              <path d={`M${node.x} ${node.y - 3}l-3 6h6Z`} />
            ) : (
              <>
                <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="0.7" />
                <text x={node.x + (node.w ?? 0) / 2} y={node.y + (node.h ?? 0) + 7}>
                  {node.label}
                </text>
              </>
            )}
          </g>
        ))}
        <path className="board-doodle" d="M6 53H12 M88 6V12M85 9H91" />
      </svg>
      <div className="board-legend">
        <span>○ Tú</span>
        <span>× Ella</span>
        <span>△ Tus amigos</span>
        <span>⇢ La jugada</span>
      </div>
    </div>
  );
}
export function StatStrip({ stats, paper = false }: { stats: Stats; paper?: boolean }) {
  return (
    <div className={`stat-strip ${paper ? "on-paper" : ""}`}>
      <span>
        <Footprints size={18} />
        <b>{stats.uses}</b> usos
      </span>
      <span className="success">
        <Check size={18} />
        <b>{stats.successes}</b> éxitos
      </span>
      <span className="failure">
        <X size={18} />
        <b>{stats.failures}</b> fallos
      </span>
    </div>
  );
}
export function PlayCard({ play, stats }: { play: Play; stats: Stats }) {
  return (
    <article
      className="play-card"
      style={
        {
          "--card-rotation": `${(((Number(play.level) + play.id.length) % 3) - 1) * 0.7}deg`,
        } as React.CSSProperties
      }
    >
      <span className="tape" aria-hidden="true" />
      <div className="card-topline">
        <span>LA JUGADA DEL MOMENTO</span>
        <span>Nº {String(plays.findIndex((p) => p.id === play.id) + 1).padStart(2, "0")}</span>
      </div>
      <TacticBoard play={play} />
      <div className="card-meta">
        <span>NIVEL {levels.find((l) => l.level === play.level)?.numeral}</span>
        <span>{play.type}</span>
      </div>
      <h2>{play.name}</h2>
      <p className="play-quote">“{play.line}”</p>
      <StatStrip stats={stats} paper />
      <p className="handwritten">El primer paso es dar el primer paso.</p>
    </article>
  );
}
export function ScoreTile({
  value,
  label,
  className = "",
}: {
  value: number | string;
  label: string;
  className?: string;
}) {
  return (
    <div className={`score-tile ${className}`}>
      <strong key={value}>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
