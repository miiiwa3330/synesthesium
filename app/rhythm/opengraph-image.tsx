import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/ogImage";

// output: export（静的書き出し）でビルド時にOGP画像を生成するため必須
export const dynamic = "force-static";

// SNS 共有時に表示されるOGP画像（1200x630）を動的生成します。
export const alt = "Rhythm Memory Card Game";
export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function Image() {
  return renderOgImage({
    title: "Rhythm Memory Game",
    subtitle: "Match drum patterns by ear. Free to play.",
    background: "linear-gradient(135deg, #6d28d9 0%, #9333ea 55%, #db2777 100%)",
  });
}
