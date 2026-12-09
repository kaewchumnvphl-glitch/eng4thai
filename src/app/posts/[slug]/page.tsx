import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Edit3,
  Tag,
  User,
} from "lucide-react";
import { getCurrentCurator } from "@/lib/auth";
import { getPostDetailBySlug, getSidebarData } from "@/lib/queries";
import { formatThaiDate, getLevelMeta } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EditorialSidebar } from "@/components/EditorialSidebar";
import { MarkdownArticle } from "@/components/MarkdownArticle";
import {
  PostCommentsSection,
  PostEngagementBar,
  PostResourcesBox,
} from "@/components/PostInteractiveClient";

export const dynamic = "force-dynamic";

const SITE_URL = "https://eng4thai.vercel.app";
const getCachedPostDetail = cache((slug: string, allowDraft: boolean) =>
  getPostDetailBySlug(slug, allowDraft)
);

function toMetaDescription(excerpt: string): string {
  const clean = excerpt.replace(/\s+/g, " ").trim();
  if (clean.length <= 160) return clean;
  return clean.slice(0, 160).trimEnd() + "…";
}

function absoluteImage(path: string | null): string {
  if (!path) return `${SITE_URL}/images/cover-listening.jpg`;
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getCachedPostDetail(slug, false);
  if (!detail) {
    return { title: "ไม่พบบทความ", robots: { index: false } };
  }
  const { post } = detail;
  const description = toMetaDescription(post.excerpt);
  const image = absoluteImage(post.coverImage);
  return {
    title: { absolute: post.title },
    description,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: {
      type: "article",
      url: `/posts/${post.slug}`,
      siteName: "Eng4Thai",
      title: post.title,
      description,
      publishedTime: post.publishedAt,
      authors: [post.authorName],
      images: [{ url: image, width: 1024, height: 576, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [image],
    },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const curator = await getCurrentCurator();

  const [detail, sidebar] = await Promise.all([
    getCachedPostDetail(slug, Boolean(curator)),
    getSidebarData(),
  ]);

  if (!detail) {
    notFound();
  }

  const { post, resources, comments, relatedPosts } = detail;
  const levelMeta = getLevelMeta(post.level);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: toMetaDescription(post.excerpt),
    image: absoluteImage(post.coverImage),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.authorName },
    publisher: {
      "@type": "Organization",
      name: "Eng4Thai",
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/posts/${post.slug}`,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader curatorName={curator?.displayName} />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="เส้นทางบทความ"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280]"
        >
          <Link href="/" className="hover:text-[#1B3B6F]">
            หน้าแรก
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {post.category && (
            <>
              <Link
                href={`/?category=${post.category.slug}`}
                className="font-medium text-[#C85A26] hover:underline"
              >
                {post.category.nameTh}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="font-mono font-semibold text-[#1B3B6F]">
            บทความ #{post.postNumber}
          </span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Article Column */}
          <div className="lg:col-span-8">
            <article className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white shadow-xs">
              {post.coverImage && (
                <div className="relative h-56 w-full overflow-hidden border-b border-[#EFE8DC] bg-[#F4EFE6] sm:h-72">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-5 sm:p-8">
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-[#1B3B6F] px-2.5 py-0.5 font-mono font-bold text-white">
                      #{post.postNumber}
                    </span>
                    {post.status === "draft" && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                        ฉบับร่าง (Draft)
                      </span>
                    )}
                    {post.category && (
                      <Link
                        href={`/?category=${post.category.slug}`}
                        className="rounded-full bg-[#C85A26]/10 px-2.5 py-0.5 font-semibold text-[#C85A26]"
                      >
                        {post.category.nameTh}
                      </Link>
                    )}
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-medium ${levelMeta.color}`}
                    >
                      {levelMeta.label}
                    </span>
                  </div>

                  {curator && (
                    <Link
                      href={`/admin?edit=${post.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1B3B6F]/25 bg-[#FBF9F4] px-2.5 py-1 text-xs font-semibold text-[#1B3B6F] hover:border-[#C85A26] hover:text-[#C85A26]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>แก้ไขบทความนี้</span>
                    </Link>
                  )}
                </div>

                {/* Title */}
                <h1 className="font-heading mt-4 text-2xl leading-snug font-bold text-[#1B3B6F] sm:text-[30px]">
                  {post.title}
                </h1>

                {/* Author & Date */}
                <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-[#EFE8DC] pb-4 text-xs text-[#6B7280]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#3E4652]">
                    <User className="h-3.5 w-3.5 text-[#1B3B6F]" />
                    {post.authorName}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#C85A26]" />
                    เผยแพร่เมื่อ {formatThaiDate(post.publishedAt)}
                  </span>
                </div>

                {/* Excerpt Lead Box */}
                <div className="mt-5 rounded-xl border border-[#EFE8DC] bg-[#FBF9F4] p-4 text-[15.5px] leading-relaxed font-medium text-[#343C4A]">
                  {post.excerpt}
                </div>

                {/* Article Content */}
                <div className="mt-6">
                  <MarkdownArticle content={post.content} />
                </div>

                {/* Attached Teaching Resources & Download Links */}
                <PostResourcesBox
                  postId={post.id}
                  initialResources={resources}
                />

                {/* Tags */}
                {post.tags.length > 0 && (
                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#EFE8DC] pt-5">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C6470]">
                      <Tag className="h-3.5 w-3.5" />
                      คำสำคัญ:
                    </span>
                    {post.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/?tag=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-[#E6DFD3] bg-[#FBF9F4] px-3 py-1 text-xs font-medium text-[#3E4652] hover:border-[#C85A26] hover:text-[#C85A26]"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Engagement Bar */}
                <PostEngagementBar
                  postId={post.id}
                  initialViews={post.viewsCount}
                  initialLikes={post.likesCount}
                />

                <div className="mt-4">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3B6F] hover:text-[#C85A26]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>กลับไปยังหน้ารวมบทความสื่อการสอน</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
              <section className="mt-8 rounded-2xl border border-[#E6DFD3] bg-white p-5 sm:p-6">
                <h2 className="font-heading text-base font-bold text-[#1B3B6F]">
                  สื่อการสอนที่เกี่ยวข้องในหมวดเดียวกัน
                </h2>
                <div className="mt-3 divide-y divide-[#F2ECE1]">
                  {relatedPosts.map((rp) => (
                    <Link
                      key={rp.id}
                      href={`/posts/${rp.slug}`}
                      className="flex items-center justify-between gap-3 py-3 text-sm hover:text-[#C85A26]"
                    >
                      <span className="font-medium text-[#28303D] hover:text-[#C85A26]">
                        <span className="mr-2 font-mono text-xs font-bold text-[#1B3B6F]">
                          #{rp.postNumber}
                        </span>
                        {rp.title}
                      </span>
                      <span className="shrink-0 text-xs text-[#7A828E]">
                        {formatThaiDate(rp.publishedAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Comments Section */}
            <PostCommentsSection
              postId={post.id}
              initialComments={comments}
              isCurator={Boolean(curator)}
            />
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4">
            <EditorialSidebar
              sidebar={sidebar}
              activeCategory={post.category?.slug}
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
