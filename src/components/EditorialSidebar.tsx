import Link from "next/link";
import {
  Archive,
  BookMarked,
  FolderOpen,
  GraduationCap,
  PenSquare,
  Search,
  TrendingUp,
} from "lucide-react";
import type { SidebarData } from "@/lib/queries";
import { formatThaiMonthYear, LEVEL_OPTIONS } from "@/lib/constants";
import { DailyExpressionWidget } from "./DailyExpressionWidget";

interface EditorialSidebarProps {
  sidebar: SidebarData;
  activeCategory?: string;
  activeLevel?: string;
  activeMonth?: string;
  activeQuery?: string;
}

const QUICK_SEARCH_TAGS = ["BBC", "PDF", "ใบงาน", "Oxford", "นิทาน", "Grammar"];

export function EditorialSidebar({
  sidebar,
  activeCategory,
  activeLevel,
  activeMonth,
  activeQuery,
}: EditorialSidebarProps) {
  return (
    <aside className="space-y-6">
      {/* Search Box */}
      <section className="rounded-xl border border-[#E6DFD3] bg-white p-4 shadow-xs">
        <h2 className="font-heading flex items-center gap-2 text-sm font-bold text-[#1B3B6F]">
          <Search className="h-4 w-4 text-[#C85A26]" />
          <span>ค้นหาสื่อการสอนในคลัง</span>
        </h2>
        <form action="/" method="GET" className="mt-3 flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={activeQuery ?? ""}
            placeholder="พิมพ์คำค้น เช่น MP3, ใบงาน, IELTS..."
            className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm text-[#1F242D] placeholder:text-[#8E95A0] focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-[#1B3B6F] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#142D56]"
          >
            ค้นหา
          </button>
        </form>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[#7A828E]">คำค้นยอดนิยม:</span>
          {QUICK_SEARCH_TAGS.map((tag) => (
            <Link
              key={tag}
              href={`/?q=${encodeURIComponent(tag)}`}
              className="rounded-md border border-[#E6DFD3] bg-[#FBF9F4] px-2 py-0.5 text-[11px] font-medium text-[#4B5360] hover:border-[#C85A26] hover:text-[#C85A26]"
            >
              {tag}
            </Link>
          ))}
        </div>
      </section>

      {/* Daily English Expression Card */}
      <DailyExpressionWidget expressions={sidebar.dailyExpressions} />

      {/* Categories Directory (Classic e4thai Index) */}
      <section className="rounded-xl border border-[#E6DFD3] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-2.5">
          <h2 className="font-heading flex items-center gap-2 text-sm font-bold text-[#1B3B6F]">
            <FolderOpen className="h-4 w-4 text-[#C85A26]" />
            <span>หมวดหมู่สื่อการสอน</span>
          </h2>
          {activeCategory && (
            <Link href="/" className="text-xs font-medium text-[#C85A26] hover:underline">
              แสดงทั้งหมด
            </Link>
          )}
        </div>
        <ul className="mt-2.5 divide-y divide-[#F2ECE1]">
          {sidebar.categories.map((cat) => {
            const isActive = activeCategory === cat.slug;
            return (
              <li key={cat.id}>
                <Link
                  href={`/?category=${cat.slug}`}
                  className={`flex items-center justify-between py-2 text-sm transition-colors ${
                    isActive
                      ? "font-semibold text-[#C85A26]"
                      : "text-[#2E3642] hover:text-[#1B3B6F]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <span>{cat.nameTh}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isActive
                        ? "bg-[#C85A26]/10 font-semibold text-[#C85A26]"
                        : "bg-[#F4EFE6] text-[#66707E]"
                    }`}
                  >
                    {cat.postCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Level Filter */}
      <section className="rounded-xl border border-[#E6DFD3] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-2.5">
          <h2 className="font-heading flex items-center gap-2 text-sm font-bold text-[#1B3B6F]">
            <GraduationCap className="h-4 w-4 text-[#2A6B52]" />
            <span>เลือกตามระดับผู้เรียน</span>
          </h2>
          {activeLevel && (
            <Link href="/" className="text-xs font-medium text-[#C85A26] hover:underline">
              ล้างตัวกรอง
            </Link>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {LEVEL_OPTIONS.map((lvl) => {
            const isActive = activeLevel === lvl.value;
            return (
              <Link
                key={lvl.value}
                href={`/?level=${lvl.value}`}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-[#1B3B6F] bg-[#1B3B6F] text-white"
                    : "border-[#E6DFD3] bg-[#FBF9F4] text-[#3B4350] hover:border-[#1B3B6F]/40 hover:bg-white"
                }`}
              >
                {lvl.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Posts */}
      <section className="rounded-xl border border-[#E6DFD3] bg-white p-4 shadow-xs">
        <h2 className="font-heading flex items-center gap-2 border-b border-[#EFE8DC] pb-2.5 text-sm font-bold text-[#1B3B6F]">
          <TrendingUp className="h-4 w-4 text-[#C85A26]" />
          <span>บทความสื่อการสอนยอดนิยม</span>
        </h2>
        <ol className="mt-3 space-y-3">
          {sidebar.popularPosts.map((post, idx) => (
            <li key={post.id} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#F4EFE6] font-mono text-xs font-bold text-[#1B3B6F]">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <Link
                  href={`/posts/${post.slug}`}
                  className="line-clamp-2 text-sm leading-snug font-medium text-[#28303D] hover:text-[#C85A26]"
                >
                  {post.title}
                </Link>
                <p className="mt-0.5 text-[11px] text-[#7A828E]">
                  #{post.postNumber} • อ่าน {post.viewsCount.toLocaleString()} ครั้ง
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Monthly Archive */}
      {sidebar.monthlyArchive.length > 0 && (
        <section className="rounded-xl border border-[#E6DFD3] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-2.5">
            <h2 className="font-heading flex items-center gap-2 text-sm font-bold text-[#1B3B6F]">
              <Archive className="h-4 w-4 text-[#8C5E2A]" />
              <span>คลังเก็บตามเดือน (Archive)</span>
            </h2>
            {activeMonth && (
              <Link href="/" className="text-xs font-medium text-[#C85A26] hover:underline">
                ทั้งหมด
              </Link>
            )}
          </div>
          <ul className="mt-2.5 space-y-1.5 text-sm">
            {sidebar.monthlyArchive.map((item) => {
              const isActive = activeMonth === item.monthKey;
              return (
                <li key={item.monthKey}>
                  <Link
                    href={`/?month=${item.monthKey}`}
                    className={`flex items-center justify-between rounded-md px-2 py-1 transition-colors ${
                      isActive
                        ? "bg-[#1B3B6F]/10 font-semibold text-[#1B3B6F]"
                        : "text-[#4B5360] hover:bg-[#FBF9F4] hover:text-[#1B3B6F]"
                    }`}
                  >
                    <span>{formatThaiMonthYear(item.monthKey)}</span>
                    <span className="text-xs text-[#7A828E]">({item.count})</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Curator Note & Library Counter */}
      <section className="rounded-xl border border-[#DFD5C3] bg-[#F5EFE4] p-4">
        <div className="flex items-center gap-2 text-[#1B3B6F]">
          <BookMarked className="h-4 w-4 text-[#C85A26]" />
          <h2 className="font-heading text-sm font-bold">บันทึกจากผู้จัดทำ</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#4E5561]">
          เว็บนี้เปิดขึ้นเพื่อรวบรวมสื่อการสอนภาษาอังกฤษคุณภาพดีที่เข้าถึงได้ฟรี
          พร้อมวิธีนำไปใช้จริงในห้องเรียนและฝึกด้วยตัวเอง ปัจจุบันมี{" "}
          <strong className="text-[#1B3B6F]">{sidebar.stats.totalPosts} บทความ</strong>{" "}
          และ{" "}
          <strong className="text-[#2A6B52]">
            {sidebar.stats.totalResources} ลิงก์สื่อการสอน
          </strong>{" "}
          ในคลัง
        </p>
        <Link
          href="/admin"
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1B3B6F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#142D56]"
        >
          <PenSquare className="h-3.5 w-3.5" />
          <span>เขียนโพสต์แนะนำสื่อใหม่ (ผู้ดูแล)</span>
        </Link>
      </section>
    </aside>
  );
}
