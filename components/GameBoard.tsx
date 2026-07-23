"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Card, { CardData } from "./Card";
import GameHeader from "./GameHeader";
import GameResult from "./GameResult";
import { shuffle } from "@/lib/shuffle";
import { useMemoryMatch } from "@/lib/useMemoryMatch";
import styles from "./GameBoard.module.css";

type GameBoardProps = {
  cardDefinitions?: Omit<CardData, "uid">[];
  initialDeck?: Omit<CardData, "uid">[];
  backLink?: string;
  onQuit?: () => void;
  theme?: "vegetable" | "color" | "language" | "morse" | "knowledge";
};

// シャッフル後に uid を並び順で振り直す（Card の key / クリック判定に使用）
function shuffleDeck(cards: CardData[]): CardData[] {
  return shuffle(cards).map((card, index) => ({ ...card, uid: index }));
}

function buildDeck(definitions: Omit<CardData, "uid">[]): CardData[] {
  const deck: CardData[] = [];
  definitions.forEach((def) => {
    deck.push({ uid: deck.length, ...def });
    deck.push({ uid: deck.length, ...def });
  });
  return shuffleDeck(deck);
}

export default function GameBoard({ cardDefinitions, initialDeck, backLink = "/", onQuit, theme }: GameBoardProps) {
  const [cards, setCards] = useState<CardData[]>([]);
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

  const initGame = useCallback(() => {
    let newDeck: CardData[] = [];
    const iDeck = initialDeckRef.current;
    const defs = defsRef.current;

    if (iDeck) {
      newDeck = shuffleDeck(iDeck.map((def, i) => ({ ...def, uid: i })));
    } else if (defs) {
      newDeck = buildDeck(defs);
    }
    setCards(newDeck);
    setElapsedMs(0);
    startRef.current = Date.now();
    setRunning(true);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - startRef.current);
    }, 100);
    return () => clearInterval(interval);
  }, [running]);

  const handleComplete = useCallback(() => {
    setRunning(false);
    setElapsedMs(Date.now() - startRef.current);
  }, []);

  // カードの「一致キー」の並び（uidと同じ並び順）をマッチングロジックに渡す
  const deck = useMemo(() => cards.map((c) => c.id), [cards]);
  const { states, matchesFound, totalPairs, isCleared, flip } = useMemoryMatch({
    deck,
    flipDelayMs: 1000,
    // 一致は元の挙動どおり即座に確定させる（不一致のみ1秒待って裏返す）
    matchDelayMs: 0,
    onComplete: handleComplete,
  });

  return (
    <div className={`${styles.wrapper} ${theme ? `theme-${theme}` : ""}`}>
      <GameHeader
        matchesFound={matchesFound}
        totalPairs={totalPairs}
        elapsedMs={elapsedMs}
        onQuit={onQuit}
        backLink={backLink}
      />

      <div className={styles.board}>
        {cards.map((card) => (
          <Card
            key={card.uid}
            card={card}
            flipped={states[card.uid] === "flipped"}
            matched={states[card.uid] === "matched"}
            onClick={flip}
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
