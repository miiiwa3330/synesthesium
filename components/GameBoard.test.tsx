// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import GameBoard from "./GameBoard";
import type { CardData } from "./Card";

// jsdom には ResizeObserver が無い。GameBoard は表示領域の実測に使うだけなので、
// 何も通知しないダミーで足りる（サイズ0 → gridFit のフォールバック値になる）。
beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

const onePair: Omit<CardData, "uid">[] = [
  { id: "a", text: "あ" },
  { id: "a", text: "あ" },
];

const twoPairs: Omit<CardData, "uid">[] = [
  { id: "a", text: "あ" },
  { id: "a", text: "あ" },
  { id: "b", text: "い" },
  { id: "b", text: "い" },
];

// 盤面のカードだけを拾う（ヘッダーのSTOP/Restart/Quitを除く）
function cardButtons(): HTMLElement[] {
  return screen
    .getAllByRole("button")
    .filter((el) => el.getAttribute("aria-label") !== null);
}

function flipCard(index: number) {
  act(() => {
    fireEvent.click(cardButtons()[index]);
  });
}

describe("GameBoard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    // vitest の globals を有効にしていないため、testing-library の
    // 自動クリーンアップが登録されない。明示的に片付ける。
    cleanup();
    vi.useRealTimers();
  });

  it("shows the pair count as numbers only and the time under a TIME label", () => {
    render(<GameBoard initialDeck={twoPairs} onQuit={vi.fn()} />);

    expect(screen.getByText("0/2")).toBeTruthy();
    expect(screen.getByText("TIME")).toBeTruthy();
    expect(screen.getByRole("button", { name: "STOP" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Restart" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Quit" })).toBeTruthy();
  });

  it("counts a matched pair and finishes the game", () => {
    render(<GameBoard initialDeck={onePair} />);

    flipCard(0);
    flipCard(1);
    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(screen.getByText("1/1")).toBeTruthy();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("replays a matched card instead of flipping it back", () => {
    const onReplay = vi.fn();
    render(<GameBoard initialDeck={onePair} onReplay={onReplay} />);

    flipCard(0);
    flipCard(1);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getByText("1/1")).toBeTruthy();

    flipCard(0);

    expect(onReplay).toHaveBeenCalledTimes(1);
    expect(onReplay.mock.calls[0][0]).toMatchObject({ id: "a", text: "あ" });
    // 揃った状態のまま（めくり直されていない）
    expect(screen.getByText("1/1")).toBeTruthy();
  });

  it("marks replayable cards for the screen reader, honouring replayable:false", () => {
    render(
      <GameBoard
        initialDeck={[
          { id: "a", text: "あ" },
          { id: "a", text: "ア", replayable: false },
        ]}
        onReplay={vi.fn()}
      />
    );

    flipCard(0);
    flipCard(1);
    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(screen.getByLabelText("あ（もう一度聞く）")).toBeTruthy();
    expect(screen.getByLabelText("ア")).toBeTruthy();
  });

  it("stops the clock and hides the board while paused, then resumes", () => {
    const { container } = render(<GameBoard initialDeck={twoPairs} />);
    const board = container.querySelector<HTMLElement>("[style*='grid-template-columns']")!;
    // 停止中はヘッダーと盤面の両方に RESUME が出るので、ヘッダー側に絞る
    const header = within(container.querySelector<HTMLElement>(".game-header")!);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const timeWhilePlaying = screen.getByText(/^\d+\.\d+s$/).textContent;
    expect(timeWhilePlaying).not.toBe("0.0s");

    act(() => {
      fireEvent.click(header.getByRole("button", { name: "STOP" }));
    });

    expect(header.getByRole("button", { name: "RESUME" })).toBeTruthy();
    expect(screen.getByText("一時停止中です。タイムも止まっています。")).toBeTruthy();
    expect(board.style.visibility).toBe("hidden");

    // 停止中はタイムが進まない
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText(/^\d+\.\d+s$/).textContent).toBe(timeWhilePlaying);

    // 停止中の盤面は支援技術からも見えない（visibility:hidden）
    expect(cardButtons()).toHaveLength(0);

    // DOM上のカードを直接押してもめくれない
    act(() => {
      fireEvent.click(board.querySelectorAll("button")[0]);
    });
    expect(screen.getByText("0/2")).toBeTruthy();

    act(() => {
      fireEvent.click(header.getByRole("button", { name: "RESUME" }));
    });
    expect(board.style.visibility).toBe("visible");
    expect(header.getByRole("button", { name: "STOP" })).toBeTruthy();
  });

  it("restarts with a fresh board and a reset clock", () => {
    render(<GameBoard initialDeck={onePair} />);

    flipCard(0);
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Restart" }));
    });

    expect(screen.getByText("0/1")).toBeTruthy();
    expect(screen.getByText("0.0s")).toBeTruthy();
    const board = within(document.body);
    expect(board.getAllByLabelText("裏向きのカード")).toHaveLength(2);
  });
});
