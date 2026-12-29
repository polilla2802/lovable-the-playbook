import { describe, expect, it } from "vitest";
import { plays } from "@/data/plays";
import { chapters } from "@/data/tips";
import {
  totalStats,
  effectiveness,
  scorePlays,
  resolveEntry,
  nextPlayIndex,
} from "@/hooks/use-scoreboard";
import type { Entry, Outcome } from "@/types";

function use(playId: string, outcome: Outcome): Entry {
  return { id: "1", playId, playName: "Una jugada", level: 2, outcome, usedAt: 0 };
}
function demoStats(entries: Entry[], playId: string) {
  return scorePlays(entries, true).find((score) => score.id === playId)?.stats;
}
describe("scoring rules", () => {
  it("derives the exact mock totals", () => {
    const totals = totalStats(scorePlays([], true).map((score) => score.stats));
    expect(totals).toEqual({ uses: 62, successes: 29, failures: 33, pending: 0 });
    expect(effectiveness(totals)).toBe(47);
  });
  it("records an unanswered use as pending", () => {
    expect(demoStats([use("la-encuesta", "pending")], "la-encuesta")).toEqual({
      uses: 13,
      successes: 7,
      failures: 5,
      pending: 1,
    });
  });
  it.each(["number", "instagram"] as const)("counts %s as a success", (outcome) => {
    const s = demoStats(resolveEntry([use("la-encuesta", "pending")], "1", outcome), "la-encuesta");
    expect(s).toEqual({ uses: 13, successes: 8, failures: 5, pending: 0 });
  });
  it("counts rejection as a failure", () => {
    expect(demoStats([use("el-contrato", "failure")], "el-contrato")).toEqual({
      uses: 1,
      successes: 0,
      failures: 1,
      pending: 0,
    });
  });
  it("without entries, keeps the original counters", () => {
    expect(demoStats([], "la-encuesta")).toEqual(plays[0]?.stats);
  });
  it("undoing resolution returns a use to pending", () => {
    const entries = resolveEntry([use("la-encuesta", "number")], "1", "pending");
    expect(demoStats(entries, "la-encuesta")?.pending).toBe(1);
  });
  it("con Firebase, los números de ejemplo no cuentan", () => {
    const scores = scorePlays([use("la-encuesta", "number")], false);
    expect(scores).toHaveLength(12);
    expect(totalStats(scores.map((score) => score.stats))).toEqual({
      uses: 1,
      successes: 1,
      failures: 0,
      pending: 0,
    });
  });
  it("suma las jugadas de usuarios, aunque ya no existan", () => {
    const entries = [use("abc", "number"), { ...use("abc", "failure"), id: "2" }];
    expect(scorePlays(entries, false).at(-1)).toEqual({
      id: "abc",
      name: "Una jugada",
      level: 2,
      stats: { uses: 2, successes: 1, failures: 1, pending: 0 },
    });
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
