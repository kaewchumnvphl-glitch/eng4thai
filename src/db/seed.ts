import { db } from "@/db";
import {
  adminUsers,
  categories,
  comments,
  dailyExpressions,
  postResources,
  posts,
} from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { count, eq } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

const DEFAULT_ADMIN_USERNAME = "admin";
const DEFAULT_ADMIN_PASSWORD = "eng4thai2026";

async function runSeedInternal(): Promise<void> {
  // 1. Ensure default admin user exists.
  // Set ADMIN_USERNAME / ADMIN_PASSWORD in the environment to avoid the public default.
  const adminUsername = process.env.ADMIN_USERNAME?.trim() || DEFAULT_ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

  const existingAdmin = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.username, adminUsername))
    .limit(1);

  if (existingAdmin.length === 0) {
    if (adminPassword === DEFAULT_ADMIN_PASSWORD) {
      console.warn(
        "[seed] Using the default admin password. Set ADMIN_PASSWORD before going live.",
      );
    }

    await db.insert(adminUsers).values({
      username: adminUsername,
      displayName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      passwordHash: hashPassword(adminPassword),
      role: "curator",
    });
  }

  // 2. Check if categories & posts are already seeded
  const [{ total: catCount }] = await db
    .select({ total: count() })
    .from(categories);
  const [{ total: postCount }] = await db
    .select({ total: count() })
    .from(posts);

  if (catCount > 0 && postCount > 0) {
    return;
  }

  // 3. Seed Categories
  const categoryData = [
    {
      slug: "listening",
      nameTh: "การฟังและไฟล์เสียง",
      nameEn: "Listening & Audio",
      description: "คลังพอดแคสต์ ข่าวเสียง MP3 พร้อมสคริปต์สำหรับฝึกฟังสำเนียงอังกฤษ-อเมริกัน",
      accentColor: "#1B3B6F",
      sortOrder: 1,
    },
    {
      slug: "reading",
      nameTh: "การอ่านและ E-book",
      nameEn: "Reading & Graded Readers",
      description: "นิทานแบ่งระดับภาษา ข่าวสั้น และหนังสือภาษาอังกฤษฟรีพร้อมคำศัพท์ช่วยอ่าน",
      accentColor: "#2A6B52",
      sortOrder: 2,
    },
    {
      slug: "grammar",
      nameTh: "ไวยากรณ์และการเขียน",
      nameEn: "Grammar & Writing",
      description: "สรุปแกรมมาร์เข้าใจง่าย โครงสร้างประโยค และแบบฝึกหัดเขียนพร้อมเฉลยละเอียด",
      accentColor: "#8C5E2A",
      sortOrder: 3,
    },
    {
      slug: "vocabulary",
      nameTh: "คำศัพท์และสำนวน",
      nameEn: "Vocabulary & Idioms",
      description: "คลังศัพท์ 3,000 คำที่ใช้บ่อย สำนวนฝรั่งใช้จริง และพจนานุกรมออนไลน์ชั้นดี",
      accentColor: "#9D3B2B",
      sortOrder: 4,
    },
    {
      slug: "teaching",
      nameTh: "สื่อการสอนสำหรับครู",
      nameEn: "Teaching Materials",
      description: "ใบงานพิมพ์แจก แผนการสอน เกมในห้องเรียน และไอเดียจัดกิจกรรมสอนภาษาอังกฤษ",
      accentColor: "#C85A26",
      sortOrder: 5,
    },
    {
      slug: "exam-prep",
      nameTh: "ฝึกด้วยตัวเอง & เตรียมสอบ",
      nameEn: "Self-Study & Exam Prep",
      description: "แนวทางเรียนภาษาอังกฤษด้วยตัวเอง สื่อติว TOEIC, IELTS และข้อสอบมาตรฐาน",
      accentColor: "#4C3B78",
      sortOrder: 6,
    },
  ];

  const insertedCategories: Record<string, number> = {};
  for (const cat of categoryData) {
    const existing = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, cat.slug))
      .limit(1);

    if (existing[0]) {
      insertedCategories[cat.slug] = existing[0].id;
    } else {
      const [created] = await db.insert(categories).values(cat).returning();
      insertedCategories[cat.slug] = created.id;
    }
  }

  // 4. Seed Classic e4thai-Style Posts
  const postsSeed = [
    {
      postNumber: 108,
      slug: "post-108-bbc-6-minute-english-classroom-guide",
      title: "รวมชุดสื่อฝึกฟัง BBC 6 Minute English พร้อมสคริปต์ PDF และวิธีนำไปสอนในห้องเรียน",
      excerpt:
        "แนะนำสื่อฝึกฟังระดับตำนานที่ครูภาษาอังกฤษและคนเรียนด้วยตัวเองต้องรู้จัก! ตอนละ 6 นาที มีทั้งไฟล์เสียง MP3, สคริปต์คำศัพท์ และไอเดียทำใบงาน Dictation แบบได้ผลจริง",
      content: `## ทำไมสื่อชุดนี้ถึงเหมาะมากทั้งกับครูและผู้เรียนด้วยตัวเอง

หากใครเคยติดตามเว็บแนว **e4thai** สมัยก่อน ย่อมคุ้นเคยกับรายการ **BBC 6 Minute English** เป็นอย่างดี เพราะความยาว 6 นาทีคือช่วงเวลาที่สมองโฟกัสได้ดีที่สุด ไม่สั้นเกินไปจนไม่ได้เนื้อหา และไม่ยาวจนผู้เรียนท้อ

### จุดเด่นของสื่อชุดนี้
- **มีไฟล์เสียง MP3 ให้ดาวน์โหลดฟรี** สามารถเปิดในห้องเรียนได้แม้ไม่มีอินเทอร์เน็ต
- **มี Transcript (สคริปต์บทสนทนา) รูปแบบ PDF** แยกคำศัพท์สำคัญ 6 คำท้ายบททุกตอน
- **หัวข้อทันสมัยใกล้ตัว** เช่น AI ในชีวิตประจำวัน, กาแฟกับการนอนหลับ, จิตวิทยาการสื่อสาร

### วิธีนำไปใช้สอนในห้องเรียน (4 ขั้นตอนง่าย ๆ)
1. **Warm-up (5 นาที):** นำคำถามเปิดรายการ (Quiz Question) ของตอนนั้นมาให้นักเรียนเดาคำตอบก่อนฟัง
2. **First Listening (6 นาที):** เปิดเสียงรอบแรกโดย *ยังไม่แจกสคริปต์* ให้นักเรียนจดคีย์เวิร์ดที่ได้ยิน
3. **Vocabulary Highlight (10 นาที):** แจกสคริปต์ PDF แล้วช่วยกันวงคำศัพท์เด่น 6 คำ ลองแต่งประโยคใหม่คนละ 1 ประโยค
4. **Shadowing (5 นาที):** เลือกย่อหน้าสั้น ๆ 4–5 บรรทัด เปิดเสียงแล้วให้นักเรียนพูดตามจังหวะเจ้าของภาษา

> **เคล็ดลับจากบรรณาธิการ:** สำหรับนักเรียนระดับ ม.ต้น หรือผู้เริ่มต้น (A2) แนะนำให้ปรับความเร็วเสียงลงเหลือ 0.85x ในรอบแรก แล้วค่อยกลับมาเปิดความเร็วปกติในรอบที่สอง จะช่วยให้จับเสียงเชื่อม (Linking Sounds) ได้ชัดเจนขึ้นมากครับ`,
      coverImage: "/images/cover-listening.jpg",
      categorySlug: "listening",
      level: "B1-B2",
      tags: ["BBC", "MP3", "Listening", "Transcript", "สื่อการสอนฟรี"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: true,
      viewsCount: 1842,
      likesCount: 164,
      publishedAt: new Date("2026-03-18T09:00:00Z"),
      resources: [
        {
          title: "คลังตอนทั้งหมด BBC 6 Minute English (เสียง + สคริปต์ PDF)",
          url: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english",
          resourceType: "audio",
          fileNote: "เว็บไซต์ฟรี • ดาวน์โหลด MP3 & PDF ได้ทุกตอน",
          clickCount: 612,
        },
        {
          title: "คู่มือฝึก Shadowing สำหรับผู้เรียนไทย (BBC Pronunciation Tips)",
          url: "https://www.bbc.co.uk/learningenglish/english/features/pronunciation",
          resourceType: "video",
          fileNote: "วิดีโอสั้นฝึกออกเสียงแต่ละหน่วยเสียง",
          clickCount: 289,
        },
        {
          title: "แนวทางออกแบบใบงาน Listening Worksheet จาก British Council",
          url: "https://www.teachingenglish.org.uk/teaching-resources/teaching-secondary/activities",
          resourceType: "worksheet",
          fileNote: "ไอเดียกิจกรรมห้องเรียนระดับมัธยม",
          clickCount: 194,
        },
      ],
      comments: [
        {
          authorName: "ครูแพรว (รร.มัธยมฯ นครปฐม)",
          roleLabel: "ครูผู้สอน",
          content:
            "ขอบคุณมากค่ะ ชอบตรงที่มีขั้นตอนการนำไปใช้สอน 4 ขั้นตอนชัดเจนมาก อาทิตย์หน้าจะลองเอาตอนเรื่อง Sleep & Coffee ไปทำกิจกรรมกับนักเรียน ม.4 ดูค่ะ",
        },
        {
          authorName: "นพดล ว.",
          roleLabel: "ผู้เรียนด้วยตัวเอง",
          content:
            "ได้บรรยากาศเหมือนอ่านเว็บ e4thai สมัยเรียนมหาลัยเลยครับ ฟังวันละตอนก่อนนอนช่วยเรื่องสำเนียงอังกฤษได้เยอะจริง ๆ",
        },
      ],
    },
    {
      postNumber: 107,
      slug: "post-107-breaking-news-english-7-levels-worksheets",
      title: "แจกลายแทง Breaking News English: เว็บข่าวภาษาอังกฤษ 1 เรื่อง แบ่งความยาก 7 ระดับ พร้อมใบงาน 26 หน้า!",
      excerpt:
        "สุดยอดคลังสื่อสำหรับครูภาษาอังกฤษที่ต้องสอนห้องคละระดับ ข่าวเดียวกันมีตั้งแต่ Level 0 (พื้นฐานมาก) จนถึง Level 6 พร้อมใบงาน PDF ครบทุกทักษะ ฟัง พูด อ่าน เขียน",
      content: `## สอนห้องที่มีทั้งเด็กเก่งและเด็กอ่อนพร้อมกัน ทำอย่างไรดี?

ปัญหาคลาสสิกของครูสอนภาษาอังกฤษในโรงเรียนไทยคือ **ในห้องเดียวกันมีผู้เรียนหลายระดับมาก** เว็บไซต์ **Breaking News English** ของอาจารย์ Sean Banville คือคำตอบที่ช่วยลดเวลาเตรียมการสอนได้มหาศาล

### ทำไมครูควรบุ๊กมาร์กเว็บนี้ไว้
- **ข่าวเดียวแบ่งความยากได้ถึง 7 ระดับ (Level 0–6):** ครูสามารถใช้หัวข้อข่าวเดียวกันคุยทั้งห้อง แต่แจกเนื้อหาข่าวที่เหมาะกับระดับภาษาของนักเรียนแต่ละกลุ่มได้
- **มีไฟล์เสียงหลายความเร็ว (5 Speeds):** ตั้งแต่ช้ามาก (Slowest) ไปจนถึงความเร็วธรรมชาติ พร้อมสำเนียงทั้ง British และ American
- **ใบงาน PDF สำเร็จรูปยาวสูงสุด 26 หน้าต่อข่าว:** มีทั้ง Warm-up, True/False, Synonym Match, Gap Fill, Role Play และคำถามชวนอภิปราย

### กิจกรรมแนะนำ: "Jigsaw Newsroom" (ใช้เวลา 45 นาที)
1. แบ่งนักเรียนเป็นกลุ่มละ 4 คน เลือกข่าวสั้นที่เกี่ยวกับสิ่งแวดล้อมหรือเทคโนโลยี
2. ใช้พาร์ท **Synonym Match** จากใบงานมาทำเป็นการ์ดจับคู่คำศัพท์ก่อนอ่าน
3. ให้นักเรียนอ่านข่าวแล้วช่วยกันสรุปเป็น 3 ประโยคภาษาอังกฤษง่าย ๆ (Who / What / Why)
4. ใช้หัวข้อ **Discussion Questions** ท้ายใบงานเป็นกิจกรรมถาม-ตอบเป็นคู่

> **หมายเหตุสำหรับครู:** หน้าตาเว็บต้นฉบับอาจดูเรียบง่ายสไตล์ยุค 2000 (คล้าย e4thai!) แต่เนื้อหาและแบบฝึกหัดด้านในมีคุณภาพระดับโลกและฟรีทั้งหมดครับ`,
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["ใบงานฟรี", "ข่าวภาษาอังกฤษ", "PDF", "แผนการสอน", "คละระดับ"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 1520,
      likesCount: 142,
      publishedAt: new Date("2026-03-14T10:30:00Z"),
      resources: [
        {
          title: "หน้าหลัก Breaking News English (อัปเดตข่าวใหม่ทุก 2 วัน)",
          url: "https://breakingnewsenglish.com/",
          resourceType: "website",
          fileNote: "ฟรี 100% • มีใบงาน PDF + MP3 ครบทุกข่าว",
          clickCount: 530,
        },
        {
          title: "คลังบทเรียนระดับง่าย (Level 0–2 สำหรับประถมปลาย–ม.ต้น)",
          url: "https://breakingnewsenglish.com/easy-news-english.html",
          resourceType: "worksheet",
          fileNote: "ข่าวสั้นประโยคไม่ซับซ้อน + เกมคำศัพท์",
          clickCount: 318,
        },
      ],
      comments: [
        {
          authorName: "Ajarn Somchai",
          roleLabel: "ครูผู้สอน",
          content:
            "เว็บนี้ช่วยชีวิตครูได้เยอะจริงครับ โดยเฉพาะไฟล์ PDF 2-page mini-lesson ที่ปรินต์แจกหน้า-หลังแผ่นเดียวสอนได้ครบ 1 คาบพอดี",
        },
      ],
    },
    {
      postNumber: 106,
      slug: "post-106-oxford-3000-5000-word-lists-pdf",
      title: "ดาวน์โหลดฟรี! ตารางคำศัพท์ Oxford 3000 & 5000 แยกตามระดับ CEFR (A1–C1) พร้อมเทคนิคจำศัพท์ไม่ให้ลืม",
      excerpt:
        "อยากอ่านภาษาอังกฤษรู้เรื่อง 85% ไม่ต้องท่องพจนานุกรมทั้งเล่ม เริ่มจากชุดคำศัพท์ Oxford 3000 ที่คัดกรองโดยนักภาษาศาสตร์ พร้อมลิงก์ PDF อย่างเป็นทางการและตารางทบทวน",
      content: `## รู้แค่ 3,000 คำนี้ อ่านข่าวและบทความทั่วไปเข้าใจได้กว่า 80–85%

ผู้เรียนภาษาอังกฤษจำนวนมากมักเริ่มต้นผิดจุดด้วยการท่องคำศัพท์ยาก ๆ ที่นาน ๆ เจอที แต่หลักการของ **Oxford 3000** คือการคัดคำศัพท์ที่ถูกใช้บ่อยที่สุดและสำคัญที่สุดจากคลังข้อมูลภาษาขนาดใหญ่ (Oxford English Corpus)

### โครงสร้างชุดคำศัพท์ Oxford 3000
- **ระดับ A1 (ประมาณ 900 คำ):** คำพื้นฐานในชีวิตประจำวัน ครอบครัว เวลา อาหาร การเดินทาง
- **ระดับ A2 (ประมาณ 850 คำ):** คำสำหรับอธิบายประสบการณ์ งานอดิเรก ความคิดเห็นเบื้องต้น
- **ระดับ B1–B2 (ประมาณ 1,250 คำ):** คำสำหรับการทำงาน อ่านข่าว แสดงเหตุผล และสอบมาตรฐาน

### วิธีนำไปจัดทำสื่อสอนคำศัพท์ (เทคนิค 3-Column Notebook)
แทนที่จะจดแค่ "Word = ความหมายภาษาไทย" ลองแนะนำผู้เรียนให้แบ่งสมุดเป็น 3 ช่อง:
1. **Word + Part of Speech + Stress:** เช่น *de-VE-lop (v.)*
2. **Collocation (คำที่มักใช้คู่กัน):** เช่น *develop a skill / develop a habit*
3. **My Own Sentence:** แต่งประโยคสั้น ๆ ที่เกี่ยวกับชีวิตตัวเองจริง ๆ 1 ประโยค

> **คำแนะนำสำหรับครู:** สามารถตัดแบ่งลิสต์ PDF ออกเป็นชุดละ 15 คำต่อสัปดาห์ แล้วนำมาทำกิจกรรม **Weekly Quiz** หรือเกม **Taboo** ท้ายคาบ เด็กจะสนุกและจำได้แม่นกว่าการสั่งคัดคำศัพท์มากครับ`,
      coverImage: "/images/cover-grammar.jpg",
      categorySlug: "vocabulary",
      level: "A1-A2",
      tags: ["Oxford 3000", "คำศัพท์", "CEFR", "PDF ฟรี", "พื้นฐาน"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 2310,
      likesCount: 215,
      publishedAt: new Date("2026-03-10T08:15:00Z"),
      resources: [
        {
          title: "Oxford 3000 Word List (จัดเรียงตามระดับ A1–B2) – เว็บ Oxford ทางการ",
          url: "https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000",
          resourceType: "pdf",
          fileNote: "กดฟังเสียงสำเนียง UK/US ได้ทุกคำ + ดาวน์โหลด PDF",
          clickCount: 842,
        },
        {
          title: "Oxford Text Checker – วางบทความเพื่อเช็กระดับความยากของคำศัพท์",
          url: "https://www.oxfordlearnersdictionaries.com/text-checker/",
          resourceType: "website",
          fileNote: "เครื่องมือฟรีสำหรับครูช่วยเช็กระดับบทอ่านก่อนแจกเด็ก",
          clickCount: 415,
        },
      ],
      comments: [
        {
          authorName: "เมย์ นักศึกษาปี 2",
          roleLabel: "นักเรียน/นักศึกษา",
          content:
            "เพิ่งรู้จักเครื่องมือ Oxford Text Checker เลยค่ะ เอาบทความมาแปะเช็กได้ทันทีว่าคำไหนอยู่ระดับ B1 หรือ B2 มีประโยชน์มาก!",
        },
      ],
    },
    {
      postNumber: 105,
      slug: "post-105-extensive-reading-graded-stories-free",
      title: "แนะนำคลังนิทานและเรื่องสั้นภาษาอังกฤษแบ่งระดับ (Graded Readers) อ่านฟรีพร้อมเสียงอ่านสำหรับฝึก Extensive Reading",
      excerpt:
        "หัวใจของการเก่งภาษาแบบเป็นธรรมชาติคือการ 'อ่านเยอะ ๆ ในระดับที่ไม่ต้องเปิดดิกบ่อย' รวมเว็บนิทานคลาสสิกและเรื่องสั้นออนไลน์ที่มีเสียงพากย์ช้า-ชัด เหมาะตั้งแต่ประถมจนถึงผู้ใหญ่",
      content: `## Extensive Reading คืออะไร และทำไม อ.พิพัฒน์ (e4thai) มักแนะนำเสมอ?

หลักการ **Extensive Reading** คือการเลือกอ่านเรื่องราวภาษาอังกฤษที่เราเข้าใจได้ประมาณ **95% ขึ้นไป** โดยไม่ต้องหยุดเปิดพจนานุกรมทุกบรรทัด เป้าหมายคือการสร้างความคุ้นเคยกับรูปประโยคและการเดาความหมายจากบริบท

### เกณฑ์การเลือกหนังสือให้เหมาะกับตัวเอง (Five Finger Rule)
เปิดอ่านหน้าแรก 1 หน้า ถ้านับคำที่ไม่รู้ความหมายได้:
- **0–1 คำ:** ง่ายมาก เหมาะสำหรับอ่านเอาเพลินและสร้างความเร็ว
- **2–3 คำ:** กำลังดีที่สุด! (Sweet Spot)
- **5 คำขึ้นไป:** ยากเกินไปสำหรับ Extensive Reading ให้ลดระดับลงมาก่อน

### แหล่งอ่านฟรีที่คัดมาแล้วว่าคุณภาพดีจริง
1. **Storyberries & Monkey Pen:** นิทานภาพสีสันสดใส ประโยคสั้นกระชับ เหมาะกับครูประถมและผู้เริ่มต้นระดับ A1
2. **VOA Learning English – American Stories:** เรื่องสั้นวรรณกรรมอเมริกันคลาสสิก (เช่น O. Henry, Jack London) ที่ปรับภาษาให้เข้าใจง่ายพร้อมเสียงอ่านช้าชัดเจน
3. **British Council Short Stories:** เรื่องสั้นแบ่งระดับพร้อมแบบฝึกหัดความเข้าใจท้ายเรื่อง (Comprehension Check)

> **ไอเดียสำหรับครู:** ลองจัดมุม **10-Minute Reading Club** ต้นคาบเรียนสัปดาห์ละ 1 ครั้ง ให้นักเรียนเลือกเรื่องสั้นที่ตัวเองชอบมาอ่าน แล้วเขียน *1 ประโยคที่ชอบที่สุดจากเรื่อง* ลงในกระดาษโน้ตแปะบอร์ดห้องเรียนครับ`,
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "reading",
      level: "A1-A2",
      tags: ["นิทานภาษาอังกฤษ", "Graded Readers", "E-book ฟรี", "Extensive Reading"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 1185,
      likesCount: 98,
      publishedAt: new Date("2026-03-05T11:00:00Z"),
      resources: [
        {
          title: "VOA Learning English – American Stories (เรื่องสั้น + เสียงอ่านช้า)",
          url: "https://learningenglish.voanews.com/z/1581",
          resourceType: "audio",
          fileNote: "เรื่องสั้นวรรณกรรมปรับภาษา + ไฟล์เสียง MP3",
          clickCount: 380,
        },
        {
          title: "British Council Reading Practice แบ่งระดับ A1 ถึง C1",
          url: "https://learnenglish.britishcouncil.org/skills/reading",
          resourceType: "ebook",
          fileNote: "บทอ่านพร้อมแบบฝึกหัดตรวจคำตอบอัตโนมัติ",
          clickCount: 445,
        },
        {
          title: "Monkey Pen Free Children's E-books (ดาวน์โหลด PDF ฟรี)",
          url: "https://monkeypen.com/pages/free-childrens-books",
          resourceType: "pdf",
          fileNote: "E-book นิทานภาพ PDF กว่า 48 เล่ม เหมาะกับระดับประถม",
          clickCount: 276,
        },
      ],
      comments: [],
    },
    {
      postNumber: 104,
      slug: "post-104-english-grammar-visual-reference-british-council",
      title: "รวมสื่อสอน Grammar แบบเห็นภาพ (Visual Grammar) + แบบฝึกหัดออนไลน์ตรวจเฉลยทันที ไม่ต้องท่องสูตรแห้ง ๆ",
      excerpt:
        "ปัญหาเด็กไทยเรียน Tense มา 12 ปีแต่ยังใช้ไม่ถูก แก้ได้ด้วยการสอนผ่าน Timeline และสถานการณ์จริง แนะนำ 3 แหล่งรวมบทเรียนไวยากรณ์ฟรีที่มีทั้งคำอธิบายสั้นและ Quiz ให้ลองทำทันที",
      content: `## เปลี่ยนการสอน Tense จาก "ท่องโครงสร้าง" เป็น "เข้าใจความรู้สึกของผู้พูด"

หลายคนจำได้ว่า *Present Perfect = S + have/has + V.3* แต่พอจะพูดจริงกลับไม่รู้ว่าเมื่อไหร่ต้องใช้ Past Simple และเมื่อไหร่ต้องใช้ Present Perfect

### เทคนิคสอน Grammar ให้ผู้เรียนเก็ตไว
- **ใช้ Timeline (เส้นเวลา) ประกอบเสมอ:** ให้ผู้เรียนเห็นความเชื่อมโยงระหว่างอดีตกับปัจจุบันเป็นภาพ
- **เปรียบเทียบเป็นคู่ (Contrastive Pairs):** เช่น สอน *I lived in Chiang Mai for 3 years* คู่กับ *I have lived in Chiang Mai for 3 years* แล้วถามนักเรียนว่า "ตอนนี้คนพูดยังอยู่เชียงใหม่ไหม?"
- **ปิดท้ายด้วย Mini-Production:** หลังทำแบบฝึกหัดเติมคำเสร็จ ต้องให้นักเรียนแต่งประโยคจริงอย่างน้อย 2 ประโยคเกี่ยวกับตัวเอง

### สื่อฟรีที่อยากแนะนำให้ลองใช้
1. **British Council Grammar Reference:** แบ่งหมวดหมู่ตามระดับ A1–A2 และ B1–B2 คำอธิบายกระชับ มีแบบฝึกหัด Interactive ท้ายบททุกเรื่อง
2. **Test-English.com:** มีภาพ Infographic อธิบายไวยากรณ์สวยมาก พร้อมแบบฝึกหัด 3 ชุดต่อหัวข้อและคำอธิบายเฉลยรายข้อ
3. **Perfect English Grammar:** เว็บของอาจารย์ Seonaid ที่มีใบงาน PDF แจกฟรีเพียบ เหมาะมากสำหรับครูที่อยากได้โจทย์ฝึกเพิ่มเติม`,
      coverImage: "/images/cover-grammar.jpg",
      categorySlug: "grammar",
      level: "B1-B2",
      tags: ["Grammar", "Tense", "แบบฝึกหัดออนไลน์", "Infographic"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 1690,
      likesCount: 131,
      publishedAt: new Date("2026-02-24T14:20:00Z"),
      resources: [
        {
          title: "Test-English – สรุป Grammar พร้อมภาพ Infographic และเฉลยละเอียด",
          url: "https://test-english.com/grammar-points/",
          resourceType: "quiz",
          fileNote: "ครบตั้งแต่ A1 ถึง B2 • มีคำอธิบายเหตุผลทุกข้อ",
          clickCount: 508,
        },
        {
          title: "Perfect English Grammar – ใบงานแบบฝึกหัด Grammar PDF ฟรี",
          url: "https://www.perfect-english-grammar.com/grammar-exercises.html",
          resourceType: "worksheet",
          fileNote: "โหลดเป็น PDF พิมพ์แจกหรือทำออนไลน์ก็ได้",
          clickCount: 392,
        },
      ],
      comments: [
        {
          authorName: "คุณต้นกล้า",
          roleLabel: "ผู้เรียนด้วยตัวเอง",
          content:
            "เว็บ Test-English ดีมากครับ มีเฉลยอธิบายว่าทำไมข้อนี้ถึงถูก ช่วยให้เข้าใจเรื่อง Present Perfect กับ Past Simple มากขึ้นเยอะเลย",
        },
      ],
    },
    {
      postNumber: 103,
      slug: "post-103-voa-learning-english-slow-clear-american",
      title: "ฝึกฟังสำเนียงอเมริกันแบบช้า-ชัด ด้วย VOA Learning English (ระดับ Beginning ถึง Advanced)",
      excerpt:
        "ถ้าฟังข่าว CNN หรือหนังฮอลลีวูดแล้วยังจับใจความไม่ได้ ลองถอยมาตั้งหลักที่ VOA Learning English ซึ่งอ่านช้ากว่าปกติ 33% ใช้คำศัพท์จำกัด 1,500 คำ พร้อมวิดีโอและสคริปต์ครบชุด",
      content: `## ทำไม VOA Learning English จึงเป็นบันไดขั้นแรกที่ดีที่สุดสำหรับคนไทย

จุดเด่นที่ทำให้ VOA Learning English ยืนหยัดมากว่า 60 ปี คือรูปแบบการรายงานข่าวที่เรียกว่า **Special English**:
- **อัตราความเร็วในการพูดช้ากว่าปกติประมาณ 1 ใน 3** ออกเสียงพยัญชนะท้าย (Final Consonants) ชัดเจนทุกคำ
- **ประโยคสั้นและตรงประเด็น** ลดการใช้สำนวนที่ซับซ้อนเกินไปในหมวด Beginning
- **มีหมวด Let's Learn English (52 บทเรียนวิดีโอ):** เป็นซีรีส์เรื่องราวของ Anna ที่ย้ายมาทำงานในวอชิงตัน ดี.ซี. พร้อมใบงาน Lesson Plan สำหรับครูด้วย

### ตารางฝึก 15 นาทีต่อวันด้วย VOA
- **นาทีที่ 1–5:** เลือกข่าวในหมวด *Health & Lifestyle* หรือ *Education* ฟังรอบแรกโดยไม่อ่านตัวหนังสือ
- **นาทีที่ 6–10:** เปิดอ่านบทความตามเสียงพูด กดหยุดตรงประโยคที่ฟังไม่ออกแล้วฟังซ้ำ 2 รอบ
- **นาทีที่ 11–15:** เลือกจดคำศัพท์ใหม่ลงสมุดแค่ 3 คำต่อวัน (ไม่ต้องจดเยอะ เอาแค่จำได้จริง)`,
      coverImage: "/images/cover-listening.jpg",
      categorySlug: "listening",
      level: "A1-A2",
      tags: ["VOA", "สำเนียงอเมริกัน", "ฝึกฟังพื้นฐาน", "วิดีโอสอนภาษา"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 980,
      likesCount: 84,
      publishedAt: new Date("2026-02-15T09:45:00Z"),
      resources: [
        {
          title: "VOA Let's Learn English – คอร์สวิดีโอฟรี 52 ตอนพร้อมใบงาน",
          url: "https://learningenglish.voanews.com/p/5644.html",
          resourceType: "video",
          fileNote: "เหมาะมากสำหรับผู้เริ่มต้นและครูประถม–ม.ต้น",
          clickCount: 344,
        },
        {
          title: "VOA Learning English – หมวดข่าวเสียงประจำวัน (Audio + Text)",
          url: "https://learningenglish.voanews.com/",
          resourceType: "audio",
          fileNote: "อัปเดตทุกวัน • มีคลังศัพท์ท้ายข่าว",
          clickCount: 267,
        },
      ],
      comments: [],
    },
    {
      postNumber: 102,
      slug: "post-102-classroom-warm-up-speaking-games-pdf",
      title: "แจกไอเดีย 5 เกมละลายพฤติกรรม (Speaking Warm-up) สำหรับเปิดคาบเรียนภาษาอังกฤษ โดยไม่ต้องเตรียมอุปกรณ์เยอะ",
      excerpt:
        "นักเรียนไทยมักเขินอายเมื่อต้องพูดภาษาอังกฤษหน้าห้อง รวม 5 กิจกรรมสั้น 5–10 นาทีที่ช่วยให้นักเรียนกล้าเปิดปากพูดตั้งแต่นาทีแรกของคาบ ใช้ได้ตั้งแต่ ม.1 ถึงระดับมหาวิทยาลัย",
      content: `## ทำอย่างไรให้นักเรียนกล้าพูดตั้งแต่นาทีแรกของคาบ?

บรรยากาศในช่วง 5 นาทีแรกของคาบเรียนเป็นตัวกำหนดความมั่นใจของนักเรียนตลอดทั้งชั่วโมง หากเราเริ่มด้วยเกมสั้น ๆ ที่ไม่มีความกดดันเรื่องคะแนน เด็กจะเริ่มใช้ภาษาอังกฤษอย่างเป็นธรรมชาติมากขึ้น

### 5 กิจกรรม Speaking Warm-up ที่ครูเอาไปใช้ได้ทันที
1. **Two Truths and a Lie (ความจริง 2 เรื่อง เรื่องโกหก 1 เรื่อง):** ครูเขียน 3 ประโยคเกี่ยวกับตัวเองบนกระดาน ให้นักเรียนตั้งคำถาม Yes/No เพื่อจับผิดว่าข้อไหนโกหก จากนั้นให้จับคู่เล่นกันเอง
2. **Would You Rather...?:** ขึ้นคำถามชวนคิด 1 ข้อ เช่น *"Would you rather travel to the past or the future? Why?"* ให้นักเรียนยืนแยกฝั่งแล้วแลกเปลี่ยนเหตุผลสั้น ๆ
3. **1-Minute Topic Chain:** จับเวลา 60 วินาที ให้นักเรียนพูดเรื่องง่าย ๆ เช่น *My favorite street food* โดยห้ามหยุดเงียบเกิน 5 วินาที
4. **Picture Story (เล่าเรื่องจากภาพ 1 ใบ):** เปิดภาพตลก ๆ หรือภาพข่าว 1 ภาพ แล้วถาม 3 คำถาม: *What happened before? What is happening now? What will happen next?*
5. **Find Someone Who... (บิงโกเดินถามเพื่อน):** แจกตาราง 3x3 เช่น *can cook Thai curry / has been to Phuket / wakes up before 6 AM* ให้นักเรียนเดินสัมภาษณ์เพื่อนเป็นภาษาอังกฤษ

> **ทิปส์สำคัญสำหรับครู:** ในช่วง Warm-up ให้เน้น **Fluency (ความกล้าพูดและสื่อสารได้)** อย่าเพิ่งขัดจังหวะแก้แกรมมาร์กลางประโยคครับ หากเจอจุดผิดซ้ำ ๆ ให้จดไว้แล้วค่อยสรุปรวมบนกระดานแบบไม่ระบุชื่อทีหลัง`,
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["เกมห้องเรียน", "Speaking", "กิจกรรมครู", "Warm-up"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 1340,
      likesCount: 119,
      publishedAt: new Date("2026-02-04T07:30:00Z"),
      resources: [
        {
          title: "British Council TeachingEnglish – คลังกิจกรรม Speaking & Icebreakers",
          url: "https://www.teachingenglish.org.uk/teaching-resources",
          resourceType: "worksheet",
          fileNote: "แผนการสอนและใบงานดาวน์โหลดฟรีจาก British Council",
          clickCount: 311,
        },
        {
          title: "ESL Conversation Questions (กว่า 200 หัวข้อคำถามชวนคุย)",
          url: "http://iteslj.org/questions/",
          resourceType: "website",
          fileNote: "คลังคำถามคลาสสิกสำหรับทำกิจกรรม Pair Work",
          clickCount: 256,
        },
      ],
      comments: [],
    },
    {
      postNumber: 101,
      slug: "post-101-cambridge-free-practice-self-study-roadmap",
      title: "เริ่มต้นวางแผนเรียนภาษาอังกฤษด้วยตัวเอง + ลิงก์แบบทดสอบวัดระดับ CEFR ฟรีจาก Cambridge English",
      excerpt:
        "บทความปฐมฤกษ์ของ Eng4Thai! ก่อนจะเลือกสื่อการสอนให้ถูกจุด เรามาเช็กระดับภาษาอังกฤษปัจจุบันของตัวเองด้วยแบบทดสอบฟรีจาก Cambridge และวางตารางฝึก 30 นาทีต่อวันกันครับ",
      content: `## ยินดีต้อนรับสู่ Eng4Thai — คลังสื่อการสอนและเรียนภาษาอังกฤษด้วยตัวเอง

สวัสดีผู้อ่านและเพื่อนครูทุกท่านครับ เว็บไซต์แห่งนี้ตั้งใจสร้างขึ้นด้วยแรงบันดาลใจจากเว็บ **e4thai** สมัยก่อน ที่เป็นเสมือนห้องสมุดอบอุ่นคอยคัดสรรสื่อการสอนดี ๆ ลิงก์ฟรีที่มีคุณภาพ และแนะนำวิธีการนำไปฝึกฝนจริงโดยไม่เสียค่าใช้จ่าย

### ก้าวแรกของการเรียนด้วยตัวเอง: รู้ระดับภาษาของตัวเองก่อน
ก่อนจะเลือกหนังสือหรือพอดแคสต์ ให้ลองทำแบบทดสอบสั้น ๆ 25 ข้อจาก **Cambridge English** (ใช้เวลาประมาณ 10–15 นาที) เพื่อดูว่าเราอยู่ระดับใดในกรอบมาตรฐาน CEFR (A1, A2, B1, B2, C1)

### สูตรตารางฝึก 30 นาทีต่อวัน (ทำได้จริงแม้ทำงานประจำ)
- **10 นาที (Listening):** ฟัง BBC 6 Minute English หรือ VOA ขณะเดินทางหรือดื่มกาแฟตอนเช้า
- **10 นาที (Reading):** อ่านข่าวสั้นหรือนิทานแบ่งระดับ 1 เรื่อง โดยเลือกที่ไม่ยากเกินไป
- **10 นาที (Output):** เขียนไดอารี่สั้น ๆ 3–5 ประโยค หรือพูดสรุปเรื่องที่อ่านออกเสียงกับตัวเอง

หากคุณครูหรือผู้อ่านมีสื่อการสอนดี ๆ อยากให้ทางเว็บรีวิว หรือมีคำถามเรื่องการเรียนภาษาอังกฤษ สามารถคอมเมนต์พูดคุยกันไว้ใต้บทความได้เลยครับ!`,
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "ALL",
      tags: ["วัดระดับภาษา", "CEFR", "Cambridge", "เรียนด้วยตัวเอง", "Roadmap"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 2050,
      likesCount: 187,
      publishedAt: new Date("2026-01-20T09:00:00Z"),
      resources: [
        {
          title: "แบบทดสอบวัดระดับภาษาอังกฤษฟรี – Cambridge English Test Your English",
          url: "https://www.cambridgeenglish.org/test-your-english/",
          resourceType: "quiz",
          fileNote: "25 ข้อ • รู้ผลระดับ CEFR ทันทีโดยไม่ต้องสมัครสมาชิก",
          clickCount: 720,
        },
        {
          title: "คลังกิจกรรมฝึกภาษาฟรีจาก Cambridge (แยกตามทักษะและเวลา 5–10 นาที)",
          url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/",
          resourceType: "website",
          fileNote: "เลือกกรองตามระดับ A1–C2 และทักษะที่อยากฝึกได้ทันที",
          clickCount: 410,
        },
      ],
      comments: [
        {
          authorName: "คุณวรรณา (ครูภาษาอังกฤษประถม)",
          roleLabel: "ครูผู้สอน",
          content:
            "ดีใจมากที่มีเว็บแนว e4thai กลับมาให้ติดตามและเก็บสื่อการสอนอีกค่ะ อ่านสบายตาและมีประโยชน์กับครูไทยมาก เป็นกำลังใจให้ผู้จัดทำนะคะ",
        },
      ],
    },
  ];

  for (const item of postsSeed) {
    const existing = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.postNumber, item.postNumber))
      .limit(1);

    if (existing.length > 0) continue;

    const [createdPost] = await db
      .insert(posts)
      .values({
        postNumber: item.postNumber,
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        content: item.content,
        coverImage: item.coverImage,
        categoryId: insertedCategories[item.categorySlug] ?? null,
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

    if (item.resources.length > 0) {
      await db.insert(postResources).values(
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
    }

    if (item.comments.length > 0) {
      await db.insert(comments).values(
        item.comments.map((c) => ({
          postId: createdPost.id,
          authorName: c.authorName,
          roleLabel: c.roleLabel,
          content: c.content,
        }))
      );
    }
  }

  // 5. Seed Daily English Expressions
  const [{ total: expCount }] = await db
    .select({ total: count() })
    .from(dailyExpressions);

  if (expCount === 0) {
    await db.insert(dailyExpressions).values([
      {
        phrase: "get the hang of something",
        phonetic: "/ɡet ðə hæŋ əv ˈsʌm.θɪŋ/",
        meaningTh: "เริ่มจับทางได้, เริ่มทำคล่องขึ้นหลังจากฝึกฝน",
        exampleEn:
          "Pronouncing English linked sounds felt tricky at first, but after a week of shadowing I finally got the hang of it.",
        exampleTh:
          "ตอนแรกการออกเสียงเชื่อมในภาษาอังกฤษดูยากมาก แต่พอฝึกพูดตามได้หนึ่งสัปดาห์ ฉันก็เริ่มจับทางได้แล้ว",
        usageNote: "ใช้บ่อยมากในบทสนทนาทั่วไปและการให้กำลังใจนักเรียนในห้องเรียน",
      },
      {
        phrase: "brush up on (something)",
        phonetic: "/brʌʃ ʌp ɒn/",
        meaningTh: "ปัดฝุ่นทบทวนความรู้หรือทักษะที่เคยเรียนมาแล้วให้กลับมาคล่อง",
        exampleEn:
          "I want to brush up on my English grammar before applying for the scholarship.",
        exampleTh:
          "ฉันอยากปัดฝุ่นทบทวนไวยากรณ์ภาษาอังกฤษก่อนสมัครชิงทุนการศึกษา",
        usageNote: "เป็น Phrasal Verb ที่เหมาะมากกับผู้เรียนวัยทำงานที่ห่างภาษาอังกฤษไปนาน",
      },
      {
        phrase: "food for thought",
        phonetic: "/fuːd fə θɔːt/",
        meaningTh: "ข้อคิดดี ๆ ที่น่าเก็บไปขบคิดต่อ (อาหารสมอง)",
        exampleEn:
          "The article on extensive reading really gave our English teachers some food for thought.",
        exampleTh:
          "บทความเรื่องการอ่านแบบ Extensive Reading ให้ข้อคิดดี ๆ กับคุณครูภาษาอังกฤษของเราเยอะเลย",
        usageNote: "ใช้ปิดท้ายบทความหรือการอภิปรายในห้องเรียนได้อย่างเป็นธรรมชาติ",
      },
      {
        phrase: "by heart",
        phonetic: "/baɪ hɑːt/",
        meaningTh: "จำได้ขึ้นใจ (ท่องจำได้หมดโดยไม่ต้องดูโพย)",
        exampleEn:
          "You don't need to learn every grammar rule by heart; try using them in real sentences instead.",
        exampleTh:
          "คุณไม่จำเป็นต้องท่องกฎไวยากรณ์ทุกข้อให้ขึ้นใจ ลองนำไปใช้แต่งประโยคจริงดูแทนจะดีกว่า",
        usageNote: "มักใช้คู่กับกริยา learn / know เช่น learn something by heart",
      },
      {
        phrase: "in a nutshell",
        phonetic: "/ɪn ə ˈnʌt.ʃel/",
        meaningTh: "สรุปสั้น ๆ ได้ใจความ (พูดง่าย ๆ ก็คือ...)",
        exampleEn:
          "In a nutshell, listening for 10 minutes every single day beats cramming for 3 hours once a month.",
        exampleTh:
          "สรุปสั้น ๆ ก็คือ การฝึกฟังวันละ 10 นาทีทุกวันได้ผลดีกว่าการอัดอ่าน 3 ชั่วโมงเดือนละครั้ง",
        usageNote: "เหมาะมากสำหรับครูใช้สรุปประเด็นสำคัญท้ายคาบเรียน",
      },
    ]);
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedInternal().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
