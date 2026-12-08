"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  KeyRound,
  LogOut,
  Paperclip,
  PenSquare,
  Pin,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  formatThaiDate,
  getLevelMeta,
  LEVEL_OPTIONS,
  RESOURCE_TYPE_META,
} from "@/lib/constants";
import type { PostListItem } from "@/lib/queries";
import { MarkdownArticle } from "./MarkdownArticle";

interface CategoryOption {
  id: number;
  slug: string;
  nameTh: string;
  nameEn: string;
}

interface ExpressionOption {
  id: number;
  phrase: string;
  phonetic: string;
  meaningTh: string;
  exampleEn: string;
  exampleTh: string;
  usageNote: string;
}

interface ResourceDraft {
  title: string;
  url: string;
  resourceType: "pdf" | "worksheet" | "audio" | "video" | "ebook" | "website" | "quiz";
  fileNote: string;
}

interface CuratorInfo {
  id: number;
  username: string;
  displayName: string;
  role: string;
}

const PRESET_COVERS = [
  { label: "ภาพปก: การฟัง & พอดแคสต์", value: "/images/cover-listening.jpg" },
  { label: "ภาพปก: ไวยากรณ์ & คำศัพท์", value: "/images/cover-grammar.jpg" },
  { label: "ภาพปก: สื่อการสอน & ใบงานครู", value: "/images/cover-teaching.jpg" },
  { label: "ภาพปก: การอ่าน & นิทาน E-book", value: "/images/cover-reading.jpg" },
  { label: "ไม่ใช้ภาพปก", value: "" },
];

const DEFAULT_CONTENT_TEMPLATE = `## ทำไมสื่อการสอนชิ้นนี้ถึงน่าสนใจ

อธิบายจุดเด่นของสื่อ เว็บไซต์ หรือใบงานที่อยากแนะนำให้ครูและผู้เรียนด้วยตัวเองได้รู้จัก...

### จุดเด่นสำคัญ
- เข้าถึงฟรีและเหมาะกับผู้เรียนไทย
- นำไปปรับใช้สอนในห้องเรียนหรือฝึกด้วยตัวเองได้ทันที

### วิธีนำไปใช้งาน (ทีละขั้นตอน)
1. **ขั้นนำ (Warm-up):** ชวนผู้เรียนดูหัวข้อหรือคำศัพท์สำคัญก่อนเริ่ม
2. **ขั้นฝึกฝน (Practice):** ใช้ใบงานหรือไฟล์เสียงด้านล่างประกอบกิจกรรม

> **เคล็ดลับจากบรรณาธิการ:** ใส่คำแนะนำพิเศษเพิ่มเติมสำหรับครูหรือผู้เรียนตรงนี้ได้เลยครับ`;

