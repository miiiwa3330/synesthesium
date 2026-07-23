# 知識神経衰弱（`/knowledge`）

## 概要

雑学の問題文カードと、対応する答えカードのペアを揃える神経衰弱……という設計意図だが、**現状の実装は壊れている（後述、`/language` `/morse` と同根の不具合）**。8種類×2枚＝16枚。

## 遊び方（意図されている仕様）

1. メニュー画面で「ゲームスタート」を押すとゲーム開始。
2. 裏向きのカードを2枚めくる。
3. 対応する問題⇄答えのペア（同じid）なら揃ったまま表向きで固定。違えば1秒後に自動で裏に戻る。
4. 8組すべて揃えるとクリア。「もう一度」で再挑戦できる。

選択肢や難易度設定は無く、常に8組16枚固定。テーマは焦げ茶〜金基調。

## ⚠️ 既知の不具合（現状は遊べない）

`/language` `/morse` と全く同じ原因で、カードをめくっても中身が表示されない。

`lib/knowledge.ts` の `KnowledgePair` は `{ id, question, answer }` という独自の形をしているが、`components/Card.tsx` が描画するのは `file` / `hex` / `text` / `name` のいずれかのみ。`question` / `answer` はどれにも該当せず、何も描画されない（`aria-label` も常に「カード」）。

`GameBoard.buildDeck()` が定義オブジェクトを複製して2枚を作る仕組みである点、「片方は問題文、もう片方は答え」という非対称ペアに対応するには `initialDeck` を使った組み立てが必要な点も同様。修正方針は `docs/mode/language.md` を参照。

問題文・答えとも文字数がバラバラ（「元素記号「H」」〜「世界最大の哺乳類」等）で、カード内テキストの折り返し・文字サイズ調整の検討も必要になりそう。

## カードペア（現状のデータ）

データソース: `lib/knowledge.ts`

| id | 問題 | 答え |
|---|---|---|
| k1 | 日本で一番高い山 | 富士山 |
| k2 | 世界で一番長い川 | ナイル川 |
| k3 | 光の三原色 | 赤・緑・青 |
| k4 | 元素記号「H」 | 水素 |
| k5 | 太陽系で一番大きい惑星 | 木星 |
| k6 | 円周率の始まり | 3.14159... |
| k7 | 夏目漱石のデビュー作 | 吾輩は猫である |
| k8 | 世界最大の哺乳類 | シロナガスクジラ |

## 現在の実装

- ページ: `app/knowledge/page.tsx`
- コンポーネント: `app/knowledge/components/KnowledgeMemoryGame.tsx`（実体は `GameBoard` に委譲、`cardDefinitions={KNOWLEDGE}` をそのまま渡しているだけ）
- UI: `components/GameBoard.tsx`（カード型） + `components/Card.tsx`
- 状態管理: `lib/useMemoryMatch.ts`（`matchDelayMs: 0` / `flipDelayMs: 1000`）。マッチ判定自体（`id`基準）は正しく動くが、見た目に何も出ないため実質プレイ不可
- テーマ: `theme="knowledge"`（`app/globals.css` の `.theme-knowledge`、焦げ茶〜金）
- OGP画像: `app/knowledge/opengraph-image.tsx`

## ブラッシュアップメモ

- 上記の不具合修正とセットで、長い問題文カードのレイアウト（文字サイズ、折り返し）を検討する
- ジャンルを増やす/絞る、難易度別に分けるなどのアイデアがあれば追記
- （ここに追記していく）
