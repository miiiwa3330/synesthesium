export type LanguageCode = "ja" | "en" | "zh" | "es" | "fr" | "de";

export type Language = {
  code: LanguageCode;
  name: string; // 日本語での言語名
  short: string; // カラーカード風のボタンに出す短い記号
  // SpeechSynthesis に渡す BCP-47 の言語タグ
  speechLang: string;
};

// 日本語＋主要5言語。この中から2つを選んで対戦させる。
export const LANGUAGES: Language[] = [
  { code: "ja", name: "日本語", short: "JA", speechLang: "ja-JP" },
  { code: "en", name: "英語", short: "EN", speechLang: "en-US" },
  { code: "zh", name: "中国語", short: "ZH", speechLang: "zh-CN" },
  { code: "es", name: "スペイン語", short: "ES", speechLang: "es-ES" },
  { code: "fr", name: "フランス語", short: "FR", speechLang: "fr-FR" },
  { code: "de", name: "ドイツ語", short: "DE", speechLang: "de-DE" },
];

export const LANGUAGE_BY_CODE: Record<LanguageCode, Language> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l])
) as Record<LanguageCode, Language>;

export type WordEntry = { id: string } & Record<LanguageCode, string>;

// 出題語彙。どの2言語を選んでも「同じ綴りのペア」が出てこないよう、
// 言語をまたいで表記が一致する語（例: Hand(en)/Hand(de)）は避けている。
export const WORDS: WordEntry[] = [
  { id: "apple", ja: "りんご", en: "Apple", zh: "苹果", es: "Manzana", fr: "Pomme", de: "Apfel" },
  { id: "dog", ja: "いぬ", en: "Dog", zh: "狗", es: "Perro", fr: "Chien", de: "Hund" },
  { id: "cat", ja: "ねこ", en: "Cat", zh: "猫", es: "Gato", fr: "Chat", de: "Katze" },
  { id: "book", ja: "ほん", en: "Book", zh: "书", es: "Libro", fr: "Livre", de: "Buch" },
  { id: "sun", ja: "たいよう", en: "Sun", zh: "太阳", es: "Sol", fr: "Soleil", de: "Sonne" },
  { id: "moon", ja: "つき", en: "Moon", zh: "月亮", es: "Luna", fr: "Lune", de: "Mond" },
  { id: "water", ja: "みず", en: "Water", zh: "水", es: "Agua", fr: "Eau", de: "Wasser" },
  { id: "fire", ja: "ひ", en: "Fire", zh: "火", es: "Fuego", fr: "Feu", de: "Feuer" },
  { id: "bird", ja: "とり", en: "Bird", zh: "鸟", es: "Pájaro", fr: "Oiseau", de: "Vogel" },
  { id: "fish", ja: "さかな", en: "Fish", zh: "鱼", es: "Pez", fr: "Poisson", de: "Fisch" },
  { id: "tree", ja: "き", en: "Tree", zh: "树", es: "Árbol", fr: "Arbre", de: "Baum" },
  { id: "flower", ja: "はな", en: "Flower", zh: "花", es: "Flor", fr: "Fleur", de: "Blume" },
  { id: "mountain", ja: "やま", en: "Mountain", zh: "山", es: "Montaña", fr: "Montagne", de: "Berg" },
  { id: "river", ja: "かわ", en: "River", zh: "河", es: "Río", fr: "Rivière", de: "Fluss" },
  { id: "sea", ja: "うみ", en: "Sea", zh: "海", es: "Mar", fr: "Mer", de: "Meer" },
  { id: "sky", ja: "そら", en: "Sky", zh: "天空", es: "Cielo", fr: "Ciel", de: "Himmel" },
  { id: "star", ja: "ほし", en: "Star", zh: "星星", es: "Estrella", fr: "Étoile", de: "Stern" },
  { id: "rain", ja: "あめ", en: "Rain", zh: "雨", es: "Lluvia", fr: "Pluie", de: "Regen" },
  { id: "snow", ja: "ゆき", en: "Snow", zh: "雪", es: "Nieve", fr: "Neige", de: "Schnee" },
  { id: "cloud", ja: "くも", en: "Cloud", zh: "云", es: "Nube", fr: "Nuage", de: "Wolke" },
  { id: "house", ja: "いえ", en: "House", zh: "房子", es: "Casa", fr: "Maison", de: "Haus" },
  { id: "door", ja: "ドア", en: "Door", zh: "门", es: "Puerta", fr: "Porte", de: "Tür" },
  { id: "window", ja: "まど", en: "Window", zh: "窗户", es: "Ventana", fr: "Fenêtre", de: "Fenster" },
  { id: "desk", ja: "つくえ", en: "Desk", zh: "桌子", es: "Escritorio", fr: "Bureau", de: "Schreibtisch" },
  { id: "chair", ja: "いす", en: "Chair", zh: "椅子", es: "Silla", fr: "Chaise", de: "Stuhl" },
  { id: "bread", ja: "パン", en: "Bread", zh: "面包", es: "Pan", fr: "Pain", de: "Brot" },
  { id: "milk", ja: "ぎゅうにゅう", en: "Milk", zh: "牛奶", es: "Leche", fr: "Lait", de: "Milch" },
  { id: "egg", ja: "たまご", en: "Egg", zh: "鸡蛋", es: "Huevo", fr: "Œuf", de: "Ei" },
  { id: "rice", ja: "ごはん", en: "Rice", zh: "米饭", es: "Arroz", fr: "Riz", de: "Reis" },
  { id: "meat", ja: "にく", en: "Meat", zh: "肉", es: "Carne", fr: "Viande", de: "Fleisch" },
  { id: "school", ja: "がっこう", en: "School", zh: "学校", es: "Escuela", fr: "École", de: "Schule" },
  { id: "friend", ja: "ともだち", en: "Friend", zh: "朋友", es: "Amigo", fr: "Ami", de: "Freund" },
  { id: "family", ja: "かぞく", en: "Family", zh: "家庭", es: "Familia", fr: "Famille", de: "Familie" },
  { id: "teacher", ja: "せんせい", en: "Teacher", zh: "老师", es: "Maestro", fr: "Professeur", de: "Lehrer" },
  { id: "student", ja: "がくせい", en: "Student", zh: "学生", es: "Estudiante", fr: "Étudiant", de: "Schüler" },
  { id: "city", ja: "まち", en: "City", zh: "城市", es: "Ciudad", fr: "Ville", de: "Stadt" },
  { id: "country", ja: "くに", en: "Country", zh: "国家", es: "País", fr: "Pays", de: "Land" },
  { id: "road", ja: "みち", en: "Road", zh: "道路", es: "Camino", fr: "Route", de: "Straße" },
  { id: "car", ja: "くるま", en: "Car", zh: "汽车", es: "Coche", fr: "Voiture", de: "Wagen" },
  { id: "ship", ja: "ふね", en: "Ship", zh: "船", es: "Barco", fr: "Bateau", de: "Schiff" },
  { id: "head", ja: "あたま", en: "Head", zh: "头", es: "Cabeza", fr: "Tête", de: "Kopf" },
  { id: "foot", ja: "あし", en: "Foot", zh: "脚", es: "Pie", fr: "Pied", de: "Fuß" },
  { id: "eye", ja: "め", en: "Eye", zh: "眼睛", es: "Ojo", fr: "Œil", de: "Auge" },
  { id: "heart", ja: "こころ", en: "Heart", zh: "心", es: "Corazón", fr: "Cœur", de: "Herz" },
  { id: "time", ja: "じかん", en: "Time", zh: "时间", es: "Tiempo", fr: "Temps", de: "Zeit" },
  { id: "morning", ja: "あさ", en: "Morning", zh: "早上", es: "Mañana", fr: "Matin", de: "Morgen" },
  { id: "night", ja: "よる", en: "Night", zh: "晚上", es: "Noche", fr: "Nuit", de: "Nacht" },
  { id: "music", ja: "おんがく", en: "Music", zh: "音乐", es: "Música", fr: "Musique", de: "Musik" },
  { id: "green", ja: "みどり", en: "Green", zh: "绿色", es: "Verde", fr: "Vert", de: "Grün" },
  { id: "love", ja: "あい", en: "Love", zh: "爱", es: "Amor", fr: "Amour", de: "Liebe" },
];

// メニュー画面で選べる「カードの種類数（組数）」の範囲。
export const MIN_PAIR_COUNT = 1;
export const MAX_PAIR_COUNT = Math.min(50, WORDS.length);
export const DEFAULT_PAIR_COUNT = 8;
export const SELECTABLE_LANGUAGE_COUNT = 2;
export const DEFAULT_LANGUAGE_CODES: LanguageCode[] = ["ja", "en"];
