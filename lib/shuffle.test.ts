import { describe, expect, it, vi } from "vitest";
import { shuffle } from "./shuffle";

describe("shuffle", () => {
  it("returns a permutation of the input (same elements, same length)", () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).toHaveLength(input.length);
    expect([...result].sort()).toEqual([...input].sort());
  });

  it("does not mutate the input array", () => {
    const input = [1, 2, 3];
    const original = [...input];
    shuffle(input);
    expect(input).toEqual(original);
  });

  it("follows Fisher-Yates using Math.random (deterministic given a fixed sequence)", () => {
    const randomValues = [0.9, 0.1, 0.5, 0.0];
    let i = 0;
    vi.spyOn(Math, "random").mockImplementation(() => randomValues[i++]);

    const result = shuffle([1, 2, 3, 4, 5]);

    vi.restoreAllMocks();
    expect(result).toEqual([3, 4, 2, 1, 5]);
  });
});
