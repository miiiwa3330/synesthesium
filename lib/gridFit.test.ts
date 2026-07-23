import { describe, expect, it } from "vitest";
import { computeGridFit } from "./gridFit";

describe("computeGridFit", () => {
  it("fits 16 cards within the container without overflowing width or height", () => {
    const { columns, cardWidth, cardHeight } = computeGridFit(16, 1000, 600, { gap: 10 });
    const rows = Math.ceil(16 / columns);
    const totalWidth = columns * cardWidth + (columns - 1) * 10;
    const totalHeight = rows * cardHeight + (rows - 1) * 10;

    expect(totalWidth).toBeLessThanOrEqual(1000 + 0.01);
    expect(totalHeight).toBeLessThanOrEqual(600 + 0.01);
  });

  it("keeps the 3:4 aspect ratio", () => {
    const { cardWidth, cardHeight } = computeGridFit(16, 1000, 600, { gap: 10 });
    expect(cardWidth / cardHeight).toBeCloseTo(3 / 4, 5);
  });

  it("prefers more columns (smaller rows) when the container is very wide and short", () => {
    const wide = computeGridFit(16, 2000, 300, { gap: 10 });
    // 縦幅が狭いので、行数を減らす（列数を増やす）方向に寄るはず
    expect(wide.columns).toBeGreaterThanOrEqual(8);
  });

  it("prefers fewer columns (more rows) when the container is narrow and tall", () => {
    const tall = computeGridFit(16, 300, 2000, { gap: 10 });
    expect(tall.columns).toBeLessThanOrEqual(4);
  });

  it("produces a larger card size for fewer cards in the same space", () => {
    const few = computeGridFit(4, 1000, 600, { gap: 10 });
    const many = computeGridFit(64, 1000, 600, { gap: 10 });
    expect(few.cardWidth).toBeGreaterThan(many.cardWidth);
  });

  it("falls back to a sane default when the container has no size yet", () => {
    const result = computeGridFit(16, 0, 0);
    expect(result.cardWidth).toBeGreaterThan(0);
    expect(result.cardHeight).toBeGreaterThan(0);
  });

  it("handles a single card", () => {
    const result = computeGridFit(1, 800, 500, { gap: 10 });
    expect(result.columns).toBe(1);
    expect(result.cardWidth).toBeGreaterThan(0);
  });
});
