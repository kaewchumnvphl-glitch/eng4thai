import { Suspense } from "react";
import { db } from "@/db";
import { categories, dailyExpressions } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getCurrentCurator } from "@/lib/auth";
import { listPosts } from "@/lib/queries";
import { desc, eq } from "drizzle-orm";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await ensureSeeded();

  const [curator, allCategories, allExpressions] = await Promise.all([
    getCurrentCurator(),
    db
      .select({
        id: categories.id,
        slug: categories.slug,
        nameTh: categories.nameTh,
        nameEn: categories.nameEn,
      })
      .from(categories)
      .orderBy(categories.sortOrder, categories.id),
    db
      .select()
      .from(dailyExpressions)
      .where(eq(dailyExpressions.isActive, true))
      .orderBy(desc(dailyExpressions.id)),
  ]);

  const initialPosts = curator ? await listPosts({ includeDrafts: true }) : [];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader curatorName={curator?.displayName} />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-8 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-xl border border-[#E6DFD3] bg-white p-8 text-center text-sm text-[#6B7280]">
              กำลังโหลดห้องทำงานบรรณาธิการ...
            </div>
          }
        >
          <AdminDashboardClient
            initialCurator={curator}
            categories={allCategories}
            initialPosts={initialPosts}
            initialExpressions={allExpressions}
          />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
