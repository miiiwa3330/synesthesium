export type ColorCard = {
  id: string;
  hex: string;
  name: string;
};

export type ColorFamily = {
  id: string;
  name: string;
  // HSL の色相(0-360)・彩度(%)。この2つを固定したまま明度だけを
  // 少しずつ変えることで「同系色の微妙な違い」を作る。
  hue: number;
  saturation: number;
  // 明度の振れ幅(%)。種類数を増やすほどこの範囲を細かく刻むので、
  // 選んだ種類数がそのまま難易度になる。
  lightFrom: number;
  lightTo: number;
};

// メニューで「カラーカード」として並べる代表色。
export const COLOR_FAMILIES: ColorFamily[] = [
  { id: "red", name: "レッド", hue: 4, saturation: 78, lightFrom: 76, lightTo: 40 },
  { id: "orange", name: "オレンジ", hue: 28, saturation: 88, lightFrom: 78, lightTo: 44 },
  { id: "yellow", name: "イエロー", hue: 48, saturation: 92, lightFrom: 82, lightTo: 48 },
  { id: "green", name: "グリーン", hue: 132, saturation: 52, lightFrom: 78, lightTo: 38 },
  { id: "teal", name: "ティール", hue: 172, saturation: 58, lightFrom: 76, lightTo: 36 },
  { id: "blue", name: "ブルー", hue: 212, saturation: 78, lightFrom: 80, lightTo: 42 },
  { id: "indigo", name: "インディゴ", hue: 248, saturation: 62, lightFrom: 80, lightTo: 44 },
  { id: "purple", name: "パープル", hue: 286, saturation: 56, lightFrom: 80, lightTo: 42 },
  { id: "pink", name: "ピンク", hue: 332, saturation: 76, lightFrom: 84, lightTo: 50 },
  { id: "gray", name: "グレー", hue: 220, saturation: 6, lightFrom: 86, lightTo: 34 },
];

// メニュー画面で選べる「カードの種類数（組数）」の範囲。
export const MIN_PAIR_COUNT = 1;
export const MAX_PAIR_COUNT = 50;
export const DEFAULT_PAIR_COUNT = 8;
export const DEFAULT_FAMILY_IDS = ["blue", "green"];

export function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * value)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

// 1系統の色から count 段階の濃淡を作る。count が多いほど1段階の差が
// 小さくなる = 見分けるのが難しくなる。
function buildShades(family: ColorFamily, count: number): ColorCard[] {
  const cards: ColorCard[] = [];
  for (let i = 0; i < count; i++) {
    const ratio = count === 1 ? 0.5 : i / (count - 1);
    const lightness = family.lightFrom + (family.lightTo - family.lightFrom) * ratio;
    cards.push({
      id: `${family.id}-${i}`,
      hex: hslToHex(family.hue, family.saturation, lightness),
      name: count === 1 ? family.name : `${family.name} ${i + 1}`,
    });
  }
  return cards;
}

// 選択された色系統に typeCount 種類をできるだけ均等に割り振ってカードを作る。
// 系統が1つだけなら「同系色の濃淡だけ」の高難度、複数選べば系統の違いが
// 手がかりになって易しくなる。
export function buildColorCards(familyIds: string[], typeCount: number): ColorCard[] {
  const families = COLOR_FAMILIES.filter((f) => familyIds.includes(f.id));
  if (families.length === 0 || typeCount <= 0) return [];

  const base = Math.floor(typeCount / families.length);
  const remainder = typeCount % families.length;

  const cards: ColorCard[] = [];
  families.forEach((family, index) => {
    const share = base + (index < remainder ? 1 : 0);
    cards.push(...buildShades(family, share));
  });
  return cards;
}
