# Memory Card Game (統合ポータル)

7種類のテーマを持つ神経衰弱（メモリーカードゲーム）を1つのNext.jsプロジェクトに統合したポータルサイトです。
インストール不要・登録不要で、ブラウザから無料で遊べます。

## 収録ゲーム一覧

1. **野菜神経衰弱 (`/vegetable`)**
   野菜の画像ペアを揃えるオーソドックスな神経衰弱です。
2. **色神経衰弱 (`/color`)**
   色の名前とカラーパネルのペアを揃えるゲームです。
3. **言語神経衰弱 (`/language`)**
   日本語と英語のペア（例：「りんご」と「Apple」）を揃えるゲームです。
4. **知識神経衰弱 (`/knowledge`)**
   雑学の問題文と答えのペアを揃えるゲームです。
5. **モールス神経衰弱 (`/morse`)**
   ひらがなとモールス信号のペアを揃えるゲームです。
6. **音階神経衰弱 (`/sound`)**
   カードをめくった時の「音（ドレミ）」を聴き分けてペアを揃えるゲームです。Web Audio APIを使用。
7. **リズム感神経衰弱 (`/rhythm`)**
   音のリズムパターンを聴き分けてペアを揃えるゲームです。

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript / React 19
- **スタイリング**: Vanilla CSS (CSS Modules)
- **音声制御**: Web Audio API (音階・リズムゲームで使用)

## プロジェクト構成のポイント

- **共通コンポーネントによるUI/ロジックの汎用化**
  画像・色・テキストすべてに対応できる汎用的な `Card.tsx` と `GameBoard.tsx` を実装し、多くのゲームで処理を共通化しています。ヘッダー（スコア・タイマー）とクリア画面も `GameHeader.tsx` / `GameResult.tsx` として切り出し、`GameBoard.tsx` だけでなく音階・リズムゲームからも共有しています。
- **神経衰弱の状態管理も1箇所に集約**
  「2枚めくって判定・不一致なら裏返す・揃った数を数える・クリア検知する」というコアロジックは `lib/useMemoryMatch.ts` に共通化し、全7ゲームが `GameBoard.tsx` 経由で利用しています。判定待ちタイマーの後始末（ラウンドをまたいだ古いタイマーが新ラウンドの状態を破壊しない世代管理）もここに集約されています。
- **カードの見た目は全ゲーム共通**
  音階・リズムも含め、全モードが同じトランプ風の四角いカード（`Card.tsx`）を使用しています。音を聴き分けるゲーム性を保つため、`Card` に `revealOnFlip` オプションを持たせ、音階・リズムだけは「めくった直後は中身を隠し、揃った時だけ見せる」動作にしています。
- **ゲーム中はスクロールしないレイアウト**
  `lib/gridFit.ts` が表示領域の実測サイズ・カード枚数から、はみ出さずかつ上下左右の余白が均等になる列数・カードサイズを計算し、`GameBoard.tsx` が `ResizeObserver` で追従します（`components/GameBoard.module.css`）。
- **独立したルーティングとSEO**
  各ゲームは `app/vegetable/` や `app/color/` など独立したディレクトリに配置されており、`lib/gameMeta.ts` を正典として各ページで個別の `metadata`（title/description/canonical）とOGP画像（`opengraph-image.tsx`）を設定しています。
- **特殊ロジックの分離**
  独自のオーディオ制御を持つゲーム（音階・リズム）は、Web Audio APIまわりの実装を `app/sound/components/` `app/rhythm/components/` に分離しています。スタイルは共通の `app/game-theme.css` を使い、UI部分（ヘッダー・リザルト・カード・グリッド）は上記の共通コンポーネントを利用します。

## ローカル開発手順

```bash
# パッケージのインストール
npm install

# 開発サーバーの起動
npm run dev
# -> http://localhost:3000 にアクセス

# Lint
npm run lint

# テスト（Vitest。シャッフル/デッキ生成/神経衰弱の状態管理などのロジック関数が対象）
npm run test

# 本番ビルド（output: "export" により out/ に静的書き出し）
npm run build
```

## デプロイ (Cloudflare Workers / Static Assets)

このプロジェクトは `next.config.mjs` の `output: "export"` で静的書き出しし、
Cloudflare Workers（Static Assets）で配信する構成です（`wrangler.jsonc` 参照）。
Next.js の SSR機能（Server Actions 等）は使用していません。

1. `npm run build` で `out/` を生成
2. `wrangler deploy`（`wrangler.jsonc` の `assets.directory` が `./out` を指す）
3. 初回のみ Cloudflare ダッシュボードでドメイン・環境変数（`.env.example` 参照）を設定

詳細は [docs/SEO.md](docs/SEO.md) を参照してください。
