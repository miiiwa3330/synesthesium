// シャボン玉（Rhythm/Sound）のランダム配置。
// 以前は app/rhythm/lib/game.ts と app/sound/lib/game.ts に
// 全く同じ実装が2重に存在していたため、共通化した。
export interface BubbleLayout {
  width: number;
  height: number;
  diameter: number;
  positions: { x: number; y: number }[]; // 各バブルの中心座標(px)
}

export function computeBubbleLayout(
  count: number,
  viewportW: number,
  viewportH: number
): BubbleLayout {
  const width = Math.min(viewportW * 0.9, 1040);
  const height = Math.max(360, Math.min(viewportH * 0.62, 720));

  // 枚数に応じてバブル径を決定（多いほど小さく）
  const packing = count > 40 ? 0.32 : 0.4;
  let diameter = Math.sqrt((packing * width * height) / count);
  diameter = Math.max(34, Math.min(diameter, 96));

  const positions: { x: number; y: number }[] = [];
  const minDist = diameter * 0.98;
  const r = diameter / 2;

  for (let i = 0; i < count; i++) {
    let placed = false;
    for (let attempt = 0; attempt < 500 && !placed; attempt++) {
      const x = r + Math.random() * (width - diameter);
      const y = r + Math.random() * (height - diameter);
      if (positions.every((p) => Math.hypot(p.x - x, p.y - y) >= minDist)) {
        positions.push({ x, y });
        placed = true;
      }
    }
    // 配置できなければ多少の重なりを許容
    if (!placed) {
      positions.push({
        x: r + Math.random() * (width - diameter),
        y: r + Math.random() * (height - diameter),
      });
    }
  }

  return { width, height, diameter, positions };
}
