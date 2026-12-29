import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { plays } from "@/data/plays";
import type { Entry, Outcome, Stats } from "@/types";
export function totalStats(stats: Stats[]): Stats {
  return stats.reduce(
    (a, s) => ({
      uses: a.uses + s.uses,
      successes: a.successes + s.successes,
      failures: a.failures + s.failures,
      pending: a.pending + s.pending,
    }),
    { uses: 0, successes: 0, failures: 0, pending: 0 },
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
export function scoreEntries(entries: Entry[], playId: string): Stats {
  const base = plays.find((p) => p.id === playId)?.stats ?? {
    uses: 0,
    successes: 0,
    failures: 0,
    pending: 0,
  };
  return entries
    .filter((e) => e.playId === playId)
    .reduce(
      (s, e) => ({
        ...s,
        uses: s.uses + 1,
        successes: s.successes + Number(e.outcome === "number" || e.outcome === "instagram"),
        failures: s.failures + Number(e.outcome === "failure"),
        pending: s.pending + Number(e.outcome === "pending"),
      }),
      { ...base },
    );
}
export function resolveEntry(entries: Entry[], id: string, outcome: Outcome) {
  return entries.map((e) => (e.id === id ? { ...e, outcome } : e));
}
const Context = createContext<ReturnType<typeof useScoreState> | null>(null);
function useScoreState() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [current, setCurrent] = useState(0);
  useEffect(() => setCurrent(Math.floor(Math.random() * plays.length)), []);
  const registerUse = (playId: string) => {
    const id = crypto.randomUUID();
    setEntries((e) => [
      ...e,
      {
        id,
        playId,
        outcome: "pending",
        time: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    navigator.vibrate?.(30);
    return id;
  };
  const resolve = (id: string, outcome: Outcome) => setEntries((e) => resolveEntry(e, id, outcome));
  const undo = (id: string, previous?: Outcome) =>
    setEntries((e) => (previous ? resolveEntry(e, id, previous) : e.filter((x) => x.id !== id)));
  const getStats = (id: string) => scoreEntries(entries, id);
  return {
    entries,
    current,
    setCurrent,
    registerUse,
    resolve,
    undo,
    getStats,
    totals: totalStats(plays.map((p) => getStats(p.id))),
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
