import { createClientOnlyFn } from "@tanstack/react-start";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { plays } from "@/data/plays";
import { useSession } from "@/hooks/use-session";
import { lazySubscription } from "@/lib/lazy-subscription";
import type { Entry, Level, Outcome, Play, Stats } from "@/types";

const usesApi = createClientOnlyFn(() => import("@/lib/firebase/uses.client"));
type UsesApi = Awaited<ReturnType<typeof usesApi>>;

export interface PlayScore {
  id: string;
  name: string;
  level: Level;
  stats: Stats;
}

export const noStats: Stats = { uses: 0, successes: 0, failures: 0, pending: 0 };
const noEntries: Entry[] = [];

export function totalStats(stats: Stats[]): Stats {
  return stats.reduce(
    (a, s) => ({
      uses: a.uses + s.uses,
      successes: a.successes + s.successes,
      failures: a.failures + s.failures,
      pending: a.pending + s.pending,
    }),
    noStats,
  );
}
export function effectiveness(s: Stats) {
  const resolved = s.successes + s.failures;
  return resolved ? Math.round((s.successes / resolved) * 100) : null;
}
export function nextPlayIndex(current: number, count: number, random: number) {
  return count < 2
    ? 0
    : (current + 1 + Math.floor(Math.min(Math.max(random, 0), 0.999999) * (count - 1))) % count;
}
function addOutcome(stats: Stats, outcome: Outcome): Stats {
  return {
    uses: stats.uses + 1,
    successes: stats.successes + Number(outcome === "number" || outcome === "instagram"),
    failures: stats.failures + Number(outcome === "failure"),
    pending: stats.pending + Number(outcome === "pending"),
  };
}
/**
 * El marcador de cada jugada: las del manual, aunque no se hayan usado, y las de usuarios que
 * aparezcan en los registros. `withExamples` suma los números de ejemplo del modo demostración.
 */
export function scorePlays(entries: Entry[], withExamples: boolean): PlayScore[] {
  const scores = new Map<string, PlayScore>(
    plays.map(({ id, name, level, stats }) => [
      id,
      { id, name, level, stats: withExamples ? stats : noStats },
    ]),
  );
  for (const { playId, playName, level, outcome } of entries) {
    const score = scores.get(playId) ?? { id: playId, name: playName, level, stats: noStats };
    scores.set(playId, { ...score, stats: addOutcome(score.stats, outcome) });
  }
  return [...scores.values()];
}
export function resolveEntry(entries: Entry[], id: string, outcome: Outcome) {
  return entries.map((e) => (e.id === id ? { ...e, outcome } : e));
}

const Context = createContext<ReturnType<typeof useScoreState> | null>(null);

function useScoreState() {
  const session = useSession();
  const uid = session.status === "signedIn" ? session.uid : null;
  // Sin sesión, los registros viven en memoria. Con sesión, en la cuenta.
  const [local, setLocal] = useState<Entry[]>([]);
  const [saved, setSaved] = useState<Entry[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const [current, setCurrent] = useState(0);
  useEffect(() => setCurrent(Math.floor(Math.random() * plays.length)), []);

  useEffect(() => {
    if (!uid) return;
    setError(null);
    const stop = lazySubscription(
      async () => (await usesApi()).watchUses(uid, setSaved, setError),
      setError,
    );
    return () => {
      stop();
      setSaved(null);
    };
  }, [uid, attempt]);

  // No espera respuesta: sin señal, Firestore lo guarda en el dispositivo y lo manda después.
  const write = (action: (api: UsesApi) => Promise<unknown>) => {
    usesApi()
      .then(action)
      .catch((error: unknown) => {
        console.error(error);
        toast("No se pudo guardar en tu marcador. Intenta de nuevo.");
      });
  };

  // Lo que se registró antes de entrar se pasa a la cuenta, para que no se pierda.
  useEffect(() => {
    if (!uid || !local.length) return;
    setLocal([]);
    write((api) => Promise.all(local.map((entry) => api.saveUse(uid, entry))));
    toast(
      local.length === 1
        ? "La jugada que registraste ya está en tu cuenta."
        : `Las ${local.length} jugadas que registraste ya están en tu cuenta.`,
    );
  }, [uid, local]);

  const add = (entry: Entry) => {
    if (uid) write((api) => api.saveUse(uid, entry));
    else setLocal((entries) => [...entries, entry]);
  };
  const registerUse = ({ id, name, level }: Pick<Play, "id" | "name" | "level">) => {
    const entry: Entry = {
      id: crypto.randomUUID(),
      playId: id,
      playName: name,
      level,
      outcome: "pending",
      usedAt: Date.now(),
    };
    add(entry);
    navigator.vibrate?.(30);
    return entry.id;
  };
  const resolve = (id: string, outcome: Outcome) => {
    if (uid) write((api) => api.resolveUse(uid, id, outcome));
    else setLocal((entries) => resolveEntry(entries, id, outcome));
  };
  const undo = (id: string, previous?: Outcome) => {
    if (previous) resolve(id, previous);
    else if (uid) write((api) => api.removeUse(uid, id));
    else setLocal((entries) => entries.filter((e) => e.id !== id));
  };

  const entries = uid ? (saved ?? noEntries) : local;
  const examples = session.status === "off";
  const scores = useMemo(() => scorePlays(entries, examples), [entries, examples]);
  const status = !uid ? "session" : error ? "error" : saved ? "saved" : "loading";
  return {
    entries,
    scores,
    /** session: en memoria. loading, saved y error: el marcador de la cuenta. */
    status: status as "session" | "loading" | "saved" | "error",
    error,
    retry: () => setAttempt((n) => n + 1),
    current,
    setCurrent,
    registerUse,
    resolve,
    undo,
    /** Regresa un registro que se acaba de borrar. */
    restore: add,
    getStats: (id: string) => scores.find((score) => score.id === id)?.stats ?? noStats,
    totals: totalStats(scores.map((score) => score.stats)),
  };
}
export function ScoreboardProvider({ children }: { children: ReactNode }) {
  const value = useScoreState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useScoreboard() {
  const value = useContext(Context);
  if (!value) throw new Error("ScoreboardProvider requerido");
  return value;
}
