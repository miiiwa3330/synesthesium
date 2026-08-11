import { describe, expect, it } from "vitest";
import {
  ALL_RHYTHMS,
  createDeck,
  MAX_PAIR_COUNT,
  NAME_PATTERN,
  pickRandomRhythms,
  RHYTHM_COUNT,
} from "./game";

describe("ALL_RHYTHMS / NAME_PATTERN", () => {
  it("defines RHYTHM_COUNT distinct rhythm patterns", () => {
    expect(ALL_RHYTHMS).toHaveLength(RHYTHM_COUNT);
    const names = new Set(ALL_RHYTHMS.map((r) => r.name));
    expect(names.size).toBe(RHYTHM_COUNT);
  });

  it("never repeats the same onset pattern", () => {
    const signatures = new Set(ALL_RHYTHMS.map((r) => r.steps.join(",")));
    expect(signatures.size).toBe(ALL_RHYTHMS.length);
  });

  it("always starts on the downbeat and stays inside the bar", () => {
    for (const rhythm of ALL_RHYTHMS) {
      expect(rhythm.steps[0]).toBe(0);
      expect(rhythm.steps.length).toBeGreaterThanOrEqual(3);
      expect(Math.max(...rhythm.steps)).toBeLessThan(8);
    }
  });

  it("maps every rhythm name to its pattern", () => {
    for (const rhythm of ALL_RHYTHMS) {
      expect(NAME_PATTERN[rhythm.name]).toEqual(rhythm.pattern);
    }
  });

  it("exposes a pair-count ceiling that matches the stored rhythms", () => {
    expect(MAX_PAIR_COUNT).toBe(ALL_RHYTHMS.length);
  });
});

describe("pickRandomRhythms", () => {
  it("picks the requested number of distinct rhythms", () => {
    const picked = pickRandomRhythms(12);
    expect(picked).toHaveLength(12);
    expect(new Set(picked.map((r) => r.name)).size).toBe(12);
  });

  it("never returns more than the stored rhythms", () => {
    expect(pickRandomRhythms(999)).toHaveLength(ALL_RHYTHMS.length);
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

  it("creates one pair per rhythm for multiplier=1", () => {
    const names = pickRandomRhythms(8).map((r) => r.name);
    const deck = createDeck(names, 1);
    expect(deck).toHaveLength(16);
    expect(new Set(deck).size).toBe(8);
  });
});
