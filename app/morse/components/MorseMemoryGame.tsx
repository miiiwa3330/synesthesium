"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GameBoard from "@/components/GameBoard";
import CountStepper from "@/components/CountStepper";
import GameLayout, { Scene } from "@/components/GameLayout";
import MorseMarks from "@/components/MorseMarks";
import type { CardData } from "@/components/Card";
import { shuffle } from "@/lib/shuffle";
import {
  DEFAULT_PAIR_COUNT,
  MAX_PAIR_COUNT,
  MIN_PAIR_COUNT,
  MORSE_BY_ID,
  MORSE_ITEMS,
  MorsePlayer,
} from "@/lib/morse";

export default function MorseMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [pairCount, setPairCount] = useState<number>(DEFAULT_PAIR_COUNT);
  const [initialDeck, setInitialDeck] = useState<Omit<CardData, "uid">[]>([]);

  const playerRef = useRef<MorsePlayer | null>(null);
  useEffect(() => {
    if (playerRef.current === null) {
      playerRef.current = new MorsePlayer();
    }
  }, []);

  const startGame = useCallback(() => {
    // 保存している文字からランダムに出題する
    const picked = shuffle(MORSE_ITEMS).slice(0, pairCount);
    const deck: Omit<CardData, "uid">[] = picked.flatMap((item) => [
      // モールス側: 点と線 + 音
      {
        id: item.id,
        content: <MorseMarks code={item.morse} />,
        name: item.morse,
        side: "morse",
      },
      // 日本語側: 文字のみ（音は鳴らさない）
      { id: item.id, text: item.char, side: "char", replayable: false },
    ]);
    setInitialDeck(deck);
    setScene("game");
  }, [pairCount]);

  const quitGame = () => setScene("menu");

  // モールス側のカードだけ音が鳴る（日本語側は文字のみ）
  const playMorse = useCallback((card: CardData) => {
    if (card.side !== "morse") return;
    const item = MORSE_BY_ID[card.id];
    if (!item) return;
    playerRef.current?.play(item.morse);
  }, []);

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#00b341",
        "--accent-2": "#008f11",
        "--pink": "#00e05a"
      } as React.CSSProperties}
      title="モールス神経衰弱"
      description="モールス信号と、それが表す日本語の文字を合わせよう！"
      introContent={
        <>
          <p className="intro-lead">
            モールス信号のカードと、それが表す文字のカードを組み合わせる神経衰弱です。
            モールス側のカードは、点と線が表示されると同時に信号音が鳴ります。
          </p>
          <p>
            収録しているのは和文モールス符号の{MORSE_ITEMS.length}種類（ひらがな48音＋数字10種）。
            この中から選んだ種類数ぶんがランダムに出題されます。
            符号を覚えていなくても、点と線の並びを見比べれば遊べます。
          </p>

          <div className="intro-section">
            <h3>遊び方</h3>
            <ul>
              <li>カードの種類数を{MIN_PAIR_COUNT}〜{MAX_PAIR_COUNT}種類の中から選びます。</li>
              <li>STARTを押すと、モールス側と文字側のカードが混ざって裏向きに並びます。</li>
              <li>モールスのカードをめくると、点と線が表示され信号音が鳴ります。</li>
              <li>文字のカードには、そのモールスが表す文字だけが書かれています。</li>
              <li>2枚が同じ文字を指していればペア成立です。</li>
            </ul>
          </div>

          <div className="intro-section">
            <h3>カードの見方</h3>
            <ul>
              <li>小さな丸 … 短点（トン）。短いビープ音です。</li>
              <li>細長い棒 … 長点（ツー）。短点の3倍の長さで鳴ります。</li>
              <li>ペアが揃うと、モールス側のカードに符号の文字列も表示されます。</li>
              <li>正解済みのカードもタップすれば、何度でも信号音を聞き直せます。</li>
            </ul>
          </div>

          <div className="intro-section">
            <h3>ゲーム中の操作</h3>
            <ul>
              <li>STOP … 一時停止します。タイムも止まり、盤面は見えなくなります。</li>
              <li>Restart … 同じ設定でカードを配り直し、最初からやり直します。</li>
              <li>Quit … ゲームをやめてこの設定画面に戻ります。</li>
            </ul>
          </div>
        </>
      }
      menuControls={
        <>
          <p className="menu-label">カードの種類数</p>
          <CountStepper
            value={pairCount}
            min={MIN_PAIR_COUNT}
            max={MAX_PAIR_COUNT}
            onChange={setPairCount}
            unit="種"
            sub={`全${MORSE_ITEMS.length}種類からランダム`}
            ariaLabel="カードの種類数"
          />

          <p className="menu-total">
            合計 <strong>{pairCount * 2}</strong> 枚
            <span className="menu-total-sub">（モールス{pairCount}枚 + 文字{pairCount}枚）</span>
          </p>

          <button className="start-button" onClick={startGame}>
            START
          </button>
        </>
      }
    >
      {scene === "game" && (
        <GameBoard
          initialDeck={initialDeck}
          theme="morse"
          onQuit={quitGame}
          onFlip={playMorse}
          onReplay={playMorse}
        />
      )}
    </GameLayout>
  );
}
