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

  it("balances margins on all four sides when doing so costs little card size", () => {
    // 実機のスマホ相当（枚数・画面比のバランスが良く、均等化の
    // コストが小さいケース）: 均等な余白の解が採用されるはず
    const { columns, cardWidth, cardHeight } = computeGridFit(50, 390, 717, { gap: 10 });
    const rows = Math.ceil(50 / columns);
    const marginX = (390 - (columns * cardWidth + (columns - 1) * 10)) / 2;
    const marginY = (717 - (rows * cardHeight + (rows - 1) * 10)) / 2;

    expect(marginX).toBeGreaterThanOrEqual(-0.01);
    expect(marginY).toBeGreaterThanOrEqual(-0.01);
    expect(Math.abs(marginX - marginY)).toBeLessThan(1);
  });

  it("prioritizes card size over near-symmetry when equalizing margins would shrink cards a lot", () => {
    // 縦に大きく余裕がある横長コンテナ + 少数のカード: 余白を完全に
    // 揃えようとすると大幅にカードが縮む（PCで「カードが小さい」と
    // 感じられた原因）。この場合はサイズを優先し、素朴な最大化に近い
    // 結果を返すべき
    const symmetryForced = computeGridFit(16, 390, 700, {
      gap: 10,
      symmetryTolerance: 0, // どれだけ縮んでも均等な解があれば必ず採用する
    });
    const sizePrioritized = computeGridFit(16, 390, 700, { gap: 10 });

    expect(sizePrioritized.cardWidth).toBeGreaterThan(symmetryForced.cardWidth * 1.2);
  });

  it("still fits within the container even when prioritizing size over symmetry", () => {
    const { columns, cardWidth, cardHeight } = computeGridFit(16, 390, 700, { gap: 10 });
    const rows = Math.ceil(16 / columns);
    const totalWidth = columns * cardWidth + (columns - 1) * 10;
    const totalHeight = rows * cardHeight + (rows - 1) * 10;

    expect(totalWidth).toBeLessThanOrEqual(390 + 0.01);
    expect(totalHeight).toBeLessThanOrEqual(700 + 0.01);
  });
});
