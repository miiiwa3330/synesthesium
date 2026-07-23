export type Vegetable = {
  id: string;
  file: string;
  name: string;
};

// 画像は public/images/vegetable/ 配下
export const VEGETABLES: Vegetable[] = [
  { id: "hourensou", file: "vegetable/hourensou.png", name: "ほうれん草" },
  { id: "keru", file: "vegetable/keru.png", name: "ケール" },
  { id: "komatuna", file: "vegetable/komatuna.png", name: "小松菜" },
  { id: "mituba", file: "vegetable/mituba.png", name: "三つ葉" },
  { id: "moroheiya", file: "vegetable/moroheiya.png", name: "モロヘイヤ" },
  { id: "paseri", file: "vegetable/paseri.png", name: "パセリ" },
  { id: "shungiku", file: "vegetable/shungiku.png", name: "春菊" },
  { id: "tingensai", file: "vegetable/tingensai.png", name: "チンゲン菜" },
  { id: "burokkori", file: "vegetable/burokkori-.webp", name: "ブロッコリー" },
  { id: "hanegi", file: "vegetable/hanegi.webp", name: "葉ねぎ" },
  { id: "kairan", file: "vegetable/kairan.webp", name: "カイラン" },
  { id: "karasina", file: "vegetable/karasina.webp", name: "からし菜" },
  { id: "kushinsai", file: "vegetable/kushinsai.webp", name: "空心菜" },
  { id: "mizuna", file: "vegetable/mizuna.webp", name: "水菜" },
  { id: "nanohana", file: "vegetable/nanohana.webp", name: "菜の花" },
  { id: "nira", file: "vegetable/nira.webp", name: "にら" },
  { id: "pakuchi", file: "vegetable/pakuti.webp", name: "パクチー" },
  { id: "putiberu", file: "vegetable/putibe-ru.webp", name: "プチベール" },
  { id: "rukkora", file: "vegetable/rukkora.webp", name: "ルッコラ" },
  { id: "serori", file: "vegetable/serori.webp", name: "セロリ" },
  { id: "shouga", file: "vegetable/shouga.webp", name: "しょうが" },
  { id: "suisutyado", file: "vegetable/suisutyado.webp", name: "スイスチャード" },
  { id: "tasai", file: "vegetable/ta-sai.webp", name: "ターサイ" },
  { id: "takana", file: "vegetable/takana.webp", name: "高菜" },
  { id: "turumurasaki", file: "vegetable/turumurasaki.webp", name: "つるむらさき" },
];
