# 野菜神経衰弱（`/vegetable`）

## 概要

野菜の画像カードを使った、最もオーソドックスなルールの神経衰弱。8種類×2枚＝16枚のカードをめくり、同じ野菜の画像ペアを揃える。

## 遊び方

1. メニュー画面で「ゲームスタート」を押すとゲーム開始。
2. 裏向きのカードを2枚めくる。
3. 同じ野菜なら揃ったまま表向きで固定。違う野菜なら1秒後に自動で裏に戻る。
4. 8組すべて揃えるとクリア。クリアタイムが表示され、「もう一度」で同じ組み合わせのまま新しくシャッフルして再挑戦できる。
5. 「やめる」でトップページに戻る。

選択肢や難易度設定は無く、常に8組16枚固定。

## カードペア（現状のデータ）

データソース: `lib/vegetables.ts`

| id | 画像ファイル | 表示名 |
|---|---|---|
| hourensou | hourensou.png | ほうれん草 |
| keru | keru.png | ケール |
| komatuna | komatuna.png | 小松菜 |
| mituba | mituba.png | 三つ葉 |
| moroheiya | moroheiya.png | モロヘイヤ |
| paseri | paseri.png | パセリ |
| shungiku | shungiku.png | 春菊 |
| tingensai | tingensai.png | チンゲン菜 |

8種類すべて緑黄色野菜・葉物野菜で統一されている（見た目が似ている野菜を集めて多少の識別難易度を持たせている）。

## 現在の実装

- ページ: `app/vegetable/page.tsx`
- コンポーネント: `app/vegetable/components/VegetableMemoryGame.tsx`（メニュー⇔ゲーム画面の切り替えのみを担当し、実体は `GameBoard` に委譲）
- UI: `components/GameBoard.tsx`（カード型） + `components/Card.tsx`
- 状態管理: `lib/useMemoryMatch.ts`（一致は即座に確定、不一致は1秒後に裏返る `matchDelayMs: 0` / `flipDelayMs: 1000`）
- テーマ: `theme="vegetable"`（`app/globals.css` の `.theme-vegetable`、緑基調）
- OGP画像: `app/vegetable/opengraph-image.tsx`

## ブラッシュアップメモ

（ここに検討事項を追記していく）
