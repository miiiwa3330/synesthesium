import { describe, expect, it } from "vitest";
import { MAX_PAIR_COUNT, MORSE_BY_ID, MORSE_ITEMS } from "./morse";

describe("MORSE_ITEMS", () => {
  it("keeps every id and every displayed character unique", () => {
    expect(new Set(MORSE_ITEMS.map((i) => i.id)).size).toBe(MORSE_ITEMS.length);
    expect(new Set(MORSE_ITEMS.map((i) => i.char)).size).toBe(MORSE_ITEMS.length);
  });

  it("never assigns the same code to two characters", () => {
    // 符号が重複すると「見た目も音も同じなのに揃わないカード」が生まれてしまう
    const codes = MORSE_ITEMS.map((i) => i.morse);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("uses only dots and dashes, at most 5 symbols long", () => {
    for (const item of MORSE_ITEMS) {
      expect(item.morse).toMatch(/^[.-]{1,5}$/);
    }
  });

  it("covers the 48 kana of the wabun code plus the 10 digits", () => {
    expect(MORSE_ITEMS).toHaveLength(58);
    expect(MORSE_ITEMS.filter((i) => /^[0-9]$/.test(i.char))).toHaveLength(10);
  });

  it("maps every item by id", () => {
    for (const item of MORSE_ITEMS) {
      expect(MORSE_BY_ID[item.id]).toBe(item);
    }
  });

  it("can supply the largest selectable pair count", () => {
    expect(MAX_PAIR_COUNT).toBe(50);
    expect(MORSE_ITEMS.length).toBeGreaterThanOrEqual(MAX_PAIR_COUNT);
  });
});
