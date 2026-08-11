"use client";

import { KeyboardEvent, ReactNode } from "react";

export type CountStepperProps = {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  // 1回の増減量
  step?: number;
  // 数値に添える単位（例: "種"）
  unit?: ReactNode;
  // 数値の下に出す補足（例: "52枚"）
  sub?: ReactNode;
  // スクリーンリーダー向けの名前（例: "カードの種類数"）
  ariaLabel?: string;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// 「− 値 ＋」の数値ステッパー。選択肢を固定の候補から選ばせるのではなく
// 範囲内の任意の値を選ばせたい場面で使う（野菜神経衰弱のカード種類数など）。
// min/max は呼び出し側がデータ件数から算出できるので、データが増えても
// このコンポーネントには手を入れずに上限が追従する。
export default function CountStepper({
  value,
  min,
  max,
  onChange,
  step = 1,
  unit,
  sub,
  ariaLabel,
}: CountStepperProps) {
  const setValue = (next: number) => {
    const clamped = clamp(next, min, max);
    if (clamped !== value) onChange(clamped);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      setValue(value + step);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      setValue(value - step);
    } else if (event.key === "Home") {
      event.preventDefault();
      setValue(min);
    } else if (event.key === "End") {
      event.preventDefault();
      setValue(max);
    }
  };

  return (
    <div className="stepper">
      <button
        type="button"
        className="stepper-button"
        onClick={() => setValue(value - step)}
        disabled={value <= min}
        aria-label="減らす"
      >
        −
      </button>

      <div
        className="stepper-value"
        role="spinbutton"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={handleKeyDown}
      >
        <span className="stepper-number">
          {value}
          {unit !== undefined && <span className="stepper-unit">{unit}</span>}
        </span>
        {sub !== undefined && <span className="stepper-sub">{sub}</span>}
      </div>

      <button
        type="button"
        className="stepper-button"
        onClick={() => setValue(value + step)}
        disabled={value >= max}
        aria-label="増やす"
      >
        +
      </button>
    </div>
  );
}
