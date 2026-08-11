"use client";

import {
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Card, { CardData } from "./Card";
import GameHeader from "./GameHeader";
import GameResult from "./GameResult";
import { shuffle } from "@/lib/shuffle";
import { useMemoryMatch } from "@/lib/useMemoryMatch";
import { computeGridFit } from "@/lib/gridFit";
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
  onFlip?: (card: CardData) => void;
  // 既に揃ったカードをタップした時に呼ばれる。
  // 指定するとカードにスピーカーの目印が付き、何度でも聞き直せるようになる。
  onReplay?: (card: CardData) => void;
  // カード同士の余白の倍率。1 より大きくすると間隔が広がる
  // （そのぶんカードは小さくなる）。
  gapScale?: number;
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
  onReplay,
  gapScale = 1,
}: GameBoardProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  // 一時停止をまたいでも正しい経過時間を出せるよう、
  // 「確定済みの経過時間(baseRef)」＋「計測中の区間(startRef起点)」で持つ。
  const baseRef = useRef(0);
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
    baseRef.current = 0;
    startRef.current = Date.now();
    setElapsedMs(0);
    setPaused(false);
    setRunning(true);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsedMs(baseRef.current + (Date.now() - startRef.current));
    }, 100);
    return () => clearInterval(interval);
  }, [running]);

  const handleComplete = useCallback(() => {
    setRunning(false);
    baseRef.current += Date.now() - startRef.current;
    setElapsedMs(baseRef.current);
  }, []);

  // STOP / RESUME。停止中はタイマーを止め、盤面も伏せて（見えなくして）
  // 覚え直しに使えないようにする。
  const togglePause = useCallback(() => {
    if (paused) {
      startRef.current = Date.now();
      setPaused(false);
      setRunning(true);
    } else {
      baseRef.current += Date.now() - startRef.current;
      setElapsedMs(baseRef.current);
      setPaused(true);
      setRunning(false);
    }
  }, [paused]);

  // カードの「一致キー」の並び（uidと同じ並び順）をマッチングロジックに渡す
  const deck = useMemo(() => cards.map((c) => c.id), [cards]);

  const handleFlip = useCallback(
    (index: number) => {
      const card = cards[index];
      if (card) onFlip?.(card);
    },
    [cards, onFlip]
  );

  const { states, matchesFound, totalPairs, isCleared, flip } = useMemoryMatch({
    deck,
    flipDelayMs,
    matchDelayMs,
    onFlip: onFlip ? handleFlip : undefined,
    onComplete: handleComplete,
  });

  // uid は shuffleDeck で並び順に振り直しているので、cards/states の添字と一致する。
  const handleCardClick = useCallback(
    (uid: number) => {
      if (paused) return;
      const card = cards[uid];
      if (!card) return;
      // 揃ったカードはもう一度めくれない代わりに、音を鳴らし直せる
      if (states[uid] === "matched") {
        onReplay?.(card);
        return;
      }
      flip(uid);
    },
    [paused, cards, states, onReplay, flip]
  );

  // ===== カード表示エリアの実測サイズに合わせて、列数・カードサイズを算出 =====
  // ゲーム中はスクロールさせない方針のため、CSSのみの可変グリッドではなく
  // 実際の表示領域(幅・高さ)を測って「はみ出さない最大サイズ」を計算する。
  const boardAreaRef = useRef<HTMLDivElement>(null);
  const [areaSize, setAreaSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = boardAreaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setAreaSize({ width: rect.width, height: rect.height });
  }, []);

  useEffect(() => {
    const el = boardAreaRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setAreaSize({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const gap = Math.max(6, Math.min(16, areaSize.width * 0.012)) * gapScale;
  const { columns, cardWidth } = useMemo(
    () => computeGridFit(cards.length, areaSize.width, areaSize.height, { gap }),
    [cards.length, areaSize.width, areaSize.height, gap]
  );

  return (
    <div className={`${styles.wrapper} ${theme ? `theme-${theme}` : ""}`}>
      <GameHeader
        matchesFound={matchesFound}
        totalPairs={totalPairs}
        elapsedMs={elapsedMs}
        paused={paused}
        onTogglePause={isCleared ? undefined : togglePause}
        onQuit={onQuit}
        onRestart={initGame}
        backLink={backLink}
      />

      <div className={styles.boardArea} ref={boardAreaRef}>
        <div
          className={styles.board}
          style={{
            gridTemplateColumns: `repeat(${columns}, ${cardWidth}px)`,
            gap: `${gap}px`,
            // カード内の文字や記号のサイズをカードの実寸に追随させるための変数
            ["--card-w" as string]: `${cardWidth}px`,
            // 一時停止中は盤面を隠す。visibility なら領域（＝レイアウト計算）は
            // そのまま残るので、再開時にカードが動かない。
            visibility: paused ? "hidden" : "visible",
          }}
        >
          {cards.map((card) => (
            <Card
              key={card.uid}
              card={card}
              flipped={states[card.uid] === "flipped"}
              matched={states[card.uid] === "matched"}
              onClick={handleCardClick}
              revealOnFlip={revealOnFlip}
              frontIcon={frontIcon}
              replayable={Boolean(onReplay) && card.replayable !== false}
            />
          ))}
        </div>

        {paused && (
          <div className={styles.pauseOverlay}>
            <p className={styles.pauseTitle}>STOP</p>
            <p className={styles.pauseText}>一時停止中です。タイムも止まっています。</p>
            <button type="button" className="start-button" onClick={togglePause}>
              RESUME
            </button>
          </div>
        )}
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
