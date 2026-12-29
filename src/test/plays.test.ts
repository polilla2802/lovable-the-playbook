import { describe, expect, it } from "vitest";
import { limits } from "@/data/limits";
import { places } from "@/data/places";
import { levels, plays } from "@/data/plays";
import type { Play } from "@/types";

describe("el manual", () => {
  const ids = (wrong: (play: Play) => boolean) => plays.filter(wrong).map((play) => play.id);
  it("no repite ids ni nombres", () => {
    expect(new Set(plays.map((play) => play.id)).size).toBe(plays.length);
    expect(new Set(plays.map((play) => play.name)).size).toBe(plays.length);
  });
  it("tiene jugadas para cada nivel y cada lugar", () => {
    const empty = [
      ...levels.filter(({ level }) => !plays.some((play) => play.level === level)),
      ...places.filter(({ value }) => !plays.some((play) => play.places.includes(value))),
    ];
    expect(empty).toEqual([]);
  });
  it("donde sea va solo", () => {
    expect(ids((play) => play.places.includes("donde-sea") && play.places.length > 1)).toEqual([]);
  });
  it("las situaciones traen tres pasos y los piropos ninguno", () => {
    const steps = { piropo: 0, situación: 3 };
    expect(ids((play) => (play.steps?.length ?? 0) !== steps[play.type])).toEqual([]);
  });
  it("respeta los límites de las jugadas de usuarios", () => {
    const { name, line, reply } = limits.play;
    const tooLong = (play: Play) =>
      play.name.length > name ||
      play.line.length > line ||
      play.closing.length > reply ||
      play.exit.length > reply;
    expect(ids(tooLong)).toEqual([]);
  });
});
