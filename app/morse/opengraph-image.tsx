import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/ogImage";

// output: export（静的書き出し）でビルド時にOGP画像を生成するため必須
export const dynamic = "force-static";

// SNS 共有時に表示されるOGP画像（1200x630）を動的生成します。
export const alt = "Morse Code Memory Card Game";
export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function Image() {
  return renderOgImage({
    title: "Morse Code Memory Game",
    subtitle: "Match kana with Morse code. Free to play.",
    background: "linear-gradient(135deg, #052e16 0%, #000000 70%, #000000 100%)",
    cardColors: ["#00ff41", "#00cc34", "#009927", "#00ff41", "#00cc34", "#009927"],
  });
}
