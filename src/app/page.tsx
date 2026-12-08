import Link from "next/link";
import { Filter, Layers, RotateCcw, Sparkles } from "lucide-react";
import { getCurrentCurator } from "@/lib/auth";
import { getSidebarData, listPosts } from "@/lib/queries";
import { formatThaiMonthYear, getLevelMeta } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EditorialSidebar } from "@/components/EditorialSidebar";
import { PostCard } from "@/components/PostCard";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    level?: string;
    month?: string;
    tag?: string;
    sort?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || undefined;
  const category = params.category?.trim() || undefined;
  const level = params.level?.trim() || undefined;
  const month = params.month?.trim() || undefined;
  const tag = params.tag?.trim() || undefined;
  const sort =
    params.sort === "popular" || params.sort === "liked"
      ? params.sort
      : "latest";

  const [curator, sidebar, posts] = await Promise.all([
    getCurrentCurator(),
    getSidebarData(),
    listPosts({ q, category, level, month, tag, sort }),
  ]);

  const hasFilter = Boolean(q || category || level || month || tag);
  const activeCatObj = category
    ? sidebar.categories.find((c) => c.slug === category)
    : null;

  const featuredPost =
    !hasFilter && sort === "latest" && posts.length > 0 ? posts[0] : null;
  const feedPosts = featuredPost ? posts.slice(1) : posts;

  function buildSortHref(nextSort: "latest" | "popular" | "liked") {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (category) sp.set("category", category);
    if (level) sp.set("level", level);
    if (month) sp.set("month", month);
    if (tag) sp.set("tag", tag);
    if (nextSort !== "latest") sp.set("sort", nextSort);
    const qs = sp.toString();
    return qs ? `/?${qs}` : "/";
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader curatorName={curator?.displayName} />

      {/* Compact Editorial Intro Strip & Quick Category Tabs */}
      <section className="border-b border-[#E6DFD3] bg-[#F5EFE4]/75">
        <div className="mx-auto max-w-[1160px] px-4 py-5 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A26]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>คลังสื่อการสอนภาษาอังกฤษฟรี • อัปเดตสม่ำเสมอ</span>
              </p>
              <h1 className="font-heading mt-1 text-2xl font-bold tracking-tight text-[#1B3B6F] sm:text-[28px]">
                บทความแนะนำสื่อการสอน &amp; เรียนภาษาอังกฤษด้วยตัวเอง
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-[#545D6A]">
                คัดสรรใบงาน PDF, ไฟล์เสียง MP3, นิทานแบ่งระดับ CEFR และแนวทางจัดกิจกรรมในห้องเรียน
                อ่านง่ายสบายตาแบบบล็อกความรู้สไตล์ e4thai
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#5C6470]">
              <div className="rounded-lg border border-[#E2D8C7] bg-white px-3 py-2 text-center">
                <div className="font-heading text-lg font-bold text-[#1B3B6F]">
                  {sidebar.stats.totalPosts}
                </div>
                <div>บทความในคลัง</div>
              </div>
              <div className="rounded-lg border border-[#E2D8C7] bg-white px-3 py-2 text-center">
                <div className="font-heading text-lg font-bold text-[#2A6B52]">
                  {sidebar.stats.totalResources}
                </div>
                <div>ลิงก์สื่อฟรี</div>
              </div>
            </div>
          </div>

          {/* Horizontal Category Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                !category && !level
                  ? "border-[#1B3B6F] bg-[#1B3B6F] text-white"
                  : "border-[#DDD3C3] bg-white text-[#3E4652] hover:border-[#1B3B6F] hover:text-[#1B3B6F]"
              }`}
            >
              ทั้งหมด ({sidebar.stats.totalPosts})
            </Link>
            {sidebar.categories.map((cat) => {
              const active = category === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/?category=${cat.slug}`}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#C85A26] bg-[#C85A26] text-white"
                      : "border-[#DDD3C3] bg-white text-[#3E4652] hover:border-[#C85A26] hover:text-[#C85A26]"
                  }`}
                >
                  {cat.nameTh} ({cat.postCount})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Classic 2-Column Editorial Layout */}
      <main data-test-vercel-auto="true" className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-7 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Main Content Column (~68%) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Active Filter Status Bar */}
            {hasFilter && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFD5C3] bg-[#FDF6EE] px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2 text-[#3B332B]">
                  <Filter className="h-4 w-4 text-[#C85A26]" />
                  <span>กำลังกรองตาม:</span>
                  {q && (
                    <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#1B3B6F]">
                      คำค้น &ldquo;{q}&rdquo;
                    </span>
                  )}
                  {activeCatObj && (
                    <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#C85A26]">
                      หมวด {activeCatObj.nameTh}
                    </span>
                  )}
                  {level && (
                    <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#2A6B52]">
                      ระดับ {getLevelMeta(level).label}
                    </span>
                  )}
                  {month && (
                    <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#8C5E2A]">
                      เดือน {formatThaiMonthYear(month)}
                    </span>
                  )}
                  {tag && (
                    <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#1B3B6F]">
                      แท็ก #{tag}
                    </span>
                  )}
                  <span className="text-xs text-[#6B7280]">
                    (พบ {posts.length} บทความ)
                  </span>
                </div>

                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D7C9B4] bg-white px-3 py-1 text-xs font-semibold text-[#1B3B6F] hover:border-[#C85A26] hover:text-[#C85A26]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>ล้างตัวกรอง</span>
                </Link>
              </div>
            )}

            {/* Featured Post */}
            {featuredPost && <PostCard post={featuredPost} featured />}

            {/* Feed Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DFD3] pb-3">
              <div className="flex items-center gap-2 text-[#1B3B6F]">
                <Layers className="h-4 w-4 text-[#C85A26]" />
                <h2 className="font-heading text-base font-bold">
                  {hasFilter
                    ? `ผลการค้นหาสื่อการสอน (${posts.length})`
                    : "รายการโพสต์สื่อการสอนล่าสุด"}
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-[#E6DFD3] bg-white p-1 text-xs">
                <Link
                  href={buildSortHref("latest")}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    sort === "latest"
                      ? "bg-[#1B3B6F] text-white"
                      : "text-[#5C6470] hover:text-[#1B3B6F]"
                  }`}
                >
                  ล่าสุด
                </Link>
                <Link
                  href={buildSortHref("popular")}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    sort === "popular"
                      ? "bg-[#1B3B6F] text-white"
                      : "text-[#5C6470] hover:text-[#1B3B6F]"
                  }`}
                >
                  อ่านมากสุด
                </Link>
                <Link
                  href={buildSortHref("liked")}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    sort === "liked"
                      ? "bg-[#1B3B6F] text-white"
                      : "text-[#5C6470] hover:text-[#1B3B6F]"
                  }`}
                >
                  ถูกใจมากสุด
                </Link>
              </div>
            </div>

            {/* Post Feed List */}
            {feedPosts.length === 0 && !featuredPost ? (
              <div className="rounded-2xl border border-dashed border-[#D6CBB8] bg-white px-6 py-12 text-center">
                <p className="font-heading text-lg font-bold text-[#1B3B6F]">
                  ไม่พบบทความสื่อการสอนที่ตรงกับเงื่อนไข
                </p>
                <p className="mt-1.5 text-sm text-[#5C6470]">
                  ลองเปลี่ยนคำค้นหา หรือกลับไปดูบทความสื่อการสอนทั้งหมดในคลัง
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1B3B6F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#142D56]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>ดูบทความทั้งหมด</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {feedPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>

          {/* Right Classic Editorial Sidebar (~32%) */}
          <div className="lg:col-span-4">
            <EditorialSidebar
              sidebar={sidebar}
              activeCategory={category}
              activeLevel={level}
              activeMonth={month}
              activeQuery={q}
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

