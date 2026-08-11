# 野菜神経衰弱（`/vegetable`）

## 概要

野菜の画像カードを使った、最もオーソドックスなルールの神経衰弱。26種類の野菜の中からカードの種類数（組数）を1〜26の範囲で自由に決めてめくり、同じ野菜の画像ペアを揃える。

## 遊び方

1. メニュー画面の「− 値 ＋」で「カードの種類数」を1〜26の間で決め、「ゲームスタート」を押すとゲーム開始。選んだ種類数ぶん、`lib/vegetables.ts` の26種類からランダムに抽出される。
2. 裏向きのカードを2枚めくる。
3. 同じ野菜なら揃ったまま表向きで固定。違う野菜なら1秒後に自動で裏に戻る。
4. 選んだ組数すべて揃えるとクリア。クリアタイムが表示され、「もう一度」で同じ組み合わせのまま新しくシャッフルして再挑戦できる（種類の抽選はメニューに戻って再度スタートするまで固定）。
5. 「やめる」でトップページに戻る。

## カードペア（現状のデータ）

データソース: `lib/vegetables.ts`。画像は `public/images/vegetable/` 配下。

| id | 画像ファイル | 表示名 |
|---|---|---|
| hourensou | hourennsou.webp | ほうれん草 |
| keru | keru.webp | ケール |
| komatuna | komatuna.webp | 小松菜 |
| mituba | mituba.webp | 三つ葉 |
| moroheiya | moroheiya.webp | モロヘイヤ |
| paseri | paseri.webp | パセリ |
| shungiku | shungiku.webp | 春菊 |
| tingensai | tingensai.webp | チンゲン菜 |
| burokkori | burokkori-.webp | ブロッコリー |
| aonegi | aonegi.webp | 青ねぎ |
| kairan | kairan.webp | カイラン |
| karasina | karasina.webp | からし菜 |
| kushinsai | kushinsai.webp | 空心菜 |
| mizuna | mizuna.webp | 水菜 |
| nanohana | nanohana.webp | 菜の花 |
| nira | nira.webp | にら |
| pakuchi | pakuti-.webp | パクチー |
| putiberu | putibe-ru.webp | プチベール |
| rukkora | rukkora.webp | ルッコラ |
| serori | serori.webp | セロリ |
| shouga | shouga.webp | しょうが |
| suisutyado | suisutya-do.webp | スイスチャード |
| tasai | ta-sai.webp | ターサイ |
| takana | takana.webp | 高菜 |
| turumurasaki | turumurasaki.webp | つるむらさき |
| itarianpaseri | itariannpaseri.webp | イタリアンパセリ |

もともとは緑黄色野菜・葉物野菜8種類だったが、17種類の葉物・香味野菜を追加して25種類に拡張し、その後「葉ねぎ」を「青ねぎ」に差し替え・「イタリアンパセリ」を追加して26種類とした。画像は全て背景を透過処理したwebp形式に統一している。

## 現在の実装

- ページ: `app/vegetable/page.tsx`
- コンポーネント: `app/vegetable/components/VegetableMemoryGame.tsx`（メニュー⇔ゲーム画面の切り替えのみを担当し、実体は `GameBoard` に委譲）
- UI: `components/GameBoard.tsx`（トランプ風の四角いカード） + `components/Card.tsx`
- 状態管理: `lib/useMemoryMatch.ts`（一致は即座に確定、不一致は1秒後に裏返る `matchDelayMs: 0` / `flipDelayMs: 1000`）
- カードサイズ: `lib/gridFit.ts` により、画面サイズと選択した枚数に応じて列数・カードサイズが自動調整される（スクロール無し）
- 種類数選択: メニュー画面の `components/CountStepper.tsx`（「− 値 ＋」の汎用ステッパー）で `MIN_PAIR_COUNT`〜`MAX_PAIR_COUNT`（`lib/vegetables.ts`）の範囲を選び、`shuffle()` で全種類からランダムに抽出して `GameBoard` に渡す。`MAX_PAIR_COUNT` は `VEGETABLES.length` に連動するため、野菜を追加すれば上限が自動で広がる
- OGP画像: `app/vegetable/opengraph-image.tsx`

## ブラッシュアップメモ

- 26種類は識別が難しいものも混ざる可能性がある（似た葉物が多い）。カードの種類数は選べるようになったが、選ばれる野菜の組み合わせ自体（似た葉物同士が偏って選ばれる等）までは調整していない
- （ここに追記していく）
