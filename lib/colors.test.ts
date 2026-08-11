import { describe, expect, it } from "vitest";
import {
  buildColorCards,
  COLOR_FAMILIES,
  hslToHex,
  MAX_PAIR_COUNT,
} from "./colors";

describe("hslToHex", () => {
  it("converts to a 6-digit hex color", () => {
    expect(hslToHex(0, 100, 50)).toBe("#ff0000");
    expect(hslToHex(120, 100, 50)).toBe("#00ff00");
    expect(hslToHex(240, 100, 50)).toBe("#0000ff");
    expect(hslToHex(0, 0, 100)).toBe("#ffffff");
  });
});

describe("buildColorCards", () => {
  it("returns exactly the requested number of card types", () => {
    for (const count of [1, 7, 8, 23, MAX_PAIR_COUNT]) {
      expect(buildColorCards(["blue"], count)).toHaveLength(count);
      expect(buildColorCards(["blue", "red", "green"], count)).toHaveLength(count);
    }
  });

  it("spreads the requested count evenly across the selected families", () => {
    const cards = buildColorCards(["blue", "red", "green"], 10);
    const perFamily = ["blue", "red", "green"].map(
      (id) => cards.filter((c) => c.id.startsWith(`${id}-`)).length
    );
    expect(perFamily.sort()).toEqual([3, 3, 4]);
  });

  it("never produces two cards that share an id or a color", () => {
    // 同じ色が2種類あると、正解でないペアが「同じ色」に見えてしまう
    for (const familyIds of [["blue"], ["blue", "green"], COLOR_FAMILIES.map((f) => f.id)]) {
      const cards = buildColorCards(familyIds, MAX_PAIR_COUNT);
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
      expect(new Set(cards.map((c) => c.hex)).size).toBe(cards.length);
    }
  });

  it("returns an empty deck when nothing is selectable", () => {
    expect(buildColorCards([], 8)).toEqual([]);
    expect(buildColorCards(["blue"], 0)).toEqual([]);
  });
});
