# SEO セットアップ手順（ポータル版）

Google 検索に載せるための手順です。
**コード対応（①）は完了済み。検索に載せるには ②〜⑥ の手動作業が必要です。**

> 📍 本番URL: `lib/site.ts` の `siteUrl` が正典（現在 `https://synesthesium-card-game.miiiwa.workers.dev`）
> ホスティング: **Cloudflare Workers（Static Assets / `output: "export"` の静的書き出し）**
>
> ⚠️ **要確認**: `wrangler.jsonc` の Worker名は `vegetable-card-game` になっており、
> そのままだとデプロイ先のURLは `https://vegetable-card-game.miiiwa.workers.dev` になる。
> `lib/site.ts` の `siteUrl`（`synesthesium-card-game...`）と一致していない場合、
> canonical / sitemap / robots / OGP絶対URL がすべて実際のデプロイ先と異なるドメインを
> 指してしまう。Cloudflareダッシュボードで実際のWorker名/カスタムドメインを確認し、
> `wrangler.jsonc` の `name` と `lib/site.ts` の `siteUrl` を一致させてから次回デプロイすること。

このプロジェクトは1ゲームのサイトではなく、**7種類のゲームを束ねたポータル**です
（`app/vegetable` `app/sound` `app/color` `app/language` `app/morse` `app/rhythm`
`app/knowledge`）。SEO関連の実装はすべてこの前提で書かれています。

---

## ① 実装済み（このリポジトリで対応済み）
- `lib/site.ts` … `siteUrl` / `siteName` の**正典**。ドメイン変更はここ1ファイルだけ直せばOK
- `lib/gameMeta.ts` … 各ゲームの `slug` / 表示名 / 説明文の**正典**。`page.tsx` の
  `metadata` ・JSON-LD・`sitemap.ts` がここを参照する
- `app/layout.tsx` … サイト全体の title / description / keywords / OGP / Twitter カード /
  `metadataBase` / canonical / title テンプレート / **WebSite 構造化データ(JSON-LD)**
- `app/*/page.tsx`（7ゲーム） … 各ページ固有の `metadata`（title/description/canonical）と
  **VideoGame 構造化データ(JSON-LD)**（無料・ブラウザ・日本語であることを明示）。
  以前は全ページが同じtitle/descriptionを返す重複コンテンツ状態だったが解消済み
- `lib/ogImage.tsx` + 各 `app/*/opengraph-image.tsx`（8種類：トップ+7ゲーム） …
  SNS共有用のOGP画像（1200×630）をゲームごとに個別生成。
  以前は一部ページが「野菜」画像を使い回していたが解消済み
- `app/sitemap.ts` … `/sitemap.xml` を自動生成（`/` と7ゲームURL、計8件）。
  以前は存在しない `/game` を含み実ゲームURLが1件も無かったが解消済み
- `app/robots.ts` … `/robots.txt` を自動生成（sitemap への参照付き）
- `public/_headers` … 拡張子なしで出力される `opengraph-image` に
  `Content-Type: image/png` を付与

ビルドで `/robots.txt` `/sitemap.xml` と8種類の `opengraph-image` が
生成されることを確認済み（`npm run build` → `out/` を参照）。

---

## ② 本番URLの確定（要確認・上記の⚠️参照）
`lib/site.ts` の `siteUrl` と `wrangler.jsonc` の Worker名が一致しているか確認する。
デプロイ後、ブラウザで以下が `siteUrl` と同じドメインで表示されればOK:
- `<siteUrl>/robots.txt`
- `<siteUrl>/sitemap.xml`

> `*.workers.dev` はCloudflareの共有ドメインです。長期的には**独自ドメイン**の方が
> 重複コンテンツを避けられSEOに有利。独自ドメインを当てたら `lib/site.ts` の
> `siteUrl` を変えて再デプロイすること。

---

## ③ 旧ドメイン・旧デプロイ先の後始末（該当する場合）
過去に別ドメイン（例: Vercel、または旧Worker名）で公開していた場合、そのURLが
生きていると新URLと**重複コンテンツ**になり得る。

おすすめは次のいずれか:
- **(A) 旧デプロイを削除する** … 旧URLは404になり、Googleは数週間で自然にインデックスから外す（最も簡単）
- **(B) 旧URL→新URLへ 301 リダイレクト** … リンク資産を引き継げてSEO的にはベスト

---

## ④ Google Search Console に登録する
1. https://search.google.com/search-console を開く。
2. プロパティを追加 → **「URL プレフィックス」** を選び、`siteUrl` を入力。
   - ※「ドメイン」プロパティはDNS設定が必要で `workers.dev` では使えないため、必ず「URLプレフィックス」を選ぶ。
3. 所有権の確認方法で **「HTML タグ」** を選び、表示される `google-site-verification` トークンを確認。
   - `app/layout.tsx` の `verification: { google: ... }`（既定値は環境変数
     `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` で上書き可能。`.env.example` 参照）
     と比較し、異なる場合は値を差し替えて再デプロイしてから「確認」を押す。
4. 「確認」ボタンを押して所有権を通す。

---

## ⑤ サイトマップを送信する
1. Search Console（新プロパティ）左メニュー → **「サイトマップ」**。
2. `sitemap.xml` と入力して送信。
3. ステータスが「成功しました」になればOK（トップ + 7ゲームの計8件が登録される）。

---

## ⑥ インデックス登録をリクエストする（任意・高速化）
1. Search Console 上部の検索窓に `siteUrl` を入れて **URL 検査**。
2. 「インデックス登録をリクエスト」を押す。主要なゲームページ（例: `/vegetable`）も同様に。

---

## 確認に使えるツール
- **構造化データ**: https://search.google.com/test/rich-results に各ページURLを入れ、
  WebSite / VideoGame が検出され、ゲームごとに `name`/`url` が異なることを確認。
- **OGP**: 各SNSのデバッガ（Facebook Sharing Debugger 等）でゲームごとに異なる
  OGP画像・タイトルが出るか確認。
- **インデックス状況**: Google で `site:<ドメイン>` を検索。

## 反映の目安
- 検索結果に出るまで **数日〜数週間** かかります（焦らず待つ）。
- ドメイン移行直後は、旧URLが消えて新URLが載るまでタイムラグがあります。
