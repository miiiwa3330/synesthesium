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
  // 余白を上下左右で揃えるために許容する、最大カードサイズからの
  // 縮小率（0〜1）。例えば0.92なら「均等な余白にできるならそうするが、
  // それによってカードが最大サイズの92%未満まで縮むなら諦めて
  // カードサイズを優先する」という意味。
  symmetryTolerance?: number;
}

// 与えられた表示領域 (containerWidth x containerHeight) の中に、
// aspectRatio を保った card を count 枚、スクロールなしで収まるように
// 敷き詰めるための列数とカードサイズを求める。
//
// 単純に「幅か高さ、厳しい方にぴったり合わせて最大化する」列数を選ぶと、
// 余った方の軸（例えば縦に余裕がある画面なら上下）に余白が偏って残り、
// 上下左右の余白が不揃いに見えてしまう。そのため列数ごとに、
// 「上下左右の余白が均等になるカード幅」も幾何的に解いておき
// （2*margin + n*cardSize + (n-1)*gap = container を縦横それぞれに
// 立てた連立方程式をcardWidthについて解いたもの）、
// 「カードが最大になる列数」と「余白が均等になる列数」の両方を求める。
//
// 余白を揃えるために必要な縮小が symmetryTolerance の範囲内なら
// 均等な余白の解を採用するが、コンテナの縦横比とカードの枚数次第では
// 均等化に大きな縮小が必要になることがある（例: 横長画面に少数の
// カードを並べる場合）。その場合は見た目の面積を優先し、
// 素直に最大サイズ（余白は多少不揃いになりうる）を採用する。
export function computeGridFit(
  count: number,
  containerWidth: number,
  containerHeight: number,
  options: GridFitOptions = {}
): GridFitResult {
  const gap = options.gap ?? 12;
  const aspectRatio = options.aspectRatio ?? 3 / 4;
  const minCardWidth = options.minCardWidth ?? 36;
  const symmetryTolerance = options.symmetryTolerance ?? 0.9;
  const fallbackHeight = minCardWidth / aspectRatio;

  if (count <= 0 || containerWidth <= 0 || containerHeight <= 0) {
    return { columns: 1, cardWidth: minCardWidth, cardHeight: fallbackHeight };
  }

  let bestRaw: GridFitResult = { columns: 1, cardWidth: 0, cardHeight: 0 };
  let bestSymmetric: GridFitResult | null = null;

  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);

    const widthFromColumns = (containerWidth - gap * (columns - 1)) / columns;
    const heightFromRows = (containerHeight - gap * (rows - 1)) / rows;
    if (widthFromColumns <= 0 || heightFromRows <= 0) continue;

    // 横幅制約・縦幅制約のうち、より厳しい方（小さい方）＝はみ出さない最大値
    const maxCardWidth = Math.min(widthFromColumns, heightFromRows * aspectRatio);
    if (maxCardWidth > bestRaw.cardWidth) {
      bestRaw = { columns, cardWidth: maxCardWidth, cardHeight: maxCardWidth / aspectRatio };
    }

    // この列数のまま、上下左右の余白を揃えられるカード幅を求める
    const denom = columns - rows / aspectRatio;
    if (Math.abs(denom) <= 1e-6) continue;

    const symmetricCardWidth =
      (containerWidth - containerHeight + gap * (rows - columns)) / denom;
    if (symmetricCardWidth <= 0 || symmetricCardWidth > maxCardWidth + 1e-6) continue;

    const margin =
      (containerWidth - columns * symmetricCardWidth - gap * (columns - 1)) / 2;
    if (margin < -1e-6) continue;

    if (!bestSymmetric || symmetricCardWidth > bestSymmetric.cardWidth) {
      bestSymmetric = {
        columns,
        cardWidth: symmetricCardWidth,
        cardHeight: symmetricCardWidth / aspectRatio,
      };
    }
  }

  if (bestRaw.cardWidth <= 0) {
    return { columns: 1, cardWidth: minCardWidth, cardHeight: fallbackHeight };
  }

  // 均等な余白の解が、最大サイズから見て許容範囲の縮小で得られるなら
  // そちらを優先する。縮小が大きすぎる場合はカードサイズを優先する。
  if (bestSymmetric && bestSymmetric.cardWidth >= bestRaw.cardWidth * symmetryTolerance) {
    return bestSymmetric;
  }

  return bestRaw;
}
