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
      introContent={
        <>
          <p className="intro-lead">
            葉物野菜の写真カードをめくって、同じ野菜のペアを揃えるシンプルな神経衰弱です。
          </p>
          <p>
            収録している野菜は全{MAX_PAIR_COUNT}種類。ほうれん草・小松菜・春菊のように
            見た目がよく似た葉物が多いので、「どこにどの野菜があったか」だけでなく
            「その野菜がどんな形だったか」も覚えるのがコツです。
          </p>

          <div className="intro-section">
            <h3>遊び方</h3>
            <ul>
              <li>カードの種類数を{MIN_PAIR_COUNT}〜{MAX_PAIR_COUNT}種類の中から選びます。</li>
              <li>STARTを押すと、選んだ種類数 × 2枚のカードが裏向きに並びます。</li>
              <li>カードを2枚めくって、同じ野菜ならそのまま表向きで残ります。</li>
              <li>違う野菜なら裏向きに戻るので、位置を覚えて次に活かしましょう。</li>
              <li>すべてのペアを揃えるとクリア。かかったタイムが記録されます。</li>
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

          <div className="intro-section">
            <h3>難易度の目安</h3>
            <ul>
              <li>はじめての方は6〜8種類（12〜16枚）がおすすめです。</li>
              <li>慣れてきたら種類数を増やすほど、記憶する量が一気に増えます。</li>
              <li>最大{MAX_PAIR_COUNT}種類（{MAX_PAIR_COUNT * 2}枚）は本気の挑戦向けです。</li>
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
            sub={`全${MAX_PAIR_COUNT}種類中`}
            ariaLabel="カードの種類数"
          />

          <p className="menu-total">
            合計 <strong>{pairCount * 2}</strong> 枚
            <span className="menu-total-sub">（{pairCount}種類 × 2）</span>
          </p>

          <button className="start-button" onClick={startGame}>
            START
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
