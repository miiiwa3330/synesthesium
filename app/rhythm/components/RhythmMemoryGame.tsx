"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioPlayer,
  createDeck,
  GameConstants,
  Scene,
  ALL_RHYTHMS,
  NAME_PATTERN,
} from "../lib/game";
import GameBoard from "@/components/GameBoard";
import GameLayout from "@/components/GameLayout";
import type { CardData } from "@/components/Card";

const MULTIPLIERS = GameConstants.MULTIPLIERS;
const NAME_LABEL: Record<string, string> = Object.fromEntries(
  ALL_RHYTHMS.map((r) => [r.name, r.label])
);

export default function RhythmMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [multiplier, setMultiplier] = useState<number>(MULTIPLIERS[0]);
  const [initialDeck, setInitialDeck] = useState<Omit<CardData, "uid">[]>([]);

  const audioRef = useRef<AudioPlayer | null>(null);
  useEffect(() => {
    if (audioRef.current === null) {
      audioRef.current = new AudioPlayer();
    }
  }, []);

  const totalCards = ALL_RHYTHMS.length * 2 * multiplier;

  // ===== ゲーム開始 =====
  const startGame = useCallback(() => {
    const names = ALL_RHYTHMS.map((r) => r.name);
    const flatDeck = createDeck(names, multiplier);
    setInitialDeck(flatDeck.map((name) => ({ id: name, name: NAME_LABEL[name] })));
    setScene("game");
  }, [multiplier]);

  const quitToMenu = useCallback(() => {
    setScene("menu");
  }, []);

  // カードをめくった瞬間にリズムを再生する（中身はrevealOnFlip=falseで隠したまま）
  const handleFlip = useCallback((_index: number, value: string) => {
    audioRef.current?.playRhythm(NAME_PATTERN[value]);
  }, []);

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#818cf8",
        "--accent-2": "#c084fc",
        "--pink": "#f472b6",
        "--grad-accent": "linear-gradient(135deg, #818cf8 0%, #c084fc 50%, #f472b6 100%)"
      } as React.CSSProperties}
      title="リズム感神経衰弱"
      description={
        <>
          カードをめくってドラムのリズムを聴き分け、<br />同じパターンのペアを揃えよう！
        </>
      }
      introContent={<p>※ここにゲームの詳しいルールや紹介文が入ります。</p>}
      menuControls={
        <>
          <p className="menu-label">各リズムの組数</p>
          <div className="option-row">
            {MULTIPLIERS.map((m) => (
              <button
                key={m}
                className={`option-button ${m === multiplier ? "selected" : ""}`}
                onClick={() => setMultiplier(m)}
              >
                ×{m}
                <span className="option-sub">
                  {m}組 / {m * 2}枚
                </span>
              </button>
            ))}
          </div>

          <p className="menu-total">
            合計 <strong>{totalCards}</strong> 枚
            <span className="menu-total-sub">
              （8種類 × {multiplier}組 × 2）
            </span>
          </p>

          <button
            className="start-button"
            onClick={startGame}
          >
            開始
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
          onFlip={handleFlip}
          onQuit={quitToMenu}
        />
      )}
    </GameLayout>
  );
}
