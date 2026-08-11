import { describe, expect, it } from "vitest";
import { LanguageCode, LANGUAGES, MAX_PAIR_COUNT, WORDS } from "./languages";

const CODES = LANGUAGES.map((l) => l.code);

describe("LANGUAGES", () => {
  it("offers Japanese plus 5 major languages", () => {
    expect(LANGUAGES).toHaveLength(6);
    expect(CODES).toContain("ja");
    expect(new Set(CODES).size).toBe(LANGUAGES.length);
  });
});

describe("WORDS", () => {
  it("has a unique id and a translation in every language for each entry", () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    for (const word of WORDS) {
      for (const code of CODES) {
        expect(word[code as LanguageCode]).toBeTruthy();
      }
    }
  });

  it("can supply the largest selectable pair count", () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(MAX_PAIR_COUNT);
  });

  it("never spells a word the same way in two languages", () => {
    // 同じ綴りだと、2枚のカードが見分けられないまま並んでしまう
    for (const word of WORDS) {
      const spellings = CODES.map((code) => word[code as LanguageCode]);
      expect(new Set(spellings).size).toBe(spellings.length);
    }
  });

  it("never reuses the same spelling for two different meanings in one language", () => {
    for (const code of CODES) {
      const spellings = WORDS.map((w) => w[code as LanguageCode]);
      expect(new Set(spellings).size).toBe(spellings.length);
    }
  });
});
