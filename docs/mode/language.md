# 言語神経衰弱（`/language`）

## 概要

日本語の単語カードと、対応する英単語カードのペアを揃える神経衰弱……という設計意図だが、**現状の実装は壊れている（後述）**。8種類×2枚＝16枚。「りんご」と「Apple」のように、同じ意味を表す日英ペアを見つけることを意図している。

## 遊び方（意図されている仕様）

1. メニュー画面で「ゲームスタート」を押すとゲーム開始。
2. 裏向きのカードを2枚めくる。
3. 対応する日英ペア（同じid）なら揃ったまま表向きで固定。違えば1秒後に自動で裏に戻る。
4. 8組すべて揃えるとクリア。「もう一度」で再挑戦できる。

選択肢や難易度設定は無く、常に8組16枚固定。

## ⚠️ 既知の不具合（現状は遊べない）

カードをめくってもカードの中身が一切表示されない（裏面と全く同じ「?」のまま）。実際に `/language` を操作して確認済み。

原因: `lib/languages.ts` の `LanguagePair` は `{ id, ja, en }` という独自の形をしているが、`components/Card.tsx` は `CardData` の `file`（画像） / `hex`（色） / `text`（テキスト） / `name`（揃った時の補助表示）のいずれかしか描画しない。`ja` / `en` はどのフィールドにも該当しないため、`Card` は何も描画せず、`aria-label` も常に汎用の「カード」になる。

さらに、`GameBoard.buildDeck()` は1つの定義オブジェクトをそのまま複製して2枚のカードを作る仕組み（`{ ...def }` を2回push）なので、そもそも「片方は日本語を見せ、もう片方は英語を見せる」という非対称なペアには対応していない。仮に `text` フィールドを足しても、2枚とも同じ文字列になってしまい「日本語⇄英語を当てる」ゲームにはならない。

このモードだけ `git log -- lib/languages.ts components/Card.tsx` を見ても、8ゲーム統合時（`d3a0161`）から一度も修正されておらず、リニューアル時点から機能していなかったと見られる。

修正するには最低限、以下のいずれかが必要:
- `GameBoard` の `initialDeck` プロップ（`cardDefinitions` と違い、16枚分の個別カード定義をそのまま渡せる）を使い、`LanguageMemoryGame.tsx` 側で `LANGUAGES` から `{ id, text: ja }` と `{ id, text: en }` のペアを16枚分組み立てて渡す
- または `Card.tsx` 側に `ja`/`en` を意識した表示ロジックを追加する

どちらの形にするか（例: 常に日→英で揃えるのか、ランダムにどちらの言語がめくれるかは決めないのか等）は実装前にブラッシュアップで決める。

## カードペア（現状のデータ）

データソース: `lib/languages.ts`

| id | 日本語 | English |
|---|---|---|
| apple | りんご | Apple |
| dog | いぬ | Dog |
| cat | ねこ | Cat |
| book | ほん | Book |
| sun | たいよう | Sun |
| moon | つき | Moon |
| water | みず | Water |
| fire | ひ | Fire |

## 現在の実装

- ページ: `app/language/page.tsx`
- コンポーネント: `app/language/components/LanguageMemoryGame.tsx`（実体は `GameBoard` に委譲、`cardDefinitions={LANGUAGES}` をそのまま渡しているだけ）
- UI: `components/GameBoard.tsx`（カード型） + `components/Card.tsx`
- 状態管理: `lib/useMemoryMatch.ts`（`matchDelayMs: 0` / `flipDelayMs: 1000`）。マッチ判定自体（`id`基準）は正しく動くが、見た目に何も出ないため実質プレイ不可
- テーマ: `theme="language"`（`app/globals.css` の `.theme-language`、茶〜クリーム基調）
- OGP画像: `app/language/opengraph-image.tsx`

## ブラッシュアップメモ

- 上記の不具合修正とセットで、カード表示のルール（日本語⇄英語の見せ方、フォントサイズなど長い単語への対応）を検討する
- （ここに追記していく）
