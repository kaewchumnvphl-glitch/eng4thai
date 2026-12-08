import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { postResources, posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getCurrentCurator } from "@/lib/auth";
import { getPostDetailBySlug } from "@/lib/queries";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const resourceUpdateSchema = z.object({
  title: z.string().trim().min(1),
  url: z.string().trim().url(),
  resourceType: z
    .enum(["pdf", "worksheet", "audio", "video", "ebook", "website", "quiz"])
    .default("website"),
  fileNote: z.string().trim().max(160).default("ใช้งานฟรี"),
});

const updatePostSchema = z.object({
  title: z.string().trim().min(5).max(255).optional(),
  excerpt: z.string().trim().min(10).optional(),
  content: z.string().trim().min(20).optional(),
  coverImage: z.string().trim().nullable().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  level: z.enum(["A1-A2", "B1-B2", "C1-C2", "TEACHER", "ALL"]).optional(),
  tags: z.array(z.string().trim().min(1)).max(10).optional(),
  authorName: z.string().trim().min(1).max(120).optional(),
  isPinned: z.boolean().optional(),
  status: z.enum(["published", "draft"]).optional(),
  resources: z.array(resourceUpdateSchema).max(15).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const curator = await getCurrentCurator();

    let slug = id;
    if (/^\d+$/.test(id)) {
      const [row] = await db
        .select({ slug: posts.slug })
        .from(posts)
        .where(eq(posts.id, Number(id)))
        .limit(1);
      if (!row) {
        return NextResponse.json({ error: "ไม่พบบทความ" }, { status: 404 });
      }
      slug = row.slug;
    }

    const detail = await getPostDetailBySlug(slug, Boolean(curator));
    if (!detail) {
      return NextResponse.json({ error: "ไม่พบบทความ" }, { status: 404 });
    }

    return NextResponse.json(detail);
  } catch (error) {
    console.error("GET /api/posts/[id] error:", error);
    return NextResponse.json({ error: "โหลดบทความไม่สำเร็จ" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const curator = await getCurrentCurator();
    if (!curator) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบผู้ดูแล" }, { status: 401 });
    }

    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "รหัสบทความไม่ถูกต้อง" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updatePostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "ข้อมูลที่แก้ไขไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const { resources, ...fields } = parsed.data;

    const [updated] = await db
      .update(posts)
      .set({
        ...fields,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, postId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "ไม่พบบทความที่ต้องการแก้ไข" }, { status: 404 });
    }

    if (resources !== undefined) {
      await db.delete(postResources).where(eq(postResources.postId, postId));
      if (resources.length > 0) {
        await db.insert(postResources).values(
          resources.map((r, idx) => ({
            postId,
            title: r.title,
            url: r.url,
            resourceType: r.resourceType,
            fileNote: r.fileNote || "ใช้งานฟรี",
            sortOrder: idx,
          }))
        );
      }
    }

    return NextResponse.json({ post: updated });
  } catch (error) {
    console.error("PATCH /api/posts/[id] error:", error);
    return NextResponse.json({ error: "อัปเดตบทความไม่สำเร็จ" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const curator = await getCurrentCurator();
    if (!curator) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบผู้ดูแล" }, { status: 401 });
    }

    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "รหัสบทความไม่ถูกต้อง" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(posts)
      .where(eq(posts.id, postId))
      .returning({ id: posts.id });

    if (!deleted) {
      return NextResponse.json({ error: "ไม่พบบทความที่ต้องการลบ" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error("DELETE /api/posts/[id] error:", error);
    return NextResponse.json({ error: "ลบบทความไม่สำเร็จ" }, { status: 500 });
  }
}
