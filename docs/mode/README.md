# ゲームモード ドキュメント

`app/` 配下にある7つの神経衰弱モードそれぞれについて、現状の仕様（ルール・データ・実装・テーマ）を1ファイルにまとめたものです。

これから各モードの内容をブラッシュアップ（ルール変更、データ追加、演出変更など）し、そのうえで実装に反映していくための作業ドキュメントとして使います。まずは現状の実装内容を正典として書き出してあるので、変更を検討する際はここを更新してから実装に着手してください。

## モード一覧

| ファイル | ルート | 概要 |
|---|---|---|
| [vegetable.md](vegetable.md) | `/vegetable` | 野菜画像のペアを揃える |
| [sound.md](sound.md) | `/sound` | ピアノの音階を聴き分けてペアを揃える |
| [color.md](color.md) | `/color` | 似た色のペアを見分ける |
| [language.md](language.md) ⚠️ | `/language` | 日本語と英語の単語ペアを揃える（**現状は不具合で遊べない**） |
| [morse.md](morse.md) ⚠️ | `/morse` | ひらがなとモールス信号のペアを揃える（**現状は不具合で遊べない**） |
| [rhythm.md](rhythm.md) | `/rhythm` | 打楽器のリズムパターンを聴き分けてペアを揃える |
| [knowledge.md](knowledge.md) ⚠️ | `/knowledge` | 雑学の問題と答えのペアを揃える（**現状は不具合で遊べない**） |

> ⚠️ **既知の不具合**: `language` / `morse` / `knowledge` の3モードは、カードをめくっても中身が一切表示されない状態になっている（実機確認済み）。カードデータ（`ja`/`en`、`char`/`morse`、`question`/`answer`）が `components/Card.tsx` の描画ロジックが理解できる形（`file`/`hex`/`text`/`name`）になっておらず、かつ「1組の中で違う内容を見せる」非対称ペアに`GameBoard`の標準的な組み立て方（`cardDefinitions`）が対応していないことが原因。8ゲーム統合時（コミット `d3a0161`）から一度も直っていない、実装当初からの不具合と見られる。詳細と修正方針は各ファイルの「既知の不具合」節を参照。

## 全モード共通の仕組み

- 7モードすべてが共通コンポーネント `components/GameBoard.tsx` + `components/Card.tsx`（トランプ風の四角いカードをめくる汎用UI）の上に実装されている。カードの見た目・グリッドレイアウトは全モードで統一されている。
  - `vegetable` / `color` / `language` / `morse` / `knowledge` は固定の `cardDefinitions`（`lib/*.ts`）をそのまま渡す
  - `sound` / `rhythm` は「開始」時に選択内容（音・組数）から `initialDeck` を組み立てて渡し、`revealOnFlip={false}` を指定してめくった瞬間には中身を見せない（音を聴いて当てるゲーム性を維持するため）
- 「2枚めくる→判定→揃った数を数える→クリア検知」という神経衰弱のコアロジックは、`lib/useMemoryMatch.ts` に共通化されており、`GameBoard` が内部で利用している（各モードのコンポーネントから直接呼ぶ必要はない）
- ゲーム中はスクロールしない設計。`lib/gridFit.ts` が表示領域の実測サイズ・カード枚数から、はみ出さない最大サイズの列数・カードサイズを計算し、`GameBoard.tsx` が `ResizeObserver` で画面サイズの変化にも追従する。上下左右の余白は「揃えるコストが小さい場合」だけ均等化し（`symmetryTolerance`、既定0.9）、コストが大きい場合はカードサイズを優先する（PCの横長画面で余白を揃えようとするとカードが小さくなりすぎるため）
- カードのデザインはトランプ風（`components/Card.module.css`）。裏面は赤いダイヤ格子柄+白枠、表面は白いカードフェイス。全モード共通の見た目で、`GameBoard` の `theme` prop（`globals.css` の `.theme-*`）は現状カードの配色には使われていない未使用のdead CSS
- ゲーム中のヘッダー（スコア・タイマー・最初から・やめるボタン）は `components/GameHeader.tsx`。「最初から」は現在のラウンドを同じ設定のまま再シャッフルする（`GameBoard`の`initGame`をそのまま呼ぶ）。中身の横幅は `components/Header.module.css` の `.inner`（ホーム画面のヘッダー）と同じ `max-width: 1600px` / `padding` に揃えてある
- 各モードのメタデータ（表示名・SEO説明文）は `lib/gameMeta.ts` に集約されている。ルール文言はまだ各モードの実装内で個別に持っている（`description` プロパティやメニュー画面の紹介文）
