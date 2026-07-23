import { describe, expect, it } from "vitest";
import { computeBubbleLayout } from "./bubbleLayout";

describe("computeBubbleLayout", () => {
  it("places exactly `count` bubbles", () => {
    const layout = computeBubbleLayout(16, 1200, 800);
    expect(layout.positions).toHaveLength(16);
  });

  it("keeps the diameter within the [34, 96] clamp", () => {
    const small = computeBubbleLayout(4, 1200, 800);
    const large = computeBubbleLayout(64, 1200, 800);
    expect(small.diameter).toBeGreaterThanOrEqual(34);
    expect(small.diameter).toBeLessThanOrEqual(96);
    expect(large.diameter).toBeGreaterThanOrEqual(34);
    expect(large.diameter).toBeLessThanOrEqual(96);
  });

  it("keeps every bubble center within the canvas bounds", () => {
    const layout = computeBubbleLayout(20, 1200, 800);
    const r = layout.diameter / 2;
    for (const p of layout.positions) {
      expect(p.x).toBeGreaterThanOrEqual(r - 0.001);
      expect(p.x).toBeLessThanOrEqual(layout.width - r + 0.001);
      expect(p.y).toBeGreaterThanOrEqual(r - 0.001);
      expect(p.y).toBeLessThanOrEqual(layout.height - r + 0.001);
    }
  });

  it("avoids overlap between bubbles when there is enough room", () => {
    const layout = computeBubbleLayout(10, 1200, 800);
    const minDist = layout.diameter * 0.98;
    for (let i = 0; i < layout.positions.length; i++) {
      for (let j = i + 1; j < layout.positions.length; j++) {
        const a = layout.positions[i];
        const b = layout.positions[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        expect(dist).toBeGreaterThanOrEqual(minDist - 0.001);
      }
    }
  });
});
