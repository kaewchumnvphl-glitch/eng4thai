import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { getCurrentCurator } from "@/lib/auth";
import { and, desc, eq } from "drizzle-orm";

const createCommentSchema = z.object({
  authorName: z.string().trim().min(2, "กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร").max(120),
  roleLabel: z
    .enum(["ครูผู้สอน", "นักเรียน/นักศึกษา", "ผู้เรียนด้วยตัวเอง", "ผู้อ่านทั่วไป"])
    .default("ผู้อ่านทั่วไป"),
  content: z
    .string()
    .trim()
    .min(3, "กรุณาพิมพ์ความคิดเห็นอย่างน้อย 3 ตัวอักษร")
    .max(1500, "ความคิดเห็นยาวเกินไป"),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "รหัสบทความไม่ถูกต้อง" }, { status: 400 });
    }

    const rows = await db
      .select()
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));

    return NextResponse.json({ comments: rows });
  } catch (error) {
    console.error("GET comments error:", error);
    return NextResponse.json({ error: "โหลดความคิดเห็นไม่สำเร็จ" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "รหัสบทความไม่ถูกต้อง" }, { status: 400 });
    }

    const [exists] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!exists) {
      return NextResponse.json({ error: "ไม่พบบทความนี้" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = createCommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "ข้อมูลความคิดเห็นไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(comments)
      .values({
        postId,
        authorName: parsed.data.authorName,
        roleLabel: parsed.data.roleLabel,
        content: parsed.data.content,
      })
      .returning();

    return NextResponse.json({ comment: created }, { status: 201 });
  } catch (error) {
    console.error("POST comment error:", error);
    return NextResponse.json({ error: "ส่งความคิดเห็นไม่สำเร็จ" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const curator = await getCurrentCurator();
    if (!curator) {
      return NextResponse.json({ error: "เฉพาะผู้ดูแลระบบเท่านั้น" }, { status: 401 });
    }

    const { id } = await context.params;
    const postId = Number(id);
    const { searchParams } = new URL(request.url);
    const commentId = Number(searchParams.get("commentId"));

    if (!Number.isInteger(postId) || !Number.isInteger(commentId)) {
      return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
    }

    await db
      .delete(comments)
      .where(and(eq(comments.id, commentId), eq(comments.postId, postId)));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE comment error:", error);
    return NextResponse.json({ error: "ลบความคิดเห็นไม่สำเร็จ" }, { status: 500 });
  }
}
