import { shuffle } from "@/lib/shuffle";

// ======================================
// 定数定義
// ======================================
export const GameConstants = {
  // 演出時間 (ミリ秒)
  CARD_FLIP_DELAY: 600,

  // リズム1小節あたりのステップ数と、1ステップの長さ(秒)。
  // 8ステップ × 0.18秒 = 約1.4秒のフレーズになる。
  STEPS: 8,
  STEP_SEC: 0.18,
} as const;

// 保存しておくリズムの種類数。メニューではこの範囲から出題数を選ぶ。
export const RHYTHM_COUNT = 50;

export type Scene = "menu" | "game";

export interface Rhythm {
  name: string; // 一意な識別名
  label: string; // 表示用
  steps: number[]; // 鳴らすステップ番号（0 起点）
  pattern: number[]; // 再生タイミング(秒)
}

// 8ステップのうち「1拍目は必ず鳴らし、残り7ステップから2〜4箇所を鳴らす」
// 組み合わせを列挙して、重複のないリズムを機械的に作る。
// （C(7,2)=21通り + C(7,3)=35通り = 56通り あるので 50種類を確保できる）
function buildRhythms(): Rhythm[] {
  const { STEPS, STEP_SEC } = GameConstants;
  const masks: number[] = [];

  for (let onsets = 3; onsets <= 5 && masks.length < RHYTHM_COUNT; onsets++) {
    for (let mask = 0; mask < 1 << (STEPS - 1); mask++) {
      // 1拍目(必ず鳴る)を足した鳴らす回数
      let bits = 1;
      for (let s = 0; s < STEPS - 1; s++) if (mask & (1 << s)) bits++;
      if (bits === onsets) masks.push(mask);
    }
  }

  return masks.slice(0, RHYTHM_COUNT).map((mask, index) => {
    const steps = [0];
    for (let s = 1; s < STEPS; s++) {
      if (mask & (1 << (s - 1))) steps.push(s);
    }
    return {
      name: `rhythm${index + 1}`,
      label: `リズム ${index + 1}`,
      steps,
      pattern: steps.map((s) => Number((s * STEP_SEC).toFixed(3))),
    };
  });
}

export const ALL_RHYTHMS: Rhythm[] = buildRhythms();

export const NAME_PATTERN: Record<string, number[]> = Object.fromEntries(
  ALL_RHYTHMS.map((r) => [r.name, r.pattern])
);

export const NAME_RHYTHM: Record<string, Rhythm> = Object.fromEntries(
  ALL_RHYTHMS.map((r) => [r.name, r])
);

// メニュー画面で選べる「カードの種類数（組数）」の範囲。
export const MIN_PAIR_COUNT = 1;
export const MAX_PAIR_COUNT = ALL_RHYTHMS.length;
export const DEFAULT_PAIR_COUNT = 8;

// 保存しているリズムから count 種類をランダムに選ぶ
export function pickRandomRhythms(count: number): Rhythm[] {
  return shuffle(ALL_RHYTHMS).slice(0, count);
}

// 各音を「pairsPerNote 組 = pairsPerNote×2 枚」並べてシャッフル
export function createDeck(noteNames: string[], pairsPerNote: number): string[] {
  const copies = pairsPerNote * 2;
  const deck: string[] = [];
  for (const name of noteNames) {
    for (let i = 0; i < copies; i++) deck.push(name);
  }

  return shuffle(deck);
}

// ======================================
// 音声再生クラス (Web Audio API)
// ======================================
export class AudioPlayer {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.audioContext) {
      try {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        this.audioContext = new Ctor();
      } catch (e) {
        console.warn("Web Audio API not supported", e);
        return null;
      }
    }
    // ユーザー操作後に再開（自動再生ポリシー対策）
    if (this.audioContext.state === "suspended") {
      void this.audioContext.resume();
    }
    return this.audioContext;
  }

  playRhythm(pattern: number[]): void {
    const ctx = this.getContext();
    if (!ctx || !pattern) return;

    const now = ctx.currentTime + 0.02;
    // ちょっとしたドラム/クリック音を複数回鳴らす
    pattern.forEach((delay, index) => {
      const t = now + delay;

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      // パーカッシブな音を作る。1拍目だけ少し高く鳴らして頭を分かりやすくする
      const startFreq = index === 0 ? 190 : 150;
      oscillator.frequency.setValueAtTime(startFreq, t);
      oscillator.frequency.exponentialRampToValueAtTime(40, t + 0.1);
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(index === 0 ? 1 : 0.72, t);
      gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

      oscillator.start(t);
      oscillator.stop(t + 0.1);
    });
  }
}
