import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getCurrentCurator } from "@/lib/auth";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "slug ต้องเป็นตัวพิมพ์เล็กภาษาอังกฤษ ตัวเลข หรือ -"),
  nameTh: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5),
  accentColor: z.string().trim().default("#1B3B6F"),
});

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(categories)
      .orderBy(categories.sortOrder, categories.id);
    return NextResponse.json({ categories: rows });
  } catch (error) {
    console.error("GET categories error:", error);
    return NextResponse.json({ error: "โหลดหมวดหมู่ไม่สำเร็จ" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const curator = await getCurrentCurator();
    if (!curator) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบผู้ดูแลก่อน" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "ข้อมูลหมวดหมู่ไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(categories)
      .values(parsed.data)
      .returning();

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("POST category error:", error);
    return NextResponse.json(
      { error: "สร้างหมวดหมู่ไม่สำเร็จ (อาจมี slug ซ้ำ)" },
      { status: 500 }
    );
  }
}
