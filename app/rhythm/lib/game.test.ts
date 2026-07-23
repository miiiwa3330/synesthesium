import { describe, expect, it } from "vitest";
import { ALL_RHYTHMS, createDeck, NAME_PATTERN } from "./game";

describe("ALL_RHYTHMS / NAME_PATTERN", () => {
  it("defines 8 distinct rhythm patterns", () => {
    expect(ALL_RHYTHMS).toHaveLength(8);
    const names = new Set(ALL_RHYTHMS.map((r) => r.name));
    expect(names.size).toBe(8);
  });

  it("maps every rhythm name to its pattern", () => {
    for (const rhythm of ALL_RHYTHMS) {
      expect(NAME_PATTERN[rhythm.name]).toEqual(rhythm.pattern);
    }
  });
});

describe("createDeck", () => {
  it("creates pairsPerNote*2 copies of each name", () => {
    const names = ["a", "b", "c"];
    const deck = createDeck(names, 2);

    expect(deck).toHaveLength(names.length * 2 * 2);
    for (const name of names) {
      expect(deck.filter((n) => n === name)).toHaveLength(4);
    }
  });

  it("creates a deck matching the real rhythm set for multiplier=1 (8 pairs)", () => {
    const names = ALL_RHYTHMS.map((r) => r.name);
    const deck = createDeck(names, 1);
    expect(deck).toHaveLength(16);
    expect(new Set(deck).size).toBe(8);
  });
});
