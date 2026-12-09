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
  console.log("Seeding new posts v5...");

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
      postNumber: 144,
      slug: "post-english-for-young-learners-parents",
      title: "สอนลูกพูดอังกฤษที่บ้าน แบบไม่ต้องเป็นครู — คู่มือผู้ปกครอง 0-12 ปี (Parent-Child English Time)",
      excerpt: "ปัญหา: อยากให้ลูกเก่งอังกฤษ แต่ตัวเองภาษาไม่ดี / ไม่มีเวลา / ไม่รู้จะเริ่มยังไง — คำถามยอดฮิตของพ่อแม่ไทย / ความจริง: พ่อแม่ไม่ต้องเก่งภาษา แค่ต้องสม่ำเสมอ + ใช้วิธีที่ถูก + ทำให้สนุก",
      content: readPostFile("post-english-for-young-learners-parents.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "A2-C1",
      tags: ["Young Learners", "Parent-Child English", "Kids", "Family", "Teaching", "English Time"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T22:00:00Z"),
      resources: [
        { title: "British Council — LearnEnglish Kids", url: "https://learnenglish.britishcouncil.org/kids", resourceType: "website", fileNote: "Songs, Games, Stories for Kids", clickCount: 0 },
        { title: "Super Simple Songs (YouTube)", url: "https://www.youtube.com/user/supersimalsongs", resourceType: "video", fileNote: "Songs for Children by Pronunciation", clickCount: 0 },
        { title: "Starfall (Free App)", url: "https://starfall.com", resourceType: "app", fileNote: "Reading + Phonics for Kids", clickCount: 0 },
        { title: "British Council — Parents' Guide", url: "https://learnenglish.britishcouncil.org/parents", resourceType: "website", fileNote: "Parent Guide to Home English", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 145,
      slug: "post-english-for-job-interview",
      title: "สัมภาษณ์งานภาษาอังกฤษ — คู่มือเต็มสำหรับมืออาชีพไทย (คำถามยอดฮิต 50 ข้อ + เทคนิคตอบ + อีเมลติดตาม)",
      excerpt: "ปัญหา: เก่งงาน แต่สัมภาษณ์ภาษาอังกฤษแล้ว 'นิ่ง นึกไม่ออก หรือ ตื่นเต้น' → ไม่ได้งานทั้งที่คุณสมบัริครบ / สาเหตุ: ฝึกพูดภาษาอังกฤษแบบทั่วไป แต่ไม่ได้ซ้อมคำถามสัมภาษณ์จริง + โครงสร้างคำตอบ STAR + ภาษากาย",
      content: readPostFile("post-english-for-job-interview.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "exam-prep",
      level: "B1-C1",
      tags: ["Job Interview", "Interview English", "STAR", "Behavioral Questions", "Career", "Resume"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-10T23:00:00Z"),
      resources: [
        { title: "Big Interview (Free Tier)", url: "https://biginterview.com", resourceType: "tool", fileNote: "Practice Interview Questions + STAR Tracking", clickCount: 0 },
        { title: "Glassdoor Interview Questions", url: "https://www.glassdoor.com", resourceType: "website", fileNote: "Company interview questions & reviews", clickCount: 0 },
        { title: "The STAR Method Guide", url: "https://www.themuse.com", resourceType: "website", fileNote: "Behavioral Interview framework", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 146,
      slug: "post-english-for-travel",
      title: "ภาษาอังกฤษสำหรับท่องเที่ยว — คู่มือเอาตัวรอดจริง (สนามบิน โรงแรม ร้านอาหาร โรงพยาบาล ฉุกเฉิน)",
      excerpt: "ปัญหา: ไปเที่ยวต่างชาติ → ฟังไม่ออก พูดไม่ออก → เครียด / พลาด / โดนเอาเปรียบ / ความจริง: ภาษาอังกฤษเพื่อการท่องเที่ยว = คำศัพท์ 300-400 คำ + ประโยค 50 ประโยค — ไม่ต้องเก่งก็เอาตัวรอดได้ถ้าฝึกให้ถูกเรื่อง",
      content: readPostFile("post-english-for-travel.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "vocabulary",
      level: "A2-C1",
      tags: ["Travel English", "Survival Phrases", "Airport", "Emergency", "Tourism", "Tour"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T00:00:00Z"),
      resources: [
        { title: "US State Department Travel Phrasebook", url: "https://travel.state.gov", resourceType: "pdf", fileNote: "Free Phrasebook PDF for Travelers", clickCount: 0 },
        { title: "Duolingo / ELSA", url: "https://www.duolingo.com", resourceType: "app", fileNote: "Travel Vocabulary Practice", clickCount: 0 },
        { title: "Google Translate + Google Lens", url: "https://translate.google.com", resourceType: "tool", fileNote: "Real-time phrase translation", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 147,
      slug: "post-english-for-developers",
      title: "ภาษาอังกฤษสำหรับโปรแกรมเมอร์ (English for Developers) — คู่มือเต็มสำหรับ Dev ไทย",
      excerpt: "ปัญหา: เขียนโค้ดได้ แต่: อ่าน docs ช้า / standup พูดไม่ออก / PR review ไม่มั่นใจ / คุยกับต่างชาติไม่รู้จะเริ่มยังไง / ความจริง: Dev ไทยเก่ง technical มาก แต่ 'ภาษาอังกฤษเฉพาะทาง' คือคอขวดของ career growth",
      content: readPostFile("post-english-for-developers.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "vocabulary",
      level: "B1-C1",
      tags: ["Technical English", "Dev English", "Software Engineering", "Standup", "PR Review", "Remote Work"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T01:00:00Z"),
      resources: [
        { title: "GitHub Docs", url: "https://docs.github.com", resourceType: "website", fileNote: "Developer Documentation Standards", clickCount: 0 },
        { title: "Stack Overflow", url: "https://stackoverflow.com", resourceType: "website", fileNote: "Search Errors + Solutions", clickCount: 0 },
        { title: "freeCodeCamp", url: "https://www.freecodecamp.org", resourceType: "video", fileNote: "English + Code", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 148,
      slug: "post-english-for-customer-service",
      title: "ภาษาอังกฤษสำหรับงานบริการลูกค้า (Customer Service) — รับมือลูกค้าต่างชาติได้ทุกสถานการณ์",
      excerpt: "ปัญหา: ลูกค้าต่างชาติโทร/ทักมา → ตกใจ พูดไม่ออก / แก้ปัญหาไม่ได้ / เสียลูกค้า + เสียภาพลักษณ์บริษัท / ความจริง: งานบริการ = 80% คือประโยคมาตรฐาน 20% คือการฟังเข้าใจ",
      content: readPostFile("post-english-for-customer-service.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "B1-C1",
      tags: ["Customer Service", "Service English", "Support", "Complaint", "Call Center", "Frontline"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T02:00:00Z"),
      resources: [
        { title: "British Council Business English", url: "https://learnenglish.britishcouncil.org/business-english", resourceType: "website", fileNote: "Customer Service Language", clickCount: 0 },
        { title: "Plain English Campaign Guides", url: "https://www.plainenglish.co.uk", resourceType: "pdf", fileNote: "Clear Communication Guides", clickCount: 0 },
        { title: "Zendesk Customer Support Guides", url: "https://www.zendesk.com", resourceType: "website", fileNote: "Support Scripts + Vocabulary", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 149,
      slug: "post-english-for-public-speaking",
      title: "พูดอังกฤษต่อหน้าคน (Public Speaking) — จาก 'ตื่นเต้น พูดไม่ไหล' เป็น 'มั่นใจ น่าเชื่อถือ'",
      excerpt: "ปัญหา: เข้าใจภาษา แตพอต้องพูดต่อหน้าคน → มือสั่น เสียงสั่น ลืมทุกอย่าง / ความจริง: Public speaking ไม่ใช่พรสวรรค์ — เป็นทักษะที่ฝึกได้ เหมือนการขับรถ",
      content: readPostFile("post-english-for-public-speaking.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "A2-C1",
      tags: ["Public Speaking", "Presentation", "Stage Fright", "Toastmasters", "Confidence", "Speaking"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T03:00:00Z"),
      resources: [
        { title: "Toastmasters International", url: "https://www.toastmasters.org", resourceType: "website", fileNote: "Public Speaking Clubs", clickCount: 0 },
        { title: "TED Talks", url: "https://www.ted.com", resourceType: "video", fileNote: "Speaking Techniques Analysis", clickCount: 0 },
        { title: "British Council TeachingEnglish", url: "https://learnenglish.britishcouncil.org/teaching-resources", resourceType: "website", fileNote: "Lesson Plans + Resources", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 150,
      slug: "post-english-for-academic-writing",
      title: "Academic Writing ภาษาอังกฤษ — จาก 'เขียนไม่เป็นทางการ' สู่ 'ตีพิมพ์ในวารสาร'",
      excerpt: "ปัญหา: เขียนงานวิจัย/วิทยานิพนธ์/รายงานภาษาอังกฤษ → กรรมการอ่านไม่รู้เรื่อง / โดน reject / ต้องแก้หลายรอบ / สาเหตุ: เขียนแบบ 'แปลจากไทย' แทนที่จะเขียนแบบ 'Academic English' — สองอย่างนี้ต่างกันมาก",
      content: readPostFile("post-english-for-academic-writing.md"),
      coverImage: "/images/cover-grammar.jpg",
      categorySlug: "grammar",
      level: "B2-C1",
      tags: ["Academic Writing", "IMRaD", "Citation", "Hedging", "Research", "Thesis"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T04:00:00Z"),
      resources: [
        { title: "Cambridge Write & Improve", url: "https://writeandimprove.com", resourceType: "tool", fileNote: "AI Writing Feedback by CEFR Level", clickCount: 0 },
        { title: "Hemingway Editor", url: "https://hemingwayapp.com", resourceType: "tool", fileNote: "Readability + Clarity", clickCount: 0 },
        { title: "Google Scholar", url: "https://scholar.google.com", resourceType: "website", fileNote: "Research + Citation Tracking", clickCount: 0 },
        { title: "Zotero", url: "https://www.zotero.org", resourceType: "tool", fileNote: "Reference Management", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 151,
      slug: "post-english-for-healthcare-hospitality",
      title: "ภาษาอังกฤษสำหรับงานบริการ & โรงพยาบาล — Frontline English ที่ใช้จริงทุกวัน",
      excerpt: "ปัญหา: โรงแรม / โรงพยาบาล / ร้านอาหาร / สายการบิน — ลูกค้า/คนไข้ต่างชาติมาแล้ว พนักงาน 'พูดไม่ออก' → บริการแย่ ภาพลักษณ์เสีย รายได้หาย / ความจริง: งานบริการ = 80% คือประโยคมาตรฐาน",
      content: readPostFile("post-english-for-healthcare-hospitality.md"),
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "B1-C1",
      tags: ["Healthcare English", "Hospitality English", "Frontline English", "Service Industry", "Medical Phrases", "Hospital"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T05:00:00Z"),
      resources: [
        { title: "NHS (UK) Communication Guide", url: "https://www.england.nhs.uk", resourceType: "website", fileNote: "Healthcare Communication", clickCount: 0 },
        { title: "British Council Business English", url: "https://learnenglish.britishcouncil.org/business-english", resourceType: "website", fileNote: "Service Industry Phrases", clickCount: 0 },
        { title: "Toastmasters", url: "https://www.toastmasters.org", resourceType: "website", fileNote: "Presentation Practice", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 152,
      slug: "post-english-for-sales-negotiation",
      title: "ภาษาอังกฤษสำหรับฝ่ายขาย & เจรจาต่อรอง — ปิดดีลได้จริงกับลูกค้าต่างชาติ",
      excerpt: "ปัญหา: คุยกับลูกค้าต่างชาติรู้เรื่อง แต่ 'ปิดดีลไม่ลง' — ฟังไม่ออกว่าลูกค้าติดอะไร หรือพูดปิดการขายไม่เป็น / ความจริง: การขายภาษาอังกฤษ = 70% การฟัง + 30% การพูด",
      content: readPostFile("post-english-for-sales-negotiation.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "vocabulary",
      level: "B1-C1",
      tags: ["Sales English", "Negotiation", "Sales Call", "SPIN", "Objection Handling", "Closing"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T06:00:00Z"),
      resources: [
        { title: "SPIN Selling Methodology", url: "https://www.hubspot.com", resourceType: "website", fileNote: "Sales Methodology Framework", clickCount: 0 },
        { title: "Coursera: Sales Training", url: "https://www.coursera.org", resourceType: "course", fileNote: "Sales Fundamentals", clickCount: 0 },
        { title: "LinkedIn Sales Navigator", url: "https://www.linkedin.com", resourceType: "tool", fileNote: "Sales Outreach", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 153,
      slug: "post-english-for-networking-smalltalk",
      title: "ภาษาอังกฤษสำหรับ Networking & Small Talk — เปิดบทสนทนา สร้างความสัมพันธ์ โอกาสไม่พลาด",
      excerpt: "ปัญหา: ในงานอีเวนต์/งานเลี้ยง/การประชุม — ยืนเงียบอยู่คนเดียว ไม่กล้าทักทาย ไม่รู้จะคุยอะไร / ความจริง: Networking ไม่ใช่เรื่อง 'พูดเก่ง' แต่เป็นเรื่อง 'ฟังเก่ง + ถามเก่ง + จำชื่อคน'",
      content: readPostFile("post-english-for-networking-smalltalk.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "vocabulary",
      level: "B1-B2",
      tags: ["Networking", "Small Talk", "Social Skills", "Professional Networking", "Follow-up"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T07:00:00Z"),
      resources: [
        { title: "LinkedIn — Networking Guide", url: "https://www.linkedin.com", resourceType: "website", fileNote: "Professional Networking Tactics", clickCount: 0 },
        { title: "Eventbrite / Meetup", url: "https://www.meetup.com", resourceType: "website", fileNote: "Find Networking Events", clickCount: 0 },
        { title: "Toastmasters", url: "https://www.toastmasters.org", resourceType: "website", fileNote: "Small Talk Practice Clubs", clickCount: 0 },
      ],
      comments: [],
    },
    {
      postNumber: 154,
      slug: "post-english-for-email-communication",
      title: "เขียนอีเมลภาษาอังกฤษให้มืออาชีพ — จาก 'เขียนแล้วโดนถามซ้ำ' เป็น 'อ่านครั้งเดียวเข้าใจ'",
      excerpt: "ปัญหา: เขียนอีเมลภาษาอังกฤษแล้วนานแปล / ลูกค้าถามกลับซ้ำ / ดูไม่เป็นมืออาชีพ / ความจริง: อีเมลที่ดี = สั้น ชัด มีโครงสร้าง — ไม่ต้องใช้คำหรู แค่จัดระเบียบให้ดี",
      content: readPostFile("post-english-for-email-communication.md"),
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "vocabulary",
      level: "B1-C1",
      tags: ["Business English", "Email Writing", "Professional Email", "Templates", "Communication"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-11T08:00:00Z"),
      resources: [
        { title: "British Council Business English", url: "https://learnenglish.britishcouncil.org/business-english", resourceType: "website", fileNote: "Email + Communication Guides", clickCount: 0 },
        { title: "Plain English Campaign", url: "https://www.plainenglish.co.uk", resourceType: "website", fileNote: "Clear Writing Guides", clickCount: 0 },
        { title: "Grammarly", url: "https://www.grammarly.com", resourceType: "tool", fileNote: "Grammar + Tone Check", clickCount: 0 },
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
