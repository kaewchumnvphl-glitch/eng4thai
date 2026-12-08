import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B3B6F]/10 text-[#1B3B6F]">
          <BookOpen className="h-7 w-7" />
        </div>
        <h1 className="font-heading mt-4 text-2xl font-bold text-[#1B3B6F]">
          ไม่พบบทความหรือหน้าที่คุณค้นหา (404)
        </h1>
        <p className="mt-2 text-sm text-[#5C6470]">
          บทความอาจถูกย้ายหมวดหมู่หรือลบออกจากคลังแล้ว
          ลองกลับไปค้นหาสื่อการสอนทั้งหมดจากหน้าแรกได้เลยครับ
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-[#1B3B6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142D56]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>กลับสู่หน้าแรก Eng4Thai</span>
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
