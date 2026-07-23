"use client";

import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  theme?: "vegetable" | "color" | "language" | "morse" | "knowledge" | "sound" | "rhythm";
  // 不一致時にめくり直すまでの待ち時間 (ms)
  flipDelayMs?: number;
  // 一致確定までの待ち時間 (ms)。既定は0（即座に確定）
  matchDelayMs?: number;
  // めくった瞬間に中身を見せるか。false の場合、揃うまで中身を隠す
  // （音を聴き分けるモード向け）
  revealOnFlip?: boolean;
  // 裏面（伏せた状態）に表示するアイコン
  frontIcon?: ReactNode;
  // カードをめくった瞬間に呼ばれる（音を鳴らす等の副作用用）
  onFlip?: (index: number, value: string) => void;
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

export default function GameBoard({
  cardDefinitions,
  initialDeck,
  backLink = "/",
  onQuit,
  theme,
  flipDelayMs = 1000,
  matchDelayMs = 0,
  revealOnFlip = true,
  frontIcon,
  onFlip,
}: GameBoardProps) {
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
    flipDelayMs,
    matchDelayMs,
    onFlip,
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
            revealOnFlip={revealOnFlip}
            frontIcon={frontIcon}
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
