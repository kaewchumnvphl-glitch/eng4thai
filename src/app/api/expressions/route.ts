import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { dailyExpressions } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getCurrentCurator } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const expressionSchema = z.object({
  phrase: z.string().trim().min(2, "กรุณากรอกคำศัพท์หรือสำนวนภาษาอังกฤษ").max(200),
  phonetic: z.string().trim().max(160).default(""),
  meaningTh: z.string().trim().min(2, "กรุณากรอกความหมายภาษาไทย"),
  exampleEn: z.string().trim().min(5, "กรุณากรอกประโยคตัวอย่างภาษาอังกฤษ"),
  exampleTh: z.string().trim().min(5, "กรุณากรอกคำแปลประโยคตัวอย่าง"),
  usageNote: z.string().trim().default("ใช้ได้ทั่วไปในบทสนทนาและการเรียน"),
});

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(dailyExpressions)
      .where(eq(dailyExpressions.isActive, true))
      .orderBy(desc(dailyExpressions.id));

    return NextResponse.json({ expressions: rows });
  } catch (error) {
    console.error("GET expressions error:", error);
    return NextResponse.json({ error: "โหลดคลังสำนวนไม่สำเร็จ" }, { status: 500 });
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
    const parsed = expressionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "ข้อมูลสำนวนไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(dailyExpressions)
      .values({
        ...parsed.data,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ expression: created }, { status: 201 });
  } catch (error) {
    console.error("POST expression error:", error);
    return NextResponse.json({ error: "บันทึกสำนวนไม่สำเร็จ" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const curator = await getCurrentCurator();
    if (!curator) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบผู้ดูแลก่อน" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "รหัสไม่ถูกต้อง" }, { status: 400 });
    }

    await db.delete(dailyExpressions).where(eq(dailyExpressions.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE expression error:", error);
    return NextResponse.json({ error: "ลบสำนวนไม่สำเร็จ" }, { status: 500 });
  }
}
