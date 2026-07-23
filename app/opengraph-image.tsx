import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/ogImage";

// output: export（静的書き出し）でビルド時にOGP画像を生成するため必須
export const dynamic = "force-static";

// SNS 共有時に表示されるOGP画像（1200x630）を動的生成します。
export const alt = "Synesthesium - Sensory Memory Card Game Collection";
export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function Image() {
  return renderOgImage({
    title: "Synesthesium",
    subtitle: "A collection of sensory memory games. Free to play.",
    background: "linear-gradient(135deg, #4f46e5 0%, #a21caf 55%, #db2777 100%)",
  });
}
