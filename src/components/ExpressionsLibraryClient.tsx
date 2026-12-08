"use client";

import { useState } from "react";
import { Search, Sparkles, Volume2 } from "lucide-react";

interface ExpressionRecord {
  id: number;
  phrase: string;
  phonetic: string;
  meaningTh: string;
  exampleEn: string;
  exampleTh: string;
  usageNote: string;
}

export function ExpressionsLibraryClient({
  expressions,
}: {
  expressions: ExpressionRecord[];
}) {
  const [query, setQuery] = useState("");
  const [accent, setAccent] = useState<"en-GB" | "en-US">("en-GB");
  const [rate, setRate] = useState<number>(0.9);
  const [activeSpeechKey, setActiveSpeechKey] = useState<string | null>(null);

  const filtered = expressions.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.phrase.toLowerCase().includes(q) ||
      item.meaningTh.toLowerCase().includes(q) ||
      item.exampleEn.toLowerCase().includes(q) ||
      item.usageNote.toLowerCase().includes(q)
    );
  });

  function speak(key: string, text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = accent;
    utter.rate = rate;
    utter.onstart = () => setActiveSpeechKey(key);
    utter.onend = () => setActiveSpeechKey(null);
    utter.onerror = () => setActiveSpeechKey(null);
    window.speechSynthesis.speak(utter);
  }

  return (
    <div>
      {/* Controls Bar */}
      <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-[#E6DFD3] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8E95A0]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาคำศัพท์ สำนวน หรือความหมายภาษาไทย..."
            className="w-full rounded-lg border border-[#DDD4C5] bg-[#FBF9F4] py-2 pr-3 pl-9 text-sm focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-lg border border-[#E6DFD3] bg-[#FBF9F4] p-0.5">
            <button
              type="button"
              onClick={() => setAccent("en-GB")}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                accent === "en-GB"
                  ? "bg-[#1B3B6F] text-white"
                  : "text-[#5C6470] hover:text-[#1B3B6F]"
              }`}
            >
              สำเนียง UK
            </button>
            <button
              type="button"
              onClick={() => setAccent("en-US")}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                accent === "en-US"
                  ? "bg-[#1B3B6F] text-white"
                  : "text-[#5C6470] hover:text-[#1B3B6F]"
              }`}
            >
              สำเนียง US
            </button>
          </div>

          <div className="inline-flex rounded-lg border border-[#E6DFD3] bg-[#FBF9F4] p-0.5">
            <button
              type="button"
              onClick={() => setRate(0.75)}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                rate === 0.75
                  ? "bg-[#2A6B52] text-white"
                  : "text-[#5C6470] hover:text-[#2A6B52]"
              }`}
            >
              ช้า 0.75x
            </button>
            <button
              type="button"
              onClick={() => setRate(0.95)}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                rate === 0.95
                  ? "bg-[#2A6B52] text-white"
                  : "text-[#5C6470] hover:text-[#2A6B52]"
              }`}
            >
              ปกติ 1.0x
            </button>
          </div>
        </div>
      </div>

      {/* Expression Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CBB8] bg-white p-10 text-center text-sm text-[#6B7280]">
          ไม่พบสำนวนที่ตรงกับคำค้นหา &ldquo;{query}&rdquo;
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#E6DFD3] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-[#1B3B6F]">
                      {item.phrase}
                    </h2>
                    {item.phonetic && (
                      <p className="mt-0.5 font-mono text-xs text-[#7A828E]">
                        {item.phonetic}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(`phrase-${item.id}`, item.phrase)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      activeSpeechKey === `phrase-${item.id}`
                        ? "border-[#C85A26] bg-[#C85A26] text-white"
                        : "border-[#E6DFD3] bg-[#FBF9F4] text-[#1B3B6F] hover:border-[#C85A26] hover:text-[#C85A26]"
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>ฟังเสียงคำ</span>
                  </button>
                </div>

                <p className="mt-3 text-[15px] font-semibold text-[#1F242D]">
                  <span className="text-[#C85A26]">ความหมาย:</span> {item.meaningTh}
                </p>

                <div className="mt-3 rounded-xl border border-[#EFE8DC] bg-[#FBF9F4] p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-relaxed text-[#1B3B6F]">
                      &ldquo;{item.exampleEn}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => speak(`ex-${item.id}`, item.exampleEn)}
                      className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                        activeSpeechKey === `ex-${item.id}`
                          ? "bg-[#C85A26] text-white"
                          : "bg-white text-[#5C6470] hover:text-[#1B3B6F]"
                      }`}
                      title="ฟังเสียงประโยคตัวอย่าง"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C6470]">
                    {item.exampleTh}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex items-center gap-1.5 border-t border-[#F4EFE6] pt-3 text-xs text-[#6B7280]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8C5E2A]" />
                <span>{item.usageNote}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
