import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq, count } from "drizzle-orm";
import * as schema from "../src/db/schema";
import fs from "fs";
import path from "path";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const pool = new Pool({ connectionString: databaseUrl });
const db = drizzle(pool, { schema });

function readPostFile(filename: string) {
  const filepath = path.join(process.cwd(), "content", "posts", filename);
  return fs.readFileSync(filepath, "utf-8");
}

async function seedNewPosts() {
  console.log("Seeding new posts v4...");

  // Check current posts
  const [{ total: postCount }] = await db
    .select({ total: count() })
    .from(schema.posts);
  console.log(`Current posts in DB: ${postCount}`);

  // Check categories
  const categories = await db.select().from(schema.categories);
  console.log("Categories:", categories.map(c => c.slug));

  const categoryMap: Record<string, number> = {};
  for (const cat of categories) {
    categoryMap[cat.slug] = cat.id;
  }
  console.log("Category map:", categoryMap);

  type SeedPostItem = {
    postNumber: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage: string;
    categorySlug: string;
    level: string;
    tags: string[];
    authorName: string;
    isPinned: boolean;
    viewsCount: number;
    likesCount: number;
    publishedAt: Date;
    resources: Array<{ title: string; url: string; resourceType: string; fileNote: string; clickCount: number }>;
    comments: Array<{ authorName: string; roleLabel: string; content: string }>;
  };

  const newPosts: SeedPostItem[] = [
    {
      postNumber: 130,
      slug: "post-pronunciation-thai-learners",
      title: "Pronunciation สำหรับคนไทย: 10 จุดตายที่ต้องแก้ (IPA + Minimal Pairs + Shadowing Drills)",
      excerpt: "ปัญหา: อ่านได้ เขียนได้ แตพอพูด → Native ฟังไม่เข้าใจ / ถามซ้ำ 'What?' / เข้าใจผิดความหมาย",
      content: readPostFile("post-pronunciation-thai-learners.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "speaking",
      level: "A2-C1",
      tags: ["Pronunciation", "IPA", "Minimal Pairs", "Shadowing", "Drills", "Thai Learners"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T08:00:00Z"),
      resources: [
        { title: "YouGlish", url: "https://youglish.com/", resourceType: "website", fileNote: "Search word → See YouTube usage with timestamps", clickCount: 0 },
        { title: "Forvo", url: "https://forvo.com/", resourceType: "website", fileNote: "Native speaker pronunciation per word", clickCount: 0 },
        { title: "Cambridge Dictionary", url: "https://dictionary.cambridge.org/", resourceType: "website", fileNote: "IPA + Audio UK/US + Pronunciation trainer", clickCount: 0 },
        { title: "Rachel's English (YouTube)", url: "https://www.youtube.com/user/rachelsenglish", resourceType: "video", fileNote: "US Connected Speech, Reduction, Shadowing", clickCount: 0 },
        { title: "BBC Pronunciation", url: "https://www.bbc.co.uk/learningenglish/english/features/pronunciation", resourceType: "video", fileNote: "IPA Sounds + Shadowing Guide", clickCount: 0 },
        { title: "ELSA Speak (Free Tier)", url: "https://elsaspeak.com/", resourceType: "app", fileNote: "AI Pronunciation Feedback", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 131,
      slug: "post-advanced-grammar-patterns",
      title: "Advanced Grammar Patterns ที่ Native ใช้จริง (แต่หนังสือไม่สอน) — 15 Patterns + Drills",
      excerpt: "ปัญหา: เรียน Grammar จบแล้ว แตพอฟัง Native พูด → โครงสร้างแปลก ไม่ได้อยู่ในหนังสือ / ใช้เองไม่ได้",
      content: readPostFile("post-advanced-grammar-patterns.md"),
      coverImage: "/images/cover-grammar.jpg",
      categorySlug: "grammar",
      level: "B1-C1",
      tags: ["Grammar", "Advanced Patterns", "Cleft", "Fronting", "Ellipsis", "Hedging", "Nominalization"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T09:00:00Z"),
      resources: [
        { title: "COCA (Corpus of Contemporary American English)", url: "https://www.english-corpora.org/coca/", resourceType: "corpus", fileNote: "Search patterns, collocations, frequency", clickCount: 0 },
        { title: "BNC (British National Corpus)", url: "https://www.english-corpora.org/bnc/", resourceType: "corpus", fileNote: "British English patterns", clickCount: 0 },
        { title: "SKELL", url: "https://skell.sketchengine.eu/", resourceType: "corpus", fileNote: "Sketch Engine for Language Learning", clickCount: 0 },
        { title: "Fraze.it", url: "https://fraze.it/", resourceType: "corpus", fileNote: "Sentence examples from web corpus", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 132,
      slug: "post-cultural-intelligence-thai-professionals",
      title: "Cultural Intelligence (CQ) สำหรับมืออาชีพไทย: ทำงานกับต่างชาติไม่ 'ผิดวัฒนธรรม' ไม่ 'เสียหน้า'",
      excerpt: "ปัญหา: ทำงานกับต่างชาติ → Meeting เงียบ / Email สับสน / Feedback ผิดหวัง / โปรเจกต์ล้ม เพราะ 'วัฒนธรรมชน'",
      content: readPostFile("post-cultural-intelligence-thai-professionals.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "B1-C1",
      tags: ["Cultural Intelligence", "CQ", "Cross-cultural", "Business", "Thai Professionals", "Soft Skills"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T10:00:00Z"),
      resources: [
        { title: "Erin Meyer's Culture Map", url: "https://www.erinmeyer.com/culture-map/", resourceType: "tool", fileNote: "Interactive culture mapping tool", clickCount: 0 },
        { title: "The Culture Map (Book)", url: "https://www.amazon.com/Culture-Map-Breaking-Invisible-Boundaries/dp/1610392507", resourceType: "book", fileNote: "Erin Meyer's seminal work on cross-cultural business", clickCount: 0 },
        { title: "Hofstede Insights", url: "https://www.hofstede-insights.com/", resourceType: "tool", fileNote: "Country comparison tool", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 133,
      slug: "post-english-for-specific-purposes",
      title: "English for Specific Purposes (ESP) — เรียนเฉพาะที่ใช้จริง: IT / Medical / Legal / Finance / Hospitality / Engineering",
      excerpt: "ปัญหา: เรียน General English จบแล้ว แตพอทำงาน → จับคำเฉพาะทางไม่ได้ / อ่าน Document ไม่ออก / Meeting เทคนิคฟังไม่ทัน",
      content: readPostFile("post-english-for-specific-purposes.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "B1-C1",
      tags: ["ESP", "English for Specific Purposes", "IT English", "Medical English", "Legal English", "Business English"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T11:00:00Z"),
      resources: [
        { title: "Microsoft Writing Style Guide", url: "https://learn.microsoft.com/en-us/style-guide/welcome/", resourceType: "guide", fileNote: "IT/Technical writing standards", clickCount: 0 },
        { title: "OET Official Preparation", url: "https://www.occupationalenglishtest.org/preparation/", resourceType: "course", fileNote: "Medical English preparation", clickCount: 0 },
        { title: "TOLES (Legal English)", url: "https://www.toleslegal.com/", resourceType: "exam", fileNote: "Test of Legal English Skills", clickCount: 0 },
        { title: "CFA Institute Materials", url: "https://www.cfainstitute.org/", resourceType: "curriculum", fileNote: "Finance English curriculum", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 134,
      slug: "post-test-preparation-strategies",
      title: "Test Preparation Strategies: TOEIC / IELTS / TOEFL / CU-TEP / TU-GET — เรียน 'ฉลาด' ไม่เรียน 'หนัก'",
      excerpt: "ปัญหา: เรียนเยอะ คะแนนไม่ขึ้น / Mock ทำเยอะ แตสอบจริงตก / เรียนทุกวิชา แต่นำไปสอบไม่ได้",
      content: readPostFile("post-test-preparation-strategies.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "B1-C1",
      tags: ["Test Prep", "TOEIC", "IELTS", "TOEFL", "CU-TEP", "TU-GET", "Strategies", "Mock Tests"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T12:00:00Z"),
      resources: [
        { title: "ETS TOEIC Official", url: "https://www.ets.org/toeic/", resourceType: "official", fileNote: "Official TOEIC preparation", clickCount: 0 },
        { title: "IELTS Liz / Simon", url: "https://ieltsliz.com/", resourceType: "website", fileNote: "Free IELTS tips and model answers", clickCount: 0 },
        { title: "British Council IELTS", url: "https://takeielts.britishcouncil.org/", resourceType: "official", fileNote: "Official IELTS practice tests", clickCount: 0 },
        { title: "Cambridge Test Your English", url: "https://www.cambridgeenglish.org/test-your-english/", resourceType: "tool", fileNote: "Free CEFR placement test", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 135,
      slug: "post-complete-english-roadmap-2026",
      title: "Eng4Thai Complete English Roadmap 2026 — จาก 'ศูนย์' ถึง 'ทำงาน/เรียนต่างชาติได้จริง' (One-Page Masterplan)",
      excerpt: "เว็บนี้คือ: คลังสื่อการสอนและเรียนภาษาอังกฤษด้วยตัวเอง ฟรี ไม่มีโฆษณา ไม่ต้องสมัครสมาชิก — เรียน 'เฉพาะที่ใช้จริง' ไม่เรียน 'ทั้งหมดที่อาจจะใช้'",
      content: readPostFile("post-complete-english-roadmap-2026.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "ALL",
      tags: ["Roadmap", "Complete Guide", "Study Plan", "CEFR", "Progress Tracking", "Masterplan"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: true,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T13:00:00Z"),
      resources: [
        { title: "Notion Templates Collection", url: "https://www.notion.so/eng4thai", resourceType: "workspace", fileNote: "All Notion Templates", clickCount: 0 },
        { title: "Google Sheets Templates", url: "https://docs.google.com/spreadsheets/d/eng4thai-sbg-gradebook/copy", resourceType: "template", fileNote: "SBG Gradebook + Planners", clickCount: 0 },
        { title: "Cambridge Test Your English", url: "https://www.cambridgeenglish.org/test-your-english/", resourceType: "tool", fileNote: "Free CEFR placement test (25 questions)", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 136,
      slug: "post-learner-autonomy-self-directed",
      title: "Learner Autonomy & Self-Directed Learning — เรียนด้วยตัวเอง 'จริงจัง' ไม่ใช่แค่ 'ซื้อหนังสือวางไว้'",
      excerpt: "ปัญหา: ซื้อคอร์ส/หนังสือ/แอพเยอะมาก แต่วันละ 3 วันหยุด / ทำไม่จบ / ไม่รู้ว่าคืนวันนี้ควรทำอะไร / ไม่มีเป้าหมายชัด",
      content: readPostFile("post-learner-autonomy-self-directed.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "A2-C1",
      tags: ["Self-Directed Learning", "Learner Autonomy", "Goal Setting", "Habit Formation", "Motivation", "Study Skills"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T14:00:00Z"),
      resources: [
        { title: "SDL Master Dashboard", url: "https://www.notion.so/eng4thai/SDL-Master-Dashboard", resourceType: "template", fileNote: "Goal Setting + Tracking + Reflection", clickCount: 0 },
        { title: "Weekly Sprint Planner", url: "https://www.notion.so/eng4thai/Weekly-Sprint-Planner", resourceType: "template", fileNote: "Weekly Planning + Review", clickCount: 0 },
        { title: "Monthly Review Template", url: "https://www.notion.so/eng4thai/Monthly-Review", resourceType: "template", fileNote: "Monthly Reflection + Pivot", clickCount: 0 },
        { title: "Quarterly Pivot Protocol", url: "https://www.notion.so/eng4thai/Quarterly-Pivot", resourceType: "template", fileNote: "Quarterly Review + Pivot Decision", clickCount: 0 },
        { title: "SMARTER Goal Worksheet", url: "https://www.notion.so/eng4thai/SMARTER-Goals", resourceType: "template", fileNote: "SMARTER Goal Setting Framework", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 137,
      slug: "post-online-teaching-techniques",
      title: "Online English Teaching Techniques 2026 — สอนออนไลน์ 'มีคุณภาพ' 'นักเรียนเข้าร่วม' 'รายได้คุ้มค่า'",
      excerpt: "ปัญหา: สอนออนไลน์ → นักเรียนปิดกล้อง/ไมค์ / พูดไม่ฟัง / Engagement ต่ำ / เหนื่อยกว่าสอนหน้าตา / ราคาแข่งไม่ได้",
      content: readPostFile("post-online-teaching-techniques.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Online Teaching", "TPACK", "SAMR", "Blended Learning", "Engagement", "Assessment"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T15:00:00Z"),
      resources: [
        { title: "British Council TeachingEnglish", url: "https://learnenglish.britishcouncil.org/teaching-resources", resourceType: "website", fileNote: "Free Lesson Plans + Resources", clickCount: 0 },
        { title: "Zoom / Google Meet / Jitsi", url: "https://zoom.us", resourceType: "tool", fileNote: "Video Conferencing Platforms", clickCount: 0 },
        { title: "Mentimeter / Kahoot / Quizizz", url: "https://mentimeter.com", resourceType: "tool", fileNote: "Interactive Polls + Quizzes", clickCount: 0 },
        { title: "Padlet / Miro / FigJam", url: "https://padlet.com", resourceType: "tool", fileNote: "Collaborative Whiteboards", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 138,
      slug: "post-materials-development-teachers",
      title: "Materials Development for English Teachers — สร้างวัสดุสอน 'เอง' ได้คุณภาพ 'ตีพิมพ์ได้' (Zero Cost)",
      excerpt: "ปัญหา: หนังสือเรียนไม่ตรงนักเรียน / ใช้เวลาหา Worksheet นานกว่าสอน / คัดลอกมาจากเว็บ แล้วผิด/เก่า/ไม่ตรงระดับ",
      content: readPostFile("post-materials-development-teachers.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Materials Development", "Curriculum Design", "Worksheet Design", "Differentiation", "Teacher Resources"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T16:00:00Z"),
      resources: [
        { title: "Materials Spec Sheet Template", url: "https://www.notion.so/eng4thai/Materials-Spec-Sheet", resourceType: "template", fileNote: "Blueprint for Materials Design", clickCount: 0 },
        { title: "Canva Worksheet Template", url: "https://www.canva.com/templates/eng4thai-worksheet", resourceType: "template", fileNote: "Ready-to-use Worksheet Layout", clickCount: 0 },
        { title: "Pilot Feedback Form", url: "https://forms.gle/eng4thai-pilot-feedback", resourceType: "form", fileNote: "Student Feedback Collection", clickCount: 0 },
        { title: "Evaluation Checklist", url: "/downloads/materials-evaluation-checklist.pdf", resourceType: "pdf", fileNote: "Quality Assurance Checklist", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 139,
      slug: "post-motivation-psychology-language-learning",
      title: "Motivation & Psychology in Language Learning — เข้าใจ 'สมอง' เรียนภาษา เรียนได้ 'จริง' 'ยั่งยืน' ไม่ 'เผาไหม้'",
      excerpt: "ปัญหา: เรียนแรงวันละ 3 ชม. 2 สัปดาห์หยุด / ซื้อคอร์สเยอะ ทำไม่จบ / มีแค่ 'Unfinished courses' ในชีวิต",
      content: readPostFile("post-motivation-psychology-language-learning.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "A2-C1",
      tags: ["Motivation", "Psychology", "Self-Regulation", "Habit Formation", "Dopamine", "Growth Mindset"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T17:00:00Z"),
      resources: [
        { title: "Habitica (Gamified Habits)", url: "https://habitica.com", resourceType: "app", fileNote: "Gamified Habit Tracker", clickCount: 0 },
        { title: "WOOP Method", url: "https://woopmylife.org", resourceType: "tool", fileNote: "Mental Contrasting + Implementation Intentions", clickCount: 0 },
        { title: "Focusmate (Body Doubling)", url: "https://focusmate.com", resourceType: "tool", fileNote: "Virtual Coworking for Accountability", clickCount: 0 },
        { title: "Insight Timer (Meditation)", url: "https://insighttimer.com", resourceType: "app", fileNote: "Free Meditation for Focus/Anxiety", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 140,
      slug: "post-professional-development-english-teachers",
      title: "Professional Development for English Teachers — พัฒนาตัวเอง 'ตลอดชีวิต' จาก 'ครูดี' สู่ 'ครูยอดเยี่ยม' (Zero Cost)",
      excerpt: "ปัญหา: สอนปีละ 10 ปี แต่วิธีการเหมือนปีแรก / ไม่มีเวลาพัฒนา / PD ของโรงเรียนไม่ตรงจุด / Burnout ค่อยๆ เข้า",
      content: readPostFile("post-professional-development-english-teachers.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Professional Development", "Teacher Growth", "PD Plan", "Teacher Identity", "PLN", "Reflective Practice"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T18:00:00Z"),
      resources: [
        { title: "Personal PD Plan (PPDP) Template", url: "https://www.notion.so/eng4thai/PPDP-Template", resourceType: "template", fileNote: "Annual PD Planning Framework", clickCount: 0 },
        { title: "Lesson Audit Checklist", url: "/downloads/lesson-audit-checklist.pdf", resourceType: "pdf", fileNote: "Quick Lesson Quality Check", clickCount: 0 },
        { title: "Teacher Identity Worksheet", url: "https://www.notion.so/eng4thai/Teacher-Identity", resourceType: "template", fileNote: "Teaching Philosophy Articulation", clickCount: 0 },
        { title: "PD Budget Tracker (Zero Cost)", url: "https://docs.google.com/spreadsheets/d/eng4thai-pd-budget", resourceType: "template", fileNote: "Zero-Cost PD Tracking", clickCount: 0 },
        { title: "PLN Map Template", url: "https://www.notion.so/eng4thai/PLN-Map", resourceType: "template", fileNote: "Professional Learning Network Map", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 141,
      slug: "post-technology-integration-language-teaching",
      title: "Technology Integration in Language Teaching — ไม่ใช่ 'ใช้ Tech ให้มาก' คือ 'ใช้ Tech ให้ถูก' (SAMR + TPACK + Free Tools)",
      excerpt: "ปัญหา: โรงเรียนซื้อ iPad/Smartboard แตครูใช้แค่ 'โปรเจกเตอร์ราคาแพง' / นักเรียนเล่นเกมในคลาส / Tech เพิ่มภาระครูไม่ได้ช่วยสอน",
      content: readPostFile("post-technology-integration-language-teaching.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Technology Integration", "SAMR", "TPACK", "EdTech", "Blended Learning", "Free Tools"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T19:00:00Z"),
      resources: [
        { title: "SAMR Model Reference", url: "https://www.hippasus.com/rrpweblog/archives/2014/03/23/SAMRModel.pdf", resourceType: "pdf", fileNote: "Original SAMR Model by Ruben Puentedura", clickCount: 0 },
        { title: "TPACK Framework", url: "http://tpack.org", resourceType: "website", fileNote: "Technological Pedagogical Content Knowledge", clickCount: 0 },
        { title: "ISTE Standards for Educators", url: "https://www.iste.org/standards/for-educators", resourceType: "standard", fileNote: "Technology Standards for Teachers", clickCount: 0 },
        { title: "Common Sense Education", url: "https://www.commonsense.org/education", resourceType: "website", fileNote: "EdTech Reviews + Digital Citizenship", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 142,
      slug: "post-assessment-literacy-teachers",
      title: "Assessment Literacy for English Teachers — วัด 'ได้จริง' ไม่ใช่แค่ 'ให้คะแนน' (Formative + Summative + Fairness)",
      excerpt: "ปัญหา: สอบปลายภาคคะแนนเดียว → รู้ได้แค่ 'เด็กได้กี่คะแนน' ไม่รู้ว่า 'เด็กเก่งอะไร อ่อนอะไร ติดที่ไหน' / Bias / Unreliable / Unfair",
      content: readPostFile("post-assessment-literacy-teachers.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Assessment Literacy", "Formative Assessment", "Summative Assessment", "Rubrics", "Item Analysis", "Feedback"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T20:00:00Z"),
      resources: [
        { title: "Rubistar / QuickRubric / iRubric", url: "https://rubistar.4teachers.org", resourceType: "tool", fileNote: "Free Rubric Generators", clickCount: 0 },
        { title: "Jamovi (Free Statistics)", url: "https://www.jamovi.org", resourceType: "tool", fileNote: "Free SPSS Alternative for Item Analysis", clickCount: 0 },
        { title: "JASP (Free Statistics)", url: "https://jasp-stats.org", resourceType: "tool", fileNote: "Free Bayesian/Frequentist Statistics", clickCount: 0 },
        { title: "Brookhart's Assessment Books", url: "https://www.ascd.org/books", resourceType: "book", fileNote: "Classroom Assessment / Embedded Formative Assessment", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 143,
      slug: "post-eng4thai-master-index",
      title: "Eng4Thai Master Index 2026 — บทความทั้งหมด 45+ เรื่อง (Complete Reference)",
      excerpt: "Eng4Thai = คลังสื่อการสอนและเรียนภาษาอังกฤษด้วยตัวเอง ฟรี ไม่มีโฆษณา ไม่ต้องสมัครสมาชิก",
      content: readPostFile("post-eng4thai-master-index.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "ALL",
      tags: ["Master Index", "Complete Guide", "Site Map", "Resource Index", "Navigation"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: true,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T21:00:00Z"),
      resources: [
        { title: "Eng4Thai Live Site", url: "https://eng4thai.vercel.app", resourceType: "website", fileNote: "Production Site", clickCount: 0 },
        { title: "GitHub Repository", url: "https://github.com/kaewchumnvphl-glitch/eng4thai", resourceType: "repo", fileNote: "Source Code + Content", clickCount: 0 },
        { title: "Notion Templates", url: "https://www.notion.so/eng4thai", resourceType: "workspace", fileNote: "All Templates + Dashboards", clickCount: 0 },
        { title: "Google Drive Templates", url: "https://drive.google.com/drive/folders/eng4thai-templates", resourceType: "folder", fileNote: "All Google Sheets/Docs Templates", clickCount: 0 },
      ],
      comments: [],
    },
  ];

  for (const item of newPosts) {
    console.log(`Seeding post ${item.postNumber}: ${item.title}...`);
    
    const existing = await db
      .select({ id: schema.posts.id })
      .from(schema.posts)
      .where(eq(schema.posts.postNumber, item.postNumber))
      .limit(1);

    if (existing.length > 0) {
      console.log(`  Post ${item.postNumber} already exists, skipping...`);
      continue;
    }

    const [createdPost] = await db
      .insert(schema.posts)
      .values({
        postNumber: item.postNumber,
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        content: item.content,
        coverImage: item.coverImage,
        categoryId: categoryMap[item.categorySlug] ?? null,
        level: item.level,
        tags: item.tags,
        authorName: item.authorName,
        isPinned: item.isPinned,
        status: "published",
        viewsCount: item.viewsCount,
        likesCount: item.likesCount,
        publishedAt: item.publishedAt,
      })
      .returning();

    console.log(`  Created post ${item.postNumber} with ID ${createdPost.id}`);

    if (item.resources.length > 0) {
      await db.insert(schema.postResources).values(
        item.resources.map((res, idx) => ({
          postId: createdPost.id,
          title: res.title,
          url: res.url,
          resourceType: res.resourceType,
          fileNote: res.fileNote,
          clickCount: res.clickCount,
          sortOrder: idx,
        }))
      );
      console.log(`  Added ${item.resources.length} resources`);
    }

    if (item.comments.length > 0) {
      await db.insert(schema.comments).values(
        item.comments.map((c) => ({
          postId: createdPost.id,
          authorName: c.authorName,
          roleLabel: c.roleLabel,
          content: c.content,
        }))
      );
      console.log(`  Added ${item.comments.length} comments`);
    }
  }

  console.log("All new posts seeded successfully!");
}

seedNewPosts()
  .then(() => {
    console.log("Done!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => {
    pool.end();
  });