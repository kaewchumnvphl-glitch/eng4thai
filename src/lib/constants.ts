export const LEVEL_OPTIONS = [
  { value: "A1-A2", label: "พื้นฐาน (A1–A2)", shortLabel: "พื้นฐาน A1–A2", color: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  { value: "B1-B2", label: "ระดับกลาง (B1–B2)", shortLabel: "กลาง B1–B2", color: "bg-sky-50 text-sky-800 border-sky-200" },
  { value: "C1-C2", label: "ระดับสูง (C1–C2)", shortLabel: "สูง C1–C2", color: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  { value: "TEACHER", label: "สำหรับครูผู้สอน", shortLabel: "สำหรับครู", color: "bg-amber-50 text-amber-900 border-amber-200" },
  { value: "ALL", label: "ทุกระดับ (All Levels)", shortLabel: "ทุกระดับ", color: "bg-stone-100 text-stone-700 border-stone-200" },
] as const;

export const RESOURCE_TYPE_META: Record<
  string,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  pdf: {
    label: "เอกสาร PDF",
    shortLabel: "PDF",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
  worksheet: {
    label: "ใบงาน/แบบฝึกหัด",
    shortLabel: "ใบงาน",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  audio: {
    label: "ไฟล์เสียง MP3 / Podcast",
    shortLabel: "Audio MP3",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  video: {
    label: "วิดีโอสอนภาษา",
    shortLabel: "Video",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
  },
  ebook: {
    label: "E-book / หนังสือฟรี",
    shortLabel: "E-book",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  website: {
    label: "เว็บไซต์สื่อการสอน",
    shortLabel: "Web",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  quiz: {
    label: "แบบทดสอบออนไลน์",
    shortLabel: "Quiz",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
};

export function getLevelMeta(level: string) {
  return (
    LEVEL_OPTIONS.find((item) => item.value === level) ?? {
      value: level,
      label: level,
      shortLabel: level,
      color: "bg-stone-100 text-stone-700 border-stone-200",
    }
  );
}

export function getResourceTypeMeta(type: string) {
  return (
    RESOURCE_TYPE_META[type] ?? {
      label: "ลิงก์สื่อการสอน",
      shortLabel: "Link",
      badgeClass: "bg-stone-100 text-stone-700 border-stone-200",
    }
  );
}

const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

const THAI_FULL_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

export function formatThaiDate(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  const day = date.getDate();
  const month = THAI_MONTHS[date.getMonth()];
  const buddhistYear = date.getFullYear() + 543;
  return `${day} ${month} ${buddhistYear}`;
}

export function formatThaiMonthYear(ymKey: string): string {
  const [yearStr, monthStr] = ymKey.split("-");
  const year = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  if (!year || monthIdx < 0 || monthIdx > 11) return ymKey;
  return `${THAI_FULL_MONTHS[monthIdx]} ${year + 543}`;
}

export function slugifyPostTitle(title: string, postNumber: number): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
  return ascii ? `post-${postNumber}-${ascii}` : `post-${postNumber}`;
}
