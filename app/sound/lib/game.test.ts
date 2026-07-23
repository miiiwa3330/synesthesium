import { describe, expect, it } from "vitest";
import { buildAllNotes, createDeck, GameConstants } from "./game";

describe("buildAllNotes", () => {
  it("builds 3 octaves x 12 semitones = 36 unique notes", () => {
    const notes = buildAllNotes();
    expect(notes).toHaveLength(GameConstants.MAX_OCTAVES * 12);
    const names = new Set(notes.map((n) => n.name));
    expect(names.size).toBe(notes.length);
  });

  it("doubles the frequency each octave for the same base note", () => {
    const notes = buildAllNotes();
    const doC = notes.filter((n) => n.label === "ド");
    expect(doC).toHaveLength(GameConstants.MAX_OCTAVES);
    expect(doC[1].freq).toBeCloseTo(doC[0].freq * 2, 5);
    expect(doC[2].freq).toBeCloseTo(doC[0].freq * 4, 5);
  });

  it("marks exactly 5 of every 12 notes per octave as black keys", () => {
    const notes = buildAllNotes();
    const firstOctave = notes.slice(0, 12);
    expect(firstOctave.filter((n) => n.black)).toHaveLength(5);
  });
});

describe("createDeck (sound)", () => {
  it("creates pairsPerNote*2 copies of each note name", () => {
    const deck = createDeck(["ド", "レ", "ミ"], 3);
    expect(deck).toHaveLength(3 * 3 * 2);
    expect(deck.filter((n) => n === "ド")).toHaveLength(6);
  });
});
