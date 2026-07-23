import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/ogImage";

// output: export（静的書き出し）でビルド時にOGP画像を生成するため必須
export const dynamic = "force-static";

// SNS 共有時に表示されるOGP画像（1200x630）を動的生成します。
export const alt = "Color Memory Card Game";
export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function Image() {
  return renderOgImage({
    title: "Color Memory Game",
    subtitle: "Spot subtle color differences. Free to play.",
    background: "linear-gradient(135deg, #f472b6 0%, #a78bfa 55%, #60a5fa 100%)",
  });
}
