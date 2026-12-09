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
  console.log("Seeding new posts v3...");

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
      postNumber: 117,
      slug: "post-youtube-channels-listening",
      title: "10 YouTube Channels ฟรี สำหรับฝึกฟังภาษาอังกฤษ (Curated 2026) — มีทั้งช้า กลาง เร็ว เลือกได้ตามระดับ",
      excerpt: "ค้นหา YouTube ให้หมดวัน แต่มั่นใจไหมว่า Channel นี้คุณภาพจริง ไม่ใช่แค่ดู views? ครูพี่ต้นคัด 10 ช่อง ที่ทีม Eng4Thai ใช้จริงในห้องเรียน และแนะนักเรียน",
      content: readPostFile("post-youtube-channels-listening.md"),
      coverImage: "/images/cover-listening.jpg",
      categorySlug: "listening",
      level: "A1-C1",
      tags: ["YouTube", "Listening", "Channels", "Curated", "Free Resources"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T19:00:00Z"),
      resources: [
        { title: "VOA Learning English", url: "https://www.youtube.com/user/VOALearningEnglish", resourceType: "video", fileNote: "Special English ช้า 33% + Worksheet ฟรี", clickCount: 0 },
        { title: "BBC Learning English", url: "https://www.youtube.com/user/bbclearningenglish", resourceType: "video", fileNote: "6 Minute English, News Review, Pronunciation", clickCount: 0 },
        { title: "Rachel's English", url: "https://www.youtube.com/user/rachelsenglish", resourceType: "video", fileNote: "US Connected Speech, Reduction, Shadowing", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 118,
      slug: "post-academic-word-list-awl",
      title: "Academic Word List (AWL) 570 คำ: ถ้าอ่าน Paper/Thesis/TOEFL/IELTS ไม่เข้าใจ — เรียนชุดนี้จบ",
      excerpt: "ปัญหา: อ่าน Academic Paper / Thesis / TOEFL Reading / IELTS Academic → คำศัพท์ 30-40% ไม่รู้ แม้รู้ Oxford 3000/5000 ครบ",
      content: readPostFile("post-academic-word-list-awl.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "B2-C1",
      tags: ["AWL", "Academic Word List", "Academic Vocabulary", "Research", "Thesis"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T20:00:00Z"),
      resources: [
        { title: "AWL Highlighter (Lexical Tutor)", url: "https://www.lextutor.ca/vp/awl/", resourceType: "tool", fileNote: "Highlight AWL words in any text", clickCount: 0 },
        { title: "Academic Collocation List (Pearson)", url: "https://www.pearson.com/english/academic-collocation-list.html", resourceType: "pdf", fileNote: "2,469 Academic Collocations Free", clickCount: 0 },
        { title: "AWL Sublists Download", url: "https://www.wgtn.ac.nz/lals/resources/academicwordlist/", resourceType: "pdf", fileNote: "10 Sublists Excel/PDF Download", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 119,
      slug: "post-conditionals-mastery",
      title: "Conditionals ทั้ง 4 รูป + Mixed Conditionals: เรียนจบใน 1 บทความ (พร้อม Timeline + Drill)",
      excerpt: "ทำไม Conditionals ถึงยาก? เพราะหนังสือสอน 'โครงสร้าง' แตไม่สอน 'ความหมายที่แตกต่างกัน'",
      content: readPostFile("post-conditionals-mastery.md"),
      coverImage: "/images/cover-grammar.jpg",
      categorySlug: "grammar",
      level: "B1-C1",
      tags: ["Conditionals", "Grammar", "Timeline", "Mixed Conditionals", "Drills"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T21:00:00Z"),
      resources: [
        { title: "Test-English – Conditionals Exercises", url: "https://test-english.com/grammar-points/b1/conditionals/", resourceType: "quiz", fileNote: "Interactive Exercises with Feedback", clickCount: 0 },
        { title: "Perfect English Grammar – Conditionals PDF", url: "https://www.perfect-english-grammar.com/conditional-exercises.html", resourceType: "worksheet", fileNote: "Free PDF Worksheets with Answers", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 120,
      slug: "post-20-idioms-daily-conversation",
      title: "20 Idioms ที่คนไทยควรรู้สำหรับ Daily Conversation (พร้อม Context + Email/Line Template)",
      excerpt: "ทำไมต้อง Idioms? เพราะ Native Speaker ใช้เฉลี่ย 3-5 idioms ต่อนาที ในการสนทนาปกติ",
      content: readPostFile("post-20-idioms-daily-conversation.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "B1-B2",
      tags: ["Idioms", "Daily Conversation", "Email Templates", "Collocation", "High Frequency"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T22:00:00Z"),
      resources: [
        { title: "Cambridge Idioms Dictionary", url: "https://dictionary.cambridge.org/dictionary/english/idioms", resourceType: "website", fileNote: "Meaning + Examples + Audio", clickCount: 0 },
        { title: "YouGlish Idioms Filter", url: "https://youglish.com/", resourceType: "website", fileNote: "Search Idiom → See YouTube Usage", clickCount: 0 },
        { title: "Quizlet: 200 Most Common Idioms", url: "https://quizlet.com/subject/idioms/", resourceType: "flashcards", fileNote: "Flashcards + Games + Learn Mode", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 121,
      slug: "post-ielts-reading-strategies",
      title: "IELTS Reading: 3 Strategies ที่ทำให้ Band 6.5 → 7.5+ (No More Guessing)",
      excerpt: "ปัญหา: อ่าน IELTS Reading จบไม่ทัน / เดาคำตอบ / Band ค้างที่ 6.0-6.5",
      content: readPostFile("post-ielts-reading-strategies.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "B1-C1",
      tags: ["IELTS", "Reading", "Strategies", "Band 7+", "Keyword Mapping"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T23:00:00Z"),
      resources: [
        { title: "IELTS Liz Reading", url: "https://ieltsliz.com/ielts-reading/", resourceType: "website", fileNote: "Tips, Lessons, Practice by Type", clickCount: 0 },
        { title: "IELTS Simon Daily Lessons", url: "https://ielts-simon.com/", resourceType: "website", fileNote: "Band 9 Models + Vocab", clickCount: 0 },
        { title: "Cambridge IELTS Practice Tests", url: "https://takeielts.britishcouncil.org/prepare-test/free-practice-tests", resourceType: "website", fileNote: "Official Free Samples", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 122,
      slug: "post-assessment-techniques-teachers",
      title: "10 Assessment Techniques สำหรับครูภาษาอังกฤษ (Formative + Summative) — ไม่ใช้คะแนนเดียววัดเด็บทั้งห้อง",
      excerpt: "ปัญหา: สอบปลายภาคคะแนนเดียว → รู้ได้แค่ 'เด็กได้กี่คะแนน' ไม่รู้ว่า 'เด็กเก่งอะไร อ่อนอะไร ติดที่ไหน'",
      content: readPostFile("post-assessment-techniques-teachers.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Assessment", "Formative", "Summative", "Teaching", "Rubrics"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T00:00:00Z"),
      resources: [
        { title: "Exit Ticket Templates", url: "/downloads/exit-ticket-template.pdf", resourceType: "pdf", fileNote: "Printable + Google Form", clickCount: 0 },
        { title: "PBA Rubric Templates", url: "/downloads/pba-rubrics.pdf", resourceType: "pdf", fileNote: "Speaking/Writing/Listening/Reading", clickCount: 0 },
        { title: "Rubistar / Quick Rubric", url: "https://rubistar.4teachers.org/", resourceType: "tool", fileNote: "Create Rubrics Fast", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 123,
      slug: "post-news-reading-strategy",
      title: "อ่านข่าวภาษาอังกฤษได้จริง: 4-Step Protocol (BBC, Guardian, NYT, Bangkok Post)",
      excerpt: "ปัญหา: เปิด BBC/Guardian/NYT อ่าน 2 หน้า → เปิดดิก 15 คำ → เหนื่อย ปิดแท็บ → กลับมาเดือนหน้าท้อเหมือนเดิม",
      content: readPostFile("post-news-reading-strategy.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "reading",
      level: "B1-C1",
      tags: ["News Reading", "Strategy", "Protocol", "BBC", "Guardian"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T01:00:00Z"),
      resources: [
        { title: "News in Levels", url: "https://www.newsinlevels.com/", resourceType: "website", fileNote: "Same News 3 Levels + Audio", clickCount: 0 },
        { title: "Feedly / Inoreader", url: "https://feedly.com/", resourceType: "tool", fileNote: "RSS Feed Aggregator", clickCount: 0 },
        { title: "The Skimm / Morning Brew", url: "https://theskimm.com/", resourceType: "newsletter", fileNote: "Daily Newsletter Summaries", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 124,
      slug: "post-podcast-recommendations",
      title: "15 Podcasts ฟรี สำหรับฝึกฟังภาษาอังกฤษ 2026 (Curated by CEFR Level + Topic)",
      excerpt: "ทำไม Podcast? เพราะ Audio-Only = Forced Listening — ไม่มี Visual Cue ช่วยเดา → Listening Skill ขึ้นเร็วที่สุด",
      content: readPostFile("post-podcast-recommendations.md"),
      coverImage: "/images/cover-listening.jpg",
      categorySlug: "listening",
      level: "A1-C1",
      tags: ["Podcasts", "Listening", "CEFR", "Curated", "Free Resources"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T02:00:00Z"),
      resources: [
        { title: "Pocket Casts / Spotify", url: "https://pocketcasts.com/", resourceType: "app", fileNote: "Podcast Player: Speed Control, Silence Skip", clickCount: 0 },
        { title: "Notion Podcast Log Template", url: "https://www.notion.so/eng4thai/Podcast-Log-Template", resourceType: "template", fileNote: "Track Episodes + Notes + Progress", clickCount: 0 },
        { title: "Otter.ai for Transcription", url: "https://otter.ai/", resourceType: "tool", fileNote: "Auto-transcribe Podcasts (600 min/mo free)", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 125,
      slug: "post-writing-strategies-thai-learners",
      title: "Writing Strategies สำหรับผู้เรียนไทย: จาก 'เขียนไม่ได้' ถึง 'เขียน Email/Report/Thesis ได้จริง'",
      excerpt: "ปัญหา: อ่านได้ ฟังได้ แตพอเขียน → คิดเป็นไทย แปลเป็นอังกฤษ → Grammar ผิด Collocation ผิด Tone ผิด",
      content: readPostFile("post-writing-strategies-thai-learners.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "writing",
      level: "A2-C1",
      tags: ["Writing", "Process", "Templates", "Email", "Report", "Essay"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T03:00:00Z"),
      resources: [
        { title: "Purdue OWL Academic Writing", url: "https://owl.purdue.edu/owl/general_writing/academic_writing/index.html", resourceType: "website", fileNote: "Comprehensive Academic Writing Guide", clickCount: 0 },
        { title: "Cambridge Write & Improve", url: "https://writeandimprove.com/", resourceType: "tool", fileNote: "AI Feedback CEFR Aligned Free", clickCount: 0 },
        { title: "Plain English Campaign Guides", url: "https://www.plainenglish.co.uk/free-guides.html", resourceType: "pdf", fileNote: "Free Writing Guides", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 126,
      slug: "post-speaking-practice-techniques",
      title: "Speaking Practice Techniques: จาก 'เขิน ไม่กล้า' ถึง 'พูดได้ Flow' — 10 Techniques ที่ทีม Eng4Thai ใช้จริง",
      excerpt: "ปัญหา: อ่านได้ ฟังได้ เขียนได้ แตพอพูด → คิดคำ คิด Grammar คิด Tense → Freeze / พูดช้ามาก / ผิดเยอะ / ไม่ออกเสียง",
      content: readPostFile("post-speaking-practice-techniques.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "speaking",
      level: "A2-C1",
      tags: ["Speaking", "Shadowing", "4/3/2", "Self-Talk", "Role-Play", "Fluency"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T04:00:00Z"),
      resources: [
        { title: "Tandem / HelloTalk", url: "https://www.tandem.net/", resourceType: "app", fileNote: "Language Exchange + Voice Call", clickCount: 0 },
        { title: "Discord English Servers", url: "https://discord.com/", resourceType: "community", fileNote: "Voice Channels + Events", clickCount: 0 },
        { title: "Forvo Pronunciation", url: "https://forvo.com/", resourceType: "website", fileNote: "Native Speaker Pronunciation", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 127,
      slug: "post-comprehensive-resource-guide",
      title: "Eng4Thai Complete Resource Guide 2026 — ทุกเครื่องมือ ทุกแหล่ง ทุกเทคนิค ในที่เดียว (Bookmark นี้ไว้เลย)",
      excerpt: "Eng4Thai = คลังสื่อการสอนและเรียนภาษาอังกฤษด้วยตัวเอง ฟรี ไม่มีโฆษณา ไม่ต้องสมัครสมาชิก",
      content: readPostFile("post-comprehensive-resource-guide.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "ALL",
      tags: ["Resource Guide", "Complete", "Templates", "Tools", "Study Plans"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: true,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T05:00:00Z"),
      resources: [
        { title: "All Downloads Folder", url: "/downloads/", resourceType: "folder", fileNote: "All PDF Templates & Resources", clickCount: 0 },
        { title: "Notion Templates Collection", url: "https://www.notion.so/eng4thai", resourceType: "workspace", fileNote: "All Notion Templates", clickCount: 0 },
        { title: "Google Sheets Templates", url: "https://docs.google.com/spreadsheets/d/eng4thai-sbg-gradebook/copy", resourceType: "template", fileNote: "SBG Gradebook + Planners", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 128,
      slug: "post-business-english-email-meetings",
      title: "Business English ที่ใช้งานได้จริง: Email + Meetings + Presentations (Templates + Chunks + Cultural Notes)",
      excerpt: "ปัญหา: ทำงานกับต่างชาติ → Email เขียนยาว เข้าใจยาก / Meeting ฟังไม่ทัน ไม่ออกเสียง / Presentation อ่านสไลด์ → Professional Image ตก",
      content: readPostFile("post-business-english-email-meetings.md"),
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "B1-C1",
      tags: ["Business English", "Email", "Meetings", "Presentations", "Templates", "Cultural Intelligence"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T06:00:00Z"),
      resources: [
        { title: "British Council Business English", url: "https://learnenglish.britishcouncil.org/business-english", resourceType: "website", fileNote: "Emails, Reports, Meetings, Presentations", clickCount: 0 },
        { title: "Plain English Campaign Guides", url: "https://www.plainenglish.co.uk/free-guides.html", resourceType: "pdf", fileNote: "Free Writing Guides", clickCount: 0 },
        { title: "Rubistar / Quick Rubric", url: "https://rubistar.4teachers.org/", resourceType: "tool", fileNote: "Create Rubrics Fast", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 129,
      slug: "post-ai-tools-language-learning",
      title: "AI Tools for Language Learning 2026: The Complete Guide (Free Tiers, Workflows, Caveats)",
      excerpt: "AI ไม่ได้มาแทนที่คุณ — มาเป็น 'Personal Tutor 24/7' ที่ฟรี (หรือถูก) ไม่มีวันเหนื่อย ไม่มีวันตัดสินคุณ",
      content: readPostFile("post-ai-tools-language-learning.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "A2-C1",
      tags: ["AI", "Tools", "Language Learning", "ChatGPT", "Claude", "NotebookLM", "Workflows"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T07:00:00Z"),
      resources: [
        { title: "NotebookLM (Google)", url: "https://notebooklm.google.com", resourceType: "tool", fileNote: "Unlimited Free - Upload PDFs, Get Audio Podcasts", clickCount: 0 },
        { title: "ChatGPT / Claude", url: "https://chat.openai.com", resourceType: "tool", fileNote: "Conversation + Writing + Role-play", clickCount: 0 },
        { title: "Perplexity", url: "https://perplexity.ai", resourceType: "tool", fileNote: "Research with Citations", clickCount: 0 },
      ],
      comments: [],
    },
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