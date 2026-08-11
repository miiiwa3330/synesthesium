export type Vegetable = {
  id: string;
  file: string;
  name: string;
};

// 画像は public/images/vegetable/ 配下（背景透過済みの webp）
export const VEGETABLES: Vegetable[] = [
  { id: "hourensou", file: "vegetable/hourennsou.webp", name: "ほうれん草" },
  { id: "keru", file: "vegetable/keru.webp", name: "ケール" },
  { id: "komatuna", file: "vegetable/komatuna.webp", name: "小松菜" },
  { id: "mituba", file: "vegetable/mituba.webp", name: "三つ葉" },
  { id: "moroheiya", file: "vegetable/moroheiya.webp", name: "モロヘイヤ" },
  { id: "paseri", file: "vegetable/paseri.webp", name: "パセリ" },
  { id: "shungiku", file: "vegetable/shungiku.webp", name: "春菊" },
  { id: "tingensai", file: "vegetable/tingensai.webp", name: "チンゲン菜" },
  { id: "burokkori", file: "vegetable/burokkori-.webp", name: "ブロッコリー" },
  { id: "aonegi", file: "vegetable/aonegi.webp", name: "青ねぎ" },
  { id: "kairan", file: "vegetable/kairan.webp", name: "カイラン" },
  { id: "karasina", file: "vegetable/karasina.webp", name: "からし菜" },
  { id: "kushinsai", file: "vegetable/kushinsai.webp", name: "空心菜" },
  { id: "mizuna", file: "vegetable/mizuna.webp", name: "水菜" },
  { id: "nanohana", file: "vegetable/nanohana.webp", name: "菜の花" },
  { id: "nira", file: "vegetable/nira.webp", name: "にら" },
  { id: "pakuchi", file: "vegetable/pakuti-.webp", name: "パクチー" },
  { id: "putiberu", file: "vegetable/putibe-ru.webp", name: "プチベール" },
  { id: "rukkora", file: "vegetable/rukkora.webp", name: "ルッコラ" },
  { id: "serori", file: "vegetable/serori.webp", name: "セロリ" },
  { id: "shouga", file: "vegetable/shouga.webp", name: "しょうが" },
  { id: "suisutyado", file: "vegetable/suisutya-do.webp", name: "スイスチャード" },
  { id: "tasai", file: "vegetable/ta-sai.webp", name: "ターサイ" },
  { id: "takana", file: "vegetable/takana.webp", name: "高菜" },
  { id: "turumurasaki", file: "vegetable/turumurasaki.webp", name: "つるむらさき" },
  { id: "itarianpaseri", file: "vegetable/itariannpaseri.webp", name: "イタリアンパセリ" },
];

// メニュー画面で選べる「カードの種類数（組数）」の範囲。
// 上限は VEGETABLES の件数に連動するので、野菜を追加すれば自動で広がる。
export const MIN_PAIR_COUNT = 1;
export const MAX_PAIR_COUNT = VEGETABLES.length;
// 初期選択値。全種類（＝これまでの既定）から始める。
export const DEFAULT_PAIR_COUNT = MAX_PAIR_COUNT;
