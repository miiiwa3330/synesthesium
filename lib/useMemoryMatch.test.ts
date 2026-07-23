// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMemoryMatch } from "./useMemoryMatch";

describe("useMemoryMatch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("initializes all cards as hidden and totalPairs from deck length", () => {
    const deck = ["a", "a", "b", "b"];
    const { result } = renderHook(() => useMemoryMatch({ deck, flipDelayMs: 500 }));

    expect(result.current.states).toEqual(["hidden", "hidden", "hidden", "hidden"]);
    expect(result.current.totalPairs).toBe(2);
    expect(result.current.matchesFound).toBe(0);
    expect(result.current.isCleared).toBe(false);
  });

  it("marks two matching cards as matched after the flip delay, without waiting for a mismatch", () => {
    const deck = ["a", "a", "b", "b"];
    const { result } = renderHook(() => useMemoryMatch({ deck, flipDelayMs: 500 }));

    act(() => result.current.flip(0));
    act(() => result.current.flip(1));
    act(() => vi.advanceTimersByTime(500));

    expect(result.current.states[0]).toBe("matched");
    expect(result.current.states[1]).toBe("matched");
    expect(result.current.matchesFound).toBe(1);
  });

  it("resolves a match immediately when matchDelayMs=0, independent of flipDelayMs", () => {
    const deck = ["a", "a", "b", "b"];
    const { result } = renderHook(() =>
      useMemoryMatch({ deck, flipDelayMs: 1000, matchDelayMs: 0 })
    );

    act(() => result.current.flip(0));
    act(() => result.current.flip(1));
    // matchDelayMs=0 なので、advanceTimersByTime(0) だけで確定するはず
    act(() => vi.advanceTimersByTime(0));

    expect(result.current.states[0]).toBe("matched");
    expect(result.current.states[1]).toBe("matched");
    expect(result.current.matchesFound).toBe(1);
  });

  it("flips mismatched cards back to hidden after the delay", () => {
    const deck = ["a", "a", "b", "b"];
    const { result } = renderHook(() => useMemoryMatch({ deck, flipDelayMs: 500 }));

    act(() => result.current.flip(0));
    act(() => result.current.flip(2)); // "a" と "b" は不一致
    expect(result.current.states[0]).toBe("flipped");
    expect(result.current.states[2]).toBe("flipped");

    act(() => vi.advanceTimersByTime(500));
    expect(result.current.states[0]).toBe("hidden");
    expect(result.current.states[2]).toBe("hidden");
    expect(result.current.matchesFound).toBe(0);
  });

  it("ignores a third flip while a pair is still resolving", () => {
    const deck = ["a", "a", "b", "b"];
    const { result } = renderHook(() => useMemoryMatch({ deck, flipDelayMs: 500 }));

    act(() => result.current.flip(0));
    act(() => result.current.flip(2)); // 不一致、判定待ち中
    act(() => result.current.flip(3)); // この間は無視されるはず

    expect(result.current.states[3]).toBe("hidden");
  });

  it("calls onComplete exactly once, when the last pair is matched", () => {
    const deck = ["a", "a", "b", "b"];
    const onComplete = vi.fn();
    const { result } = renderHook(() =>
      useMemoryMatch({ deck, flipDelayMs: 500, onComplete })
    );

    act(() => result.current.flip(0));
    act(() => result.current.flip(1));
    act(() => vi.advanceTimersByTime(500));
    expect(onComplete).not.toHaveBeenCalled();

    act(() => result.current.flip(2));
    act(() => result.current.flip(3));
    act(() => vi.advanceTimersByTime(500));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(result.current.isCleared).toBe(true);
  });

  it("resets synchronously (no stale 'matched' flash) when the deck reference changes mid-render", () => {
    const deckA = ["a", "a"];
    const deckB = ["b", "b"];
    const { result, rerender } = renderHook(
      ({ deck }: { deck: string[] }) => useMemoryMatch({ deck, flipDelayMs: 500 }),
      { initialProps: { deck: deckA } }
    );

    act(() => result.current.flip(0));
    act(() => result.current.flip(1));
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.states).toEqual(["matched", "matched"]);

    rerender({ deck: deckB });
    // 新しいdeckを渡した直後のレンダーで、既にリセットされているべき
    // （useEffectを待たずに反映される = ちらつき無し）
    expect(result.current.states).toEqual(["hidden", "hidden"]);
    expect(result.current.matchesFound).toBe(0);
  });

  it("ignores a stale mismatch timeout fired after a new round has already started", () => {
    const deckA = ["a", "b"]; // 不一致になる組み合わせ
    const deckB = ["c", "c", "d", "d"];
    const { result, rerender } = renderHook(
      ({ deck }: { deck: string[] }) => useMemoryMatch({ deck, flipDelayMs: 500 }),
      { initialProps: { deck: deckA } }
    );

    act(() => result.current.flip(0));
    act(() => result.current.flip(1)); // 不一致、500ms後に戻る予定

    // 判定待ちの間に新ラウンドが始まる
    rerender({ deck: deckB });
    expect(result.current.states).toEqual(["hidden", "hidden", "hidden", "hidden"]);

    // 古いラウンドのタイマーが発火しても、新ラウンドの状態を破壊しない
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.states).toEqual(["hidden", "hidden", "hidden", "hidden"]);
    expect(result.current.matchesFound).toBe(0);

    // 新ラウンドは正常に遊べる
    act(() => result.current.flip(0));
    act(() => result.current.flip(1));
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.states[0]).toBe("matched");
    expect(result.current.states[1]).toBe("matched");
  });
});
