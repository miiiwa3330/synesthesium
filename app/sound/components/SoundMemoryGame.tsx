"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioPlayer,
  buildAllNotes,
  createDeck,
  GameConstants,
  Scene,
} from "../lib/game";
import GameBoard from "@/components/GameBoard";
import GameLayout from "@/components/GameLayout";
import type { CardData } from "@/components/Card";

const MULTIPLIERS = GameConstants.MULTIPLIERS;
const WHITE_PER_OCTAVE = GameConstants.WHITE_PER_OCTAVE;

// 鍵盤データ（モジュールロード時に一度だけ生成）
const ALL_NOTES = buildAllNotes();
const WHITE_NOTES = ALL_NOTES.filter((n) => !n.black);
const BLACK_NOTES = ALL_NOTES.filter((n) => n.black);
const NAME_FREQ: Record<string, number> = Object.fromEntries(
  ALL_NOTES.map((n) => [n.name, n.freq])
);

// デフォルト選択：ドレミファソラシド（白鍵の最初の8音）
const DEFAULT_SELECTED = WHITE_NOTES.slice(0, 8).map((n) => n.name);

// 黒鍵の配置（白鍵基準の％）。各オクターブで ド♯,レ♯,ファ♯,ソ♯,ラ♯ の順
const WHITE_W = 100 / WHITE_NOTES.length;
const BLACK_W = WHITE_W * 0.62;
const BLACK_KEYS: { note: (typeof BLACK_NOTES)[number]; left: number }[] = (() => {
  const keys: { note: (typeof BLACK_NOTES)[number]; left: number }[] = [];
  let bi = 0;
  for (let o = 0; o < GameConstants.MAX_OCTAVES; o++) {
    for (const gap of [0, 1, 3, 4, 5]) {
      const boundary = o * WHITE_PER_OCTAVE + gap;
      keys.push({
        note: BLACK_NOTES[bi++],
        left: (boundary + 1) * WHITE_W - BLACK_W / 2,
      });
    }
  }
  return keys;
})();

