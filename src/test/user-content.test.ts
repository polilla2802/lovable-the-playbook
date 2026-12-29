import { describe, expect, it, vi } from "vitest";
import { boardFor } from "@/data/boards";
import { placesLabel, togglePlace } from "@/data/places";
import { matchesFilters, parsePlaySearch, parseTipSearch } from "@/data/play-search";
import { plays } from "@/data/plays";
import { completeConfig } from "@/lib/firebase/config";
import { AppError, errorMessage } from "@/lib/firebase/errors";
import { splitSteps, textRules } from "@/lib/forms";
import { applyRating, averageRating, noRating } from "@/lib/rating";
import { isUserContentId } from "@/lib/user-content-id";
import type { Place } from "@/types";

describe("calificaciones", () => {
  it("suma un voto nuevo", () => {
    expect(applyRating(noRating, null, 4)).toEqual({ sum: 4, count: 1 });
  });
  it("cambiar el voto no lo cuenta dos veces", () => {
    expect(applyRating({ sum: 9, count: 2 }, 4, 1)).toEqual({ sum: 6, count: 2 });
  });
  it("no inventa un promedio sin votos", () => {
    expect(averageRating(noRating)).toBeNull();
    expect(averageRating({ sum: 13, count: 3 })).toBe("4.3");
  });
});

describe("filtros en la dirección", () => {
  it("acepta el nivel como número o como texto", () => {
    expect(parsePlaySearch({ level: 3 })).toEqual({ level: 3 });
    expect(parsePlaySearch({ level: "3", type: "piropo", lista: "comunidad" })).toEqual({
      level: 3,
      type: "piropo",
      lista: "comunidad",
    });
  });
  it("descarta lo que no existe", () => {
    expect(parsePlaySearch({ level: 9, type: "x", lista: "todas", lugar: "luna" })).toEqual({});
    expect(parseTipSearch({ lista: "mios", categoria: "x" })).toEqual({ lista: "mios" });
  });
});

describe("lugares", () => {
  const found = (lugar: Place, type?: "situación") =>
    plays.filter((play) => matchesFilters(play, { lugar, ...(type && { type }) })).map((p) => p.id);
  const anywhere = plays.filter((play) => play.places.includes("donde-sea")).map((p) => p.id);
  it("lo que sirve donde sea sale en cualquier lugar", () => {
    expect(anywhere).toContain("la-encuesta");
    expect(found("playa")).toEqual(expect.arrayContaining([...anywhere, "la-sombrilla"]));
    expect(found("cafe")).toEqual(expect.arrayContaining([...anywhere, "la-segunda-opinion"]));
  });
  it("no trae las que son solo de otros lugares", () => {
    expect(found("playa")).not.toContain("la-segunda-opinion");
    expect(found("donde-sea")).toEqual(anywhere);
  });
  it("se combina con los demás filtros", () => {
    expect(found("cafe", "situación")).toEqual([
      "la-segunda-opinion",
      "el-crucigrama",
      "el-menu-del-dia",
    ]);
    expect(found("gym", "situación")).toEqual([]);
  });
  it("donde sea va solo, porque ya los incluye a todos", () => {
    expect(togglePlace(["bar"], "playa")).toEqual(["bar", "playa"]);
    expect(togglePlace(["bar", "playa"], "bar")).toEqual(["playa"]);
    expect(togglePlace(["bar", "playa"], "donde-sea")).toEqual(["donde-sea"]);
    expect(togglePlace(["donde-sea"], "gym")).toEqual(["gym"]);
  });
  it("se leen como una frase", () => {
    expect(placesLabel(["donde-sea"])).toBe("donde sea");
    expect(placesLabel(["cafe", "bar"])).toBe("bar o café");
    expect(placesLabel(["bar", "fiesta", "posada"])).toBe("bar, fiesta o posada del trabajo");
  });
});

describe("jugadas de usuarios", () => {
  it("su id nunca se confunde con el de una jugada del manual", () => {
    expect(isUserContentId("DsZm5quQSmYPsbfC39qk")).toBe(true);
    expect(plays.filter((play) => isUserContentId(play.id))).toEqual([]);
  });
  it("dibuja el pizarrón según el lugar, y siempre el mismo", () => {
    const board = (...places: Place[]) => boardFor({ id: "abc", type: "piropo", places });
    const label = (...places: Place[]) =>
      board(...places).nodes.find((node) => node.kind === "furniture")?.label;
    expect(label("playa")).toBe("SOMBRILLA");
    expect(label("cafe", "playa")).toBe("MESA");
    expect(label("donde-sea")).toBe("BARRA");
    expect(board("playa")).toEqual(board("playa"));
  });
  it("solo una situación lleva amigos", () => {
    const friends = (type: "piropo" | "situación") =>
      boardFor({ id: "abc", type, places: ["bar"] }).nodes.filter((node) => node.kind === "friend");
    expect(friends("piropo")).toHaveLength(0);
    expect(friends("situación")).toHaveLength(2);
  });
});

describe("formularios", () => {
  it("no cuenta los espacios de los extremos", () => {
    const { validate } = textRules(3, "Falta");
    expect(validate("  abc  ")).toBe(true);
    expect(validate("   ")).toBe("Falta");
    expect(validate("abcd")).toBe("Máximo 3 caracteres; llevas 4.");
    expect(textRules(3).validate("")).toBe(true);
  });
  it("saca un paso por renglón, sin vacíos", () => {
    expect(splitSteps("Uno\n\n  Dos  \r\n")).toEqual(["Uno", "Dos"]);
  });
});

describe("conexión con Firebase", () => {
  it("sin configurar, queda en modo demostración", () => {
    expect(completeConfig({ apiKey: "", appId: undefined })).toBeNull();
    expect(completeConfig({ apiKey: "a", appId: "b" })).toEqual({ apiKey: "a", appId: "b" });
  });
  it("a medias, dice qué falta", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(completeConfig({ apiKey: "a", appId: "" })).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("appId"));
    warn.mockRestore();
  });
  it("traduce los errores y calla los que la persona provocó a propósito", () => {
    expect(errorMessage(new AppError("unavailable"))).toMatch(/No hay conexión/);
    expect(errorMessage(new AppError("auth/popup-closed-by-user"))).toBeNull();
    expect(errorMessage(new Error("cualquiera"))).toBe("Algo salió mal. Intenta de nuevo.");
  });
  it("sin internet, dice eso aunque el error sea otro", () => {
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    expect(errorMessage(new TypeError("Failed to fetch"))).toMatch(/No hay conexión/);
    online.mockRestore();
  });
});
