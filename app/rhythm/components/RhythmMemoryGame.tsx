"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioPlayer,
  createDeck,
  DEFAULT_PAIR_COUNT,
  GameConstants,
  MAX_PAIR_COUNT,
  MIN_PAIR_COUNT,
  NAME_PATTERN,
  NAME_RHYTHM,
  pickRandomRhythms,
  RHYTHM_COUNT,
  Scene,
} from "../lib/game";
import GameBoard from "@/components/GameBoard";
import CountStepper from "@/components/CountStepper";
import GameLayout from "@/components/GameLayout";
import type { CardData } from "@/components/Card";

export default function RhythmMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [pairCount, setPairCount] = useState<number>(DEFAULT_PAIR_COUNT);
  const [initialDeck, setInitialDeck] = useState<Omit<CardData, "uid">[]>([]);

  const audioRef = useRef<AudioPlayer | null>(null);
  useEffect(() => {
    if (audioRef.current === null) {
      audioRef.current = new AudioPlayer();
    }
  }, []);

  const startGame = useCallback(() => {
    // 保存しているリズムからランダムに出題する
    const names = pickRandomRhythms(pairCount).map((r) => r.name);
    const flatDeck = createDeck(names, 1);
    setInitialDeck(
      flatDeck.map((name) => ({ id: name, name: NAME_RHYTHM[name].label }))
    );
    setScene("game");
  }, [pairCount]);

  const quitToMenu = useCallback(() => {
    setScene("menu");
  }, []);

  // めくった瞬間・揃ったあとのタップでリズムを再生する
  // （中身は revealOnFlip=false で隠したまま）
  const playRhythm = useCallback((card: CardData) => {
    audioRef.current?.playRhythm(NAME_PATTERN[card.id]);
  }, []);

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#818cf8",
        "--accent-2": "#c084fc",
        "--pink": "#f472b6"
      } as React.CSSProperties}
      title="リズム感神経衰弱"
      description={
        <>
          カードをめくってドラムのリズムを聴き分け、<br />同じパターンのペアを揃えよう！
        </>
      }
      introContent={
        <>
          <p className="intro-lead">
            見た目の手がかりはゼロ。鳴ったリズムのパターンだけを頼りに、
            同じリズムのカードを組み合わせる神経衰弱です。
          </p>
          <p>
            収録しているリズムは{RHYTHM_COUNT}種類。8ステップのフレーズの中で
            叩く位置が1つ違うだけのパターンも含まれているので、
            「どこで鳴ったか」を体で覚えるのがポイントです。
          </p>

          <div className="intro-section">
            <h3>遊び方</h3>
            <ul>
              <li>カードの種類数を{MIN_PAIR_COUNT}〜{MAX_PAIR_COUNT}種類の中から選びます。</li>
              <li>STARTを押すと、選んだ種類数 × 2枚のカードが裏向きに並びます。</li>
              <li>カードをめくるとリズムが再生されます。中身は表示されません。</li>
              <li>もう1枚めくって、同じリズムならペア成立です。</li>
              <li>ペアになったカードにだけ、リズムの番号が表示されます。</li>
            </ul>
          </div>

          <div className="intro-section">
            <h3>音について</h3>
            <ul>
              <li>各リズムは1拍目が必ず鳴り、少し高い音で始まります。頭を目印にしましょう。</li>
              <li>正解済みのカードもタップすれば、何度でもリズムを聞き直せます。</li>
              <li>音が出る環境か、イヤホンでのプレイがおすすめです。</li>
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
            sub={`全${RHYTHM_COUNT}種類からランダム`}
            ariaLabel="カードの種類数"
          />

          <p className="menu-total">
            合計 <strong>{pairCount * 2}</strong> 枚
            <span className="menu-total-sub">（{pairCount}種類 × 2）</span>
          </p>

          <button
            className="start-button"
            onClick={startGame}
          >
            START
          </button>
        </>
      }
    >
      {scene === "game" && (
        <GameBoard
          initialDeck={initialDeck}
          theme="rhythm"
          flipDelayMs={GameConstants.CARD_FLIP_DELAY}
          matchDelayMs={GameConstants.CARD_FLIP_DELAY}
          revealOnFlip={false}
          frontIcon="🥁"
          onFlip={playRhythm}
          onReplay={playRhythm}
          onQuit={quitToMenu}
        />
      )}
    </GameLayout>
  );
}
