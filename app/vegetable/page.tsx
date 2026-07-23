import type { Metadata } from "next";
import VegetableMemoryGame from "./components/VegetableMemoryGame";
import { siteUrl } from "@/lib/site";
import { GAMES } from "@/lib/gameMeta";
import "../game-theme.css";

const game = GAMES.find((g) => g.slug === "vegetable")!;

export const metadata: Metadata = {
  title: game.name,
  description: game.description,
  alternates: {
    canonical: `/${game.slug}`,
  },
  openGraph: {
    title: game.name,
    description: game.description,
    url: `${siteUrl}/${game.slug}`,
  },
};

// ゲーム本体を表す VideoGame 構造化データ（JSON-LD）。
// 無料・ブラウザプレイ・日本語であることを検索エンジンに明示する。
const gameJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: game.name,
  url: `${siteUrl}/${game.slug}`,
  description: game.description,
  image: `${siteUrl}/${game.slug}/opengraph-image`,
  inLanguage: "ja",
  genre: ["メモリーゲーム", "神経衰弱", "カジュアルゲーム"],
  gamePlatform: "Web browser",
  operatingSystem: "Web browser",
  applicationCategory: "GameApplication",
  playMode: "SinglePlayer",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "JPY",
    availability: "https://schema.org/InStock",
  },
};

export default function Home() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameJsonLd) }}
      />
        <VegetableMemoryGame />
      </main>
    </div>
  );
}
