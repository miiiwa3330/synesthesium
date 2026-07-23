# 技術選定書

## プロジェクト概要

| 項目 | 内容 |
|---|---|
| プロジェクト名 | 神経衰弱コレクション（Memory Card Game） |
| 概要 | 7種類のテーマを持つ神経衰弱ゲームを1つのポータルサイトに統合 |
| 対象ユーザー | 子供から大人まで、ブラウザでカジュアルに遊びたいユーザー |
| 提供形態 | Webアプリケーション（静的サイト） |

---

## 技術スタック一覧

| カテゴリ | 技術 | バージョン |
|---|---|---|
| フレームワーク | Next.js (App Router) | 16.2.6 |
| 言語 | TypeScript | 5.x |
| UIライブラリ | React | 19.0.0 |
| スタイリング | Vanilla CSS (CSS Modules) | — |
| 音声制御 | Web Audio API | ブラウザネイティブ |
| ビルドツール | Turbopack（Next.js内蔵） | — |
| ホスティング | Cloudflare Pages (Static Assets) | — |
| バージョン管理 | Git / GitHub | — |

---

## 選定理由

### Next.js 16 (App Router)

**選定理由**:
- **App Router**: ディレクトリベースのルーティングにより、ゲームごとに独立したルート（`/vegetable`, `/color` 等）を直感的に管理できる
- **SEO対応**: 各ゲームページに個別の `metadata` を設定でき、サーバーサイドでのメタタグ生成が標準サポートされている
- **静的書き出し (`output: "export"`)**: サーバーサイド処理が不要なゲームの特性上、完全な静的HTMLとして書き出すことでCDN配信に最適化
- **React Server Components**: サーバーコンポーネントがデフォルトとなり、クライアントバンドルサイズを最小化。インタラクションが必要なコンポーネントのみ `"use client"` で明示

**不採用とした候補**:
| 候補 | 不採用理由 |
|---|---|
| Vite + React | ファイルベースルーティングやSEOのための追加設定が必要 |
| Gatsby | ビルド速度とエコシステムの活発さでNext.jsが優位 |
| Astro | Reactコンポーネントの再利用性を重視したためNext.jsを選択 |

---

### TypeScript

**選定理由**:
- **型安全性**: カードデータ・ゲームロジックの型定義により、ランタイムエラーを事前に防止
- **IDE支援**: 補完・リファクタリング・ナビゲーションの精度向上
- **Next.js標準**: Next.jsがTypeScriptをファーストクラスでサポートしており、追加設定不要

---

### React 19

**選定理由**:
- **Next.js 16の要件**: Next.js 16が React 19を前提としている
- **Server Components**: RSCによりサーバー側で完結する処理をクライアントに送らずパフォーマンス向上
- **安定性**: メジャーバージョンとして十分に安定

---

### Vanilla CSS (CSS Modules)

**選定理由**:
- **スコープの安全性**: CSS Modulesによりクラス名が自動的にスコープ化され、ゲーム間のスタイル衝突を完全に防止
- **ゼロランタイム**: CSS-in-JSと異なり、ランタイムのJavaScriptオーバーヘッドがゼロ
- **依存ゼロ**: TailwindCSS等の追加ライブラリが不要で、`node_modules`の肥大化を防止
- **カードUIは全ゲーム共通**: 音階・リズムも含めた全モードが同じ `Card.tsx` / `GameBoard.tsx` の四角いカードUIを使用。音を聴き分けるゲーム性は `Card` の `revealOnFlip` オプション（めくった直後は中身を隠す）で両立している

**不採用とした候補**:
| 候補 | 不採用理由 |
|---|---|
| TailwindCSS | ユーティリティクラスの学習コストとHTML肥大化。ゲームごとの独自デザインが多く、カスタムCSSの方が柔軟 |
| styled-components | SSR時のスタイル注入処理が複雑。静的書き出しとの相性に懸念 |
| Emotion | styled-componentsと同様のランタイムオーバーヘッド |

---

### Web Audio API

**選定理由**:
- **ブラウザネイティブ**: 追加ライブラリ不要で音の生成・再生が可能
- **低レイテンシー**: ゲーム体験に必須の即座な音声フィードバックを実現
- **音の動的生成**: 音階ゲームではピッチを動的に制御、リズムゲームではパターンをプログラムで生成
- **軽量**: 音声ファイルのダウンロードが不要で、バンドルサイズに影響しない

