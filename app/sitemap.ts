import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { GAMES } from "@/lib/gameMeta";

// output: export（静的書き出し）でビルド時に sitemap.xml を生成するため必須
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...GAMES.map((game) => ({
      url: `${siteUrl}/${game.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
