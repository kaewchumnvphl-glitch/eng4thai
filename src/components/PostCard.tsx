import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Eye,
  Heart,
  MessageSquare,
  Paperclip,
  Pin,
} from "lucide-react";
import type { PostListItem } from "@/lib/queries";
import {
  formatThaiDate,
  getLevelMeta,
  getResourceTypeMeta,
} from "@/lib/constants";

interface PostCardProps {
  post: PostListItem;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const levelMeta = getLevelMeta(post.level);

  if (featured) {
    return (
      <article className="overflow-hidden rounded-2xl border border-[#DFD5C3] bg-white shadow-sm transition-shadow hover:shadow-md">
        <div className="grid md:grid-cols-12">
          {post.coverImage && (
            <Link
              href={`/posts/${post.slug}`}
              className="relative block h-52 overflow-hidden bg-[#F2ECE1] md:col-span-5 md:h-auto"
            >
              <img
                src={post.coverImage}
                alt={post.title}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#1B3B6F]/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                <Pin className="h-3 w-3 text-[#F6C391]" />
                <span>บทความแนะนำ</span>
              </span>
            </Link>
          )}

          <div
            className={`flex flex-col justify-between p-5 sm:p-6 ${
              post.coverImage ? "md:col-span-7" : "md:col-span-12"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded bg-[#F4EFE6] px-2 py-0.5 font-mono font-bold text-[#1B3B6F]">
                  #{post.postNumber}
                </span>
                {post.category && (
                  <Link
                    href={`/?category=${post.category.slug}`}
                    className="font-semibold text-[#C85A26] hover:underline"
                  >
                    {post.category.nameTh}
                  </Link>
                )}
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${levelMeta.color}`}
                >
                  {levelMeta.shortLabel}
                </span>
              </div>

              <h2 className="font-heading mt-2.5 text-xl leading-snug font-bold text-[#1B3B6F] sm:text-2xl">
                <Link
                  href={`/posts/${post.slug}`}
                  className="hover:text-[#C85A26] transition-colors"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-[#4B5360]">
                {post.excerpt}
              </p>

              {post.resourceTypes.length > 0 && (
                <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5C6470]">
                    <Paperclip className="h-3.5 w-3.5 text-[#2A6B52]" />
                    แนบสื่อ {post.resourceCount} รายการ:
                  </span>
                  {post.resourceTypes.map((type) => {
                    const meta = getResourceTypeMeta(type);
                    return (
                      <span
                        key={type}
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.shortLabel}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0E9DC] pt-3.5 text-xs text-[#6B7280]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatThaiDate(post.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {post.viewsCount.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 text-[#C85A26]" />
                  {post.likesCount}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5" />
                  {post.commentCount}
                </span>
              </div>

              <Link
                href={`/posts/${post.slug}`}
                className="inline-flex items-center gap-1 font-semibold text-[#C85A26] hover:text-[#1B3B6F]"
              >
                <span>อ่านและรับสื่อฟรี</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group rounded-xl border border-[#E6DFD3] bg-white p-5 transition-all hover:border-[#D4C7B2] hover:shadow-xs">
      <div className="flex flex-col gap-4 sm:flex-row">
        {post.coverImage && (
          <Link
            href={`/posts/${post.slug}`}
            className="block h-40 w-full shrink-0 overflow-hidden rounded-lg border border-[#EFE8DC] bg-[#F4EFE6] sm:h-32 sm:w-44"
          >
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
        )}

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-[#F4EFE6] px-2 py-0.5 font-mono font-bold text-[#1B3B6F]">
                #{post.postNumber}
              </span>
              {post.isPinned && (
                <span className="inline-flex items-center gap-0.5 rounded bg-[#C85A26]/10 px-1.5 py-0.5 font-semibold text-[#C85A26]">
                  <Pin className="h-3 w-3" />
                  ปักหมุด
                </span>
              )}
              {post.category && (
                <Link
                  href={`/?category=${post.category.slug}`}
                  className="font-semibold text-[#C85A26] hover:underline"
                >
                  {post.category.nameTh}
                </Link>
              )}
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${levelMeta.color}`}
              >
                {levelMeta.shortLabel}
              </span>
              <span className="ml-auto hidden text-[#7A828E] sm:inline-flex sm:items-center sm:gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatThaiDate(post.publishedAt)}
              </span>
            </div>

            <h3 className="font-heading mt-2 text-lg leading-snug font-bold text-[#1F242D] group-hover:text-[#1B3B6F]">
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
            </h3>

            <p className="mt-1.5 line-clamp-2 text-[14.5px] leading-relaxed text-[#545D6A]">
              {post.excerpt}
            </p>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4EFE6] pt-3 text-xs text-[#6B7280]">
            <div className="flex flex-wrap items-center gap-2">
              {post.resourceTypes.map((type) => {
                const meta = getResourceTypeMeta(type);
                return (
                  <span
                    key={type}
                    className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                  >
                    {meta.shortLabel}
                  </span>
                );
              })}
              <span className="inline-flex items-center gap-1 pl-1">
                <Eye className="h-3.5 w-3.5" />
                {post.viewsCount.toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-[#C85A26]" />
                {post.likesCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5" />
                {post.commentCount}
              </span>
            </div>

            <Link
              href={`/posts/${post.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-[#1B3B6F] hover:text-[#C85A26]"
            >
              <span>อ่านต่อ &amp; ดูลิงก์สื่อ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
