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
  console.log("Seeding new posts v2...");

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

  // Also add daily expressions if empty
  const [{ total: expCount }] = await db
    .select({ total: count() })
    .from(schema.dailyExpressions);

  if (expCount === 0) {
    console.log("Seeding daily expressions...");
    await db.insert(schema.dailyExpressions).values([
      {
        phrase: "get the hang of something",
        phonetic: "/ɡet ðə hæŋ əv ˈsʌm.θɪŋ/",
        meaningTh: "เริ่มจับทางได้, เริ่มทำคล่องขึ้นหลังจากฝึกฝน",
        exampleEn: "Pronouncing English linked sounds felt tricky at first, but after a week of shadowing I finally got the hang of it.",
        exampleTh: "ตอนแรกการออกเสียงเชื่อมในภาษาอังกฤษดูยากมาก แต่พอฝึกพูดตามได้หนึ่งสัปดาห์ ฉันก็เริ่มจับทางได้แล้ว",
        usageNote: "ใช้บ่อยมากในบทสนทนาทั่วไปและการให้กำลังใจนักเรียนในห้องเรียน",
      },
      {
        phrase: "brush up on (something)",
        phonetic: "/brʌʃ ʌp ɒn/",
        meaningTh: "ปัดฝุ่นทบทวนความรู้หรือทักษะที่เคยเรียนมาแล้วให้กลับมาคล่อง",
        exampleEn: "I want to brush up on my English grammar before applying for the scholarship.",
        exampleTh: "ฉันอยากปัดฝุ่นทบทวนไวยากรณ์ภาษาอังกฤษก่อนสมัครชิงทุนการศึกษา",
        usageNote: "เป็น Phrasal Verb ที่เหมาะมากกับผู้เรียนวัยทำงานที่ห่างภาษาอังกฤษไปนาน",
      },
      {
        phrase: "food for thought",
        phonetic: "/fuːd fə θɔːt/",
        meaningTh: "ข้อคิดดี ๆ ที่น่าเก็บไปขบคิดต่อ (อาหารสมอง)",
        exampleEn: "The article on extensive reading really gave our English teachers some food for thought.",
        exampleTh: "บทความเรื่องการอ่านแบบ Extensive Reading ให้ข้อคิดดี ๆ กับคุณครูภาษาอังกฤษของเราเยอะเลย",
        usageNote: "ใช้ปิดท้ายบทความหรือการอภิปรายในห้องเรียนได้อย่างเป็นธรรมชาติ",
      },
      {
        phrase: "by heart",
        phonetic: "/baɪ hɑːt/",
        meaningTh: "จำได้ขึ้นใจ (ท่องจำได้หมดโดยไม่ต้องดูโพย)",
        exampleEn: "You don't need to learn every grammar rule by heart; try using them in real sentences instead.",
        exampleTh: "คุณไม่จำเป็นต้องท่องกฎไวยากรณ์ทุกข้อให้ขึ้นใจ ลองนำไปใช้แต่งประโยคจริงดูแทนจะดีกว่า",
        usageNote: "มักใช้คู่กับกริยา learn / know เช่น learn something by heart",
      },
      {
        phrase: "in a nutshell",
        phonetic: "/ɪn ə ˈnʌt.ʃel/",
        meaningTh: "สรุปสั้น ๆ ได้ใจความ (พูดง่าย ๆ ก็คือ...)",
        exampleEn: "In a nutshell, listening for 10 minutes every single day beats cramming for 3 hours once a month.",
        exampleTh: "สรุปสั้น ๆ ก็คือ การฝึกฟังวันละ 10 นาทีทุกวันได้ผลดีกว่าการอัดอ่าน 3 ชั่วโมงเดือนละครั้ง",
        usageNote: "เหมาะมากสำหรับครูใช้สรุปประเด็นสำคัญท้ายคาบเรียน",
      },
      {
        phrase: "call it a day",
        phonetic: "/kɔːl ɪt ə deɪ/",
        meaningTh: "เลิกงาน / หยุดทำกิจกรรมในวันนั้น",
        exampleEn: "We've been working for 10 hours. Let's call it a day.",
        exampleTh: "เราทำงานมา 10 ชั่วโมงแล้ว มาเลิกงานวันนี้เถอะ",
        usageNote: "ใช้บ่อยในที่ทำงานและการเรียนกลุ่ม",
      },
      {
        phrase: "on the same page",
        phonetic: "/ɒn ðə seɪm peɪdʒ/",
        meaningTh: "เข้าใจกัน / คิดเหมือนกัน / Sync กัน",
        exampleEn: "Before we start, let's make sure we're on the same page about the timeline.",
        exampleTh: "ก่อนเริ่ม ให้แน่ใจว่าเรา on the same page เกี่ยวกับไทม์ไลน์",
        usageNote: "Business English ชัดเจน ใช้ใน Meeting/Email บ่อยมาก",
      },
      {
        phrase: "piece of cake",
        phonetic: "/piːs əv keɪk/",
        meaningTh: "ง่ายมาก / ไม่ยากเลย",
        exampleEn: "The exam was a piece of cake. I finished in 20 minutes.",
        exampleTh: "สอบง่ายมาก จบใน 20 นาทีเลย",
        usageNote: "Idiom ระดับ A2 ใช้ได้ทุกบริบท",
      },
      {
        phrase: "under the weather",
        phonetic: "/ˌʌndə ðə ˈweðə/",
        meaningTh: "รู้สึกไม่สบาย / ป่วยเล็กน้อย",
        exampleEn: "I'm feeling a bit under the weather today. Going to rest.",
        exampleTh: "วันนี้รู้สึกไม่สบายหน่อย จะไปพักผ่อน",
        usageNote: "Idiom ระดับ A2 ใช้แทน I'm sick ได้",
      },
      {
        phrase: "hang in there",
        phonetic: "/hæŋ ɪn ðeə/",
        meaningTh: "สู้ๆ / ไม่อารมณ์ / ดูแล้วจะรอด",
        exampleEn: "Thesis tough? Hang in there, you got this!",
        exampleTh: "เขียน Thesis ยาก? สู้ๆ นะ จะรอดแน่!",
        usageNote: "ให้กำลังใจ เพื่อน/นักเรียน ใช้บ่อยมาก",
      },
    ]);
    console.log("Seeded daily expressions");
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