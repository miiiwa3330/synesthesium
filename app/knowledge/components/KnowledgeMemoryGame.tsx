"use client";

import Link from "next/link";
import GameLayout from "@/components/GameLayout";

// 知識神経衰弱は準備中。ゲーム本体を作り込むまでの間、
// 導線（ヘッダーのゲーム一覧・トップページ）から来た人に
// 「これから公開される」ことだけを伝える画面を出しておく。
export default function KnowledgeMemoryGame() {
  return (
    <GameLayout
      scene="menu"
      themeVars={{
        "--accent": "#e0a800",
        "--accent-2": "#ffb300",
        "--pink": "#ff8f00"
      } as React.CSSProperties}
      title="知識神経衰弱"
      description="雑学の問題と答えのペアを見つけるゲームを準備中です。"
      introContent={
        <>
          <p className="intro-lead">このゲームは現在準備中です。</p>
          <p>
            雑学の「問題」カードと「答え」カードを組み合わせる神経衰弱を計画しています。
            覚える力に加えて、知識そのものも手がかりになる遊び方を目指しています。
          </p>

          <div className="intro-section">
            <h3>公開までの間は</h3>
            <ul>
              <li>ほかの神経衰弱（野菜・音階・色覚・言語・モールス・リズム感）は今すぐ遊べます。</li>
              <li>ヘッダーのメニューから、いつでもゲーム一覧に移動できます。</li>
            </ul>
          </div>
        </>
      }
      menuControls={
        <>
          <p className="coming-soon-badge">COMING SOON</p>
          <p className="coming-soon-text">
            雑学の問題と答えを組み合わせる神経衰弱を準備中です。
            <br />
            公開までもう少しお待ちください。
          </p>
          <Link href="/" className="coming-soon-back">
            ほかのゲームを見る
          </Link>
        </>
      }
    >
      {null}
    </GameLayout>
  );
}
