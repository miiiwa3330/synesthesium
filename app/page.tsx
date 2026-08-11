"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import styles from "./page.module.css";

type GameCard = {
  name: string;
  desc: string;
  url: string;
  emoji: string;
  size: string;
  // 準備中のゲーム。カードにバッジを出し、プレイ導線は塞ぐ。
  comingSoon?: boolean;
};

const games: GameCard[] = [
  { name: "野菜", desc: "26種類の野菜カードから、好きな枚数でペアを揃える", url: "/vegetable", emoji: "🥬", size: "size2x2" },
  { name: "音階", desc: "ピアノの音を聴き分けて同じ音程のペアを揃える", url: "/sound", emoji: "🎵", size: "size2x1" },
  { name: "色覚", desc: "10種類の代表色から選んで、微妙な色の違いを見分ける", url: "/color", emoji: "🎨", size: "size1x1" },
  { name: "言語", desc: "6言語から2つ選び、同じ意味の単語ペアを発音付きで探す", url: "/language", emoji: "🌏", size: "size1x1" },
  { name: "モールス", desc: "点と線＋音のモールス信号と、日本語の文字を合わせる", url: "/morse", emoji: "📡", size: "size2x1" },
  { name: "リズム感", desc: "50種類のリズムを聴いて同じパターンのペアを見つける", url: "/rhythm", emoji: "🥁", size: "size3x1" },
  { name: "知識", desc: "雑学問題と答えのペアを見つける（準備中）", url: "/knowledge", emoji: "📚", size: "size2x1", comingSoon: true }
];

export default function Home() {
  const [selectedGame, setSelectedGame] = useState<GameCard | null>(null);

  const handleCardClick = (game: GameCard) => {
    setSelectedGame(game);
  };

  const closePopup = () => {
    setSelectedGame(null);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />
      <main className={styles.main} style={{ flex: 1 }}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <h1 className={styles.title}>Synesthesium</h1>
          <p className={styles.subtitle}>
            様々なテーマで作られた、脳を刺激するメモリーゲームコレクション。
          </p>
        </header>

        {/* Bento Grid レイアウト (5列) */}
        <div className={styles.bentoGrid}>
          {games.map((game) => {
            return (
              <div 
                key={game.url} 
                className={`${styles.bentoCard} ${styles[game.size as keyof typeof styles] || styles.size1x1}`}
                onClick={() => handleCardClick(game)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(game);
                  }
                }}
              >
                <div className={styles.cardInner}>
                  <div className={styles.iconWrap}>
                    <span className={styles.emoji}>{game.emoji}</span>
                  </div>
                  <div className={styles.textWrap}>
                    <h2 className={styles.cardTitle}>{game.name}</h2>
                    <p className={styles.cardDesc}>{game.desc}</p>
                  </div>
                  {game.comingSoon ? (
                    <span className={styles.comingSoonTag}>COMING SOON</span>
                  ) : (
                    /* 矢印は直接遷移（イベント伝播を停止） */
                    <Link
                      href={game.url}
                      className={styles.arrow}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`${game.name}ゲームを開始する`}
                    >
                      →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 詳細ポップアップ */}
      {selectedGame && (
        <div className={styles.popupOverlay} onClick={closePopup}>
          <div 
            className={styles.popupContent} 
            onClick={(e) => e.stopPropagation()}
          >
            <button className={styles.popupClose} onClick={closePopup} aria-label="閉じる">
              ✕
            </button>
            <div className={styles.popupIconWrap}>
              <span className={styles.popupEmoji}>{selectedGame.emoji}</span>
            </div>
            <h2 className={styles.popupTitle}>{selectedGame.name}神経衰弱</h2>
            <p className={styles.popupDesc}>{selectedGame.desc}</p>
            <div className={styles.popupActions}>
              <Link href={selectedGame.url} className={styles.popupPlayButton}>
                {selectedGame.comingSoon ? "準備中のゲームを見る" : "ゲームをプレイする"}
              </Link>
            </div>
          </div>
        </div>
      )}
      </main>
      <Footer />
    </div>
  );
}
