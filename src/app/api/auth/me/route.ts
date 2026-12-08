import { NextResponse } from "next/server";
import { getCurrentCurator } from "@/lib/auth";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const curator = await getCurrentCurator();
    return NextResponse.json({ curator });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json({ curator: null });
  }
}
