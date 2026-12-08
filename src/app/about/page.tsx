import Link from "next/link";
import { BookOpen, CheckCircle2, GraduationCap, Heart, PenSquare } from "lucide-react";
import { getCurrentCurator } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const curator = await getCurrentCurator();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader curatorName={curator?.displayName} />

      <main className="mx-auto w-full max-w-[900px] flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#1B3B6F]/10 px-3 py-1 text-xs font-semibold text-[#1B3B6F]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>เกี่ยวกับเว็บไซต์ Eng4Thai</span>
          </div>

          <h1 className="font-heading mt-4 text-2xl font-bold text-[#1B3B6F] sm:text-3xl">
            แรงบันดาลใจจากเว็บ e4thai สู่มุมแบ่งปันสื่อการสอนภาษาอังกฤษยุคใหม่
          </h1>

          <p className="mt-4 text-[16px] leading-[1.85] text-[#343C4A]">
            หลายท่านที่เคยฝึกภาษาอังกฤษด้วยตัวเองในเมืองไทยคงจำความรู้สึกอบอุ่นตอนเปิดเว็บ{" "}
            <strong className="text-[#1B3B6F]">e4thai</strong> ในวันวานได้ดี
            เว็บที่ไม่ต้องมีลูกเล่นหวือหวาหรือโฆษณารกตา แต่เต็มไปด้วยความตั้งใจจริงของผู้จัดทำที่ช่วยคัดกรอง
            &ldquo;ของดีที่ฟรีและใช้ได้จริง&rdquo; ทั้งไฟล์เสียง MP3, นิทานแบ่งระดับ,
            ดิกชันนารี และใบงานฝึกฝน พร้อมเขียนคำแนะนำเป็นภาษาไทยอย่างเป็นกันเอง
          </p>

          <p className="mt-4 text-[16px] leading-[1.85] text-[#343C4A]">
            <strong className="text-[#C85A26]">Eng4Thai</strong>{" "}
            จึงถูกพัฒนาขึ้นเพื่อสืบสานบรรยากาศแบบนั้นในรูปแบบที่อ่านสบายตาขึ้น ค้นหาง่ายขึ้น
            รองรับการใช้งานทั้งบนคอมพิวเตอร์และมือถือ เพื่อให้{" "}
            <strong>ครูภาษาอังกฤษ</strong> และ <strong>ผู้เรียนด้วยตัวเอง</strong>{" "}
            สามารถเข้ามาหยิบยืมไอเดียและสื่อการสอนไปใช้ได้ทันที
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#EFE8DC] bg-[#FBF9F4] p-5">
              <div className="flex items-center gap-2 text-[#1B3B6F]">
                <GraduationCap className="h-5 w-5 text-[#C85A26]" />
                <h2 className="font-heading text-base font-bold">เกณฑ์การคัดสรรสื่อการสอน</h2>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#4B5360]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6B52]" />
                  <span>เข้าถึงได้ฟรีและถูกกฎหมายจากแหล่งการศึกษาชั้นนำ</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6B52]" />
                  <span>มีคำอธิบายวิธีนำไปใช้สอนหรือฝึกด้วยตัวเองเป็นขั้นตอน</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6B52]" />
                  <span>ระบุระดับภาษา CEFR (A1–C2) ชัดเจนเพื่อเลือกใช้ได้ตรงจุด</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#EFE8DC] bg-[#FBF9F4] p-5">
              <div className="flex items-center gap-2 text-[#1B3B6F]">
                <Heart className="h-5 w-5 text-[#C85A26]" />
                <h2 className="font-heading text-base font-bold">ระดับภาษา CEFR บนเว็บไซต์</h2>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-[#4B5360]">
                <li>
                  <strong className="text-[#2A6B52]">A1–A2 (พื้นฐาน):</strong> ประโยคสั้น ศัพท์ที่ใช้บ่อย ฝึกฟังช้า-ชัด
                </li>
                <li>
                  <strong className="text-[#1B3B6F]">B1–B2 (ระดับกลาง):</strong> อ่านข่าว พอดแคสต์ และสนทนาทำงาน
                </li>
                <li>
                  <strong className="text-[#4C3B78]">C1–C2 (ระดับสูง):</strong> บทความวิชาการ วรรณกรรม และสำนวนลึกซึ้ง
                </li>
                <li>
                  <strong className="text-[#8C5E2A]">สำหรับครูผู้สอน:</strong> ใบงาน PDF แผนการสอน และเกมห้องเรียน
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DFD5C3] bg-[#FDF6EE] p-5">
            <div>
              <h3 className="font-heading text-base font-bold text-[#1B3B6F]">
                พร้อมโพสต์แนะนำสื่อการสอนชิ้นใหม่หรือยัง?
              </h3>
              <p className="mt-1 text-sm text-[#5C6470]">
                ผู้ดูแลเว็บไซต์สามารถเขียนบทความ แนบลิงก์สื่อ PDF/MP3 ปักหมุด และเพิ่มสำนวนประจำวันได้จากหน้าจัดการ
              </p>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C85A26] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AE4B1D]"
            >
              <PenSquare className="h-4 w-4" />
              <span>เข้าสู่ระบบผู้จัดทำ</span>
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
