import { db } from "@/db";
import {
  categories,
  comments,
  dailyExpressions,
  postResources,
  posts,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";

export interface PostListItem {
  id: number;
  postNumber: number;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  level: string;
  tags: string[];
  authorName: string;
  isPinned: boolean;
  status: string;
  viewsCount: number;
  likesCount: number;
  publishedAt: string;
  category: {
    id: number;
    slug: string;
    nameTh: string;
    nameEn: string;
    accentColor: string;
  } | null;
  resourceTypes: string[];
  resourceCount: number;
  commentCount: number;
}

export interface SidebarData {
  categories: Array<{
    id: number;
    slug: string;
    nameTh: string;
    nameEn: string;
    description: string;
    accentColor: string;
    postCount: number;
  }>;
  popularPosts: Array<{
    id: number;
    postNumber: number;
    slug: string;
    title: string;
    viewsCount: number;
    likesCount: number;
  }>;
  monthlyArchive: Array<{
    monthKey: string;
    count: number;
  }>;
  dailyExpressions: Array<{
    id: number;
    phrase: string;
    phonetic: string;
    meaningTh: string;
    exampleEn: string;
    exampleTh: string;
    usageNote: string;
  }>;
  stats: {
    totalPosts: number;
    totalResources: number;
    totalComments: number;
  };
}

export async function getSidebarData(): Promise<SidebarData> {
  await ensureSeeded();

  const allCategories = await db
    .select()
    .from(categories)
    .orderBy(categories.sortOrder, categories.id);

  const publishedPosts = await db
    .select({
      id: posts.id,
      postNumber: posts.postNumber,
      slug: posts.slug,
      title: posts.title,
      categoryId: posts.categoryId,
      viewsCount: posts.viewsCount,
      likesCount: posts.likesCount,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.publishedAt));

  const catCounts = new Map<number, number>();
  const monthCounts = new Map<string, number>();

  for (const p of publishedPosts) {
    if (p.categoryId) {
      catCounts.set(p.categoryId, (catCounts.get(p.categoryId) ?? 0) + 1);
    }
    const dt = new Date(p.publishedAt);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
  }

  const popularPosts = [...publishedPosts]
    .sort((a, b) => b.viewsCount + b.likesCount * 5 - (a.viewsCount + a.likesCount * 5))
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      postNumber: p.postNumber,
      slug: p.slug,
      title: p.title,
      viewsCount: p.viewsCount,
      likesCount: p.likesCount,
    }));

  const monthlyArchive = Array.from(monthCounts.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([monthKey, count]) => ({ monthKey, count }));

  const expressions = await db
    .select()
    .from(dailyExpressions)
    .where(eq(dailyExpressions.isActive, true))
    .orderBy(desc(dailyExpressions.id));

  const [{ resTotal }] = await db
    .select({ resTotal: sql<number>`count(*)::int` })
    .from(postResources);

  const [{ commentTotal }] = await db
    .select({ commentTotal: sql<number>`count(*)::int` })
    .from(comments);

  return {
    categories: allCategories.map((c) => ({
      id: c.id,
      slug: c.slug,
      nameTh: c.nameTh,
      nameEn: c.nameEn,
      description: c.description,
      accentColor: c.accentColor,
      postCount: catCounts.get(c.id) ?? 0,
    })),
    popularPosts,
    monthlyArchive,
    dailyExpressions: expressions.map((e) => ({
      id: e.id,
      phrase: e.phrase,
      phonetic: e.phonetic,
      meaningTh: e.meaningTh,
      exampleEn: e.exampleEn,
      exampleTh: e.exampleTh,
      usageNote: e.usageNote,
    })),
    stats: {
      totalPosts: publishedPosts.length,
      totalResources: resTotal ?? 0,
      totalComments: commentTotal ?? 0,
    },
  };
}

export interface ListPostsFilter {
  q?: string;
  category?: string;
  level?: string;
  month?: string;
  tag?: string;
  sort?: "latest" | "popular" | "liked";
  includeDrafts?: boolean;
}

