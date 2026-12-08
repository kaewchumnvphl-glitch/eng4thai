import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { db } from "@/db";
import { dailyExpressions } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getCurrentCurator } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ExpressionsLibraryClient } from "@/components/ExpressionsLibraryClient";

export const dynamic = "force-dynamic";

export default async function ExpressionsPage() {
  await ensureSeeded();
  const [curator, expressions] = await Promise.all([
    getCurrentCurator(),
    db
      .select()
      .from(dailyExpressions)
      .where(eq(dailyExpressions.isActive, true))
      .orderBy(desc(dailyExpressions.id)),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader curatorName={curator?.displayName} />

      <section className="border-b border-[#E6DFD3] bg-[#F5EFE4]/75">
        <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C6470] hover:text-[#1B3B6F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าแรก</span>
          </Link>
          <div className="mt-2 flex items-center gap-2 text-[#C85A26]">
            <Sparkles className="h-5 w-5" />
            <span className="text-xs font-semibold">คลังศัพท์ &amp; สำนวนประจำวัน</span>
          </div>
          <h1 className="font-heading mt-1 text-2xl font-bold text-[#1B3B6F] sm:text-3xl">
            สำนวนและคำศัพท์ภาษาอังกฤษน่าใช้ พร้อมเสียงอ่านในตัว
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#545D6A]">
            รวมสำนวนที่ใช้ได้จริงทั้งในชีวิตประจำวันและในห้องเรียน กดปุ่มลำโพงเพื่อฝึกฟังสำเนียง
            UK/US และปรับความเร็วได้ทันที
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-7 sm:px-6">
        <ExpressionsLibraryClient expressions={expressions} />
      </main>

      <SiteFooter />
    </div>
  );
}
