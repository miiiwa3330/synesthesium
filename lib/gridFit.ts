export interface GridFitResult {
  columns: number;
  cardWidth: number;
  cardHeight: number;
}

export interface GridFitOptions {
  gap?: number;
  // カードの 幅:高さ 比（Card.module.css の aspect-ratio と揃える）
  aspectRatio?: number;
  minCardWidth?: number;
}

// 与えられた表示領域 (containerWidth x containerHeight) の中に、
// aspectRatio を保った card を count 枚、スクロールなしで収まる
// 最大サイズで敷き詰めるための列数とカードサイズを求める。
// 列数を1〜countまで総当たりし、各列数での「幅から決まるカード幅」と
// 「行数から決まるカード幅」の小さい方（＝はみ出さない方）を比較して、
// 結果が最大になる列数を採用する。
export function computeGridFit(
  count: number,
  containerWidth: number,
  containerHeight: number,
  options: GridFitOptions = {}
): GridFitResult {
  const gap = options.gap ?? 12;
  const aspectRatio = options.aspectRatio ?? 3 / 4;
  const minCardWidth = options.minCardWidth ?? 36;
  const fallbackHeight = minCardWidth / aspectRatio;

  if (count <= 0 || containerWidth <= 0 || containerHeight <= 0) {
    return { columns: 1, cardWidth: minCardWidth, cardHeight: fallbackHeight };
  }

  let best: GridFitResult = { columns: 1, cardWidth: 0, cardHeight: 0 };

  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);

    const widthFromColumns = (containerWidth - gap * (columns - 1)) / columns;
    const heightFromRows = (containerHeight - gap * (rows - 1)) / rows;
    if (widthFromColumns <= 0 || heightFromRows <= 0) continue;

    // 横幅制約・縦幅制約のうち、より厳しい方（小さい方）を採用する
    const cardWidth = Math.min(widthFromColumns, heightFromRows * aspectRatio);

    if (cardWidth > best.cardWidth) {
      best = { columns, cardWidth, cardHeight: cardWidth / aspectRatio };
    }
  }

  if (best.cardWidth <= 0) {
    return { columns: best.columns, cardWidth: minCardWidth, cardHeight: fallbackHeight };
  }

  return best;
}