export async function listPosts(filter: ListPostsFilter = {}): Promise<PostListItem[]> {
  await ensureSeeded();

  const conditions = [];

  if (!filter.includeDrafts) {
    conditions.push(eq(posts.status, "published"));
  }

  if (filter.level && filter.level !== "ALL_FILTER") {
    conditions.push(eq(posts.level, filter.level));
  }

  if (filter.category) {
    const [cat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, filter.category))
      .limit(1);
    if (!cat) return [];
    conditions.push(eq(posts.categoryId, cat.id));
  }

  if (filter.q && filter.q.trim()) {
    const pattern = `%${filter.q.trim()}%`;
    conditions.push(
      or(
        ilike(posts.title, pattern),
        ilike(posts.excerpt, pattern),
        ilike(posts.content, pattern),
        sql`${posts.tags}::text ILIKE ${pattern}`
      )!
    );
  }

  if (filter.tag && filter.tag.trim()) {
    const tagPattern = `%${filter.tag.trim()}%`;
    conditions.push(sql`${posts.tags}::text ILIKE ${tagPattern}`);
  }

  if (filter.month && /^\d{4}-\d{2}$/.test(filter.month)) {
    conditions.push(
      sql`to_char(${posts.publishedAt}, 'YYYY-MM') = ${filter.month}`
    );
  }

  const orderByClauses =
    filter.sort === "popular"
      ? [desc(posts.viewsCount), desc(posts.publishedAt)]
      : filter.sort === "liked"
      ? [desc(posts.likesCount), desc(posts.publishedAt)]
      : [desc(posts.isPinned), desc(posts.publishedAt), desc(posts.postNumber)];

  const rows = await db
    .select({
      post: posts,
      category: categories,
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(...orderByClauses);

  if (rows.length === 0) return [];

  const postIds = rows.map((r) => r.post.id);

  const allResources = await db
    .select({
      postId: postResources.postId,
      resourceType: postResources.resourceType,
    })
    .from(postResources)
    .where(inArray(postResources.postId, postIds));

  const allComments = await db
    .select({
      postId: comments.postId,
    })
    .from(comments)
    .where(inArray(comments.postId, postIds));

  const resMap = new Map<number, { types: Set<string>; count: number }>();
  for (const r of allResources) {
    const entry = resMap.get(r.postId) ?? { types: new Set<string>(), count: 0 };
    entry.types.add(r.resourceType);
    entry.count += 1;
    resMap.set(r.postId, entry);
  }

  const commentMap = new Map<number, number>();
  for (const c of allComments) {
    commentMap.set(c.postId, (commentMap.get(c.postId) ?? 0) + 1);
  }

  return rows.map(({ post, category }) => {
    const resInfo = resMap.get(post.id);
    return {
      id: post.id,
      postNumber: post.postNumber,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      coverImage: post.coverImage,
      level: post.level,
      tags: Array.isArray(post.tags) ? post.tags : [],
      authorName: post.authorName,
      isPinned: post.isPinned,
      status: post.status,
      viewsCount: post.viewsCount,
      likesCount: post.likesCount,
      publishedAt: post.publishedAt.toISOString(),
      category: category
        ? {
            id: category.id,
            slug: category.slug,
            nameTh: category.nameTh,
            nameEn: category.nameEn,
            accentColor: category.accentColor,
          }
        : null,
      resourceTypes: resInfo ? Array.from(resInfo.types) : [],
      resourceCount: resInfo?.count ?? 0,
      commentCount: commentMap.get(post.id) ?? 0,
    };
  });
}

export async function getPostDetailBySlug(slug: string, allowDraft = false) {
  await ensureSeeded();

  const rows = await db
    .select({
      post: posts,
      category: categories,
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(eq(posts.slug, slug))
    .limit(1);

  const found = rows[0];
  if (!found) return null;
  if (!allowDraft && found.post.status !== "published") return null;

  const resources = await db
    .select()
    .from(postResources)
    .where(eq(postResources.postId, found.post.id))
    .orderBy(postResources.sortOrder, postResources.id);

  const postComments = await db
    .select()
    .from(comments)
    .where(eq(comments.postId, found.post.id))
    .orderBy(desc(comments.createdAt));

  const relatedRows = found.post.categoryId
    ? await db
        .select({
          id: posts.id,
          postNumber: posts.postNumber,
          slug: posts.slug,
          title: posts.title,
          level: posts.level,
          publishedAt: posts.publishedAt,
        })
        .from(posts)
        .where(
          and(
            eq(posts.categoryId, found.post.categoryId),
            eq(posts.status, "published"),
            sql`${posts.id} <> ${found.post.id}`
          )
        )
        .orderBy(desc(posts.publishedAt))
        .limit(3)
    : [];

  return {
    post: {
      ...found.post,
      tags: Array.isArray(found.post.tags) ? found.post.tags : [],
      publishedAt: found.post.publishedAt.toISOString(),
      createdAt: found.post.createdAt.toISOString(),
      updatedAt: found.post.updatedAt.toISOString(),
      category: found.category,
    },
    resources: resources.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
    comments: postComments.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
    relatedPosts: relatedRows.map((rp) => ({
      ...rp,
      publishedAt: rp.publishedAt.toISOString(),
    })),
  };
}