---

### Cloudflare Pages (Static Assets)

**選定理由**:
- **グローバルCDN**: 世界中のエッジサーバーから配信され、日本国内外のユーザーに高速なアクセスを提供
- **無料枠**: 個人プロジェクトに十分な無料枠（帯域無制限）
- **静的サイトとの親和性**: `output: "export"` で生成された `out/` ディレクトリをそのまま配信
- **GitHub連携**: GitHubへのプッシュで自動デプロイ
- **Wrangler CLI**: ローカルからの手動デプロイやプレビューデプロイも簡単

**不採用とした候補**:
| 候補 | 不採用理由 |
|---|---|
| Vercel | 無料枠の制限（商用利用不可）。Cloudflareの方がコスト面で有利 |
| Netlify | CDNのエッジロケーション数でCloudflareが優位 |
| AWS S3 + CloudFront | 設定の複雑さ。個人プロジェクトにはオーバースペック |

---

## ビルド・デプロイ構成

```
ソースコード (TypeScript / React / CSS Modules)
    ↓ next build (output: "export")
静的ファイル一式 (out/)
    ↓ wrangler deploy / GitHub連携
Cloudflare Pages (グローバルCDN)
```

### ビルド設定

| 項目 | 値 |
|---|---|
| ビルドコマンド | `npm run build` |
| 出力ディレクトリ | `out/` |
| 画像最適化 | 無効（`images.unoptimized: true`）※静的書き出しのため |
| バンドラー | Turbopack（開発時） |

---

## プロジェクト構成方針

### ディレクトリ構成

```
app/
├── layout.tsx          # 共通レイアウト（Header / Footer）
├── page.tsx            # ホーム画面（カードファンUI）
├── globals.css         # グローバルスタイル
├── vegetable/          # 野菜神経衰弱
├── sound/              # 音階神経衰弱
├── color/              # 色覚神経衰弱
├── language/           # 言語神経衰弱
├── morse/              # モールス神経衰弱
├── rhythm/             # リズム感神経衰弱
└── knowledge/          # 知識神経衰弱

components/
├── Header.tsx          # 共通ヘッダー
├── Header.module.css
├── Footer.tsx          # 共通フッター
├── Footer.module.css
├── Card.tsx            # 汎用カードコンポーネント
├── Card.module.css
├── GameBoard.tsx       # 汎用ゲームボード
├── GameBoard.module.css
├── GameHeader.tsx      # スコア・タイマー表示（全ゲーム共通）
├── GameResult.tsx      # クリア画面（全ゲーム共通）
└── GameLayout.tsx      # メニュー/ゲーム画面の切り替えレイアウト

lib/
├── site.ts             # siteUrl / siteName の正典
├── gameMeta.ts          # 各ゲームのslug・表示名・説明文の正典
├── ogImage.tsx          # OGP画像の共通描画ロジック
├── useMemoryMatch.ts    # 「2枚めくって判定」する神経衰弱の共通状態管理
│                        # （GameBoard内部で利用。全モード共通）
├── gridFit.ts           # 表示領域とカード枚数から、スクロールなしで
│                        # 収まる列数・カードサイズを計算する
├── shuffle.ts           # Fisher-Yatesシャッフル（各ゲーム共通）
└── colors.ts / vegetables.ts / languages.ts / morse.ts / knowledge.ts
                         # 各ゲームのカードデータ

public/images/
└── vegetable/           # 野菜神経衰弱のカード画像（png/webp混在）
```

### 設計原則

1. **共通化の徹底**: 全ゲームがカードUI（`Card.tsx`, `GameBoard.tsx`）と状態管理（`useMemoryMatch.ts`）を共有。音声系ゲーム（音階・リズム）だけがWeb Audio API周りのロジックとメニュー画面（音・組数選択UI）を独自に持つ
2. **ページ単位の独立性**: 各ゲームは独立したディレクトリに配置し、個別のメタデータ・スタイルを持つ
3. **外部依存の最小化**: React / Next.js 以外のランタイム依存ゼロを維持
