"use client";

import { useCallback, useMemo, useState } from "react";
import GameBoard from "@/components/GameBoard";
import CountStepper from "@/components/CountStepper";
import GameLayout, { Scene } from "@/components/GameLayout";
import {
  buildColorCards,
  ColorCard,
  COLOR_FAMILIES,
  DEFAULT_FAMILY_IDS,
  DEFAULT_PAIR_COUNT,
  hslToHex,
  MAX_PAIR_COUNT,
  MIN_PAIR_COUNT,
} from "@/lib/colors";

// カラーカードに出す代表色（その系統の中間の明るさ）
const FAMILY_PREVIEW: Record<string, string> = Object.fromEntries(
  COLOR_FAMILIES.map((f) => [
    f.id,
    hslToHex(f.hue, f.saturation, (f.lightFrom + f.lightTo) / 2),
  ])
);

export default function ColorMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [familyIds, setFamilyIds] = useState<string[]>(DEFAULT_FAMILY_IDS);
  const [pairCount, setPairCount] = useState<number>(DEFAULT_PAIR_COUNT);
  const [cardDefinitions, setCardDefinitions] = useState<ColorCard[]>([]);

  // 最低1色は選ばれている状態を保つ（0色だと出題できないため）
  const toggleFamily = useCallback((id: string) => {
    setFamilyIds((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((f) => f !== id);
      }
      return [...prev, id];
    });
  }, []);

  // 選択中の設定でどんな色が出るかをメニュー上でプレビューする
  const preview = useMemo(
    () => buildColorCards(familyIds, pairCount),
    [familyIds, pairCount]
  );

  const startGame = useCallback(() => {
    setCardDefinitions(buildColorCards(familyIds, pairCount));
    setScene("game");
  }, [familyIds, pairCount]);

  const quitGame = () => setScene("menu");

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#ff9a9e",
        "--accent-2": "#fecfef",
        "--pink": "#a1c4fd"
      } as React.CSSProperties}
      title="色覚神経衰弱"
      description="微妙な色の違いを見分けて、まったく同じ色のペアを揃えよう！"
      introContent={
        <>
          <p className="intro-lead">
            同じ色のカード同士を合わせる神経衰弱です。ただし並ぶのは、同じ系統の
            ほんのわずかに違う色ばかり。色を見分ける力が試されます。
          </p>
          <p>
            出題する色は{COLOR_FAMILIES.length}種類の代表色から選べます。選んだ系統の中で
            明るさを少しずつずらした色が作られるので、種類数を増やすほど1枚ごとの差が
            小さくなり、難易度が上がっていきます。
          </p>

          <div className="intro-section">
            <h3>遊び方</h3>
            <ul>
              <li>カラーカードをタップして、出題する色の系統を選びます（複数選択できます）。</li>
              <li>カードの種類数を{MIN_PAIR_COUNT}〜{MAX_PAIR_COUNT}種類の中から選びます。</li>
              <li>STARTを押すと、選んだ種類数 × 2枚のカードが裏向きに並びます。</li>
              <li>カードを2枚めくって、まったく同じ色ならペア成立です。</li>
              <li>すべてのペアを揃えるとクリア。かかったタイムが記録されます。</li>
            </ul>
          </div>

          <div className="intro-section">
            <h3>ゲーム中の操作</h3>
            <ul>
              <li>STOP … 一時停止します。タイムも止まり、盤面は見えなくなります。</li>
              <li>Restart … 同じ設定でカードを配り直し、最初からやり直します。</li>
              <li>Quit … ゲームをやめてこの設定画面に戻ります。</li>
            </ul>
          </div>

          <div className="intro-section">
            <h3>難易度の目安</h3>
            <ul>
              <li>複数の系統を選ぶと色の違いが大きくなり、易しくなります。</li>
              <li>1系統だけを選ぶと、同系色の濃淡だけで勝負する高難度モードになります。</li>
              <li>ディスプレイの明るさや角度で見え方が変わります。正面から見るのがおすすめです。</li>
            </ul>
          </div>
        </>
      }
      menuControls={
        <>
          <p className="menu-label">出題する色（複数選択できます）</p>
          <div className="swatch-grid">
            {COLOR_FAMILIES.map((family) => {
              const selected = familyIds.includes(family.id);
              return (
                <button
                  key={family.id}
                  type="button"
                  className={`swatch ${selected ? "selected" : ""}`}
                  onClick={() => toggleFamily(family.id)}
                  aria-pressed={selected}
                  aria-label={family.name}
                >
                  <span
                    className="swatch-chip"
                    style={{ backgroundColor: FAMILY_PREVIEW[family.id] }}
                  />
                  <span className="swatch-name">{family.name}</span>
                </button>
              );
            })}
          </div>

          <p className="menu-label">カードの種類数</p>
          <CountStepper
            value={pairCount}
            min={MIN_PAIR_COUNT}
            max={MAX_PAIR_COUNT}
            onChange={setPairCount}
            unit="種"
            sub={`${MIN_PAIR_COUNT}〜${MAX_PAIR_COUNT}種類`}
            ariaLabel="カードの種類数"
          />

          <div className="swatch-preview" aria-hidden="true">
            {preview.map((card) => (
              <span
                key={card.id}
                className="swatch-preview-chip"
                style={{ backgroundColor: card.hex }}
              />
            ))}
          </div>

          <p className="menu-total">
            合計 <strong>{pairCount * 2}</strong> 枚
            <span className="menu-total-sub">
              （{pairCount}種類 × 2 / {familyIds.length}系統から出題）
            </span>
          </p>

          <button className="start-button" onClick={startGame}>
            START
          </button>
        </>
      }
    >
      {scene === "game" && (
        <GameBoard
          cardDefinitions={cardDefinitions}
          theme="color"
          onQuit={quitGame}
        />
      )}
    </GameLayout>
  );
}
