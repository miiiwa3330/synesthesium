"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MatchState = "hidden" | "flipped" | "matched";

export interface UseMemoryMatchOptions<T> {
  // 現在のラウンドの札（同値なら「揃った」とみなす）。
  // 参照が変わるたびに新しいラウンドとして内部状態をリセットする。
  deck: T[];
  // 不一致時にめくり直すまでの待ち時間 (ms)
  flipDelayMs: number;
  // 一致時に確定させるまでの待ち時間 (ms)。省略時は flipDelayMs と同じ。
  // GameBoard（vegetable等）は一致を即座に確定させたいので 0 を渡す。
  matchDelayMs?: number;
  // カードをめくった瞬間に呼ばれる（音を鳴らす等の副作用用）
  onFlip?: (index: number, value: T) => void;
  // 最後のペアが揃った瞬間に同期的に呼ばれる（タイマー停止などに使う）
  onComplete?: () => void;
}

export interface UseMemoryMatchResult {
  states: MatchState[];
  matchesFound: number;
  totalPairs: number;
  isCleared: boolean;
  flip: (index: number) => void;
}

// 「2枚めくって判定する」神経衰弱共通の状態管理。
// GameBoard / Rhythm / Sound の3箇所にほぼ同じ実装が重複しており、
// 判定待ちタイマーの後始末漏れによるレースコンディション（menu⇄game間で
// アンマウントされないRhythm/Soundで、判定待ち中に次のラウンドを始めると
// 古いタイマーが新ラウンドの状態を書き換えてしまう不具合）も3箇所とも
// 個別に抱えていたため、1箇所に統合した。
export function useMemoryMatch<T>({
  deck,
  flipDelayMs,
  matchDelayMs,
  onFlip,
  onComplete,
}: UseMemoryMatchOptions<T>): UseMemoryMatchResult {
  const [trackedDeck, setTrackedDeck] = useState(deck);
  const [states, setStates] = useState<MatchState[]>(() => deck.map(() => "hidden"));
  const [selected, setSelected] = useState<number[]>([]);
  const [matchesFound, setMatchesFound] = useState(0);

  const waitingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roundIdRef = useRef(0);

  // deck の参照が変わったら「新しいラウンド」として render 中に同期的に
  // state をリセットする。useEffectで遅延させると、新ラウンドの札に対して
  // 旧ラウンドの states（例: 全部 matched）が一瞬適用された状態が
  // 描画されてしまう（クリア画面からの「もう一度」で一瞬カードが全部
  // めくれて見える、等）。React公式の「propが変わったらstateをリセットする」
  // パターンに沿っている（ref操作はrender中に行えないため次のeffectに委ねる）。
  if (deck !== trackedDeck) {
    setTrackedDeck(deck);
    setStates(deck.map(() => "hidden"));
    setSelected([]);
    setMatchesFound(0);
  }

  // ref側の後始末（世代カウンタ更新・保留中タイマー破棄）。
  // 表示に関わるstateは上のrender中リセットで既に確定しているため、
  // ここが1tick遅れても見た目には影響しない。
  useEffect(() => {
    roundIdRef.current += 1;
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    waitingRef.current = false;
  }, [trackedDeck]);

  // アンマウント時に保留中のタイマーを確実に破棄する
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
    };
  }, []);

  const totalPairs = Math.floor(deck.length / 2);
  const isCleared = deck.length > 0 && matchesFound === totalPairs;

  const flip = useCallback(
    (index: number) => {
      if (waitingRef.current) return;
      if (selected.length >= 2) return;
      if (states[index] !== "hidden") return;

      onFlip?.(index, deck[index]);

      const nextStates = [...states];
      nextStates[index] = "flipped";
      const nextSelected = [...selected, index];
      setStates(nextStates);
      setSelected(nextSelected);

      if (nextSelected.length === 2) {
        waitingRef.current = true;
        const [i1, i2] = nextSelected;
        const isMatch = deck[i1] === deck[i2];
        const myRound = roundIdRef.current;
        const matchesBefore = matchesFound;

        timeoutRef.current = setTimeout(() => {
          timeoutRef.current = null;
          // 判定待ちの間に新ラウンドが始まっていたら何もしない
          if (roundIdRef.current !== myRound) return;

          setStates((prev) => {
            const updated = [...prev];
            updated[i1] = isMatch ? "matched" : "hidden";
            updated[i2] = isMatch ? "matched" : "hidden";
            return updated;
          });
          setSelected([]);
          waitingRef.current = false;

          if (isMatch) {
            const next = matchesBefore + 1;
            setMatchesFound(next);
            if (next === totalPairs) onComplete?.();
          }
        }, isMatch ? matchDelayMs ?? flipDelayMs : flipDelayMs);
      }
    },
    [selected, states, deck, onFlip, flipDelayMs, matchDelayMs, matchesFound, totalPairs, onComplete]
  );

  return { states, matchesFound, totalPairs, isCleared, flip };
}
