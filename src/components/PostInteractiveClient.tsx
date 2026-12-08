"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ExternalLink,
  Eye,
  Heart,
  Link2,
  MessageSquare,
  Paperclip,
  Printer,
  Send,
  Trash2,
} from "lucide-react";
import { formatThaiDate, getResourceTypeMeta } from "@/lib/constants";

export interface ResourceItem {
  id: number;
  title: string;
  url: string;
  resourceType: string;
  fileNote: string;
  clickCount: number;
}

export interface CommentItem {
  id: number;
  authorName: string;
  roleLabel: string;
  content: string;
  createdAt: string;
}

export function PostEngagementBar({
  postId,
  initialViews,
  initialLikes,
}: {
  postId: number;
  initialViews: number;
  initialLikes: number;
}) {
  const [views, setViews] = useState(initialViews);
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const viewKey = `eng4thai_viewed_${postId}`;
    if (typeof window !== "undefined" && !sessionStorage.getItem(viewKey)) {
      sessionStorage.setItem(viewKey, "1");
      fetch(`/api/posts/${postId}/engage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view" }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (typeof data.viewsCount === "number") setViews(data.viewsCount);
        })
        .catch(() => {});
    }

    const likeKey = `eng4thai_liked_${postId}`;
    if (typeof window !== "undefined" && localStorage.getItem(likeKey)) {
      setLiked(true);
    }
  }, [postId]);

  async function handleLike() {
    if (liked) return;
    setLiked(true);
    setLikes((n) => n + 1);
    if (typeof window !== "undefined") {
      localStorage.setItem(`eng4thai_liked_${postId}`, "1");
    }
    try {
      const res = await fetch(`/api/posts/${postId}/engage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like" }),
      });
      const data = await res.json();
      if (typeof data.likesCount === "number") setLikes(data.likesCount);
    } catch {
      // keep optimistic value
    }
  }

  async function handleCopy() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  }

  return (
    <div className="my-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6DFD3] bg-[#FBF9F4] px-4 py-3">
      <div className="flex items-center gap-4 text-sm text-[#5C6470]">
        <span className="inline-flex items-center gap-1.5">
          <Eye className="h-4 w-4 text-[#1B3B6F]" />
          <span>อ่านแล้ว {views.toLocaleString()} ครั้ง</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleLike}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
            liked
              ? "border-[#C85A26] bg-[#C85A26] text-white"
              : "border-[#DFD5C3] bg-white text-[#1F242D] hover:border-[#C85A26] hover:text-[#C85A26]"
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-white" : ""}`} />
          <span>{liked ? "ขอบคุณที่ถูกใจ!" : "บทความนี้มีประโยชน์"}</span>
          <span className="ml-0.5 rounded-full bg-black/10 px-1.5 py-0.2 text-xs">
            {likes}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD5C3] bg-white px-3 py-1.5 text-sm font-medium text-[#3E4652] hover:border-[#1B3B6F] hover:text-[#1B3B6F]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#2A6B52]" />
              <span className="text-[#2A6B52]">คัดลอกลิงก์แล้ว</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4" />
              <span>แชร์ลิงก์</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="hidden items-center gap-1.5 rounded-lg border border-[#DFD5C3] bg-white px-3 py-1.5 text-sm font-medium text-[#3E4652] hover:border-[#1B3B6F] hover:text-[#1B3B6F] sm:inline-flex"
        >
          <Printer className="h-4 w-4" />
          <span>พิมพ์</span>
        </button>
      </div>
    </div>
  );
}

