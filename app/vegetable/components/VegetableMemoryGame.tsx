"use client";

import { useCallback, useState } from "react";
import GameBoard from "@/components/GameBoard";
import CountStepper from "@/components/CountStepper";
import {
  DEFAULT_PAIR_COUNT,
  MAX_PAIR_COUNT,
  MIN_PAIR_COUNT,
  Vegetable,
  VEGETABLES,
} from "@/lib/vegetables";
import { shuffle } from "@/lib/shuffle";
import GameLayout, { Scene } from "@/components/GameLayout";

export default function VegetableMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [pairCount, setPairCount] = useState<number>(DEFAULT_PAIR_COUNT);
  const [cardDefinitions, setCardDefinitions] = useState<Vegetable[]>(VEGETABLES);

  const startGame = useCallback(() => {
    setCardDefinitions(shuffle(VEGETABLES).slice(0, pairCount));
    setScene("game");
  }, [pairCount]);
  const quitGame = () => setScene("menu");

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#66bb6a",
        "--accent-2": "#81c784",
        "--pink": "#a5d6a7"
      } as React.CSSProperties}
      title="野菜神経衰弱"
      description="野菜カードで神経衰弱に挑戦しよう！"
      introContent={<p>※ここにゲームの詳しいルールや紹介文が入ります。</p>}
      menuControls={
        <>
          <p className="menu-label">カードの種類数</p>
          <CountStepper
            value={pairCount}
            min={MIN_PAIR_COUNT}
            max={MAX_PAIR_COUNT}
            onChange={setPairCount}
            unit="種"
            sub={`全${MAX_PAIR_COUNT}種類中`}
            ariaLabel="カードの種類数"
          />

          <p className="menu-total">
            合計 <strong>{pairCount * 2}</strong> 枚
            <span className="menu-total-sub">（{pairCount}種類 × 2）</span>
          </p>

          <button className="start-button" onClick={startGame}>
            ゲームスタート
          </button>
        </>
      }
    >
      {scene === "game" && (
        <GameBoard
          cardDefinitions={cardDefinitions}
          theme="vegetable"
          onQuit={quitGame}
        />
      )}
    </GameLayout>
  );
}
