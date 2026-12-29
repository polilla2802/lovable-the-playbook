import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, Lock, MapPin, Plus } from "lucide-react";
import { toast } from "sonner";
import { matchesFilters, parsePlaySearch, type PlayFilters } from "@/data/play-search";
import { placesLabel } from "@/data/places";
import { useScoreboard } from "@/hooks/use-scoreboard";
import { useUid } from "@/hooks/use-session";
import {
  useCommunityPlays,
  useOwnPlays,
  useSavedPlays,
  useSavedState,
} from "@/hooks/use-user-plays";
import { errorMessage } from "@/lib/firebase/errors";
import type { Play, UserPlay } from "@/types";
import { LoadError, SignInGate, Waiting } from "./states";
import { Byline, RatingLabel } from "./user-content";
import { StatStrip } from "./visuals";

export function PlayRow({ play, caption }: { play: Play; caption?: ReactNode }) {
  const score = useScoreboard();
  return (
    <Link className="play-row" to="/jugadas/$id" params={{ id: play.id }} search>
      <div className="row-main">
        <h3>{play.name}</h3>
        <p>{play.line}</p>
        {caption && <div className="row-caption">{caption}</div>}
        <div className="row-details">
          <span className="type-label">{play.type}</span>
          <span className="place-label">
            <MapPin size={17} /> <span>{placesLabel(play.places)}</span>
          </span>
          <StatStrip stats={score.getStats(play.id)} />
        </div>
      </div>
      <ChevronRight size={22} />
    </Link>
  );
}

function UserPlayRow({ play }: { play: UserPlay }) {
  return (
    <PlayRow
      play={play}
      caption={
        <>
          <Byline content={play} />
          <RatingLabel rating={play.rating} />
        </>
      }
    />
  );
}

export function NewPlayLink() {
  return (
    <Link to="/jugadas/nueva" className="primary-button">
      <Plus size={22} /> ESCRIBIR UNA JUGADA
    </Link>
  );
}

/** Nada pasa los filtros. Se quitan sin salir de la lista. */
export function NoMatches() {
  return (
    <div className="empty-state">
      <BookOpen />
      <p>Aquí no hay jugadas todavía. Prueba otro filtro.</p>
      <Link to="/jugadas" search={({ lista }) => parsePlaySearch({ lista })}>
        Quitar filtros
      </Link>
    </div>
  );
}

const isFiltering = (filters: PlayFilters) => Object.keys(filters).length > 0;

export function CommunityPlays({ filters }: { filters: PlayFilters }) {
  const uid = useUid();
  const { data, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useCommunityPlays(filters);
  if (!uid) return <SignInGate>Entra para ver lo que escriben los demás.</SignInGate>;
  if (!data)
    return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Waiting />;
  const plays = data.pages.flatMap((page) => page.plays);
  return (
    <>
      <NewPlayLink />
      {plays.map((play) => (
        <UserPlayRow key={play.id} play={play} />
      ))}
      {!plays.length &&
        (isFiltering(filters) ? (
          <NoMatches />
        ) : (
          <div className="empty-state">
            <BookOpen />
            <p>Nadie se ha animado todavía. Alguien tiene que ser el primero.</p>
          </div>
        ))}
      {hasNextPage && (
        <button
          className="secondary-button"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Un momento…" : "Ver más"}
        </button>
      )}
    </>
  );
}

export function OwnPlays({ filters }: { filters: PlayFilters }) {
  const uid = useUid();
  const { data, error, refetch } = useOwnPlays();
  if (!uid) return <SignInGate>Entra para escribir tus propias jugadas.</SignInGate>;
  if (!data)
    return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Waiting />;
  const shown = data.filter((play) => matchesFilters(play, filters));
  return (
    <>
      <NewPlayLink />
      {shown.map((play) => (
        <UserPlayRow key={play.id} play={play} />
      ))}
      {!data.length ? (
        <div className="empty-state">
          <BookOpen />
          <p>Todavía no escribes ninguna. La que pensaste en la regadera cuenta.</p>
        </div>
      ) : (
        !shown.length && <NoMatches />
      )}
    </>
  );
}

function UnavailablePlay({ id }: { id: string }) {
  const { change } = useSavedState(id);
  return (
    <div className="history-row">
      <Lock size={21} />
      <span>
        <b>Ya no está disponible</b>
        <small>Su autor la borró o la hizo privada.</small>
      </span>
      <button
        disabled={change.isPending}
        onClick={() =>
          change.mutate(false, {
            onError: (error) => {
              console.error(error);
              toast(errorMessage(error));
            },
          })
        }
      >
        Quitar
      </button>
    </div>
  );
}

export function SavedPlays({ filters }: { filters: PlayFilters }) {
  const uid = useUid();
  const { data, error, refetch } = useSavedPlays();
  if (!uid) return <SignInGate>Entra para guardar jugadas de otros.</SignInGate>;
  if (!data)
    return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Waiting />;
  // De las que ya no están no se sabe nada: solo salen en la lista completa.
  const shown = data.filter(({ play }) =>
    play ? matchesFilters(play, filters) : !isFiltering(filters),
  );
  return (
    <>
      {shown.map(({ id, play }) =>
        play ? <UserPlayRow key={id} play={play} /> : <UnavailablePlay key={id} id={id} />,
      )}
      {!data.length ? (
        <div className="empty-state">
          <BookOpen />
          <p>No has guardado ninguna. En Comunidad hay de dónde copiar, con permiso.</p>
          <Link to="/jugadas" search={{ lista: "comunidad" }}>
            Ver las de la comunidad
          </Link>
        </div>
      ) : (
        !shown.length && <NoMatches />
      )}
    </>
  );
}