export default function SoundMemoryGame() {
  const [scene, setScene] = useState<Scene>("menu");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(DEFAULT_SELECTED)
  );
  const [multiplier, setMultiplier] = useState<number>(MULTIPLIERS[0]);
  const [initialDeck, setInitialDeck] = useState<Omit<CardData, "uid">[]>([]);

  // 音声
  const audioRef = useRef<AudioPlayer | null>(null);

  // 鍵盤のなぞり操作用
  const selectedRef = useRef(selected);
  const dragRef = useRef(false);
  const modeRef = useRef<"add" | "remove">("add");

  useEffect(() => {
    if (audioRef.current === null) {
      audioRef.current = new AudioPlayer();
    }
    selectedRef.current = selected;
  }, [selected]);

  const noteCount = selected.size;
  const totalCards = noteCount * 2 * multiplier;

  // ===== 鍵盤のなぞり選択 =====
  const applyKey = useCallback((name: string, mode: "add" | "remove") => {
    const cur = selectedRef.current;
    const has = cur.has(name);
    if (mode === "add" && !has) {
      const next = new Set(cur);
      next.add(name);
      selectedRef.current = next;
      setSelected(next);
      audioRef.current?.playTone(NAME_FREQ[name]);
    } else if (mode === "remove" && has) {
      const next = new Set(cur);
      next.delete(name);
      selectedRef.current = next;
      setSelected(next);
    }
  }, []);

  const keyAt = (x: number, y: number): string | null => {
    const el = document.elementFromPoint(x, y);
    const key = el?.closest<HTMLElement>("[data-key]");
    return key?.dataset.key ?? null;
  };

  const onKeyboardDown = (e: React.PointerEvent) => {
    const name = keyAt(e.clientX, e.clientY);
    if (name === null) return;
    dragRef.current = true;
    modeRef.current = selectedRef.current.has(name) ? "remove" : "add";
    applyKey(name, modeRef.current);
  };

  const onKeyboardMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const name = keyAt(e.clientX, e.clientY);
    if (name !== null) applyKey(name, modeRef.current);
  };

  useEffect(() => {
    const end = () => {
      dragRef.current = false;
    };
    window.addEventListener("pointerup", end);
    return () => window.removeEventListener("pointerup", end);
  }, []);

  // ===== ゲーム開始 =====
  const startGame = useCallback(() => {
    if (selected.size === 0) return;
    const names = [...selected];
    const flatDeck = createDeck(names, multiplier);
    setInitialDeck(flatDeck.map((name) => ({ id: name, name })));
    setScene("game");
  }, [selected, multiplier]);

  const quitToMenu = useCallback(() => {
    setScene("menu");
  }, []);

  // カードをめくった瞬間に音を再生する（中身はrevealOnFlip=falseで隠したまま）
  const handleFlip = useCallback((card: CardData) => {
    audioRef.current?.playTone(NAME_FREQ[card.id]);
  }, []);

  return (
    <GameLayout
      scene={scene}
      themeVars={{
        "--accent": "#818cf8",
        "--accent-2": "#c084fc",
        "--pink": "#f472b6"
      } as React.CSSProperties}
      title="音階神経衰弱"
      description={
        <>
          カードをめくってドレミファソラシドの音を聴き分け、<br />同じ音階のペアを揃えよう！
        </>
      }
      introContent={
        <>
          <p className="intro-lead">
            見た目ではなく「音」だけを頼りに、同じ高さの音のペアを探す神経衰弱です。
          </p>
          <p>
            カードをめくると音が鳴りますが、中身は表示されません。
            正解のペアを当てるまで、どのカードがどの音だったかは耳と記憶だけが頼りです。
            絶対音感が無くても、高い・低いの差を手がかりに十分楽しめます。
          </p>

          <div className="intro-section">
            <h3>遊び方</h3>
            <ul>
              <li>鍵盤をタップ／なぞって、出題する音を選びます（3オクターブ・36音から自由に）。</li>
              <li>各音の組数を選ぶと、同じ音が「組数 × 2枚」ぶん配られます。</li>
              <li>STARTを押すと、伏せられたカードが並びます。</li>
              <li>カードをめくると音が鳴ります。もう1枚めくって同じ音ならペア成立です。</li>
              <li>ペアになったカードだけ、音階名が表示されます。</li>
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
            <h3>上達のコツ</h3>
            <ul>
              <li>まずはドレミファソラシド（白鍵8音）だけで、離れた音から覚えるのがおすすめです。</li>
              <li>慣れてきたら黒鍵を混ぜると、半音差の聴き分けが必要になり一気に難しくなります。</li>
              <li>音量が出せる環境か、イヤホンでのプレイが快適です。</li>
            </ul>
          </div>
        </>
      }
      menuControls={
        <>
          <p className="menu-label">音の種類（鍵盤をなぞって選択）</p>
          <div
            className="piano"
            onPointerDown={onKeyboardDown}
            onPointerMove={onKeyboardMove}
          >
            {WHITE_NOTES.map((n, i) => (
              <div
                key={n.name}
                data-key={n.name}
                role="button"
                aria-pressed={selected.has(n.name)}
                aria-label={n.name}
                className={`piano-key ${selected.has(n.name) ? "selected" : ""} ${
                  i !== 0 && i % WHITE_PER_OCTAVE === 0 ? "octave-start" : ""
                }`}
              >
                <span className="piano-key-label">{n.label}</span>
              </div>
            ))}
            {BLACK_KEYS.map((b) => (
              <div
                key={b.note.name}
                data-key={b.note.name}
                role="button"
                aria-pressed={selected.has(b.note.name)}
                aria-label={b.note.name}
                className={`piano-black ${
                  selected.has(b.note.name) ? "selected" : ""
                }`}
                style={{ left: `${b.left}%`, width: `${BLACK_W}%` }}
              />
            ))}
          </div>

          <p className="menu-label">各音の組数</p>
          <div className="option-row">
            {MULTIPLIERS.map((m) => (
              <button
                key={m}
                className={`option-button ${m === multiplier ? "selected" : ""}`}
                onClick={() => setMultiplier(m)}
              >
                ×{m}
                <span className="option-sub">
                  {m}組 / {m * 2}枚
                </span>
              </button>
            ))}
          </div>

          <p className="menu-total">
            合計 <strong>{totalCards}</strong> 枚
            <span className="menu-total-sub">
              （{noteCount}音 × {multiplier}組 × 2）
            </span>
          </p>

          <button
            className="start-button"
            onClick={startGame}
            disabled={noteCount === 0}
          >
            START
          </button>
        </>
      }
    >
      {scene === "game" && (
        <GameBoard
          initialDeck={initialDeck}
          theme="sound"
          flipDelayMs={GameConstants.CARD_FLIP_DELAY}
          matchDelayMs={GameConstants.CARD_FLIP_DELAY}
          revealOnFlip={false}
          frontIcon="♪"
          onFlip={handleFlip}
          onQuit={quitToMenu}
          // 音を聴き分けるモードは、カード同士が詰まっていると
          // 「どれを聴いたか」を見失いやすいので余白を広めに取る
          gapScale={2.2}
        />
      )}
    </GameLayout>
  );
}