export function AdminDashboardClient({
  initialCurator,
  categories,
  initialPosts,
  initialExpressions,
}: {
  initialCurator: CuratorInfo | null;
  categories: CategoryOption[];
  initialPosts: PostListItem[];
  initialExpressions: ExpressionOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [curator, setCurator] = useState<CuratorInfo | null>(initialCurator);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<"compose" | "manage" | "expressions">(
    "compose"
  );
  const [postsList, setPostsList] = useState<PostListItem[]>(initialPosts);
  const [expressionsList, setExpressionsList] =
    useState<ExpressionOption[]>(initialExpressions);

  // Composer State
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState(DEFAULT_CONTENT_TEMPLATE);
  const [categoryId, setCategoryId] = useState<string>(
    categories[0] ? String(categories[0].id) : ""
  );
  const [level, setLevel] = useState<string>("B1-B2");
  const [coverImage, setCoverImage] = useState<string>(PRESET_COVERS[0].value);
  const [tagsInput, setTagsInput] = useState("สื่อการสอนฟรี, PDF, ภาษาอังกฤษ");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [isPinned, setIsPinned] = useState(false);
  const [resources, setResources] = useState<ResourceDraft[]>([
    {
      title: "",
      url: "",
      resourceType: "website",
      fileNote: "เข้าถึงฟรี • ไม่ต้องสมัครสมาชิก",
    },
  ]);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [savingPost, setSavingPost] = useState(false);
  const [postFeedback, setPostFeedback] = useState<{
    type: "success" | "error";
    text: string;
    slug?: string;
  } | null>(null);

  // Expression Composer State
  const [expPhrase, setExpPhrase] = useState("");
  const [expPhonetic, setExpPhonetic] = useState("");
  const [expMeaningTh, setExpMeaningTh] = useState("");
  const [expExampleEn, setExpExampleEn] = useState("");
  const [expExampleTh, setExpExampleTh] = useState("");
  const [expUsageNote, setExpUsageNote] = useState("");
  const [savingExp, setSavingExp] = useState(false);
  const [expMessage, setExpMessage] = useState<string | null>(null);

  // Check ?edit=ID query param to load post into composer automatically
  useEffect(() => {
    const editParam = searchParams.get("edit");
    if (curator && editParam && /^\d+$/.test(editParam)) {
      loadPostForEdit(Number(editParam));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curator, searchParams]);

  async function refreshPostsList() {
    const res = await fetch("/api/posts?includeDrafts=true");
    if (res.ok) {
      const data = await res.json();
      setPostsList(data.posts ?? []);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error ?? "เข้าสู่ระบบไม่สำเร็จ");
      } else {
        setCurator(data.curator);
        await refreshPostsList();
        router.refresh();
      }
    } catch {
      setLoginError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurator(null);
    router.refresh();
  }

  function resetComposer() {
    setEditingPostId(null);
    setTitle("");
    setExcerpt("");
    setContent(DEFAULT_CONTENT_TEMPLATE);
    setCategoryId(categories[0] ? String(categories[0].id) : "");
    setLevel("B1-B2");
    setCoverImage(PRESET_COVERS[0].value);
    setTagsInput("สื่อการสอนฟรี, PDF");
    setStatus("published");
    setIsPinned(false);
    setResources([
      {
        title: "",
        url: "",
        resourceType: "website",
        fileNote: "ใช้งานฟรี",
      },
    ]);
    setEditorMode("write");
    setPostFeedback(null);
  }

  async function loadPostForEdit(postId: number) {
    setPostFeedback(null);
    const res = await fetch(`/api/posts/${postId}`);
    if (!res.ok) return;
    const data = await res.json();
    const p = data.post;
    if (!p) return;

    setEditingPostId(p.id);
    setTitle(p.title);
    setExcerpt(p.excerpt);
    setContent(p.content);
    setCategoryId(p.categoryId ? String(p.categoryId) : "");
    setLevel(p.level);
    setCoverImage(p.coverImage ?? "");
    setTagsInput((p.tags ?? []).join(", "));
    setStatus(p.status === "draft" ? "draft" : "published");
    setIsPinned(Boolean(p.isPinned));
    setResources(
      (data.resources ?? []).length > 0
        ? data.resources.map((r: ResourceDraft) => ({
            title: r.title,
            url: r.url,
            resourceType: r.resourceType,
            fileNote: r.fileNote,
          }))
        : [
            {
              title: "",
              url: "",
              resourceType: "website",
              fileNote: "ใช้งานฟรี",
            },
          ]
    );
    setActiveTab("compose");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function insertMarkdownSnippet(snippet: string) {
    setContent((prev) => `${prev}\n${snippet}`);
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    setPostFeedback(null);
    setSavingPost(true);

    const cleanResources = resources
      .filter((r) => r.title.trim() && r.url.trim())
      .map((r) => ({
        title: r.title.trim(),
        url: r.url.trim(),
        resourceType: r.resourceType,
        fileNote: r.fileNote.trim() || "ใช้งานฟรี",
      }));

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      categoryId: categoryId ? Number(categoryId) : null,
      level,
      coverImage: coverImage.trim() || null,
      tags: parsedTags,
      status,
      isPinned,
      resources: cleanResources,
    };

    try {
      const url = editingPostId ? `/api/posts/${editingPostId}` : "/api/posts";
      const method = editingPostId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setPostFeedback({
          type: "error",
          text: data.error ?? "บันทึกบทความไม่สำเร็จ",
        });
      } else {
        setPostFeedback({
          type: "success",
          text: editingPostId
            ? "อัปเดตบทความเรียบร้อยแล้ว!"
            : `เผยแพร่บทความ #${data.post.postNumber} เรียบร้อยแล้ว!`,
          slug: data.post.slug,
        });
        await refreshPostsList();
        if (!editingPostId) {
          setEditingPostId(data.post.id);
        }
        router.refresh();
      }
    } catch {
      setPostFeedback({
        type: "error",
        text: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์",
      });
    } finally {
      setSavingPost(false);
    }
  }

  async function handleTogglePin(post: PostListItem) {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: !post.isPinned }),
    });
    if (res.ok) {
      await refreshPostsList();
      router.refresh();
    }
  }

  async function handleToggleStatus(post: PostListItem) {
    const nextStatus = post.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshPostsList();
      router.refresh();
    }
  }

  async function handleDeletePost(post: PostListItem) {
    if (!confirm(`ยืนยันการลบบทความ #${post.postNumber} "${post.title}" ?`)) {
      return;
    }
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingPostId === post.id) resetComposer();
      await refreshPostsList();
      router.refresh();
    }
  }

  async function handleAddExpression(e: React.FormEvent) {
    e.preventDefault();
    setSavingExp(true);
    setExpMessage(null);
    try {
      const res = await fetch("/api/expressions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phrase: expPhrase,
          phonetic: expPhonetic,
          meaningTh: expMeaningTh,
          exampleEn: expExampleEn,
          exampleTh: expExampleTh,
          usageNote: expUsageNote || "สำนวนน่าใช้ประจำวัน",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setExpressionsList((prev) => [data.expression, ...prev]);
        setExpPhrase("");
        setExpPhonetic("");
        setExpMeaningTh("");
        setExpExampleEn("");
        setExpExampleTh("");
        setExpUsageNote("");
        setExpMessage("เพิ่มสำนวนลงในคลังและแถบข้างเรียบร้อยแล้ว!");
        router.refresh();
      } else {
        setExpMessage(data.error ?? "บันทึกไม่สำเร็จ");
      }
    } finally {
      setSavingExp(false);
    }
  }

  async function handleDeleteExpression(id: number) {
    if (!confirm("ต้องการลบสำนวนนี้ออกจากคลังใช่หรือไม่?")) return;
    const res = await fetch(`/api/expressions?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setExpressionsList((prev) => prev.filter((e) => e.id !== id));
      router.refresh();
    }
  }

  // Login Gate
  if (!curator) {
    return (
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2.5 text-[#1B3B6F]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B3B6F]/10 text-[#1B3B6F]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold">
                เข้าสู่มุมผู้จัดทำ (Curator Studio)
              </h1>
              <p className="text-xs text-[#6B7280]">
                สำหรับเขียนบทความ แนบลิงก์สื่อการสอน และจัดการคลังข้อมูล
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                ชื่อผู้ใช้ (Username)
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3.5 py-2.5 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                รหัสผ่าน (Password)
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3.5 py-2.5 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-lg bg-[#1B3B6F] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#142D56] disabled:opacity-60"
            >
              {loggingIn ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบผู้ดูแลเว็บไซต์"}
            </button>
          </form>

          {/* Helpful Demo Curator Credentials Note */}
          <div className="mt-6 rounded-xl border border-[#DFD5C3] bg-[#FDF6EE] p-4 text-xs text-[#4E4337]">
            <p className="font-semibold text-[#C85A26]">
              บัญชีผู้จัดทำเริ่มต้น (พร้อมใช้งานทันที):
            </p>
            <p className="mt-1 font-mono">
              Username: <strong>admin</strong> &nbsp;|&nbsp; Password:{" "}
              <strong>eng4thai2026</strong>
            </p>
            <button
              type="button"
              onClick={() => {
                setUsername("admin");
                setPassword("eng4thai2026");
              }}
              className="mt-2.5 rounded-md border border-[#C85A26]/40 bg-white px-3 py-1.5 font-semibold text-[#C85A26] hover:bg-[#C85A26] hover:text-white transition-colors"
            >
              กรอกบัญชีผู้จัดทำอัตโนมัติ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DFD5C3] bg-white p-5 shadow-xs">
        <div>
          <span className="text-xs font-semibold text-[#C85A26]">
            Eng4Thai Curator Studio
          </span>
          <h1 className="font-heading text-2xl font-bold text-[#1B3B6F]">
            ห้องทำงานบรรณาธิการ &amp; โพสต์สื่อการสอน
          </h1>
          <p className="text-xs text-[#6B7280]">
            เข้าสู่ระบบในนาม: <strong className="text-[#1F242D]">{curator.displayName}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3.5 py-2 text-xs font-semibold text-[#1B3B6F] hover:border-[#1B3B6F]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>ดูหน้าเว็บไซต์จริง</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6DFD3] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("compose")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "compose"
              ? "bg-[#1B3B6F] text-white"
              : "bg-white text-[#4B5360] border border-[#E6DFD3] hover:text-[#1B3B6F]"
          }`}
        >
          <PenSquare className="h-4 w-4" />
          <span>{editingPostId ? "แก้ไขบทความ" : "เขียนโพสต์แนะนำสื่อใหม่"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("manage")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "manage"
              ? "bg-[#1B3B6F] text-white"
              : "bg-white text-[#4B5360] border border-[#E6DFD3] hover:text-[#1B3B6F]"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>จัดการโพสต์ทั้งหมด ({postsList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("expressions")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "expressions"
              ? "bg-[#1B3B6F] text-white"
              : "bg-white text-[#4B5360] border border-[#E6DFD3] hover:text-[#1B3B6F]"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>คลังศัพท์/สำนวนประจำวัน ({expressionsList.length})</span>
        </button>
      </div>

      {/* TAB 1: COMPOSE / EDIT POST */}
      {activeTab === "compose" && (
        <form
          onSubmit={handleSavePost}
          className="space-y-6 rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-xs sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE8DC] pb-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#1B3B6F]">
                {editingPostId
                  ? `กำลังแก้ไขบทความ (ID #${editingPostId})`
                  : "เขียนบทความแนะนำสื่อการสอนชิ้นใหม่"}
              </h2>
              <p className="text-xs text-[#6B7280]">
                ระบบจะรันหมายเลขบทความ (#109, #110...) ให้อัตโนมัติเหมือนเว็บ e4thai
              </p>
            </div>
            {editingPostId && (
              <button
                type="button"
                onClick={resetComposer}
                className="rounded-lg border border-[#DDD4C5] px-3 py-1.5 text-xs font-semibold text-[#4B5360] hover:border-[#1B3B6F] hover:text-[#1B3B6F]"
              >
                + สร้างบทความใหม่แทน
              </button>
            )}
          </div>

          {postFeedback && (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                postFeedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {postFeedback.text}
              </span>
              {postFeedback.slug && (
                <Link
                  href={`/posts/${postFeedback.slug}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <span>เปิดดูบทความนี้</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {/* Core Post Fields */}
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-12">
              <label className="mb-1.5 block text-xs font-semibold text-[#3E4652]">
                หัวข้อบทความ *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น แจกฟรี! ชุดใบงานฝึก Phonics 44 เสียง พร้อมไฟล์เสียง MP3 สำหรับครูประถม"
                className="w-full rounded-xl border border-[#DDD4C5] bg-[#FBF9F4] px-4 py-2.5 text-base font-medium focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-[#3E4652]">
                หมวดหมู่สื่อการสอน
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#DDD4C5] bg-[#FBF9F4] px-3.5 py-2.5 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameTh} ({cat.nameEn})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-[#3E4652]">
                ระดับภาษาผู้เรียน (CEFR)
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-[#DDD4C5] bg-[#FBF9F4] px-3.5 py-2.5 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              >
                {LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl.value} value={lvl.value}>
                    {lvl.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-[#3E4652]">
                คำสำคัญ / แท็ก (คั่นด้วยเครื่องหมายจุลภาค ,)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="PDF, ใบงาน, Listening, ฟรี"
                className="w-full rounded-xl border border-[#DDD4C5] bg-[#FBF9F4] px-3.5 py-2.5 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-12">
              <label className="mb-1.5 block text-xs font-semibold text-[#3E4652]">
                คำอธิบายย่อ (แสดงในหน้าฟีดบทความ) *
              </label>
              <textarea
                required
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="สรุปสั้น ๆ 2–3 บรรทัดว่าสื่อนี้คืออะไร เหมาะกับใคร และมีไฟล์อะไรให้ดาวน์โหลดบ้าง..."
                className="w-full rounded-xl border border-[#DDD4C5] bg-[#FBF9F4] px-4 py-2.5 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Cover Image Selector */}
            <div className="md:col-span-12">
              <label className="mb-1.5 block text-xs font-semibold text-[#3E4652]">
                ภาพประกอบหัวบทความ (เลือกจากคลังภาพของเว็บ หรือวาง URL ภาพเอง)
              </label>
              <div className="grid gap-2.5 sm:grid-cols-5">
                {PRESET_COVERS.map((preset) => {
                  const selected = coverImage === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setCoverImage(preset.value)}
                      className={`overflow-hidden rounded-xl border p-1.5 text-left text-[11px] transition-all ${
                        selected
                          ? "border-[#C85A26] bg-[#FDF6EE] ring-2 ring-[#C85A26]/25"
                          : "border-[#E6DFD3] bg-[#FBF9F4] hover:border-[#1B3B6F]/40"
                      }`}
                    >
                      {preset.value ? (
                        <img
                          src={preset.value}
                          alt={preset.label}
                          className="h-14 w-full rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-full items-center justify-center rounded-lg bg-[#EFE8DC] text-[#7A828E]">
                          ไม่มีภาพ
                        </div>
                      )}
                      <span className="mt-1.5 block line-clamp-1 font-medium text-[#2D3542]">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="หรือวาง URL รูปภาพ เช่น /images/cover-listening.jpg หรือ https://..."
                className="mt-2 w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-1.5 text-xs focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Markdown Content Editor + Live Preview */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#3E4652]">
                เนื้อหาบทความและคำแนะนำวิธีนำไปใช้สอน * (รองรับ Markdown)
              </label>
              <div className="flex items-center gap-1 rounded-lg border border-[#E6DFD3] bg-[#FBF9F4] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setEditorMode("write")}
                  className={`rounded-md px-3 py-1 font-semibold ${
                    editorMode === "write"
                      ? "bg-[#1B3B6F] text-white"
                      : "text-[#5C6470]"
                  }`}
                >
                  เขียนเนื้อหา
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-1 font-semibold ${
                    editorMode === "preview"
                      ? "bg-[#1B3B6F] text-white"
                      : "text-[#5C6470]"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>ดูตัวอย่างจริง</span>
                </button>
              </div>
            </div>

            {editorMode === "write" ? (
              <div>
                <div className="mb-2 flex flex-wrap gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet("## หัวข้อหลัก")}
                    className="rounded border border-[#DDD4C5] bg-[#FBF9F4] px-2.5 py-1 font-medium text-[#1B3B6F] hover:bg-[#EFE8DC]"
                  >
                    + หัวข้อ ##
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet("### หัวข้อย่อย")}
                    className="rounded border border-[#DDD4C5] bg-[#FBF9F4] px-2.5 py-1 font-medium text-[#1B3B6F] hover:bg-[#EFE8DC]"
                  >
                    + หัวข้อย่อย ###
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertMarkdownSnippet("- **จุดเด่น:** อธิบายรายละเอียด")
                    }
                    className="rounded border border-[#DDD4C5] bg-[#FBF9F4] px-2.5 py-1 font-medium text-[#1B3B6F] hover:bg-[#EFE8DC]"
                  >
                    + รายการจุดไข่ปลา
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertMarkdownSnippet(
                        "1. **ขั้นตอนที่ 1:** กิจกรรมนำเข้าสู่บทเรียน"
                      )
                    }
                    className="rounded border border-[#DDD4C5] bg-[#FBF9F4] px-2.5 py-1 font-medium text-[#1B3B6F] hover:bg-[#EFE8DC]"
                  >
                    + ขั้นตอน 1, 2, 3
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertMarkdownSnippet(
                        "> **เคล็ดลับสำหรับครู:** คำแนะนำเพิ่มเติม"
                      )
                    }
                    className="rounded border border-[#DDD4C5] bg-[#FDF6EE] px-2.5 py-1 font-medium text-[#C85A26] hover:bg-[#F7E8D8]"
                  >
                    + กล่องเคล็ดลับ &gt;
                  </button>
                </div>
                <textarea
                  required
                  rows={12}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD4C5] bg-[#FBF9F4] p-4 font-sans text-[15px] leading-relaxed focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
                />
              </div>
            ) : (
              <div className="min-h-[260px] rounded-xl border border-[#E6DFD3] bg-[#FDFCFA] p-6">
                <MarkdownArticle content={content} />
              </div>
            )}
          </div>

          {/* Attached Teaching Resources Builder */}
          <div className="rounded-xl border-2 border-[#2A6B52]/20 bg-[#F4FAF7] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#1D533E]">
                <Paperclip className="h-4 w-4" />
                <h3 className="font-heading text-sm font-bold">
                  แนบลิงก์สื่อการสอน / ดาวน์โหลด PDF / MP3 (แสดงเป็นกล่องสีเขียวท้ายบทความ)
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setResources((prev) => [
                    ...prev,
                    {
                      title: "",
                      url: "",
                      resourceType: "pdf",
                      fileNote: "ฟรี • ดาวน์โหลดได้ทันที",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#2A6B52] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E523E]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มลิงก์สื่ออีก 1 รายการ</span>
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {resources.map((res, idx) => (
                <div
                  key={idx}
                  className="grid gap-2.5 rounded-xl border border-[#D4E7DD] bg-white p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-[#4C6B5E]">
                      ประเภทสื่อ
                    </label>
                    <select
                      value={res.resourceType}
                      onChange={(e) =>
                        setResources((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  resourceType: e.target
                                    .value as ResourceDraft["resourceType"],
                                }
                              : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-[#D4E7DD] px-2.5 py-2 text-xs"
                    >
                      {Object.entries(RESOURCE_TYPE_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-[11px] font-semibold text-[#4C6B5E]">
                      ชื่อลิงก์สื่อที่แสดงให้ผู้อ่านเห็น
                    </label>
                    <input
                      type="text"
                      value={res.title}
                      onChange={(e) =>
                        setResources((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                      placeholder="เช่น ดาวน์โหลดใบงาน Grammar Worksheet (PDF)"
                      className="w-full rounded-lg border border-[#D4E7DD] px-2.5 py-2 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[11px] font-semibold text-[#4C6B5E]">
                      หมายเหตุสั้น ๆ (เช่น ขนาดไฟล์ / ฟรี)
                    </label>
                    <input
                      type="text"
                      value={res.fileNote}
                      onChange={(e) =>
                        setResources((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, fileNote: e.target.value } : item
                          )
                        )
                      }
                      placeholder="PDF • ฟรี • พร้อมเฉลย"
                      className="w-full rounded-lg border border-[#D4E7DD] px-2.5 py-2 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-11">
                    <input
                      type="url"
                      value={res.url}
                      onChange={(e) =>
                        setResources((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, url: e.target.value } : item
                          )
                        )
                      }
                      placeholder="https://... (ลิงก์ปลายทางของสื่อการสอนหรือไฟล์ดาวน์โหลด)"
                      className="w-full rounded-lg border border-[#D4E7DD] bg-[#FAFDFB] px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div className="flex items-center justify-end sm:col-span-1">
                    {resources.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setResources((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="ลบรายการลิงก์นี้"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Publish Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE8DC] pt-5">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#1F242D]">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D0C5B4] accent-[#C85A26]"
                />
                <span>ปักหมุดเป็นบทความแนะนำด้านบนสุด</span>
              </label>

              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "published" | "draft")
                }
                className="rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-1.5 text-xs font-semibold text-[#1B3B6F]"
              >
                <option value="published">สถานะ: เผยแพร่ทันที (Published)</option>
                <option value="draft">สถานะ: เก็บเป็นฉบับร่าง (Draft)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingPost}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C85A26] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#AE4B1D] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>
                {savingPost
                  ? "กำลังบันทึก..."
                  : editingPostId
                  ? "บันทึกการแก้ไขบทความ"
                  : "เผยแพร่บทความลงเว็บไซต์"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: MANAGE POSTS */}
      {activeTab === "manage" && (
        <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EFE8DC] px-5 py-4">
            <h2 className="font-heading text-base font-bold text-[#1B3B6F]">
              บทความสื่อการสอนทั้งหมดในฐานข้อมูล ({postsList.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                resetComposer();
                setActiveTab("compose");
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#C85A26] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AE4B1D]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>โพสต์ใหม่</span>
            </button>
          </div>

          <div className="divide-y divide-[#F2ECE1]">
            {postsList.map((post) => {
              const lvl = getLevelMeta(post.level);
              return (
                <div
                  key={post.id}
                  className="flex flex-col justify-between gap-3 p-4 hover:bg-[#FDFCFA] md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-[#F4EFE6] px-2 py-0.5 font-mono font-bold text-[#1B3B6F]">
                        #{post.postNumber}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          post.status === "published"
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {post.status === "published" ? "เผยแพร่แล้ว" : "ฉบับร่าง"}
                      </span>
                      {post.isPinned && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-[#C85A26]/10 px-2 py-0.5 font-semibold text-[#C85A26]">
                          <Pin className="h-3 w-3" /> ปักหมุด
                        </span>
                      )}
                      {post.category && (
                        <span className="text-[#5C6470]">
                          {post.category.nameTh}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] ${lvl.color}`}
                      >
                        {lvl.shortLabel}
                      </span>
                    </div>

                    <p className="mt-1 font-semibold text-[#1F242D]">
                      {post.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#7A828E]">
                      วันที่ {formatThaiDate(post.publishedAt)} • แนบสื่อ{" "}
                      {post.resourceCount} ลิงก์ • อ่าน{" "}
                      {post.viewsCount.toLocaleString()} • ถูกใจ {post.likesCount} •
                      ความเห็น {post.commentCount}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => loadPostForEdit(post.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1B3B6F]/25 bg-white px-2.5 py-1.5 font-semibold text-[#1B3B6F] hover:bg-[#1B3B6F] hover:text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>แก้ไข</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTogglePin(post)}
                      className={`rounded-lg border px-2.5 py-1.5 font-medium ${
                        post.isPinned
                          ? "border-[#C85A26] bg-[#FDF6EE] text-[#C85A26]"
                          : "border-[#DDD4C5] bg-white text-[#5C6470]"
                      }`}
                    >
                      {post.isPinned ? "เลิกปักหมุด" : "ปักหมุด"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(post)}
                      className="rounded-lg border border-[#DDD4C5] bg-white px-2.5 py-1.5 font-medium text-[#4B5360] hover:border-[#1B3B6F]"
                    >
                      {post.status === "published" ? "ซ่อนเป็นร่าง" : "เผยแพร่"}
                    </button>

                    <Link
                      href={`/posts/${post.slug}`}
                      className="rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-2.5 py-1.5 font-medium text-[#1B3B6F] hover:underline"
                    >
                      ดูหน้าเว็บ
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDeletePost(post)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-medium text-rose-700 hover:bg-rose-100"
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: DAILY EXPRESSIONS MANAGER */}
      {activeTab === "expressions" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddExpression}
            className="space-y-4 rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="font-heading text-base font-bold text-[#1B3B6F]">
              เพิ่มคำศัพท์ / สำนวนน่าใช้ประจำวัน
            </h2>
            <p className="text-xs text-[#6B7280]">
              สำนวนที่เพิ่มจะไปแสดงทันทีในกล่องด้านขวาของหน้าแรกและหน้าคลังสำนวน
            </p>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                คำศัพท์ / สำนวนภาษาอังกฤษ *
              </label>
              <input
                type="text"
                required
                value={expPhrase}
                onChange={(e) => setExpPhrase(e.target.value)}
                placeholder="เช่น piece of cake"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                คำอ่าน IPA (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={expPhonetic}
                onChange={(e) => setExpPhonetic(e.target.value)}
                placeholder="/piːs əv keɪk/"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                ความหมายภาษาไทย *
              </label>
              <input
                type="text"
                required
                value={expMeaningTh}
                onChange={(e) => setExpMeaningTh(e.target.value)}
                placeholder="เรื่องง่ายมาก, กล้วย ๆ"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                ประโยคตัวอย่างภาษาอังกฤษ *
              </label>
              <textarea
                required
                rows={2}
                value={expExampleEn}
                onChange={(e) => setExpExampleEn(e.target.value)}
                placeholder="After practicing with these worksheets, the listening test was a piece of cake."
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                คำแปลประโยคตัวอย่าง *
              </label>
              <textarea
                required
                rows={2}
                value={expExampleTh}
                onChange={(e) => setExpExampleTh(e.target.value)}
                placeholder="หลังจากฝึกทำใบงานชุดนี้แล้ว ข้อสอบการฟังกลายเป็นเรื่องง่ายไปเลย"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5360]">
                หมายเหตุการใช้งาน
              </label>
              <input
                type="text"
                value={expUsageNote}
                onChange={(e) => setExpUsageNote(e.target.value)}
                placeholder="เหมาะสำหรับภาษาพูดและบทสนทนาทั่วไป"
                className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] px-3 py-2 text-sm"
              />
            </div>

            {expMessage && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {expMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={savingExp}
              className="w-full rounded-lg bg-[#2A6B52] py-2.5 text-sm font-semibold text-white hover:bg-[#1E523E] disabled:opacity-60"
            >
              {savingExp ? "กำลังบันทึก..." : "+ เพิ่มสำนวนเข้าคลัง"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-heading text-base font-bold text-[#1B3B6F]">
              รายการสำนวนที่มีอยู่ ({expressionsList.length})
            </h2>
            {expressionsList.map((exp) => (
              <div
                key={exp.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-[#E6DFD3] bg-white p-4"
              >
                <div>
                  <h3 className="font-heading text-base font-bold text-[#1B3B6F]">
                    {exp.phrase}{" "}
                    <span className="font-mono text-xs font-normal text-[#7A828E]">
                      {exp.phonetic}
                    </span>
                  </h3>
                  <p className="mt-1 text-sm text-[#1F242D]">{exp.meaningTh}</p>
                  <p className="mt-1 text-xs italic text-[#5C6470]">
                    &ldquo;{exp.exampleEn}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteExpression(exp.id)}
                  className="shrink-0 rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
                  title="ลบสำนวนนี้"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
