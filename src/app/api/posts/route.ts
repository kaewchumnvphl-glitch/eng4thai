import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { postResources, posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getCurrentCurator } from "@/lib/auth";
import { listPosts } from "@/lib/queries";
import { slugifyPostTitle } from "@/lib/constants";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

const resourceInputSchema = z.object({
  title: z.string().trim().min(1, "กรุณาระบุชื่อลิงก์สื่อ"),
  url: z.string().trim().url("URL ของสื่อต้องขึ้นต้นด้วย http:// หรือ https://"),
  resourceType: z
    .enum(["pdf", "worksheet", "audio", "video", "ebook", "website", "quiz"])
    .default("website"),
  fileNote: z.string().trim().max(160).default("ใช้งานฟรี"),
});

const createPostSchema = z.object({
  title: z.string().trim().min(5, "หัวข้อบทความต้องมีอย่างน้อย 5 ตัวอักษร").max(255),
  excerpt: z.string().trim().min(10, "กรุณากรอกคำอธิบายย่ออย่างน้อย 10 ตัวอักษร"),
  content: z.string().trim().min(20, "เนื้อหาบทความต้องมีอย่างน้อย 20 ตัวอักษร"),
  coverImage: z.string().trim().optional().nullable(),
  categoryId: z.number().int().positive().nullable().optional(),
  level: z.enum(["A1-A2", "B1-B2", "C1-C2", "TEACHER", "ALL"]).default("ALL"),
  tags: z.array(z.string().trim().min(1)).max(10).default([]),
  authorName: z.string().trim().min(1).max(120).optional(),
  isPinned: z.boolean().default(false),
  status: z.enum(["published", "draft"]).default("published"),
  resources: z.array(resourceInputSchema).max(15).default([]),
});

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const level = searchParams.get("level") ?? undefined;
    const month = searchParams.get("month") ?? undefined;
    const tag = searchParams.get("tag") ?? undefined;
    const sortParam = searchParams.get("sort");
    const sort =
      sortParam === "popular" || sortParam === "liked" ? sortParam : "latest";
    const wantsDrafts = searchParams.get("includeDrafts") === "true";

    let includeDrafts = false;
    if (wantsDrafts) {
      const curator = await getCurrentCurator();
      includeDrafts = Boolean(curator);
    }

    const items = await listPosts({
      q,
      category,
      level,
      month,
      tag,
      sort,
      includeDrafts,
    });

    return NextResponse.json({ posts: items });
  } catch (error) {
    console.error("GET /api/posts error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถโหลดรายการบทความได้" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const curator = await getCurrentCurator();
    if (!curator) {
      return NextResponse.json(
        { error: "กรุณาเข้าสู่ระบบผู้ดูแลเว็บไซต์ก่อนโพสต์บทความ" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "ข้อมูลบทความไม่ครบถ้วน" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Determine next nostalgic post number
    const [{ maxNum }] = await db
      .select({ maxNum: sql<number>`coalesce(max(${posts.postNumber}), 100)::int` })
      .from(posts);
    const nextPostNumber = (maxNum ?? 100) + 1;
    const slug = slugifyPostTitle(data.title, nextPostNumber);

    // If pinning this post, optionally allow multiple or keep crisp
    const [created] = await db
      .insert(posts)
      .values({
        postNumber: nextPostNumber,
        slug,
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        coverImage: data.coverImage || null,
        categoryId: data.categoryId ?? null,
        level: data.level,
        tags: data.tags,
        authorName: data.authorName || curator.displayName,
        isPinned: data.isPinned,
        status: data.status,
        publishedAt: new Date(),
      })
      .returning();

    if (data.resources.length > 0) {
      await db.insert(postResources).values(
        data.resources.map((r, idx) => ({
          postId: created.id,
          title: r.title,
          url: r.url,
          resourceType: r.resourceType,
          fileNote: r.fileNote || "ใช้งานฟรี",
          sortOrder: idx,
        }))
      );
    }

    return NextResponse.json({ post: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/posts error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกบทความได้" },
      { status: 500 }
    );
  }
}
