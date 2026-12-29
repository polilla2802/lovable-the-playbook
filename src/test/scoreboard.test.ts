import { describe, expect, it } from "vitest";
import { plays } from "@/data/plays";
import { chapters } from "@/data/tips";
import {
  totalStats,
  effectiveness,
  scoreEntries,
  resolveEntry,
  nextPlayIndex,
} from "@/hooks/use-scoreboard";
import type { Entry } from "@/types";
describe("scoring rules", () => {
  it("derives the exact mock totals", () => {
    const totals = totalStats(plays.map((p) => p.stats));
    expect(totals).toEqual({ uses: 62, successes: 29, failures: 33, pending: 0 });
    expect(effectiveness(totals)).toBe(47);
  });
  it("records an unanswered use as pending", () => {
    const entries: Entry[] = [
      { id: "1", playId: "la-encuesta", outcome: "pending", time: "18:00" },
    ];
    expect(scoreEntries(entries, "la-encuesta")).toEqual({
      uses: 13,
      successes: 7,
      failures: 5,
      pending: 1,
    });
  });
  it.each(["number", "instagram"] as const)("counts %s as a success", (outcome) => {
    const entries: Entry[] = [
      { id: "1", playId: "la-encuesta", outcome: "pending", time: "18:00" },
    ];
    const s = scoreEntries(resolveEntry(entries, "1", outcome), "la-encuesta");
    expect(s).toEqual({ uses: 13, successes: 8, failures: 5, pending: 0 });
    expect(s.uses).toBe(s.successes + s.failures + s.pending);
  });
  it("counts rejection as a failure", () => {
    expect(
      scoreEntries(
        [{ id: "1", playId: "el-contrato", outcome: "failure", time: "18:00" }],
        "el-contrato",
      ),
    ).toEqual({ uses: 1, successes: 0, failures: 1, pending: 0 });
  });
  it("undoing a use restores the original counters", () => {
    const entries: Entry[] = [{ id: "1", playId: "la-encuesta", outcome: "number", time: "18:00" }];
    expect(
      scoreEntries(
        entries.filter((e) => e.id !== "1"),
        "la-encuesta",
      ),
    ).toEqual(plays[0]?.stats);
  });
  it("undoing resolution returns a use to pending", () => {
    const entries: Entry[] = [{ id: "1", playId: "la-encuesta", outcome: "number", time: "18:00" }];
    expect(scoreEntries(resolveEntry(entries, "1", "pending"), "la-encuesta").pending).toBe(1);
  });
  it("has no percentage without resolved results", () =>
    expect(effectiveness({ uses: 1, successes: 0, failures: 0, pending: 1 })).toBeNull());
  it("never repeats the immediate previous play", () => {
    for (let i = 0; i < 12; i++)
      for (const r of [0, 0.25, 0.5, 0.99, 1]) expect(nextPlayIndex(i, 12, r)).not.toBe(i);
  });
  it("contains the twelve named plays and six chapters", () => {
    expect(plays).toHaveLength(12);
    expect(plays[0]?.name).toBe("La Encuesta");
    expect(plays[11]?.name).toBe("El Contrato");
    expect(chapters).toHaveLength(6);
  });
});