export function PostResourcesBox({
  postId,
  initialResources,
}: {
  postId: number;
  initialResources: ResourceItem[];
}) {
  const [resources, setResources] = useState(initialResources);

  if (resources.length === 0) return null;

  function handleResourceClick(resourceId: number) {
    setResources((prev) =>
      prev.map((r) =>
        r.id === resourceId ? { ...r, clickCount: r.clickCount + 1 } : r
      )
    );
    fetch(`/api/posts/${postId}/engage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resource_click", resourceId }),
    }).catch(() => {});
  }

  return (
    <section className="my-8 overflow-hidden rounded-2xl border-2 border-[#2A6B52]/25 bg-[#F4FAF7]">
      <div className="flex items-center justify-between border-b border-[#2A6B52]/15 bg-[#2A6B52] px-5 py-3 text-white">
        <div className="flex items-center gap-2">
          <Paperclip className="h-4 w-4 text-[#C6F6D5]" />
          <h2 className="font-heading text-base font-bold">
            ลิงก์ดาวน์โหลดและสื่อการสอนแนบท้ายบทความ ({resources.length} รายการ)
          </h2>
        </div>
        <span className="hidden rounded bg-white/15 px-2 py-0.5 text-xs sm:inline-block">
          คัดสรรแล้ว • เข้าถึงฟรี
        </span>
      </div>

      <div className="divide-y divide-[#D7EAE1] p-2 sm:p-3">
        {resources.map((res) => {
          const typeMeta = getResourceTypeMeta(res.resourceType);
          return (
            <div
              key={res.id}
              className="flex flex-col justify-between gap-3 rounded-xl p-3 transition-colors hover:bg-white/80 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${typeMeta.badgeClass}`}
                  >
                    {typeMeta.label}
                  </span>
                  <span className="text-xs text-[#4C6B5E]">{res.fileNote}</span>
                </div>
                <p className="mt-1.5 font-semibold text-[#182B24]">{res.title}</p>
                <p className="mt-0.5 text-xs text-[#5E7C6F]">
                  เปิดใช้งานแล้ว {res.clickCount.toLocaleString()} ครั้ง
                </p>
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleResourceClick(res.id)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#2A6B52] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E523E]"
              >
                <span>เปิดดูสื่อ / ดาวน์โหลด</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const ROLE_OPTIONS = [
  "ครูผู้สอน",
  "นักเรียน/นักศึกษา",
  "ผู้เรียนด้วยตัวเอง",
  "ผู้อ่านทั่วไป",
] as const;

export function PostCommentsSection({
  postId,
  initialComments,
  isCurator = false,
}: {
  postId: number;
  initialComments: CommentItem[];
  isCurator?: boolean;
}) {
  const [commentList, setCommentList] = useState<CommentItem[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [roleLabel, setRoleLabel] = useState<(typeof ROLE_OPTIONS)[number]>("ครูผู้สอน");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, roleLabel, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "ส่งความคิดเห็นไม่สำเร็จ");
      } else {
        setCommentList((prev) => [data.comment, ...prev]);
        setAuthorName("");
        setContent("");
        setSuccessMsg("ขอบคุณสำหรับการแลกเปลี่ยนความคิดเห็นครับ!");
      }
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    if (!confirm("ต้องการลบความคิดเห็นนี้ใช่หรือไม่?")) return;
    const res = await fetch(
      `/api/posts/${postId}/comments?commentId=${commentId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setCommentList((prev) => prev.filter((c) => c.id !== commentId));
    }
  }

  return (
    <section className="mt-10 rounded-2xl border border-[#E6DFD3] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2 border-b border-[#EFE8DC] pb-3">
        <MessageSquare className="h-5 w-5 text-[#1B3B6F]" />
        <h2 className="font-heading text-lg font-bold text-[#1B3B6F]">
          มุมแลกเปลี่ยนความคิดเห็นและสอบถาม ({commentList.length})
        </h2>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-xl bg-[#FBF9F4] p-4 border border-[#EFE8DC]">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
              ชื่อของคุณ *
            </label>
            <input
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="เช่น ครูเมย์, น้องกานต์"
              className="w-full rounded-lg border border-[#DDD4C5] bg-white px-3 py-2 text-sm focus:border-[#1B3B6F] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
              สถานะผู้ใช้งาน
            </label>
            <select
              value={roleLabel}
              onChange={(e) =>
                setRoleLabel(e.target.value as (typeof ROLE_OPTIONS)[number])
              }
              className="w-full rounded-lg border border-[#DDD4C5] bg-white px-3 py-2 text-sm focus:border-[#1B3B6F] focus:outline-none"
            >
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
            ความคิดเห็น / ไอเดียการนำไปใช้สอน / ข้อซักถาม *
          </label>
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="ร่วมแชร์ประสบการณ์การนำสื่อนี้ไปใช้ หรือแนะนำสื่อดี ๆ เพิ่มเติมได้เลยครับ..."
            className="w-full rounded-lg border border-[#DDD4C5] bg-white px-3 py-2 text-sm focus:border-[#1B3B6F] focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}
        {successMsg && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            {successMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B3B6F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#142D56] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? "กำลังส่ง..." : "ส่งความคิดเห็น"}</span>
          </button>
        </div>
      </form>

      {/* Comment List */}
      <div className="mt-6 space-y-4">
        {commentList.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#7A828E]">
            ยังไม่มีความคิดเห็นในบทความนี้ — มาเริ่มพูดคุยเป็นคนแรกกันครับ!
          </p>
        ) : (
          commentList.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-[#EFE8DC] bg-[#FDFCFA] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#1B3B6F]">
                    {c.authorName}
                  </span>
                  <span className="rounded-full bg-[#F4EFE6] px-2 py-0.5 text-[11px] font-medium text-[#665C4E]">
                    {c.roleLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#8E95A0]">
                  <span>{formatThaiDate(c.createdAt)}</span>
                  {isCurator && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c.id)}
                      className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ลบ
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#2D3542]">
                {c.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
