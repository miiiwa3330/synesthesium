export type MorseItem = {
  id: string;
  // 日本語側のカードに出す文字
  char: string;
  // 和文モールス符号（"." = 短点 / "-" = 長点）
  morse: string;
};

// 和文モールス符号（五十音順）。48音 + 数字10種の計58種類を保存しておき、
// ゲーム開始時にここから選ばれた種類数ぶんをランダムに出題する。
export const MORSE_ITEMS: MorseItem[] = [
  { id: "a", char: "あ", morse: "--.--" },
  { id: "i", char: "い", morse: ".-" },
  { id: "u", char: "う", morse: "..-" },
  { id: "e", char: "え", morse: "-.---" },
  { id: "o", char: "お", morse: ".-..." },
  { id: "ka", char: "か", morse: ".-.." },
  { id: "ki", char: "き", morse: "-.-.." },
  { id: "ku", char: "く", morse: "...-" },
  { id: "ke", char: "け", morse: "-.--" },
  { id: "ko", char: "こ", morse: "----" },
  { id: "sa", char: "さ", morse: "-.-.-" },
  { id: "shi", char: "し", morse: "--.-." },
  { id: "su", char: "す", morse: "---.-" },
  { id: "se", char: "せ", morse: ".---." },
  { id: "so", char: "そ", morse: "---." },
  { id: "ta", char: "た", morse: "-." },
  { id: "chi", char: "ち", morse: "..-." },
  { id: "tsu", char: "つ", morse: ".--." },
  { id: "te", char: "て", morse: ".-.--" },
  { id: "to", char: "と", morse: "..-.." },
  { id: "na", char: "な", morse: ".-." },
  { id: "ni", char: "に", morse: "-.-." },
  { id: "nu", char: "ぬ", morse: "...." },
  { id: "ne", char: "ね", morse: "--.-" },
  { id: "no", char: "の", morse: "..--" },
  { id: "ha", char: "は", morse: "-..." },
  { id: "hi", char: "ひ", morse: "--..-" },
  { id: "fu", char: "ふ", morse: "--.." },
  { id: "he", char: "へ", morse: "." },
  { id: "ho", char: "ほ", morse: "-.." },
  { id: "ma", char: "ま", morse: "-..-" },
  { id: "mi", char: "み", morse: "..-.-" },
  { id: "mu", char: "む", morse: "-" },
  { id: "me", char: "め", morse: "-...-" },
  { id: "mo", char: "も", morse: "-..-." },
  { id: "ya", char: "や", morse: ".--" },
  { id: "yu", char: "ゆ", morse: "-..--" },
  { id: "yo", char: "よ", morse: "--" },
  { id: "ra", char: "ら", morse: "..." },
  { id: "ri", char: "り", morse: "--." },
  { id: "ru", char: "る", morse: "-.--." },
  { id: "re", char: "れ", morse: "---" },
  { id: "ro", char: "ろ", morse: ".-.-" },
  { id: "wa", char: "わ", morse: "-.-" },
  { id: "wi", char: "ゐ", morse: ".-..-" },
  { id: "we", char: "ゑ", morse: ".--.." },
  { id: "wo", char: "を", morse: ".---" },
  { id: "n", char: "ん", morse: ".-.-." },
  { id: "num1", char: "1", morse: ".----" },
  { id: "num2", char: "2", morse: "..---" },
  { id: "num3", char: "3", morse: "...--" },
  { id: "num4", char: "4", morse: "....-" },
  { id: "num5", char: "5", morse: "....." },
  { id: "num6", char: "6", morse: "-...." },
  { id: "num7", char: "7", morse: "--..." },
  { id: "num8", char: "8", morse: "---.." },
  { id: "num9", char: "9", morse: "----." },
  { id: "num0", char: "0", morse: "-----" },
];

export const MORSE_BY_ID: Record<string, MorseItem> = Object.fromEntries(
  MORSE_ITEMS.map((item) => [item.id, item])
);

// メニュー画面で選べる「カードの種類数（組数）」の範囲。
export const MIN_PAIR_COUNT = 1;
export const MAX_PAIR_COUNT = Math.min(50, MORSE_ITEMS.length);
export const DEFAULT_PAIR_COUNT = 8;

// ======================================
// モールス信号の再生 (Web Audio API)
// ======================================
const UNIT_SEC = 0.09; // 短点1つ分の長さ。長点は3倍、符号間の空きは1倍。
const TONE_FREQ = 720;
const TONE_GAIN = 0.22;

export class MorsePlayer {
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

  // "-.-" のような符号を、短点/長点のビープ音の列として鳴らす。
  play(code: string): void {
    const ctx = this.getContext();
    if (!ctx || !code) return;

    let at = ctx.currentTime + 0.02;
    for (const symbol of code) {
      const duration = symbol === "-" ? UNIT_SEC * 3 : UNIT_SEC;

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = "sine";
      oscillator.frequency.value = TONE_FREQ;

      // 立ち上がり／立ち下がりを少しなまらせて、耳障りなクリック音を防ぐ
      gainNode.gain.setValueAtTime(0.0001, at);
      gainNode.gain.exponentialRampToValueAtTime(TONE_GAIN, at + 0.008);
      gainNode.gain.setValueAtTime(TONE_GAIN, at + duration - 0.008);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, at + duration);

      oscillator.start(at);
      oscillator.stop(at + duration + 0.01);

      at += duration + UNIT_SEC;
    }
  }
}
