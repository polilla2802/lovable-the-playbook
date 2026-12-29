import { describe, expect, it } from "vitest";
import rules from "../../firestore.rules?raw";
import { limits } from "@/data/limits";
import { places } from "@/data/places";
import { tipCategories } from "@/data/play-search";
import { plays } from "@/data/plays";

// Las reglas no pueden importar código, así que repiten estos datos. Si algo cambia de un lado
// y no del otro, Firebase rechazaría lo que la app da por bueno.
describe("firestore.rules coincide con la app", () => {
  /** La primera lista de textos dentro de esa función. */
  function listIn(name: string) {
    const list = rules
      .slice(rules.indexOf(`function ${name}(`))
      .match(/\['[^\]]+\]|\[\s+'[^\]]+\]/);
    return [...(list?.[0] ?? "").matchAll(/'([^']+)'/g)].map((match) => match[1]).sort();
  }
  it("conoce las jugadas del manual", () => {
    expect(listIn("isOfficial")).toEqual(plays.map((play) => play.id).sort());
  });
  it("conoce los lugares", () => {
    expect(listIn("validPlaces")).toEqual(places.map((place) => place.value).sort());
    expect(rules).toMatch(new RegExp(`places\\.size\\(\\) <= ${places.length}\\b`));
  });
  it("conoce las categorías de los tips", () => {
    const list = tipCategories.map((category) => `'${category.value}'`).join(", ");
    expect(rules).toContain(`tip.category in [${list}]`);
  });
  it.each([
    `text(profile.alias, 1, ${limits.alias})`,
    `text(content.authorName, 1, ${limits.alias})`,
    `text(play.name, 1, ${limits.play.name})`,
    `text(use.playName, 1, ${limits.play.name})`,
    `text(play.line, 1, ${limits.play.line})`,
    `text(play.closing, 0, ${limits.play.reply})`,
    `text(play.exit, 0, ${limits.play.reply})`,
    `play.steps.size() <= ${limits.play.steps}`,
    `isStep(play.steps, ${limits.play.steps - 1})`,
    `text(play.steps.join(''), 0, ${limits.play.stepsText})`,
    `text(tip.title, 1, ${limits.tip.title})`,
    `text(tip.content, 1, ${limits.tip.content})`,
  ])("usa el mismo límite: %s", (rule) => {
    expect(rules).toContain(rule);
  });
});
