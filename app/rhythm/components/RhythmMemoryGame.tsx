"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioPlayer,
  BubbleLayout,
  CardState,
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

const MULTIPLIERS = GameConstants.MULTIPLIERS;

export default function RhythmMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [multiplier, setMultiplier] = useState<number>(MULTIPLIERS[0]);

  // ゲーム進行中の状態
  const [deck, setDeck] = useState<string[]>([]);
  const [cardStates, setCardStates] = useState<CardState[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchesFound, setMatchesFound] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [layout, setLayout] = useState<BubbleLayout | null>(null);

  // 音声・タイマー・パターン表
  const audioRef = useRef<AudioPlayer | null>(null);
  const waitingRef = useRef(false);
  const startTimeRef = useRef(0);

  // 判定待ちの setTimeout。menu⇄game間で本コンポーネントはアンマウントされないため、
  // ラウンドIDで世代管理し、古いラウンドのコールバックが新ラウンドの状態を
  // 書き換えないようにする。
  const flipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roundIdRef = useRef(0);

  const clearFlipTimeout = useCallback(() => {
    if (flipTimeoutRef.current !== null) {
      clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (audioRef.current === null) {
      audioRef.current = new AudioPlayer();
    }
  }, []);

  // アンマウント時に保留中のタイマーを確実に破棄する
  useEffect(() => {
    return () => clearFlipTimeout();
  }, [clearFlipTimeout]);

  const getElapsed = useCallback(() => {
    return (Date.now() - startTimeRef.current) / 1000;
  }, []);

  const totalCards = ALL_RHYTHMS.length * 2 * multiplier;

  // ===== ゲーム開始 =====
  const startGame = useCallback(() => {
    roundIdRef.current += 1;
    clearFlipTimeout();

    const names = ALL_RHYTHMS.map(r => r.name);
    const newDeck = createDeck(names, multiplier);

    setDeck(newDeck);
    setCardStates(new Array(newDeck.length).fill("hidden"));
    setSelectedCards([]);
    setMatchesFound(0);
    setElapsed(0);
    setCleared(false);
    setLayout(
      computeBubbleLayout(newDeck.length, window.innerWidth, window.innerHeight)
    );
    waitingRef.current = false;
    startTimeRef.current = Date.now();
    setScene("game");
  }, [multiplier, clearFlipTimeout]);

  const totalPairs = Math.floor(deck.length / 2);

  // タイマー
  useEffect(() => {
    if (scene !== "game" || cleared) return;
    const interval = setInterval(() => setElapsed(getElapsed()), 100);
    return () => clearInterval(interval);
  }, [scene, cleared, getElapsed]);

  // ===== カード（バブル）操作：常に2枚で判定 =====
  const handleCardClick = useCallback(
    (index: number) => {
      if (waitingRef.current || cleared) return;
      if (selectedCards.length >= 2) return;
      if (cardStates[index] !== "hidden") return;

      audioRef.current?.playRhythm(NAME_PATTERN[deck[index]]);

      const nextStates = [...cardStates];
      nextStates[index] = "flipped";
      const nextSelected = [...selectedCards, index];
      setCardStates(nextStates);
      setSelectedCards(nextSelected);

      if (nextSelected.length === 2) {
        waitingRef.current = true;
        const [idx1, idx2] = nextSelected;
        const isMatch = deck[idx1] === deck[idx2];
        const myRound = roundIdRef.current;

        flipTimeoutRef.current = setTimeout(() => {
          flipTimeoutRef.current = null;
          // 判定待ちの間にラウンドが切り替わっていたら何もしない
          if (roundIdRef.current !== myRound) return;

          setCardStates((prev) => {
            const updated = [...prev];
            updated[idx1] = isMatch ? "matched" : "hidden";
            updated[idx2] = isMatch ? "matched" : "hidden";
            return updated;
          });
          setSelectedCards([]);
          waitingRef.current = false;

          if (isMatch) {
            const nextMatches = matchesFound + 1;
            setMatchesFound(nextMatches);
            if (nextMatches === totalPairs) {
              setElapsed(getElapsed());
              setCleared(true);
            }
          }
        }, GameConstants.CARD_FLIP_DELAY);
      }
    },
    [cleared, selectedCards, cardStates, deck, matchesFound, totalPairs, getElapsed]
  );

  const quitToMenu = useCallback(() => {
    roundIdRef.current += 1;
    clearFlipTimeout();
    waitingRef.current = false;
    setCleared(false);
    setScene("menu");
  }, [clearFlipTimeout]);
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
              const state = cardStates[i] ?? "hidden";
              const pos = layout.positions[i];
              const d = layout.diameter;
              return (
                <button
                  key={i}
                  type="button"
                  className={`bubble ${state !== "hidden" ? state : ""}`}
                  onClick={() => handleCardClick(i)}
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

        {cleared && (
          <GameResult
            elapsedMs={elapsed * 1000}
            onRetry={startGame}
            onQuit={quitToMenu}
          />
        )}
    </GameLayout>
  );
}
