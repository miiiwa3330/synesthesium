import { ImageResponse } from "next/og";

// OGP画像(1200x630)の共通描画ロジック。
// 各ゲームの opengraph-image.tsx はここへ見た目のパラメータだけ渡す。
// 日本語フォントを埋め込んでいないため、画像内テキストは英字のみにすること。

export const ogImageSize = { width: 1200, height: 630 } as const;
export const ogImageContentType = "image/png" as const;

const DEFAULT_CARD_COLORS = [
  "#86efac",
  "#fde68a",
  "#fca5a5",
  "#93c5fd",
  "#c4b5fd",
  "#6ee7b7",
];

type OgImageOptions = {
  title: string;
  subtitle: string;
  background: string;
  cardColors?: string[];
};

export function renderOgImage({
  title,
  subtitle,
  background,
  cardColors = DEFAULT_CARD_COLORS,
}: OgImageOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: 18, marginBottom: 48 }}>
          {cardColors.map((c) => (
            <div
              key={c}
              style={{
                width: 84,
                height: 110,
                borderRadius: 18,
                background: c,
                boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
              }}
            />
          ))}
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, letterSpacing: -1 }}>
          {title}
        </div>
        <div style={{ fontSize: 34, marginTop: 16, color: "#f4f4f5" }}>
          {subtitle}
        </div>
      </div>
    ),
    { ...ogImageSize }
  );
}
