import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { postResources, posts } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

const engageSchema = z.object({
  action: z.enum(["view", "like", "resource_click"]),
  resourceId: z.number().int().positive().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post id" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = engageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const { action, resourceId } = parsed.data;

    if (action === "view") {
      const [updated] = await db
        .update(posts)
        .set({ viewsCount: sql`${posts.viewsCount} + 1` })
        .where(eq(posts.id, postId))
        .returning({ viewsCount: posts.viewsCount });

      return NextResponse.json({ viewsCount: updated?.viewsCount ?? 0 });
    }

    if (action === "like") {
      const [updated] = await db
        .update(posts)
        .set({ likesCount: sql`${posts.likesCount} + 1` })
        .where(eq(posts.id, postId))
        .returning({ likesCount: posts.likesCount });

      return NextResponse.json({ likesCount: updated?.likesCount ?? 0 });
    }

    if (action === "resource_click" && resourceId) {
      const [updated] = await db
        .update(postResources)
        .set({ clickCount: sql`${postResources.clickCount} + 1` })
        .where(eq(postResources.id, resourceId))
        .returning({ clickCount: postResources.clickCount });

      return NextResponse.json({ clickCount: updated?.clickCount ?? 0 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Engage error:", error);
    return NextResponse.json({ error: "Engagement update failed" }, { status: 500 });
  }
}
