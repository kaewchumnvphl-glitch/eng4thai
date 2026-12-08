import Link from "next/link";
import { BookOpen, PenSquare, Sparkles } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#E6DFD3] bg-[#F3EEE4] text-[#4B5360]">
      <div className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-[#1B3B6F]">
              <BookOpen className="h-5 w-5" />
              <span className="font-heading text-lg font-bold">Eng4Thai</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5C6470]">
              คลังบทความแนะนำสื่อการสอนภาษาอังกฤษฟรี ใบงาน PDF ไฟล์เสียง MP3
              และเคล็ดลับการฝึกภาษาด้วยตัวเอง ได้แรงบันดาลใจจากความอบอุ่นของเว็บ
              e4thai ในวันวาน เพื่อครูไทยและผู้ใฝ่รู้ทุกคน
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-[#1B3B6F]">
              หมวดหมู่สื่อการสอนยอดนิยม
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/?category=listening" className="hover:text-[#C85A26]">
                  • การฟังและไฟล์เสียง (Listening &amp; MP3)
                </Link>
              </li>
              <li>
                <Link href="/?category=reading" className="hover:text-[#C85A26]">
                  • การอ่านและนิทานแบ่งระดับ (Graded Readers)
                </Link>
              </li>
              <li>
                <Link href="/?category=teaching" className="hover:text-[#C85A26]">
                  • ใบงานและแผนการสอนสำหรับครู (Teaching)
                </Link>
              </li>
              <li>
                <Link href="/?category=grammar" className="hover:text-[#C85A26]">
                  • ไวยากรณ์และการเขียน (Grammar &amp; Writing)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-[#1B3B6F]">
              มุมบรรณาธิการ &amp; เครื่องมือช่วยเรียน
            </h3>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <Link
                href="/expressions"
                className="inline-flex items-center gap-2 text-[#2A6B52] hover:underline"
              >
                <Sparkles className="h-4 w-4" />
                <span>คลังคำศัพท์และสำนวนประจำวัน (พร้อมเสียงอ่าน)</span>
              </Link>
              <Link
                href="/about"
                className="text-[#4B5360] hover:text-[#C85A26]"
              >
                • แนวทางการเลือกสื่อการสอนของ Eng4Thai
              </Link>
              <Link
                href="/admin"
                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#1B3B6F]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B3B6F] hover:border-[#C85A26] hover:text-[#C85A26]"
              >
                <PenSquare className="h-3.5 w-3.5" />
                <span>เข้าสู่มุมผู้จัดทำ (เขียน/แก้ไขโพสต์)</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#E1D8C8] pt-6 text-xs text-[#6B7280] sm:flex-row">
          <p>© {new Date().getFullYear() + 543} Eng4Thai — แบ่งปันความรู้ภาษาอังกฤษเพื่อสังคมแห่งการเรียนรู้</p>
          <p>สร้างด้วยความตั้งใจสำหรับครูภาษาอังกฤษและผู้เรียนด้วยตัวเอง</p>
        </div>
      </div>
    </footer>
  );
}
