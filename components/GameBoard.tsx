"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Card, { CardData } from "./Card";
import GameHeader from "./GameHeader";
import GameResult from "./GameResult";
import styles from "./GameBoard.module.css";

type GameBoardProps = {
  cardDefinitions?: Omit<CardData, "uid">[];
  initialDeck?: Omit<CardData, "uid">[];
  backLink?: string;
  onQuit?: () => void;
  theme?: "vegetable" | "color" | "language" | "morse" | "knowledge";
};

function buildDeck(definitions: Omit<CardData, "uid">[]): CardData[] {
  const deck: CardData[] = [];
  definitions.forEach((def) => {
    deck.push({ uid: deck.length, ...def });
    deck.push({ uid: deck.length, ...def });
  });
  return shuffle(deck);
}

function shuffle(cards: CardData[]): CardData[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.map((card, index) => ({ ...card, uid: index }));
}

// no longer need formatTime as we use toFixed(1)

export default function GameBoard({ cardDefinitions, initialDeck, backLink = "/", onQuit, theme }: GameBoardProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [lockBoard, setLockBoard] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef<number>(0);

  // 依存配列による再レンダリング防止のため参照を保持
  const defsRef = useRef(cardDefinitions);
  const initialDeckRef = useRef(initialDeck);
  useEffect(() => {
    defsRef.current = cardDefinitions;
    initialDeckRef.current = initialDeck;
  }, [cardDefinitions, initialDeck]);

  // 不一致めくり戻しの setTimeout。ラウンドをまたいで古いコールバックが
  // 新しいラウンドの状態を書き換えないよう、ラウンドごとに無効化する。
  const mismatchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roundIdRef = useRef(0);

  const clearMismatchTimeout = useCallback(() => {
    if (mismatchTimeoutRef.current !== null) {
      clearTimeout(mismatchTimeoutRef.current);
      mismatchTimeoutRef.current = null;
    }
  }, []);

  const initGame = useCallback(() => {
    roundIdRef.current += 1;
    clearMismatchTimeout();

    let newDeck: CardData[] = [];
    const iDeck = initialDeckRef.current;
    const defs = defsRef.current;

    if (iDeck) {
      newDeck = shuffle(iDeck.map((def, i) => ({ ...def, uid: i })));
    } else if (defs) {
      newDeck = buildDeck(defs);
    }
    setCards(newDeck);
    setFlipped([]);
    setMatched([]);
    setLockBoard(false);
    setElapsedMs(0);
    startRef.current = Date.now();
    setRunning(true);
  }, [clearMismatchTimeout]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // アンマウント時に保留中のタイマーを確実に破棄する
  useEffect(() => {
    return () => clearMismatchTimeout();
  }, [clearMismatchTimeout]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - startRef.current);
    }, 100);
    return () => clearInterval(interval);
  }, [running]);

  const isCleared = cards.length > 0 && matched.length === cards.length / 2;

  const handleClick = useCallback(
    (uid: number) => {
      if (lockBoard) return;
      // 既にめくっている / 一致済みのカードは無視
      if (flipped.includes(uid)) return;
      const card = cards.find((c) => c.uid === uid);
      if (!card || matched.includes(card.id)) return;
      if (flipped.length >= 2) return;

      const nextFlipped = [...flipped, uid];
      setFlipped(nextFlipped);

      if (nextFlipped.length === 2) {
        setLockBoard(true);
        const [firstUid, secondUid] = nextFlipped;
        const first = cards.find((c) => c.uid === firstUid)!;
        const second = cards.find((c) => c.uid === secondUid)!;

        if (first.id === second.id) {
          // 一致
          const nextMatched = [...matched, first.id];
          setMatched(nextMatched);
          setFlipped([]);
          setLockBoard(false);
          if (nextMatched.length === cards.length / 2) {
            setRunning(false);
            setElapsedMs(Date.now() - startRef.current);
          }
        } else {
          // 不一致: 1秒後に裏返す（現在のラウンドでのみ有効）
          const myRound = roundIdRef.current;
          mismatchTimeoutRef.current = setTimeout(() => {
            mismatchTimeoutRef.current = null;
            if (roundIdRef.current !== myRound) return;
            setFlipped([]);
            setLockBoard(false);
          }, 1000);
        }
      }
    },
    [cards, flipped, matched, lockBoard]
  );

  return (
    <div className={`${styles.wrapper} ${theme ? `theme-${theme}` : ""}`}>
      <GameHeader
        matchesFound={matched.length}
        totalPairs={cards.length > 0 ? cards.length / 2 : 0}
        elapsedMs={elapsedMs}
        onQuit={onQuit}
        backLink={backLink}
      />

      <div className={styles.board}>
        {cards.map((card) => (
          <Card
            key={card.uid}
            card={card}
            flipped={flipped.includes(card.uid)}
            matched={matched.includes(card.id)}
            onClick={handleClick}
          />
        ))}
      </div>

      {isCleared && (
        <GameResult
          elapsedMs={elapsedMs}
          onRetry={initGame}
          onQuit={onQuit}
          backLink={backLink}
        />
      )}
    </div>
  );
}
