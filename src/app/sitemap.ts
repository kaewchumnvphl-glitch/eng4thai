import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";

const BASE_URL = "https://eng4thai.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let postEntries: MetadataRoute.Sitemap = [];

  try {
    const rows = await db
      .select({ slug: posts.slug, publishedAt: posts.publishedAt })
      .from(posts)
      .where(eq(posts.status, "published"));

    postEntries = rows.map(
      (post): MetadataRoute.Sitemap[number] => ({
        url: `${BASE_URL}/posts/${post.slug}`,
        lastModified: post.publishedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      }),
    );
  } catch (error) {
    console.error("[sitemap] Failed to load posts from database:", error);
  }

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/expressions`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.6,
    },
    ...postEntries,
  ];
}
