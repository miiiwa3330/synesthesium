"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioPlayer,
  BubbleLayout,
  computeBubbleLayout,
  createDeck,
  GameConstants,
  Scene,
  ALL_RHYTHMS,
  NAME_PATTERN,
} from "../lib/game";
import GameLayout from "@/components/GameLayout";
import GameHeader from "@/components/GameHeader";
import GameResult from "@/components/GameResult";
import { useMemoryMatch } from "@/lib/useMemoryMatch";

const MULTIPLIERS = GameConstants.MULTIPLIERS;

export default function RhythmMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [multiplier, setMultiplier] = useState<number>(MULTIPLIERS[0]);

  // ゲーム進行中の状態
  const [deck, setDeck] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [layout, setLayout] = useState<BubbleLayout | null>(null);

  // 音声・タイマー
  const audioRef = useRef<AudioPlayer | null>(null);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (audioRef.current === null) {
      audioRef.current = new AudioPlayer();
    }
  }, []);

  const getElapsed = useCallback(() => {
    return (Date.now() - startTimeRef.current) / 1000;
  }, []);

  const totalCards = ALL_RHYTHMS.length * 2 * multiplier;

  // ===== ゲーム開始 =====
  const startGame = useCallback(() => {
    const names = ALL_RHYTHMS.map(r => r.name);
    const newDeck = createDeck(names, multiplier);

    setDeck(newDeck);
    setElapsed(0);
    setLayout(
      computeBubbleLayout(newDeck.length, window.innerWidth, window.innerHeight)
    );
    startTimeRef.current = Date.now();
    setScene("game");
  }, [multiplier]);

  const handleFlip = useCallback((_index: number, value: string) => {
    audioRef.current?.playRhythm(NAME_PATTERN[value]);
  }, []);

  const handleComplete = useCallback(() => {
    setElapsed(getElapsed());
  }, [getElapsed]);

  const { states, matchesFound, totalPairs, isCleared, flip } = useMemoryMatch({
    deck,
    flipDelayMs: GameConstants.CARD_FLIP_DELAY,
    onFlip: handleFlip,
    onComplete: handleComplete,
  });

  // タイマー
  useEffect(() => {
    if (scene !== "game" || isCleared) return;
    const interval = setInterval(() => setElapsed(getElapsed()), 100);
    return () => clearInterval(interval);
  }, [scene, isCleared, getElapsed]);

  const quitToMenu = useCallback(() => {
    setScene("menu");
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
      <GameHeader
        matchesFound={matchesFound}
        totalPairs={totalPairs}
        elapsedMs={elapsed * 1000}
        onQuit={quitToMenu}
      />

        {layout && (
          <div
            className="bubble-field"
            style={{ width: layout.width, height: layout.height }}
          >
            {deck.map((rhythmName, i) => {
              const state = states[i] ?? "hidden";
              const pos = layout.positions[i];
              const d = layout.diameter;
              return (
                <button
                  key={i}
                  type="button"
                  className={`bubble ${state !== "hidden" ? state : ""}`}
                  onClick={() => flip(i)}
                  aria-label={state === "matched" ? `リズム成立` : "シャボン玉"}
                  style={{
                    width: d,
                    height: d,
                    left: pos.x - d / 2,
                    top: pos.y - d / 2,
                  }}
                >
                  <span className="bubble-face">
                    {state === "matched" ? (
                      <span className="bubble-note">★</span>
                    ) : state === "flipped" ? (
                      <span className="bubble-wave" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : (
                      <span className="bubble-icon" aria-hidden="true">
                        🥁
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {isCleared && (
          <GameResult
            elapsedMs={elapsed * 1000}
            onRetry={startGame}
            onQuit={quitToMenu}
          />
        )}
    </GameLayout>
  );
}
