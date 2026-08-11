"use client";

import { useCallback, useEffect, useState } from "react";
import GameBoard from "@/components/GameBoard";
import CountStepper from "@/components/CountStepper";
import GameLayout, { Scene } from "@/components/GameLayout";
import type { CardData } from "@/components/Card";
import { shuffle } from "@/lib/shuffle";
import { primeSpeech, speak } from "@/lib/speech";
import {
  DEFAULT_LANGUAGE_CODES,
  DEFAULT_PAIR_COUNT,
  LANGUAGE_BY_CODE,
  LanguageCode,
  LANGUAGES,
  MAX_PAIR_COUNT,
  MIN_PAIR_COUNT,
  SELECTABLE_LANGUAGE_COUNT,
  WORDS,
} from "@/lib/languages";

export default function LanguageMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [codes, setCodes] = useState<LanguageCode[]>(DEFAULT_LANGUAGE_CODES);
  const [pairCount, setPairCount] = useState<number>(DEFAULT_PAIR_COUNT);
  const [initialDeck, setInitialDeck] = useState<Omit<CardData, "uid">[]>([]);

  // 読み上げ音声は非同期に読み込まれるブラウザがあるため、先に温めておく
  useEffect(() => {
    primeSpeech();
  }, []);

  // 常に2言語ちょうどを選んだ状態にする。
  // 3つ目を押したときは、先に選んでいた方から押し出す。
  const toggleLanguage = useCallback((code: LanguageCode) => {
    setCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length <= SELECTABLE_LANGUAGE_COUNT - 1
          ? prev
          : prev.filter((c) => c !== code);
      }
      const next = [...prev, code];
      return next.slice(Math.max(0, next.length - SELECTABLE_LANGUAGE_COUNT));
    });
  }, []);

  const isReady = codes.length === SELECTABLE_LANGUAGE_COUNT;

  const startGame = useCallback(() => {
    if (!isReady) return;
    const [first, second] = codes;
    // 保存している単語からランダムに出題する
    const picked = shuffle(WORDS).slice(0, pairCount);
    const deck: Omit<CardData, "uid">[] = picked.flatMap((word) => [
      { id: word.id, text: word[first], side: first },
      { id: word.id, text: word[second], side: second },
    ]);
    setInitialDeck(deck);
    setScene("game");
  }, [codes, isReady, pairCount]);

  const quitGame = () => setScene("menu");

  // めくったカード・揃ったあとのカードを、その言語で読み上げる
  const pronounce = useCallback((card: CardData) => {
    const language = LANGUAGE_BY_CODE[card.side as LanguageCode];
    if (!language || !card.text) return;
    speak(card.text, language.speechLang);
  }, []);

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#d4a373",
        "--accent-2": "#faedcd",
        "--pink": "#e9edc9"
      } as React.CSSProperties}
      title="言語神経衰弱"
      description="2つの言語を選んで、同じ意味の単語ペアを見つけよう！"
      introContent={
        <>
          <p className="intro-lead">
            違う言語で書かれた「同じ意味の単語」を組み合わせる神経衰弱です。
            めくったカードはその言語の発音で読み上げられます。
          </p>
          <p>
            日本語を含む{LANGUAGES.length}言語から2つを選んでプレイします。日本語を外して
            英語×フランス語のように組み合わせれば、日本語を経由しない語彙トレーニングにもなります。
            出題される単語は、収録している{WORDS.length}語からランダムに選ばれます。
          </p>

          <div className="intro-section">
            <h3>遊び方</h3>
            <ul>
              <li>言語を2つ選びます（3つ目を選ぶと、先に選んでいた方が外れます）。</li>
              <li>カードの種類数を{MIN_PAIR_COUNT}〜{MAX_PAIR_COUNT}種類の中から選びます。</li>
              <li>STARTを押すと、2言語の単語カードが混ざって裏向きに並びます。</li>
              <li>カードをめくると単語が表示され、その言語で読み上げられます。</li>
              <li>2枚が同じ意味の単語同士ならペア成立です。</li>
            </ul>
          </div>

          <div className="intro-section">
            <h3>発音について</h3>
            <ul>
              <li>めくったカードは自動で読み上げられます。</li>
              <li>すでに正解して表向きになったカードも、タップすれば何度でも聞き直せます。</li>
              <li>読み上げにはブラウザの音声合成を使っています。端末に対応する音声が入っていない言語では音が出ないことがあります。</li>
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
        </>
      }
      menuControls={
        <>
          <p className="menu-label">言語を2つ選ぶ</p>
          <div className="lang-grid">
            {LANGUAGES.map((language) => {
              const selected = codes.includes(language.code);
              return (
                <button
                  key={language.code}
                  type="button"
                  className={`lang-button ${selected ? "selected" : ""}`}
                  onClick={() => toggleLanguage(language.code)}
                  aria-pressed={selected}
                >
                  <span className="lang-code">{language.short}</span>
                  <span className="lang-name">{language.name}</span>
                </button>
              );
            })}
          </div>
          <p className="menu-hint">
            {isReady
              ? `${LANGUAGE_BY_CODE[codes[0]].name} × ${LANGUAGE_BY_CODE[codes[1]].name} で出題します`
              : "あと1言語選んでください"}
          </p>

          <p className="menu-label">カードの種類数</p>
          <CountStepper
            value={pairCount}
            min={MIN_PAIR_COUNT}
            max={MAX_PAIR_COUNT}
            onChange={setPairCount}
            unit="種"
            sub={`全${WORDS.length}語からランダム`}
            ariaLabel="カードの種類数"
          />

          <p className="menu-total">
            合計 <strong>{pairCount * 2}</strong> 枚
            <span className="menu-total-sub">（{pairCount}種類 × 2言語）</span>
          </p>

          <button className="start-button" onClick={startGame} disabled={!isReady}>
            START
          </button>
        </>
      }
    >
      {scene === "game" && (
        <GameBoard
          initialDeck={initialDeck}
          theme="language"
          onQuit={quitGame}
          onFlip={pronounce}
          onReplay={pronounce}
        />
      )}
    </GameLayout>
  );
}
