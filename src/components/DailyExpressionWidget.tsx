"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles, Volume2 } from "lucide-react";

interface ExpressionItem {
  id: number;
  phrase: string;
  phonetic: string;
  meaningTh: string;
  exampleEn: string;
  exampleTh: string;
  usageNote: string;
}

export function DailyExpressionWidget({
  expressions,
}: {
  expressions: ExpressionItem[];
}) {
  const [index, setIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  if (!expressions || expressions.length === 0) return null;

  const current = expressions[index % expressions.length];

  function speakText(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-GB";
    utter.rate = 0.92;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#DFD5C3] bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-[#EFE8DC] bg-[#1B3B6F] px-4 py-2.5 text-white">
        <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide">
          <Sparkles className="h-3.5 w-3.5 text-[#F6C391]" />
          <span>ศัพท์ / สำนวนน่าใช้ประจำวัน</span>
        </div>
        {expressions.length > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i - 1 + expressions.length) % expressions.length)
              }
              className="rounded p-0.5 hover:bg-white/15"
              aria-label="สำนวนก่อนหน้า"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[11px] text-white/80">
              {index + 1}/{expressions.length}
            </span>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % expressions.length)}
              className="rounded p-0.5 hover:bg-white/15"
              aria-label="สำนวนถัดไป"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#1B3B6F]">
              {current.phrase}
            </h3>
            {current.phonetic && (
              <p className="font-mono text-xs text-[#6B7280]">{current.phonetic}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakText(current.phrase)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              speaking
                ? "border-[#C85A26] bg-[#C85A26] text-white"
                : "border-[#E6DFD3] bg-[#FBF9F4] text-[#1B3B6F] hover:border-[#C85A26] hover:text-[#C85A26]"
            }`}
            title="ฟังเสียงอ่านภาษาอังกฤษ"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>ฟังเสียง</span>
          </button>
        </div>

        <p className="mt-2.5 text-sm font-medium text-[#1F242D]">
          <span className="text-[#C85A26]">ความหมาย:</span> {current.meaningTh}
        </p>

        <div className="mt-3 rounded-lg border border-[#EFE8DC] bg-[#FBF9F4] p-3 text-xs leading-relaxed">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium text-[#1B3B6F]">&ldquo;{current.exampleEn}&rdquo;</p>
            <button
              type="button"
              onClick={() => speakText(current.exampleEn)}
              className="shrink-0 rounded p-1 text-[#5C6470] hover:bg-[#EFE8DC] hover:text-[#1B3B6F]"
              title="ฟังเสียงประโยคตัวอย่าง"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-[#5C6470]">{current.exampleTh}</p>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-[#6B7280] line-clamp-1">{current.usageNote}</span>
          <Link
            href="/expressions"
            className="ml-2 shrink-0 font-semibold text-[#C85A26] hover:underline"
          >
            ดูทั้งหมด →
          </Link>
        </div>
      </div>
    </section>
  );
}
