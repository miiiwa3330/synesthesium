// Web Speech API (SpeechSynthesis) による読み上げ。
// 言語神経衰弱で「めくったカードを発音する」ために使う。
// 非対応ブラウザ（や音声データが無い言語）では黙って何もしない ―
// 発音はゲームの補助であって、無くても神経衰弱としては成立するため。

// 音声一覧は非同期に読み込まれるブラウザがあるので、取得できたら保持しておく。
let cachedVoices: SpeechSynthesisVoice[] = [];

function getSynth(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  return window.speechSynthesis ?? null;
}

// ページ表示中の早い段階で音声一覧を温めておく（初回発音の取りこぼし防止）。
export function primeSpeech(): void {
  const synth = getSynth();
  if (!synth) return;
  const load = () => {
    const voices = synth.getVoices();
    if (voices.length > 0) cachedVoices = voices;
  };
  load();
  synth.addEventListener?.("voiceschanged", load);
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const synth = getSynth();
  if (!synth) return undefined;
  if (cachedVoices.length === 0) cachedVoices = synth.getVoices();

  const target = lang.toLowerCase();
  const normalize = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  // 完全一致 → 言語サブタグ一致（例: "en-US" が無ければ "en-GB" でも良い）の順に探す
  return (
    cachedVoices.find((v) => normalize(v) === target) ??
    cachedVoices.find((v) => normalize(v).startsWith(target.split("-")[0]))
  );
}

// text を lang（BCP-47。例: "ja-JP", "fr-FR"）で読み上げる。
// 連打された時に発話が積み上がらないよう、直前の発話は打ち切る。
export function speak(text: string, lang: string): void {
  const synth = getSynth();
  if (!synth || !text) return;

  try {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    const voice = pickVoice(lang);
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  } catch {
    // 読み上げできなくてもゲームは継続できるので握りつぶす
  }
}

export function cancelSpeech(): void {
  getSynth()?.cancel();
}
