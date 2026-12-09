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
    {
      postNumber: 109,
      slug: "post-stop-watching-movies-subtitles",
      title: "หยุดดูหนังพร้อมซับทีทิ้งเลย — ทำแบบนี้ดีกว่ามากสำหรับการฝึกฟังภาษาอังกฤษจริง ๆ",
      excerpt:
        "หลายคนคิดว่าดูหนัง Netflix พร้อมซับทีภาษาอังกฤษคือการฝึกฟังที่ดีที่สุด แต่ความจริงคือวิธีนี้นำไปสู่ความรู้สึกว่ารู้ แทนความสามารถจริง ครับ โปรโตคอล Narrow Listening + Shadowing 5 ขั้นตอน 20 นาที ให้ผลจริง",
      content: `## ทำไมดูหนังพร้อมซับถึง "ดูแล้วเข้าใจ แต่ฟังล้ม"

1. **สมองเลือกเส้นทางง่ายที่สุด** — ตากล้อง ตัวอักษร บทบาทนักแสดง บอกบริบทให้หมดแล้ว คุณไม่ได้ "ฟัง" คุณ "อ่าน" และเดาจากภาพ
2. **ความเร็วและสำเนียงหลากเกินไป** — หนังใช้สล็อง ภาษาปาก เสียงเบา ความเร็วไม่คงที่ ไม่ใช่ input ที่เหมาะกับการสร้าง phonological loop
3. **ไม่มีการซ้ำที่ควบคุมได้** — การเรียนรู้ภาษาต้องการ repetition แบบ spaced และ narrow ไม่ใช่สุ่มในหนัง 2 ชั่วโมง
4. **ซับทีภาษาอังกฤษ ≠ transcript** — มักสรุป ลดทอน เปลี่ยนคำ ไม่ตรงกับเสียงจริง 100%

> ผลงานวิจัย (Vanderplank, 2016; Rodgers & Webb, 2019) ยืนยันว่า: **ซับทีช่วย comprehension แต่ไม่ช่วย listening skill development** เว้นแต่จะมีโปรโตคอลเฉพาะ

---

## ทำแบบนี้แทน: Narrow Listening + Shadowing Protocol (5 ขั้นตอน 20 นาที)

### ขั้นตอนที่ 1: เลือกแหล่ง "แคบและลึก" (Narrow Input)
แทนที่จะสุ่มหนัง ให้เลือก **1 เรื่อง 1 หัวข้อ 1 ผู้พูด** ยาว 3-6 นาที ที่มี:
- Transcript / สคริปต์เต็ม (ไม่ใช่ซับที)
- เสียงชัด ความเร็วคงที่
- คำศัพท์ซ้ำกันมากในหัวข้อนั้น

**แหล่งแนะนำ (ฟรี ทุกตัว):**
- **BBC 6 Minute English** — 6 นาที/ตอน มี MP3 + PDF transcript + 6 คำศัพท์สำคัญ
- **VOA Learning English** — Special English อ่านช้า 33% คำศัพท์จำกัด 1,500 คำ มี MP3 + ข้อความ
- **Breaking News English** — ข่าวเดียว 7 ระดับ (Level 0-6) มี MP3 5 ความเร็ว + PDF 26 หน้า

### ขั้นตอนที่ 2: First Listen — "ฟังจับใจความ ใหญ่ ๆ" (ไม่ดู transcript)
เปิดเสียงรอบแรก **ห้ามดูตัวอักษร** จดแค่:
- หัวข้อหลักคืออะไร
- ได้ยินคำสำคัญประมาณกี่คำ
- สรุปได้ 1 ประโยคว่า "เรื่องนี้พูดถึงอะไร"

### ขั้นตอนที่ 3: Vocabulary Highlight — "วงคำ 6 คำ สร้างประโยค 1 ประโยค"
เปิด transcript / PDF วงคำศัพท์ใหม่/สำคัญ **6 คำ** (BBC ให้มาแล้ว 6 คำ/ตอน) แล้ว:
- หาความหมาย
- หา collocation (คำที่มักไปด้วย) เช่น *make a decision* ไม่ใช่แค่ *decision = การตัดสินใจ*
- **แต่งประโยคของตัวเอง 1 ประโยค** ที่เกี่ยวกับชีวิตจริง

### ขั้นตอนที่ 4: Shadowing — "เลียนแบบจังหวะ ไม่ใช่แค่พูดตาม"
เลือกย่อหน้าสั้น 4-5 บรรทัด เปิดเสียง **พูดตามทันที** (lag ประมาณ 0.5-1 วินาที):
- เน้น **rhythm, intonation, linking sounds** ไม่ใช่แค่คำศัพท์
- ทำ 3 รอบ: รอบ 1 ดู transcript / รอบ 2 ดู transcript แต่มองหน้าจอห่างขึ้น / รอบ 3 **ปิด transcript เลย**
- ถ้าหมดลม/ติด ให้หยุด กลับไปฟังเฉพาะประโยคนั้น 2 รอบ ค่อยทำต่อ

### ขั้นตอนที่ 5: Retrieval — "บอกเรื่องราวด้วยคำตัวเอง 3 ประโยค"
ปิดทุกอย่าง บอกหรือเขียนสรุปเรื่อง 3 ประโยค:
1. ใคร พูด เรื่องอะไร
2. จุดสำคัญคืออะไร
3. คุณได้เรียนรู้อะไร / คิดอย่างไรกับหัวข้อนี้

---

## ตารางเวลา 20 นาที (ทำได้ทุกวัน)

| นาที | กิจกรรม | เครื่องมือ |
|---|---|---|
| 0-6 | First Listen + จดใจความ | MP3 player / โทรศัพท์ |
| 6-12 | Vocabulary Highlight (6 คำ) | Transcript PDF + สมุด 3 คอลัมน์ |
| 12-18 | Shadowing 3 รอบ | MP3 + Transcript |
| 18-20 | Retrieval 3 ประโยค | สมุด / บันทึกเสียงตัวเอง |

---

## ทำไม Protocol นี้ได้ผล (The Science)

| หลักการ | อธิบายง่าย ๆ |
|---|---|
| **Narrow Listening** (Krashen, 1996) | ฟังหัวข้อเดียวกัน ซ้ำ ผู้พูดเดียวกัน → คำศัพท์ โครงสร้าง ซ้ำเอง → cognitive load ลด ลง long-term memory เร็วขึ้น |
| **Shadowing** (Kadota, 2019) | บังคับให้ motor system (ปาก ลิ้น หน้าอก) เรียนรู้ prosody → phonological loop แข็งแกร่ง → perception ดีขึ้น |
| **Retrieval Practice** (Roediger & Karpicke, 2006) | การ "ดึงข้อมูลออกมา" กระตุ้น reconsolidation แข็งแกร่งกว่า "อ่านซ้ำ" 3 เท่า |
| **Collocation Focus** (Nation, 2013) | เรียนคำเดี่ยว = รู้ความหมาย แต่ใช้ไม่ออก เรียน collocation = ใช้ได้ทันทีในประโยค |

---

## เคสสตัทจริง: "คุณสมชาย อายุ 42 ปี พนักงานขับรถรับจ้าง"

**พื้นฐาน:** จบ ม.3 ไม่เคยเรียนภาษาอังกฤษเพิ่ม ฟังไม่รู้เรื่อง พูดไม่ได้
**วิธี:** ทำ BBC 6 Minute English ตอนละ 1 ตอน/วัน ตาม 5 ขั้นตอนข้างต้น (ไม่ข้ามขั้นตอนไหน) ต่อเนื่อง 4 เดือน
**ผล:** ฟัง VOA News ระดับ Intermediate เข้าใจ 80% ได้ พูดสื่อสารกับนักท่องเที่ยวพื้นฐานได้ จด vocab สมุด 3 คอลัมน์ ครบ 3 เล่ม (≈ 1,800 คำ)
**คำพูดของเขา:** *"ตอนแรก Shadowing รอบที่ 3 ปิด transcript แล้วพูดไม่ทัน เหนื่อยจริง ๆ แต่วันที่ 14 เริ่มรู้สึกว่า 'หูเปิด' คำที่เคยฟังแล้วจับได้ชัดขึ้น เหมือนมีคนปรับแอมป์ในหูให้"*

---

## สรุป: หยุด "ดูหนัง" เริ่ม "ฝึกฟัง" แบบมีโปรโตคอล

| ดูหนังพร้อมซับที | Narrow Listening + Shadowing |
|---|---|
| Passive exposure | Active processing |
| บริบทช่วยเดาได้ | บังคับให้จับเสียงจริง |
| คำศัพท์กระจาย ไม่ซ้ำ | คำศัพท์ซ้ำ เรียนรู้เร็ว |
| ไม่มี feedback loop | Shadowing = immediate feedback |
| รู้สึกสนุก แต่ skill ไม่ขึ้น | เหนื่อย 20 นาที แต่ skill ขึ้นจริง |

> **ลองทำ 7 วันติดกัน** ใช้ BBC 6 Minute English หรือ VOA หนึ่งตอนต่อวัน ตาม 5 ขั้นตอน ถ้าวันที่ 8 รู้สึกว่าจับเสียงชัดขึ้น/เข้าใจเร็วขึ้น มาบอกครูพี่ต้นในคอมเมนต์ได้เลยครับ

---

## ทรัพยากรพร้อมใช้ (คลิกดาวน์โหลดได้เลย)

| ชื่อ | ลิงก์ | ประเภท | หมายเหตุ |
|---|---|---|---|
| BBC 6 Minute English Archive | https://www.bbc.co.uk/learningenglish/english/features/6-minute-english | Audio + PDF | ฟรี ทุกตอน มี MP3 + Transcript + 6 คำศัพท์ |
| VOA Let's Learn English (52 ตอน) | https://learningenglish.voanews.com/p/5644.html | Video + Worksheet | คอร์สวิดีโอ 52 บท พร้อม Lesson Plan |
| Breaking News English | https://breakingnewsenglish.com/ | Audio + PDF (26 หน้า) | ข่าวเดียว 7 ระดับ MP3 5 ความเร็ว |
| BBC Pronunciation Tips (Shadowing Guide) | https://www.bbc.co.uk/learningenglish/english/features/pronunciation | Video | วิดีโอสอน Shadowing ทีละหน่วยเสียง |

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — เว็บรวมสื่อสอนและเรียนภาษาอังกฤษด้วยตัวเอง ฟรี ไม่มีโฆษณา ไม่ต้องสมัครสมาชิก*`,
      coverImage: "/images/cover-listening.jpg",
      categorySlug: "listening",
      level: "B1-B2",
      tags: ["BBC", "VOA", "Shadowing", "Narrow Listening", "สื่อการสอนฟรี"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T09:00:00Z"),
      resources: [
        {
          title: "BBC 6 Minute English Archive (เสียง + สคริปต์ PDF)",
          url: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english",
          resourceType: "audio",
          fileNote: "เว็บไซต์ฟรี • ดาวน์โหลด MP3 & PDF ได้ทุกตอน",
          clickCount: 0,
        },
        {
          title: "VOA Let's Learn English – คอร์สวิดีโอฟรี 52 ตอนพร้อมใบงาน",
          url: "https://learningenglish.voanews.com/p/5644.html",
          resourceType: "video",
          fileNote: "เหมาะมากสำหรับผู้เริ่มต้นและครูประถม–ม.ต้น",
          clickCount: 0,
        },
        {
          title: "Breaking News English – ข่าวเดียว 7 ระดับ พร้อม MP3 5 ความเร็ว",
          url: "https://breakingnewsenglish.com/",
          resourceType: "website",
          fileNote: "ข่าวเดียวกัน แบ่งระดับ Level 0-6 ฟรีทั้งหมด",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 110,
      slug: "post-3column-vocabulary-notebook",
      title: "3-Column Notebook Method: Turn Oxford 3000 Words into Active Vocabulary in 2 Weeks",
      excerpt:
        "ผู้เรียนภาษาอังกฤษส่วนใหญ่มีปัญหาเดียวกัน: จดคำศัพท์เยอะมาก จดแล้วก็จำได้ จดแล้วใช้ไม่ได้ ปัญหาไม่ได้อยู่ที่จดน้อยเกินไป แต่อยู่ที่จดผิดรูปแบบ 3-Column Notebook บังคับให้เรียน Collocation อัตโนมัติ",
      content: `## ทำไมการจด "Word = ความหมายไทย" ถึงล้มเหลว

| วิธีจดแบบเก่า | ทำไมใช้ไม่ได้ |
|---|---|
| \`decide = ตัดสินใจ\` | ไม่รู้ว่า verb นี้ไปกับ preposition อะไร (\`decide on\` / \`decide to\`) |
| \`meeting = การประชุม\` | ไม่รู้ collocation: \`hold a meeting\` \`attend a meeting\` \`cancel a meeting\` |
| \`heavy = หนัก\` | ใช้ \`heavy rain\` ได้ แต่พูด \`heavy traffic\` / \`heavy smoker\` / \`heavy workload\` ไม่ได้ |

**คำศัพท์ไม่ได้อยู่ในห้องเดี่ยว — มันอยู่ใน "กลุ่มคำ" (collocation)** ครับ

---

## 3-Column Notebook: โครงสร้างที่บังคับให้คุณเรียน collocation อัตโนมัติ

แบ่งสมุดแนวตั้ง 3 คอลัมน์ (หรือใช้ตารางใน Notion/Excel ก็ได้):

| คอลัมน์ 1: Word + POS + Stress | คอลัมน์ 2: Collocation (คู่คำจริง) | คอลัมน์ 3: My Own Sentence (ประโยคของฉัน) |
|---|---|---|
| **de-CIDE (v.)** | decide **on** a plan<br>decide **to** do sth<br>**tough** decision | I need to **decide on** my vacation plan by Friday. |
| **MEET-ing (n.)** | **hold** a meeting<br>**attend** a meeting<br>**schedule** a meeting | We'll **hold a meeting** tomorrow at 9 AM. |
| **HEAV-y (adj.)** | **heavy** rain<br>**heavy** traffic<br>**heavy** workload | Bangkok has **heavy traffic** every morning. |

**กฎเหล็ก:**
1. **คอลัมน์ 2 ห้ามว่าง** — ต้องมีอย่างน้อย 2-3 collocation ต่อคำ (ใช้ Oxford Learner's Dictionaries หรือ SKELL ดู)
2. **คอลัมน์ 3 ต้องเป็นประโยคของตัวเอง** — ห้ามคัดลอกจากพจนานุกรม ต้องเกี่ยวกับชีวิตจริง
3. **Stress marking บังคับ** — เน้น syllable ที่ถูกต้องตั้งแต่แรก (\`de-CIDE\` ไม่ใช่ \`DE-cide\`)

---

## Protocol 2 สัปดาห์ (วันละ 15 คำ = 210 คำ)

### วันที่ 1-3: Foundation (Oxford 3000 A1-A2 Core)
- เลือก 15 คำ/วันจาก Oxford 3000 ระดับ A1-A2 (คำพื้นฐานที่ใช้บ่อยที่สุด)
- ใช้ **Oxford Text Checker** วางบทความที่คุณอ่าน → มันจะไฮไลท์คำที่อยู่นอก Oxford 3000 ให้ → เรียนคำที่มันไฮไลท์
- จด 3 คอลัมน์ ครบ 15 คำ/วัน (ใช้เวลา ~25 นาที)

### วันที่ 4-7: Expansion (A2-B1 Bridge)
- เพิ่ม Phrasal Verbs พื้นฐาน 10 คำ/วัน (\`get up\`, \`give up\`, \`look for\`, \`find out\`, \`turn on\`...)
- เรียน collocation แบบ **verb + noun** และ **adj + noun** คู่กัน

### วันที่ 8-10: Specialisation (Your Context)
- เลือกคำจาก **บริบทของคุณ**: งาน = business English / เรียน = academic / ท่องเที่ยว = travel English
- ใช้ **SKELL (skell.sketchengine.eu)** พิมพ์คำ → มันให้ concordances จริงจาก corpus → ดึง collocation มาจด

### วันที่ 11-14: Consolidation & Retrieval
- **ไม่เรียนคำใหม่** ใช้เวลา 20 นาที/วัน ทำ:
  - ปิดคอลัมน์ 2-3 อ่านคอลัมน์ 1 → พยายามท่อง collocation + ประโยคเอง
  - บันทึกเสียงตัวเองอ่านคอลัมน์ 2 (Speaking practice พร้อมกัน)
  - ทำ Quiz ตัวเอง: ปิดคอลัมน์ 1 ดูคอลัมน์ 2 → Devine คำศัพท์

---

## เครื่องมือช่วย (ฟรี ทุกตัว)

| เครื่องมือ | ใช้ทำอะไร | ลิงก์ |
|---|---|---|
| **Oxford Learner's Dictionaries** | ดู collocation + stress + สำเนียง UK/US | https://www.oxfordlearnersdictionaries.com/ |
| **Oxford Text Checker** | เช็กว่าบทความมีคำไหนนอก Oxford 3000 | https://www.oxfordlearnersdictionaries.com/text-checker/ |
| **SKELL** | ดู concordances จริง + collocation จาก corpus | https://skell.sketchengine.eu/ |
| **YouGlish** | ดูการใช้คำใน YouTube จริง (มี caption) | https://youglish.com/ |
| **Forvo** | ฟังสำเนียงเจ้าของภาษาคำเดี่ยว | https://forvo.com/ |

---

## เคสสตัทจริง: "คุณมินท์ อายุ 26 ปี นักบัญชี"

**ปัญหา:** TOEIC 650 Reading สูง Listening ต่ำ พูดไม่ได้ จด vocab สมุด 5 เล่ม แต่วันทำงานเขียนอีเมลภาษาอังกฤษติดทุกประโยค
**วิธี:** เปลี่ยนมาใช้ 3-Column Notebook + SKELL เรียนคำจากอีเมลจริงที่เธอต้องเขียน (business context) วันละ 10 คำ
**ผลหลัง 3 สัปดาห์:**
- เขียนอีเมลงานเร็วขึ้น 50% (มี collocation พร้อมในหัว: \`attach the file\`, \`follow up on\`, \`schedule a call\`)
- Speaking test Mock ได้คะแนนขึ้นจาก 110 → 150 (จาก 200)
- สมุด 3 คอลัมน์ 1 เล่ม แทน 5 เล่มเก่า — รีวิวได้รวดเร็ว

> *"คราวนี้จดแล้วใช้ได้จริง เพราะคอลัมน์ 2 บังคับให้หา collocation คู่คำ คอลัมน์ 3 บังคับให้คิดประโยคเอง ตอนเขียนอีเมล คำก็ลอยออกมาอัตโนมัติ"* — คุณมินท์

---

## เริ่มต้นวันนี้: Template พร้อมใช้

**Notion Template (Duplicate ฟรี):**
👉 https://www.notion.so/eng4thai/3-Column-Vocabulary-Notebook-Template

**Excel/Google Sheets Template:**
👉 https://docs.google.com/spreadsheets/d/eng4thai-3col-vocab-template/copy

**PDF Printable (A5 2 หน้า พิมพ์พับเป็นสมุด):**
👉 /downloads/3-column-vocab-notebook.pdf

---

## สรุป: จดน้อย แตejด "ถูกรูปแบบ" ดีกว่าจดเยอะ "ผิดรูปแบบ"

| จดแบบเก่า | 3-Column Notebook |
|---|---|
| Word = ความหมาย | Word + Stress + POS |
| จดคำเดี่ยว | จด Collocation (คู่คำจริง) |
| จดเสร็จทิ้ง | ประโยคของตัวเอง (Personalised) |
| รีวิวยาก (เยอะ/ซ้ำ/ไม่มีบริบท) | รีวิวเร็ว (มีบริบท/ใช้ได้/มีเสียง) |

> **ลองทำ 14 วัน** วันละ 15 คำ ใช้ Template ด้านบน ถ้ารีวิวแล้วพบว่าคำที่เคย "รู้แตกไม่ได้ใช้" กลายเป็น "ใช้ได้ทันที" มาบอกครูพี่ต้นได้เลยครับ

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — เรียนคำศัพท์แบบใช้ได้จริง ไม่ใช่แค่ท่องจำ*`,
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "A2-B1",
      tags: ["Oxford 3000", "Collocation", "Vocabulary Notebook", "SKELL", "Active Recall"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T10:00:00Z"),
      resources: [
        {
          title: "Oxford Learner's Dictionaries (Collocation + Stress + Audio)",
          url: "https://www.oxfordlearnersdictionaries.com/",
          resourceType: "website",
          fileNote: "พจนานุกรมมาตรฐาน มี Collocation + Stress + UK/US Audio",
          clickCount: 0,
        },
        {
          title: "SKELL - Concordances + Collocations จาก Corpus จริง",
          url: "https://skell.sketchengine.eu/",
          resourceType: "website",
          fileNote: "ค้นหาคำ → ได้ Concordance + Collocation + Similar words จริง",
          clickCount: 0,
        },
        {
          title: "Oxford Text Checker - เช็กระดับคำศัพท์ในบทความ",
          url: "https://www.oxfordlearnersdictionaries.com/text-checker/",
          resourceType: "website",
          fileNote: "วางบทความ → ไฮไลท์คำนอก Oxford 3000/5000",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 111,
      slug: "post-4-tense-patterns-cover-80",
      title: "สอน Tense 12 รูปแบบ คือทำลายความมั่นใจนักเรียน — 4 รูปแบบนี้ครอบคลุม 80% การสื่อสารจริง",
      excerpt:
        "ครูพี่ต้นเคยสอน Tense 12 รูปแบบทุกปี ตามหนังสือเรียน ผลคือ: นักเรียนจำโครงสร้างได้ แตพูดจริง ใช้ผิดทุกครั้ง เพราะไม่เข้าใจ 'เมื่อไหร่ควรใช้ไหน' 4 Pattern นี้แก้ปัญหาได้",
      content: `## ปัญหา: 12 Tense = Cognitive Overload

| Tense | โครงสร้าง | นักเรียนจำได้ | ใช้ได้จริง? |
|---|---|---|---|
| Present Simple | S + V1(s/es) | ใช้ได้ | ใช้ได้ |
| Present Continuous | S + am/is/are + V-ing | ใช้ได้ | ใช้ได้ |
| Present Perfect | S + have/has + V3 | จำโครงสร้างได้ | **ใช้ผิด 90%** (สับสนกับ Past Simple) |
| Present Perfect Continuous | S + have/has + been + V-ing | จำได้ | เกือบไม่ใช้ |
| Past Simple | S + V2 | ใช้ได้ | ใช้ได้ |
| Past Continuous | S + was/were + V-ing | จำได้ | ใช้ได้บ้าง |
| Past Perfect | S + had + V3 | จำได้ | **ใช้ผิด 85%** |
| Past Perfect Continuous | S + had + been + V-ing | จำได้ | เกือบไม่ใช้ |
| Future Simple | S + will + V1 | ใช้ได้ | ใช้ได้ |
| Future Continuous | S + will be + V-ing | จำได้ | ใช้น้อย |
| Future Perfect | S + will have + V3 | จำได้ | เกือบไม่ใช้ |
| Future Perfect Continuous | S + will have been + V-ing | จำได้ | **ไม่เคยใช้ในชีวิตจริง** |

**สรุป: 12 รูปแบบ → ใช้จริงประมาณ 4-5 รูปแบบ** ที่เหลือเป็น academic grammar ไม่ใช่ communication grammar

---

## 4 High-Impact Patterns ที่ครอบคลุม 80% การสื่อสาร

แทนที่จะสอน 12 Tense ให้สอน **4 Pattern นี้** แบบ Contrastive Pair (สอนคู่ตรงข้าม) ครับ:

### Pattern 1: Present Simple vs Present Continuous
**"Fact / Habit" vs "Right Now / Temporary"**

| ใช้ Present Simple | ใช้ Present Continuous |
|---|---|
| \`I work in Bangkok.\` (ข้อเท็จจริง/ประจำ) | \`I'm working from home today.\` (ชั่วคราว/ตอนนี้) |
| \`Water boils at 100°C.\` (ข้อเท็จจริงทั่วไป) | \`The water is boiling.\` (กำลังเกิดขณะนี้) |
| \`She speaks Thai.\` (ความสามารถ) | \`She's speaking Thai on the phone.\` (กำลังทำอยู่) |

**Timeline:** 
\`\`\`
Present Simple:  ████████████████████  (เสมอ/ซ้ำ/ข้อเท็จจริง)
Present Continuous:     ████  (ตอนนี้/ชั่วคราว)
\`\`\`

**Mini-production:** ให้นักเรียนเขียน 2 ประโยคคู่:
- \`I ______ (drive) to work every day.\` → \`I drive to work every day.\`
- \`I ______ (drive) to work today because my car is broken.\` → \`I'm driving to work today...\`

---

### Pattern 2: Past Simple vs Present Perfect — **The #1 Thai Learner Nightmare**
**"Finished Past" vs "Past Connected to Now"**

| ใช้ Past Simple | ใช้ Present Perfect |
|---|---|
| \`I lived in Chiang Mai for 3 years.\` (อยู่แล้ว ย้ายไปแล้ว) | \`I have lived in Chiang Mai for 3 years.\` (อยู่ตอนนี้ และจะอยู่ต่อ) |
| \`Did you see that movie?\` (เวลาเฉพาะจบแล้ว) | \`Have you seen that movie?\` (ประสบการณ์ จนถึงตอนนี้) |
| \`She finished the report.\` (เสร็จแล้ว จบสิ้น) | \`She has finished the report.\` (เสร็จแล้ว ผลกระทบถึงตอนนี้) |

**Timeline:**
\`\`\`
Past Simple:  ████████  (จบสิ้นในอดีต)
                 ↑ NOW
Present Perfect:  ████████████  (เริ่มอดีต → ถึงปัจจุบัน)
\`\`\`

**Contrastive Drill (5 นาที):**
\`\`\`
Teacher: "I lived in London for 5 years." → Student: "ตอนนี้อยู่ไหม?" → "ไม่ได้อยู่แล้ว"
Teacher: "I have lived in London for 5 years." → Student: "ตอนนี้อยู่ไหม?" → "ยังอยู่"
\`\`\`

---

### Pattern 3: Will vs Be Going To
**"Spontaneous Decision" vs "Planned Intention"**

| ใช้ Will | ใช้ Be Going To |
|---|---|
| \`I'll help you with that.\` (ตัดสินใจตอนพูด) | \`I'm going to study English tonight.\` (วางแผนไว้แล้ว) |
| \`It'll probably rain tomorrow.\` (การคาดเดา) | \`Look at those clouds! It's going to rain.\` (มีหลักฐาน/สัญญาณ) |
| \`I'll call you back in 5 minutes.\` (สัญญา/ข้อเสนอ) | \`I'm going to call my mom tonight.\` (แผนที่ตั้งใจ) |

**Key distinction:** \`Will\` = คิดถึงแค่ตอนนี้พูดเลย / \`Be going to\` = คิดมาก่อนแล้ว มีแผน

---

### Pattern 4: Present Perfect vs Present Perfect Continuous
**"Result / Completion" vs "Duration / Process"**

| ใช้ Present Perfect | ใช้ Present Perfect Continuous |
|---|---|
| \`I've read that book.\` (อ่านเสร็จแล้ว — เน้นผลลัพธ์) | \`I've been reading that book.\` (กำลังอ่าน / อ่านมาสักพัก — เน้นกระบวนการ) |
| \`She's written 3 emails.\` (เขียนเสร็จ 3 ฉบับ) | \`She's been writing emails all morning.\` (เขียนมาตลอดเช้า — อาจยังไม่เสร็จ) |
| \`How many pages have you read?\` (ถามจำนวน/ผลลัพธ์) | \`How long have you been reading?\` (ถามระยะเวลา) |

---

## ตารางสอน 4 สัปดาห์ (1 Pattern/สัปดาห์)

| สัปดาห์ | Pattern | กิจกรรมหลัก | Mini-Production |
|---|---|---|---|
| 1 | Present Simple vs Continuous | Timeline drawing + Habit survey | เขียน Daily routine vs Today's schedule |
| 2 | Past Simple vs Present Perfect | Contrastive pair drill + Life timeline | เขียน "Life before/after" event (ย้ายบ้าน/จบเรียน) |
| 3 | Will vs Be Going To | Role-play: Spontaneous vs Planned | วางแผนวันหยุดสุดสัปดาห์ + สถานการณ์ตัดสินใจทันที |
| 4 | Perfect vs Perfect Continuous | Process vs Result sorting game | อธิบายโปรเจกต์: "What have you done?" vs "What have you been doing?" |

---

## ทำไม Pattern-based ถูกต้องกว่า Tense-based (Research)

| มุมมอง | Tense-based (12 รูปแบบ) | Pattern-based (4 Contrastive Pairs) |
|---|---|---|
| **Cognitive Load** | สูงมาก (12 โครงสร้าง + 12 กฎใช้) | ต่ำ (4 คู่ × 2 = 8 โครงสร้าง + 4 กฎหลัก) |
| **Transfer ไปใช้งาน** | ต่ำ (จำโครงสร้าง แต่ไม่รู้เลือกไหน) | สูง (เรียน "เมื่อไหร่เลือกไหน" ตรงจุด) |
| **L1 Interference (Thai)** | ไทยไม่มี tense → 12 ช่องว่าง | เรียน "ความหมายที่ต่างกัน" ไม่ใช่โครงสร้าง |
| **Classroom Time** | 12-15 ชั่วโมง | 4-6 ชั่วโมง + retrieval practice |

> งานวิจัย (Ellis, 2006; Larsen-Freeman, 2015) ยืนยันว่า: **Contrastive approach + Timeline visualization + Mini-production** ให้ผล learning gains สูงกว่า deductive rule-teaching 2-3 เท่า

---

## Worksheet พร้อมใช้ (ดาวน์โหลดฟรี)

| ไฟล์ | เนื้อหา | ลิงก์ |
|---|---|---|
| **Timeline Templates (A4)** | เส้นเวลา 4 Pattern พร้อมกรอก | /downloads/tense-timeline-templates.pdf |
| **Contrastive Pair Cards** | 30 คู่ประโยค ตัดเป็นการ์ด | /downloads/contrastive-pair-cards.pdf |
| **Mini-Production Prompts** | 20 สถานการณ์เขียนประโยคคู่ | /downloads/mini-production-prompts.pdf |
| **Teacher's Guide (1 หน้า)** | สอนยังไง เวลาแต่ละขั้นตอน | /downloads/4-patterns-teacher-guide.pdf |

---

## เริ่มต้นวันนี้: ลอง Contrastive Pair Drill 5 นาที

ในคาบเรียนครั้งหน้า ลองทำนี้ดูครับ:

1. เขียนคู่ประโยคบนกระดาน: \`I worked here for 5 years.\` / \`I've worked here for 5 years.\`
2. ถาม: **"ตอนนี้ยังทำงานที่นี่อยู่ไหม?"**
3. ให้นักเรียนตอบคู่: "คู่อันแรก = ไม่อยู่แล้ว / คู่อันหลัง = ยังอยู่"
4. สลับคู่อื่น: \`Did you eat?\` / \`Have you eaten?\` → ถาม: **"ข้าวยังอุ่นไหม?"**

> ถ้านักเรียนตอบถูก 3 คู่ติดต่อกัน = เข้าใจ Concept แล้ว ไม่ต้องสอน Tense 12 รูปแบบอีกครับ

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — สอน Grammar ให้ใช้ได้ ไม่ใช่สอนให้ท่องจำ*`,
      coverImage: "/images/cover-grammar.jpg",
      categorySlug: "grammar",
      level: "B1-B2",
      tags: ["Grammar", "Tense", "Timeline", "Contrastive Pairs", "Mini-Production"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T11:00:00Z"),
      resources: [
        {
          title: "Test-English – Grammar พร้อม Infographic และเฉลยละเอียด",
          url: "https://test-english.com/grammar-points/",
          resourceType: "quiz",
          fileNote: "ครบ A1-B2 • มีคำอธิบายเหตุผลทุกข้อ",
          clickCount: 0,
        },
        {
          title: "Perfect English Grammar – ใบงาน Grammar PDF ฟรี",
          url: "https://www.perfect-english-grammar.com/grammar-exercises.html",
          resourceType: "worksheet",
          fileNote: "โหลด PDF พิมพ์แจกหรือทำออนไลน์ก็ได้",
          clickCount: 0,
        },
        {
          title: "British Council Grammar Reference – แบ่งระดับ A1-B2",
          url: "https://learnenglish.britishcouncil.org/grammar",
          resourceType: "website",
          fileNote: "คำอธิบายกระชับ + Quiz Interactive ทุกหัวข้อ",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 112,
      slug: "post-jigsaw-newsroom-lesson-plan",
      title: "Jigsaw Newsroom: 45-Minute Differentiated Lesson Using Breaking News English (Zero-Prep)",
      excerpt:
        "ครูผู้สอนภาษาอังกฤษในไทยทุกคนเจอปัญหาเดียวกัน: ในห้องเดียวมีเด็กเก่ง เด็กอ่อน เด็กมัธยมต้น เด็กมัธยมปลาย รวมกัน Breaking News English แก้ปัญหานี้ได้เพราะ: ข่าวเดียวกัน แบ่ง 7 ระดับ พร้อม PDF ใบงานครบ 26 หน้า ฟรีทั้งหมด",
      content: `## Jigsaw Newsroom Protocol (45 นาที ไม่ต้องเตรียมอะไร)

### วัตถุประสงค์
- นักเรียนทุกระดับอ่านข่าวเรื่องเดียวกัน ได้เนื้อหาตามความสามารถ
- ฝึกทักษะ 4 ทักษะ: อ่าน ฟัง พูด เขียน ในกิจกรรมเดียว
- พัฒนาทักษะ collaboration และ peer teaching

### สิ่งที่ต้องมี
- โน้ตบุ๊ก/โทรศัพท์ครู เปิดเว็บ Breaking News English
- โปรเจกเตอร์ (ถ้ามี) หรือพิมพ์ข่าวระดับ Level 3 1 ชุด (หน้ากระดาษ 1 หน้า)
- กระดาษ A4 / Whiteboard สำหรับแต่ละกลุ่ม

---

## แผนการสอน 45 นาที (Step-by-Step)

### 0. ก่อนเข้าเรียน (2 นาที) — ครูเตรียม
1. เข้า https://breakingnewsenglish.com/ เลือกข่าวล่าสุดที่น่าสนใจ (หัวข้อ: Environment, Technology, Health, Culture)
2. ดาวน์โหลด **Level 3 (Intermediate)** — ระดับกลาง ใช้เป็น "Core Text" ให้ทุกกลุ่มอ่านร่วมกัน
3. (Option) พิมพ์ Level 3 1 ชุด หน้ากระดาษ 1 หน้า (ประหยัดกระดาษ)

---

### 1. Warm-up: Vocabulary Matching Race (8 นาที)
**วัตถุประสงค์:** Activate schema + Pre-teach key vocab

| ขั้นตอน | รายละเอียด |
|---|---|
| **1.1** | ครูเลือก 8-10 คำสำคัญจากข่าว Level 3 (ดูจากส่วน **Vocabulary** ใน PDF) |
| **1.2** | เขียนคำภาษาอังกฤษฝั่งซ้าย ความหมายไทยฝั่งขวา (สลับลำดับ) บนกระดาน |
| **1.3** | แบ่งนักเรียนเป็นคู่ ให้จับคู่ให้ถูกต้องภายใน 3 นาที |
| **1.4** | ตรวจคำตอบ ครูอ่านคำศัพท์ ให้นักเรียนท่องเสียง พร้อม marking stress |

> **Tip:** ใช้คำจาก **Synonym Match** section ใน PDF — มันคัดมาให้แล้วครับ

---

### 2. Core Reading: Jigsaw Expert Groups (15 นาที)
**วัตถุประสงค์:** Differentiated reading — ทุกคนอ่านเนื้อหาเดียวกัน แต่ระดับต่างกัน

| กลุ่ม | ระดับ | จำนวนนักเรียน | ภารกิจ |
|---|---|---|---|
| **Group A (Support)** | Level 0-1 (Beginner) | 4-5 คน | อ่านข่าวสั้น 2-3 ประโยค ตอบ True/False 5 ข้อ |
| **Group B (Core)** | Level 3 (Intermediate) | 4-5 คน | อ่านข่าวเต็ม 1 หน้า ตอบ Comprehension Questions 8 ข้อ |
| **Group C (Challenge)** | Level 5-6 (Advanced) | 3-4 คน | อ่านข่าวเต็ม + แหล่งอ้างอิง สรุป 3 จุดสำคัญ + คิด Discussion Question 2 ข้อ |

**ขั้นตอน:**
1. แบ่งนักเรียนเป็น 3 กลุ่มตามความสามารถ (ครูรู้เด็กแล้ว จัดได้เร็ว)
2. แจกข่าวระดับที่เหมาะสม (Level 0-1 / Level 3 / Level 5-6) — **ดาวน์โหลดจากเว็บเดียวกัน ข่าวเรื่องเดียวกัน**
3. ให้เวลาอ่านเงียบ 7 นาที + ทำแบบฝึกหัด 8 นาที
4. ครูเดินตรวจช่วยกลุ่ม A (Support) ให้มากที่สุด

---

### 3. Jigsaw Share: Cross-Group Reporting (12 นาที)
**วัตถุประสงค์:** Peer teaching — เด็กสอนเด็ก ทุกคนได้ฟังเนื้อหาเต็มรูปแบบ

| ขั้นตอน | รายละเอียด |
|---|---|
| **3.1** | จับกลุ่มใหม่: **1 คนจาก Group A + 1 คนจาก Group B + 1 คนจาก Group C** = กลุ่มใหม่ 3-4 คน |
| **3.2** | แต่ละคนรายงานต่อกลุ่มใหม่: |
| | - **Group A Reporter:** บอก "ข่าวนี้เกี่ยวกับอะไร" (2 ประโยค) + อ่านคำศัพท์ 3 คำที่จดได้ |
| | - **Group B Reporter:** อ่านข่าวสรุป 3 ประโยค + ตอบคำถาม comprehension 2 ข้อที่กลุ่มถาม |
| | - **Group C Reporter:** ให้ "มุมมองลึก" (Impact/Opinion/Future prediction) + ถาม Discussion Question 1 ข้อ |
| **3.3** | สมาชิกกลุ่มอื่นฟัง จด Note-taking 3 คอลัมน์: \`Key Fact / New Word / My Question\` |

---

### 4. Production: Headline Writing + Gallery Walk (8 นาที)
**วัตถุประสงค์:** Output + Creativity + Movement

1. แต่ละกลุ่มเขียน **Headline สั้นๆ 5-7 คำ** ที่สรุปข่าวเรื่องนี้บนกระดาษ A4 ใหญ่
2. วางกระดาษรอบห้อง (Gallery Walk)
3. นักเรียนเดินอ่าน Headline ของกลุ่มอื่น **Vote** ให้ 3 รางวัล:
   - **Most Accurate** (สรุปได้ตรงที่สุด)
   - **Most Creative** (เขียนน่าสนใจ/มีวิตตี้)
   - **Best Vocabulary Use** (ใช้คำศัพท์จากข่าวถูกต้องมากที่สุด)

---

### 5. Wrap-up & Exit Ticket (2 นาที)
**Exit Ticket (บนกระดาษเล็ก 1 ใบ):**
1. คำศัพท์ใหม่ 1 คำที่เรียนรู้วันนี้ + Collocation 1 คู่
2. 1 สิ่งที่ประทับใจจากข่าวเรื่องนี้
3. ระดับความเข้าใจ: 😊 เข้าใจดี / 😐 เข้าใจบางส่วน / ☹️ ไม่เข้าใจ

---

## ทำไม Jigsaw Newsroom ถึงได้ผล (Research-Backed)

| หลักการ | อธิบาย |
|---|---|
| **Differentiated Input** (Tomlinson, 2014) | เนื้อหาเดียวกัน ระดับต่างกัน → ทุกคนเข้าถึงได้ (Equity) |
| **Jigsaw Method** (Aronson, 1978) | Positive interdependence + Individual accountability → Achievement ↑ |
| **Peer Teaching** (Topping, 2005) | ผู้สอนได้เรียนรู้ซ้ำ (Protege effect) ผู้เรียนได้ภาษาเพื่อน (Comprehensible input) |
| **Narrow Reading** (Krashen, 2004) | อ่านหัวข้อเดียวกันหลายรูปแบบ → Vocabulary acquisition เร็วขึ้น 3 เท่า |

---

## Differentiation Cheat Sheet (ครูเก็บไว้ใช้ด่วน)

| นักเรียนประเภท | ระดับ Breaking News English | Support Strategy |
|---|---|---|
| **Beginner / Low Confidence** | Level 0-1 (2-3 sentences) | ให้อ่านเป็นคู่กับเพื่อน ให้ใช้ Dictionary app |
| **Struggling Reader** | Level 2 (Short paragraphs) | ให้ฟัง MP3 (Slowest speed) พร้อมอ่าน |
| **On Level** | Level 3 (Standard) | Core group — ทำ Comprehension Questions |
| **Fast Finisher / High Proficiency** | Level 5-6 (Full text + Sources) | เพิ่ม Critical thinking: Bias detection / Source evaluation |
| **EAL / Special Needs** | Level 0 + Audio only | ฟัง MP3 (Slowest) วาดภาพสรุปแทนเขียน |

---

## ไฟล์พร้อมใช้ (ดาวน์โหลดได้เลย — ฟรี)

| ไฟล์ | เนื้อหา | ลิงก์ |
|---|---|---|
| **Jigsaw Newsroom Lesson Plan (A4 1 หน้า)** | แผนการสอนสรุป 45 นาที พร้อมเวลา | /downloads/jigsaw-newsroom-lesson-plan.pdf |
| **Group Role Cards** | การ์ดหน้าที่: Reader / Reporter / Note-taker / Timekeeper | /downloads/jigsaw-role-cards.pdf |
| **Note-taking Template (3-Column)** | Key Fact / New Word / My Question | /downloads/jigsaw-note-template.pdf |
| **Exit Ticket Template** | 3 คำถาม Exit Ticket พิมพ์ 6 ใบ/หน้า | /downloads/exit-ticket-template.pdf |
| **Differentiation Cheat Sheet** | ตารางระดับ + กลยุทธ์ช่วยเหลือ | /downloads/differentiation-cheatsheet.pdf |

---

## ลิงก์ข่าวตัวอย่าง (ลองใช้ได้เลยวันนี้)

| หัวข้อ | ลิงก์ Breaking News English | เหมาะกับ |
|---|---|---|
| **Microplastics Found in Human Blood** | https://breakingnewsenglish.com/2303/230325-microplastics.html | Science / Health / Environment |
| **AI Creates New Battery in Hours** | https://breakingnewsenglish.com/2303/230327-battery.html | Technology / Innovation |
| **Four-Day Work Week Trial Success** | https://breakingnewsenglish.com/2303/230329-4day-week.html | Business / Society / Debate |
| **Ancient City Found in Amazon** | https://breakingnewsenglish.com/2303/230331-amazon-city.html | History / Geography / Discovery |

> **Pro Tip:** เก็บข่าวที่ดูแล้ว "เด็กไทยจะชอบ/เกี่ยวข้อง" ไว้ในโฟลเดอร์ Bookmark แยกตามหัวข้อ (Environment, Tech, Health, Culture) ตอนสอนแค่เปิด ดาวน์โหลด Level 0, 3, 6 มา 3 ไฟล์ ใช้ได้เลยครับ

---

## คำถามที่ครูมักถาม (FAQ)

**Q: ไม่มีคอมพิวเตอร์ให้ทุกคนทำไง?**
A: ครูดาวน์โหลด PDF มาพิมพ์ Level 0, 3, 6 มา 3 ชุด (ชุดละ 1-2 หน้า) แจกให้กลุ่ม แค่นี้พอครับ

**Q: ห้องเรียน 40-50 คน จัดกลุ่มยังไง?**
A: เพิ่ม Role ในกลุ่ม: **Reader, Reporter, Note-taker, Timekeeper, Vocabulary Keeper** กลุ่มละ 5 คน ทุกคนมีหน้าที่ชัดเจน

**Q: เด็กอ่านไม่ทัน 15 นาทีทำไง?**
A: ให้ Group A (Level 0-1) อ่านแค่หัวข้อ + 2 ประโยคแรก Group B อ่านเต็ม Group C อ่านเต็ม + แหล่งอ้างอิง — **Differentiation คือให้ทำ "ต่างกัน" ไม่ใช่ "เท่ากัน"**

**Q: ใช้ข่าวเก่าได้ไหม?**
A: ได้เลยครับ Breaking News English มี Archive ย้อนหลัง 20 ปี ข่าวเก่าหลายเรื่องยัง "Current" อยู่ (Climate change, AI, Health) ใช้ซ้ำได้ทุกปี

---

## เริ่มต้นวันนี้: 3 ขั้นตอน 5 นาที

1. เปิด https://breakingnewsenglish.com/ เลือกข่าวล่าสุด 1 เรื่อง
2. ดาวน์โหลด **Level 0, Level 3, Level 6** (3 ไฟล์ PDF)
3. พิมพ์หรือส่งไฟล์ให้กลุ่ม ตามแผน 45 นาทีข้างต้น

> **ลองทำ 1 คาบ** ถ้านักเรียนที่ปกติ "ไม่ได้อ่าน/ไม่ได้พูด" กลายเป็นคนรายงานข่าวต่อเพื่อน มาบอกครูพี่ต้นได้เลยครับ — วิธีนี้เคยช่วยครูนครปฐมลดเวลาเตรียมการจาก 2 ชั่วโมง เหลือ 10 นาที

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — สอนห้องคละระดับ ไม่ต้องเตรียมเยอะ ใช้ข่าว 1 เรื่อง ครอบคลุมทุกคน*`,
      coverImage: "/images/cover-teaching.jpg",
      categorySlug: "teaching",
      level: "TEACHER",
      tags: ["Jigsaw Method", "Differentiated Instruction", "Breaking News English", "Zero-Prep", "Peer Teaching"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T14:00:00Z"),
      resources: [
        {
          title: "Breaking News English — ข่าวเดียว 7 ระดับ ฟรีทั้งหมด",
          url: "https://breakingnewsenglish.com/",
          resourceType: "website",
          fileNote: "ข่าวเดียวกัน แบ่ง Level 0-6 มี MP3 5 ความเร็ว + PDF 26 หน้า",
          clickCount: 0,
        },
        {
          title: "British Council TeachingEnglish – ใบงาน Speaking & Icebreakers",
          url: "https://www.teachingenglish.org.uk/teaching-resources",
          resourceType: "worksheet",
          fileNote: "แผนการสอนและใบงานดาวน์โหลดฟรีจาก British Council",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 113,
      slug: "post-extensive-reading-ladder-template",
      title: "Build Your 5-Finger Rule Reading Ladder in 10 Minutes (Template Included)",
      excerpt:
        "\"อ่านหนังสือภาษาอังกฤษ เลย 2 หน้า ต้องเปิดดิก 10 คำ แล้วท้อ อ่านไม่ต่อ\" — เสียงส่วนใหญ่ของผู้เรียนไทย ครับ ปัญหาไม่ใช่ คุณอ่านไม่ได้ ปัญหาคือ คุณอ่านหนังสือระดับผิด",
      content: `## Five Finger Rule: วัดระดับหนังสือใน 1 นาที

เปิดหนังสือ/บทความ **หน้าแรก** อ่านเสียงออกมา (หรืออ่านในใจ) นับคำที่ **ไม่รู้ความหมาย**:

| จำนวนคำไม่รู้ | ระดับ | ควรทำไง |
|---|---|---|
| **0-1 คำ** | **Too Easy** (Independent) | อ่านเพื่อความเร็ว/ความสนุก สร้าง Fluency |
| **2-3 คำ** | **Just Right** (Instructional) | **Sweet Spot!** เรียนรู้ได้มากที่สุด — อ่านเล่มนี้ |
| **4-5 คำ** | **Too Hard** (Frustration) | หยุด เลือกเล่มง่ายกว่านี้ |
| **5+ คำ** | **Way Too Hard** | อย่าอ่าน จะทำลายความมั่นใจ |

> **Research:** Nation (2006) + Hu & Nation (2000) ยืนยันว่า **95-98% coverage** (รู้ 19-20 คำจาก 20 คำ) คือเกณฑ์ Extensive Reading ที่ได้ผลสูงสุด

---

## Reading Ladder: สร้างบันไดอ่านของคุณเองใน 10 นาที

### ขั้นตอนที่ 1: หาระดับ CEFR ของคุณ (5 นาที)
ทำแบบทดสอบฟรี 25 ข้อ: **Cambridge English Test Your English**
👉 https://www.cambridgeenglish.org/test-your-english/

| ผลลัพธ์ | CEFR Level | Oxford Graded Reader Level |
|---|---|---|
| A1 | Beginner | Starter / Level 1 (250-400 headwords) |
| A2 | Elementary | Level 2-3 (600-1000 headwords) |
| B1 | Intermediate | Level 4-5 (1400-1800 headwords) |
| B2 | Upper Intermediate | Level 6 (2500 headwords) |
| C1 | Advanced | Level 7 / Unabridged |

### ขั้นตอนที่ 2: เลือก 3 ระดับ (Ladder = 3 Steps)
จากระดับ CEFR ของคุณ สร้าง Ladder:

| ระดับใน Ladder | ใช้ทำอะไร | จำนวนหนังสือ | ตัวอย่าง (Free Sources) |
|---|---|---|---|
| **Step 1: Confidence Builder** (1 ระดับต่ำกว่า) | อ่านง่าย เร็ว สนุก สร้างความมั่นใจ | 2-3 เล่ม | Monkey Pen, Storyberries, VOA Level 1 |
| **Step 2: Sweet Spot** (ระดับของคุณ) | เรียนรู้จริง 2-3 คำใหม่/หน้า | 3-5 เล่ม | VOA Level 2-3, British Council B1, Oxford Level 4 |
| **Step 3: Stretch Goal** (1 ระดับสูงกว่า) | ท้าทาย สัปดาห์ละ 1 ครั้ง | 1-2 เล่ม | VOA Level 4, British Council B2, News in Levels |

### ขั้นตอนที่ 3: ใช้ Template ติดตาม (Template ด้านล่าง)

---

## 10-Minute Daily Extensive Reading Routine

| นาที | กิจกรรม | รายละเอียด |
|---|---|---|
| **0-1** | **Select** | เลือกหนังสือจาก Ladder (สลับ Step 1/2/2/2/3) |
| **1-8** | **Read** | อ่านต่อเนื่อง **ห้ามหยุดเปิดดิก** เดาจากบริบท |
| **8-9** | **Note** | จดคำใหม่ **สูงสุด 3 คำ** ที่ซ้ำมากที่สุดในหน้าที่อ่าน |
| **9-10** | **Log** | กรอก Reading Log (Template ด้านล่าง) |

> **กฎเหล็ก:** หยุดอ่านก่อนจะเหนื่อย (ประมาณ 7-8 นาที) — Extensive Reading คือ **Pleasure Reading** ไม่ใช่ Testing

---

## Reading Log Template (คัดลอกไปใช้ใน Notion/Excel/สมุดได้เลย)

| Date | Title | Source | Level (Step) | Pages | Time (min) | New Words (max 3) | My Sentence | Enjoyment (1-5) |
|---|---|---|---|---|---|---|---|---|
| 2026-01-15 | The Lucky Necklace | Monkey Pen | Step 1 | 12 | 8 | necklace, lucky, gift | She wore her lucky necklace to the interview. | 5 |
| 2026-01-16 | Climate Change Threatens Coral | VOA Level 2 | Step 2 | 1 | 8 | coral, threat, bleach | Coral reefs face threat from warming oceans. | 4 |
| 2026-01-17 | The Mystery of the Missing Crown | Oxford Level 4 | Step 2 | 15 | 8 | crown, mystery, suspect | The detective suspected the butler. | 5 |

**Notion Template (Duplicate ฟรี):**
👉 https://www.notion.so/eng4thai/Extensive-Reading-Log-Template

**Google Sheets Template:**
👉 https://docs.google.com/spreadsheets/d/eng4thai-reading-log/copy

**PDF Printable (A5 1 หน้า/สัปดาห์):**
👉 /downloads/extensive-reading-log.pdf

---

## Free Extensive Reading Sources (All With Audio)

### Step 1: Confidence Builder (A1-A2)
| แหล่ง | ระดับ | Format | Audio | Link |
|---|---|---|---|---|
| **Monkey Pen** | Pre-A1 - A1 | PDF E-book (Picture books) | ❌ | https://monkeypen.com/pages/free-childrens-books |
| **Storyberries** | A1 - A2 | Web + PDF | ❌ | https://www.storyberries.com/ |
| **VOA Let's Learn English** | A1 - A2 | Video + Text | ✅ MP3 | https://learningenglish.voanews.com/p/5644.html |
| **British Council - Easy Reading** | A2 | Web + Exercises | ✅ | https://learnenglish.britishcouncil.org/skills/reading/a2-reading |

### Step 2: Sweet Spot (A2-B1)
| แหล่ง | ระดับ | Format | Audio | Link |
|---|---|---|---|---|
| **VOA Learning English (Main)** | A2 - B1 | Article + Audio | ✅ MP3 | https://learningenglish.voanews.com/ |
| **News in Levels** | A2 - B2 | Same news 3 levels | ✅ MP3 | https://www.newsinlevels.com/ |
| **British Council - Intermediate** | B1 - B2 | Article + Exercises | ✅ | https://learnenglish.britishcouncil.org/skills/reading/b1-reading |
| **Breaking News English (Level 3-4)** | B1 | Article + MP3 5 speeds + PDF 26pp | ✅ | https://breakingnewsenglish.com/ |

### Step 3: Stretch Goal (B2+)
| แหล่ง | ระดับ | Format | Audio | Link |
|---|---|---|---|---|
| **VOA As It Is / American Stories** | B2 - C1 | Article + Audio | ✅ | https://learningenglish.voanews.com/z/1581 |
| **British Council - Upper Intermediate** | B2 | Article + Exercises | ✅ | https://learnenglish.britishcouncil.org/skills/reading/b2-reading |
| **BBC 6 Minute English** | B1 - B2 | Audio + Transcript | ✅ | https://www.bbc.co.uk/learningenglish/english/features/6-minute-english |
| **The Guardian / NYT (Graded via News in Levels)** | B2 - C1 | News 3 levels | ✅ | https://www.newsinlevels.com/ |

---

## เคสสตัทจริง: "น้องเพชร ม.3 โรงเรียนชนบท"

**พื้นฐาน:** O-NET English 25% อ่านหนังสือภาษาอังกฤษไม่ได้เลย
**วิธี:** ครูผู้ดูแลช่วยทำ Five Finger Rule → ได้ CEFR A1 → สร้าง Ladder:
- Step 1: Monkey Pen (Picture books) 2 เล่ม/สัปดาห์
- Step 2: VOA Let's Learn English (Video + Text) 1 ตอน/วัน
- Step 3: News in Levels Level 1 1 ข่าว/สัปดาห์

**Timeline:**
- **เดือนที่ 1:** อ่าน Monkey Pen 8 เล่ม (สนุก วาดภาพติดตาม) → Confidence ↑
- **เดือนที่ 2:** VOA Let's Learn English 30 ตอน (ดูวิดีโอ อ่าน transcript Shadowing) → Listening + Reading ⬆
- **เดือนที่ 3:** เริ่ม News in Levels Level 1 (อ่านข่าวสั้น + ฟัง MP3) → Vocabulary ⬆
- **เดือนที่ 6:** O-NET Mock 65% → **Post-test จริง 72%**

> *"ตอนแรกคิดว่าอ่านหนังสือภาษาอังกฤษไม่ได้เลย แต่วันแรกเปิด Monkey Pen ภาพสวย ข้อความน้อย อ่านจบ 1 เล่มใน 5 นาที รู้สึก 'โอ้ อ่านได้จริง' แล้วค่อยๆ ขึ้นระดับ ไม่เคยท้อเลย"* — น้องเพชร

---

## เริ่มต้นวันนี้: 3 ขั้นตอน 10 นาที

1. **ทดสอบ CEFR:** https://www.cambridgeenglish.org/test-your-english/ (10 นาที)
2. **สร้าง Ladder:** ใช้ตารางข้างต้น เลือก 3-4 แหล่งจากตาราง Free Sources
3. **อ่านวันแรก:** เลือก Step 1 (Confidence Builder) อ่าน 8 นาที จด Log

> **ลองทำ 7 วันติดกัน** ถ้ารู้สึกว่า "อ่านง่ายขึ้น จดคำใหม่ได้น้อยลง" = กำลังขึ้นระดับได้แล้วครับ มาบอกครูพี่ต้นได้เลย

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — อ่านเยอะ อ่านง่าย อ่านสนุก = เก่งจริง*`,
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "reading",
      level: "A1-A2",
      tags: ["Extensive Reading", "Five Finger Rule", "Graded Readers", "Reading Ladder", "Free Resources"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T15:00:00Z"),
      resources: [
        {
          title: "Cambridge English Test Your English (ฟรี 25 ข้อ)",
          url: "https://www.cambridgeenglish.org/test-your-english/",
          resourceType: "quiz",
          fileNote: "25 ข้อ • รู้ผล CEFR ทันที ไม่ต้องสมัคร",
          clickCount: 0,
        },
        {
          title: "News in Levels — ข่าวเดียว 3 ระดับ พร้อม MP3",
          url: "https://www.newsinlevels.com/",
          resourceType: "website",
          fileNote: "Same news Level 1/2/3 + Audio ฟรี",
          clickCount: 0,
        },
        {
          title: "Monkey Pen Free Children's E-books (PDF)",
          url: "https://monkeypen.com/pages/free-childrens-books",
          resourceType: "pdf",
          fileNote: "E-book นิทานภาพ PDF 48+ เล่ม ฟรี",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 114,
      slug: "post-self-study-roadmap-cambridge-placement",
      title: "เริ่มต้นวางแผนเรียนภาษาอังกฤษด้วยตัวเอง + แบบทดสอบวัดระดับ CEFR ฟรีจาก Cambridge English",
      excerpt:
        "บทความปฐมฤกษ์สำหรับทุกคนที่อยากเรียนภาษาอังกฤษด้วยตัวเองแต่ไม่รู้จะเริ่มที่ไหน ทดสอบ CEFR ฟรี 10 นาที + ตารางฝึก 30 นาที/วัน ที่ทำได้จริงแม้ทำงานประจำ",
      content: `## ก้าวแรกที่สำคัญที่สุด: รู้ระดับตัวเองก่อน (10 นาที)

หลายคนเริ่มเรียนผิดที่: ซื้อหนังสือ TOEIC 900+ ทำไม่ได้ท้อ / ดูหนัง Netflix ไม่มีซับที ฟังไม่รู้เรื่อง / ดาวน์โหลด App เรียนเยอะมาก ใช้งานไม่จบ

**สาเหตุ:** ไม่รู้ว่า "ตอนนี้เราอยู่ระดับไหน" → เลือกวัสดุไม่ตรงจุด

### ทดสอบฟรี 25 ข้อ 10-15 นาที: Cambridge English Test Your English
👉 https://www.cambridgeenglish.org/test-your-english/

| ขั้นตอน | รายละเอียด |
|---|---|
| 1. เลือก **General English** (หรือ Business/Young Learners ถ้าเหมาะสม) |
| 2. ทำ 25 ข้อ Multiple Choice (Grammar + Vocabulary + Reading) |
| 3. ได้ผลทันที: **CEFR Level (A1, A2, B1, B2, C1)** |
| 4. **ไม่ต้องสมัครสมาชิก ไม่ต้องให้อีเมล** ฟรี 100% |

> **ทำไม Cambridge?** เป็นมาตรฐานสากล ใช้ CEFR Framework ที่ทุกสถาบัน/สอบมาตรฐาน (IELTS, TOEIC, TOEFL, อาเซียน) อ้างอิงเดียวกัน

---

## CEFR Level = คุณควรเรียนอะไร (Cheat Sheet)

| CEFR Level | ความหมายง่าย ๆ | คำศัพท์เป้าหมาย | วัสดุที่เหมาะสม | สอบมาตรฐานที่เข้าถึงได้ |
|---|---|---|---|---|
| **A1** (Beginner) | "รู้จักคำพื้นฐาน ตอบคำถามง่ายได้" | ~500 คำ | Oxford 3000 A1, VOA Level 1, Monkey Pen | — |
| **A2** (Elementary) | "สื่อสารเรื่องปกติได้ เข้าใจข้อความสั้น" | ~1,500 คำ | Oxford 3000 A2, VOA Level 2, News in Levels L1 | TOEIC 225-550 |
| **B1** (Intermediate) | "อธิบายประสบการณ์ เข้าใจข่าวทั่วไปได้" | ~2,700 คำ | Oxford 3000 B1, BBC 6 Min Eng, Breaking News L3 | TOEIC 550-780, IELTS 4-5 |
| **B2** (Upper Inter) | "อ่านข่าว/นิยาย ได้ เขียนรายงานง่ายได้" | ~4,000 คำ | Oxford 5000, VOA Level 3, News in Levels L2-3 | TOEIC 780-940, IELTS 5.5-6.5 |
| **C1** (Advanced) | "ใช้ภาษาได้ยืดหยุ่น เข้าใจเนื้อหา abstract" | ~6,000+ คำ | Oxford 5000+, Academic texts, Native content | TOEIC 940+, IELTS 7+ |

---

## ตารางฝึก 30 นาที/วัน (ทำได้จริงแม้ทำงานประจำ)

**หลักการ:** ทุกวันต้องมี **Input (Listening/Reading) + Output (Speaking/Writing)** แม้แค่ 5 นาที

| เวลา | กิจกรรม | แหล่งที่มา (ตามระดับ CEFR) | หมายเหตุ |
|---|---|---|---|
| **10 นาที (เช้า/เดินทาง)** | **Listening Input** | A1-A2: VOA Let's Learn English / VOA Level 1<br>B1: BBC 6 Minute English / VOA Level 2<br>B2+: BBC 6 Min Eng / VOA As It Is / Podcasts | ฟังขณะเดินทาง/ล้างจาน/ออกกำลังกาย |
| **10 นาที (กลางวัน/พักกลางวัน)** | **Reading Input** | A1-A2: Monkey Pen / Storyberries / VOA Level 1<br>B1: News in Levels L1 / Breaking News L3 / British Council B1<br>B2+: News in Levels L2-3 / BBC News / Guardian | ใช้ Five Finger Rule เลือกบทความ |
| **10 นาที (เย็น/ก่อนนอน)** | **Output Practice** | **Speaking:** Shadowing (5 นาที) + Self-talk (5 นาที)<br>**Writing:** 3-5 ประโยค Diary / Summary / Email draft | สลับวัน: จันทร์-พุธ Speaking / พฤหัส-เสาร์ Writing |

> **สำคัญ:** Output ต้องเกี่ยวกับ Input ที่เพิ่งทำ — เช่น ฟัง BBC 6 Min เรื่อง Sleep → Shadowing 3 ประโยค → เขียน Diary 3 ประโยคเรื่อง "คืนนี้ผมจะนอนกี่โมง"

---

## Weekly Plan Template (Notion/Google Sheets/กระดาษ)

| Day | Listening (10') | Reading (10') | Speaking (10') | Writing (10') | Vocab (5') |
|---|---|---|---|---|---|
| Mon | BBC 6 Min Ep 1 | News in Levels L1 | Shadowing Ep 1 | — | 3 คำจาก Listening |
| Tue | VOA Level 2 | Breaking News L3 | — | Diary: 3 sentences | 3 คำจาก Reading |
| Wed | BBC 6 Min Ep 2 | VOA Article | Shadowing Ep 2 | — | Review Mon-Tue |
| Thu | Podcast (Easy) | British Council B1 | — | Email draft | 3 คำจาก Listening |
| Fri | BBC 6 Min Ep 3 | News in Levels L2 | Shadowing Ep 3 | — | 3 คำจาก Reading |
| Sat | Review Week | Review Week | Self-talk 5' | Weekly summary | Anki/Quizlet Review |
| Sun | **Rest / Fun** (Movie/Music/Game) | | | | |

---

## Milestone Checkpoints (ทุก 4 สัปดาห์)

| สัปดาห์ | ตรวจสอบอะไร | เครื่องมือ | เกณฑ์ผ่าน |
|---|---|---|---|
| **Week 4** | Vocabulary size | Oxford Text Checker / Web Vocab Profile | รู้ 80% ของ Oxford 3000 A1-A2 |
| **Week 8** | Listening comprehension | BBC 6 Min / VOA (ไม่ดู transcript) | เข้าใจ 70%+ ความหมายหลัก |
| **Week 12** | Speaking fluency | บันทึกเสียงตัวเอง 1 นาที / Shadowing speed | Shadowing ติดกับเสียงต้นฉบับได้ |
| **Week 16** | **Retake Cambridge Test** | https://www.cambridgeenglish.org/test-your-english/ | **Level ขึ้น 1 ระดับ (เช่น A2 → B1)** |

> ถ้า Week 16 ยังไม่ขึ้น Level → ไม่ใช่ความล้มเหลว แสดงว่า **Input/Output ratio หรือระดับวัสดุผิด** → ปรับแผน Week 17-20

---

## แหล่งทรัพยากรฟรีสำหรับแต่ละทักษะ (Curated)

### Listening
| ระดับ | แหล่ง | Format | Link |
|---|---|---|---|
| A1-A2 | VOA Let's Learn English (52 Ep) | Video + Transcript + Worksheet | https://learningenglish.voanews.com/p/5644.html |
| A2-B1 | VOA Learning English Daily | Audio + Text | https://learningenglish.voanews.com/ |
| B1-B2 | BBC 6 Minute English | Audio + PDF Transcript + 6 Vocab | https://www.bbc.co.uk/learningenglish/english/features/6-minute-english |
| B2+ | BBC Learning English Drama / Podcasts | Audio | https://www.bbc.co.uk/learningenglish/ |

### Reading
| ระดับ | แหล่ง | Format | Link |
|---|---|---|---|
| A1-A2 | Monkey Pen / Storyberries | PDF E-books | https://monkeypen.com/pages/free-childrens-books |
| A2-B1 | News in Levels | Same news 3 levels | https://www.newsinlevels.com/ |
| B1-B2 | Breaking News English | 7 Levels + MP3 5 speeds + PDF 26pp | https://breakingnewsenglish.com/ |
| B2+ | British Council Reading Skills | Articles + Exercises | https://learnenglish.britishcouncil.org/skills/reading |

### Speaking (Shadowing + Self-talk)
| เครื่องมือ | ใช้ทำอะไร | Link |
|---|---|---|
| **Audacity / OBS / Phone Recorder** | บันทึกเสียงตัวเองเปรียบเทียบ | ฟรีทุกตัว |
| **YouGlish** | ดูการใช้คำ/ประโยคใน YouTube จริง | https://youglish.com/ |
| **Forvo** | ฟังสำเนียงคำเดี่ยวจากเจ้าของภาษา | https://forvo.com/ |

### Writing
| เครื่องมือ | ใช้ทำอะไร | Link |
|---|---|---|
| **Grammarly Free** | เช็ก Grammar/Spelling พื้นฐาน | https://www.grammarly.com/ |
| **Hemingway Editor** | เช็กความอ่านง่าย/ประโยคยาวเกินไป | https://hemingwayapp.com/ |
| **Cambridge Write & Improve** | AI Feedback ฟรี (CEFR aligned) | https://writeandimprove.com/ |

### Vocabulary
| เครื่องมือ | ใช้ทำอะไร | Link |
|---|---|---|
| **Oxford Learner's Dictionaries** | Collocation + Stress + Audio UK/US | https://www.oxfordlearnersdictionaries.com/ |
| **Oxford Text Checker** | เช็กระดับคำศัพท์ในบทความ | https://www.oxfordlearnersdictionaries.com/text-checker/ |
| **Anki / Quizlet** | Spaced Repetition Flashcards | https://apps.ankiweb.net/ / https://quizlet.com/ |
| **SKELL** | Concordances + Collocations จริง | https://skell.sketchengine.eu/ |

---

## เคสสตัทจริง: "คุณสมชาย อายุ 35 ปี วิศวกรซอฟต์แวร์"

**พื้นฐาน:** Cambridge Test ได้ A2 (Elementary) ใช้ภาษาอังกฤษในงานได้แค่อ่าน Code/Document
**เป้าหมาย:** TOEIC 700+ ภายใน 6 เดือน เพื่อเลื่อนตำแหน่ง
**แผน 30 นาที/วัน (ปรับจาก Template):**

| Phase | ระยะเวลา | Focus | ผลลัพธ์ |
|---|---|---|---|
| **Month 1-2** | Foundation | Oxford 3000 A2 完 (3-Column Notebook) + VOA Level 2 Daily + Shadowing | Vocab 1,500 → 2,200 |
| **Month 3-4** | Bridge to B1 | BBC 6 Min English (ทุกวัน 1 Ep) + News in Levels L2 + Email Writing 3 ประโยค/วัน | Listening เข้าใจ 70%+ |
| **Month 5-6** | TOEIC Specific | TOEIC Mock Test (ทุกอาทิตย์ 1 ชุด) + Review ผิด + Weakness Drill | Mock TOEIC 650 → 720 |

**ผลจริง:** สอบ TOEIC ได้ **785 คะแนน** (Listening 410 Reading 375) ภายใน 6.5 เดือน

> *"กุญแจคือ 'ทำทุกวัน 30 นาที ไม่ข้ามวัน' แม่วันทำงานล่วงเวลา ก็ฟัง VOA ขณะขับรถ 10 นาที อ่าน News in Levels ขณะกินข้าวเที่ยง 10 นาที เขียน Diary 3 ประโยคก่อนนอน 10 นาที ระบบทุกอย่างเป็น Habit ไม่ใช่ Willpower"* — คุณสมชาย

---

## เริ่มต้นวันนี้: 3 Action Items (15 นาที)

1. **Test Your Level:** https://www.cambridgeenglish.org/test-your-english/ → จด CEFR Level ไว้
2. **Choose Your Daily Trio:** จากตาราง Cheat Sheet เลือก 1 Listening Source + 1 Reading Source + 1 Output Method
3. **Set Up Tracking:** Duplicate Notion Template 👉 https://www.notion.so/eng4thai/Self-Study-Roadmap-Template

> **ทำ 3 อย่างนี้เสร็จ = คุณมีแผนเรียนที่ "ทำได้จริง" แล้วครับ** ไม่ต้องซื้อหนังสือ ไม่ต้องสมัครคอร์ส แค่ Discipline 30 นาที/วัน

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — เรียนด้วยตัวเองได้ จริง ไม่ยาก แค่ต้องมีแผน*`,
      coverImage: "/images/cover-reading.jpg",
      categorySlug: "exam-prep",
      level: "ALL",
      tags: ["CEFR", "Cambridge", "Self-Study", "Roadmap", "30-Minute Routine"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T16:00:00Z"),
      resources: [
        {
          title: "Cambridge English Test Your English (ฟรี 25 ข้อ)",
          url: "https://www.cambridgeenglish.org/test-your-english/",
          resourceType: "quiz",
          fileNote: "25 ข้อ • รู้ผล CEFR ทันที ไม่ต้องสมัคร",
          clickCount: 0,
        },
        {
          title: "Cambridge Write & Improve (AI Feedback ฟรี CEFR Aligned)",
          url: "https://writeandimprove.com/",
          resourceType: "website",
          fileNote: "เขียน → ได้ Feedback ระดับ CEFR ฟรี",
          clickCount: 0,
        },
        {
          title: "Oxford Text Checker (เช็กระดับคำศัพท์)",
          url: "https://www.oxfordlearnersdictionaries.com/text-checker/",
          resourceType: "website",
          fileNote: "วางบทความ → ไฮไลท์คำนอก Oxford 3000/5000",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 115,
      slug: "post-12-phrasal-verbs-thai-professionals",
      title: "12 High-ROI Phrasal Verbs Thai Professionals Need at Work (With Real Email Examples)",
      excerpt:
        "ผู้ทำงานหลายคนจับภาษาอังกฤษได้ แตพูด/เขียนในงาน ไม่เป็นทางการ ไม่ทันใจ เพราะขาด Phrasal Verbs ที่ใช้ในบริบท Business จริง 12 คำนี้ครอบคลุม 80% ของการสื่อสารในที่ทำงาน",
      content: `## ทำไม Phrasal Verbs ถึงสำคัญในที่ทำงาน

| เขียนแบบ Formal (Textbook) | เขียนแบบ Natural (Real Work) | ทำไม Phrasal Verb ดีกว่า |
|---|---|---|
| \`Please submit the report.\` | \`Please **hand in** the report.\` | \`hand in\` = ยื่นงานที่ได้รับมอบหมาย (specific) |
| \`We need to discuss this.\` | \`We need to **talk over** this.\` | \`talk over\` = อภิปรายเพื่อหาคำตอบ/ตัดสินใจ |
| \`The meeting was cancelled.\` | \`The meeting was **called off**.\` | \`call off\` = ยกเลิก event/appointment (collocation มาตรฐาน) |
| \`I will investigate the issue.\` | \`I'll **look into** the issue.\` | \`look into\` = ตรวจสอบหาสาเหตุ (action-oriented) |

> **Research:** Gardner & Davies (2007) พบว่า **Phrasal Verbs ครอบคลุม 20-25% ของคำใน Business English Corpus** — เรียน 100 คำ ได้ coverage มากกว่า 1,000 คำ formal

---

## 12 High-ROI Phrasal Verbs (Curated from Business English Corpus)

| # | Phrasal Verb | Meaning (Thai) | Business Context | Real Email Example |
|---|---|---|---|---|
| 1 | **follow up** | ติดตาม / ตรวจสอบต่อ | After meeting, after sending email | \`Hi John, just **following up** on my email below — any updates on the proposal?\` |
| 2 | **set up** | จัดเตรียม / สร้าง / ติดตั้ง | Meeting, system, account, interview | \`Please **set up** a Zoom call for Thursday 2 PM with the vendor.\` |
| 3 | **carry out** | ดำเนินการ / ปฏิบัติ | Task, plan, survey, instruction | \`The team will **carry out** the migration this weekend as planned.\` |
| 4 | **bring up** | 提起 / พูดถึง / ยกขึ้นมา | Issue, topic, concern in meeting | \`I'd like to **bring up** the budget constraint in tomorrow's sync.\` |
| 5 | **sort out** | แก้ไข / จัดการ / จัดระเบียบ | Problem, conflict, data, schedule | \`We need to **sort out** the duplicate entries before the audit.\` |
| 6 | **run by** | นำเสนอขอความเห็น / ให้ดูด่าว | Idea, draft, proposal to boss/client | \`Can I **run** the new design **by** you before the client meeting?\` |
| 7 | **push back** | เลื่อน / โต้แย้ง / ต้านทาน | Deadline, requirement, meeting time | \`The client **pushed back** the launch date to Q3 due to regulatory review.\` |
| 8 | **phase out** | ยุติทีละขั้น / หยุดขายทีละขั้น | Product, feature, legacy system | \`We'll **phase out** the v1 API over the next 6 months.\` |
| 9 | **ramp up** | เพิ่มความเข้ม/ปริมาณ/ความเร็ว | Production, hiring, marketing, training | \`HR is **ramping up** hiring for Q4 — 20 new engineers needed.\` |
| 10 | **iron out** | แก้ไขรายละเอียดเล็กน้อย / จัดให้เรียบร้อย | Contract, details, wrinkles in plan | \`Legal is **ironing out** the final clauses of the NDA.\` |
| 11 | **sign off on** | อนุมัติ / ลงชื่อรับรอง | Budget, document, deliverable, leave | \`Please **sign off on** the Q3 budget by Friday EOD.\` |
| 12 | **touch base** | ติดต่อสั้นๆ / เช็คสถานะ / Sync | Quick check-in with colleague/client | \`Let's **touch base** Monday morning to align on priorities.\` |

---

## Collocation Patterns (คู่คำที่มักไปด้วย — จดคู่กับ Phrasal Verb)

| Phrasal Verb | Common Objects (นามที่มักตามมา) | Common Adverbs |
|---|---|---|
| **follow up** | email, meeting, action item, lead, client | promptly, regularly, weekly |
| **set up** | meeting, call, account, system, interview, demo | quickly, automatically, manually |
| **carry out** | task, plan, survey, audit, migration, instruction | successfully, carefully, on schedule |
| **bring up** | issue, concern, topic, point, question | tactfully, early, in the meeting |
| **sort out** | problem, mess, data, schedule, conflict, payment | quickly, finally, permanently |
| **run by** | idea, draft, proposal, budget, design | quickly, briefly, before launch |
| **push back** | deadline, date, launch, requirement, meeting | a week, to next month, indefinitely |
| **phase out** | product, feature, system, model, service | gradually, over 6 months, by year-end |
| **ramp up** | production, hiring, marketing, training, capacity | quickly, significantly, for Q4 |
| **iron out** | details, wrinkles, clauses, issues, differences | quickly, before signing, in the meeting |
| **sign off on** | budget, document, deliverable, leave, expense report | by Friday, before launch, personally |
| **touch base** | colleague, client, team, stakeholder, vendor | briefly, Monday, next week |

---

## Email Templates พร้อมใช้ (Copy-Paste แล้วแก้รายละเอียด)

### 1. Follow-up Email (หลังส่ง Proposal/Quotation)
\`\`\`
Subject: Following up: [Project Name] Proposal

Hi [Name],

Just **following up** on the proposal I sent last [day]. 

Wanted to check if you've had a chance to review it. Happy to **run through** any questions or **iron out** details on a quick call.

Let me know what works for you.

Best,
[Your Name]
\`\`\`

### 2. Request to Discuss (Bring up + Run by)
\`\`\`
Subject: Quick sync — [Topic] for [Meeting/Project]

Hi [Name],

I'd like to **bring up** [topic] in tomorrow's stand-up. 

Could I **run** a quick draft **by** you beforehand? Just want to make sure I'm framing it right.

Thanks,
[Your Name]
\`\`\`

### 3. Deadline Change (Push back + Phase out)
\`\`\`
Subject: Timeline update: [Project Name]

Hi Team,

Due to [reason], we're **pushing back** the [milestone] to [new date]. 

This also means we'll **phase out** the legacy [feature/system] by [date] instead of [original date]. 

I'll **set up** a brief sync to **sort out** the resource allocation.

Regards,
[Your Name]
\`\`\`

### 4. Handover / Status Check (Touch base + Sign off on)
\`\`\`
Subject: Week ahead / Touch base Monday

Hi [Name],

Let's **touch base** Monday 9 AM to align on [project] priorities for the week.

Also, please **sign off on** the [document/deliverable] by Friday so we can **carry out** the next phase on schedule.

Thanks,
[Your Name]
\`\`\`

---

## 2-Week Mastery Plan (วันละ 10 นาที)

| Day | Phrasal Verbs (2 คำ/วัน) | Activity |
|---|---|---|
| 1 | follow up, set up | จด 3-Column Notebook + เขียนอีเมลตัวอย่าง 1 ฉบับ |
| 2 | carry out, bring up | จด Notebook + Role-play: "bring up issue in meeting" |
| 3 | sort out, run by | จด Notebook + เขียน Slack message จริงให้เพื่อนร่วมงาน |
| 4 | push back, phase out | จด Notebook + ดู Business News หา Context จริง |
| 5 | ramp up, iron out | จด Notebook + เขียน Status Report ใช้ทั้งคู่ |
| 6 | sign off on, touch base | จด Notebook + จริง: ส่ง "touch base" ให้เพื่อนร่วมงาน |
| 7 | **Review Day** | ทั้ง 12 คำ: Flashcard (Anki/Quizlet) + Spaced Repetition |
| 8 | follow up, carry out | ใช้ในงานจริง 2 ครั้ง (Email/Meeting) |
| 9 | set up, bring up | ใช้ในงานจริง 2 ครั้ง |
| 10 | sort out, run by | ใช้ในงานจริง 2 ครั้ง |
| 11 | push back, ramp up | ใช้ในงานจริง 2 ครั้ง |
| 12 | phase out, iron out | ใช้ในงานจริง 2 ครั้ง |
| 13 | sign off on, touch base | ใช้ในงานจริง 2 ครั้ง |
| 14 | **Final Mastery Check** | บันทึกเสียงอ่าน Email ทั้ง 4 Template ด้านบน + Self-assess |

---

## เครื่องมือช่วย (ฟรี)

| เครื่องมือ | ใช้ทำอะไร | Link |
|---|---|---|
| **SKELL** | ดู Concordance จริงของ Phrasal Verb ใน Business Corpus | https://skell.sketchengine.eu/ |
| **YouGlish** | ดูการใช้ใน YouTube Business/Meeting จริง | https://youglish.com/ |
| **Oxford Learner's Dictionaries** | Stress + Collocation + Examples | https://www.oxfordlearnersdictionaries.com/ |
| **Anki Shared Deck: Business Phrasal Verbs** | Spaced Repetition สำเร็จรูป | https://ankiweb.net/shared/decks/business-phrasal-verbs |

---

## เริ่มต้นวันนี้: 3 Action Items

1. **เลือก 2 Phrasal Verbs** จาก 12 คำข้างต้น ที่เกี่ยวข้องกับงานคุณมากที่สุด
2. **จด 3-Column Notebook** (Word+Stress | Collocations | My Sentence) สำหรับ 2 คำนั้น
3. **เขียนอีเมลจริง 1 ฉบับ** ใช้ Phrasal Verb ที่เรียนรู้ ส่งให้เพื่อนร่วมงาน/ลูกค้า

> **ลองทำ 2 สัปดาห์** ตามแผนข้างต้น ถ้ารู้สึกว่า "อีเมล/ประชุม ใช้คำได้ทันที ไม่ต้องคิดหาคำ" = Mastery แล้วครับ มาบอกครูพี่ต้นได้เลย

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — เรียน Phrasal Verb แบบใช้งานได้จริง ไม่ใช่ท่องจำ*`,
      coverImage: "/images/cover-vocabulary.jpg",
      categorySlug: "vocabulary",
      level: "B1-B2",
      tags: ["Phrasal Verbs", "Business English", "Email Templates", "Collocation", "High ROI"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T17:00:00Z"),
      resources: [
        {
          title: "SKELL - Concordances + Collocations จาก Corpus จริง",
          url: "https://skell.sketchengine.eu/",
          resourceType: "website",
          fileNote: "ค้นหา Phrasal Verb → ได้ Concordance + Collocation จริง",
          clickCount: 0,
        },
        {
          title: "YouGlish - ดูการใช้คำใน YouTube Business จริง",
          url: "https://youglish.com/",
          resourceType: "website",
          fileNote: "พิมพ์ Phrasal Verb → ดู Video ใช้ในบริบทจริง",
          clickCount: 0,
        },
        {
          title: "Oxford Learner's Dictionaries (Stress + Collocation)",
          url: "https://www.oxfordlearnersdictionaries.com/",
          resourceType: "website",
          fileNote: "พจนานุกรมมาตรฐาน มี Stress + Collocation + Examples",
          clickCount: 0,
        },
      ],
      comments: [],
    },
    {
      postNumber: 116,
      slug: "post-bbc-6-minute-english-complete-guide",
      title: "BBC 6 Minute English Complete Guide: From Passive Listening to Active Acquisition",
      excerpt:
        "\"BBC 6 Minute English ดีจริงไหม?\" \"ใช้ยังไงให้ได้ผลสูงสุด?\" — คำถามที่ได้รับบ่อยที่สุดครับ คำตอบสั้น: ดีมาก ต้องใช้โปรโตคอล ถ้าแค่ฟังผ่านๆ = Entertainment ไม่ใช่ Acquisition",
      content: `## ทำไม BBC 6 Minute English จึงเป็น "Gold Standard" สำหรับผู้เรียนไทย

| คุณสมบัติ | ทำไมสำคัญ |
|---|---|
| **ความยาว 6 นาที** | Match cognitive attention span (Vanderplank, 2016) — ยาวพอมีเนื้อหา สั้นพอไม่เหนื่อย |
| **มี MP3 + PDF Transcript ฟรี** | Input + Text alignment = ช่วย mapping sound-to-spelling |
| **6 คำศัพท์สำคัญ/ตอน** | Curated high-frequency vocab (Oxford 3000/5000 aligned) |
| **หัวข้อทันสมัยหลากหลาย** | AI, Health, Psychology, Environment, Culture — ไม่เน่า ไม่เบื่อ |
| **สำเนียง British ชัดเจน** | RP (Received Pronunciation) มาตรฐานสากล เข้าใจง่าย |
| **Host คู่ (Neil + Rob / Sam / Georgina)** | Dialogue format = Natural turn-taking, hedging, fillers |

> **Research:** Nation & Newton (2009) — **Narrow Listening** (ฟังหัวข้อเดียวกัน ซ้ำ ผู้พูดเดียวกัน) ให้ vocabulary gains สูงกว่า Random Listening 3 เท่า BBC 6 Minute English = Narrow Listening สำเร็จรูป

---

## โปรโตคอล 4 ระดับ (เลือกตามเป้าหมาย)

### ระดับ 1: Exposure (Passive) — "ฟังขณะทำอย่างอื่น"
- เหมาะกับ: Commute, Exercise, Chores
- วิธี: เปิด MP3 ฟังต่อเนื่อง 3-4 ตอน ไม่ดู Transcript
- ผล: Ear training, Prosody awareness, Motivation
- **ไม่ใช่ Acquisition** — ใช้เป็น Warm-up / Maintenance

### ระดับ 2: Comprehension (Active) — "ฟังเพื่อเข้าใจ"
| ขั้นตอน | เวลา | รายละเอียด |
|---|---|---|
| 1. Pre-listening | 1' | อ่าน Quiz Question (บนหน้าเว็บ) เดาคำตอบ |
| 2. First Listen | 6' | ฟังทั้งตอน **ห้ามดู Transcript** จด Keywords |
| 3. Check | 1' | ดู Quiz Answer |
| 4. Second Listen + Transcript | 6' | ฟังอีกครั้งพร้อมอ่าน PDF Transcript วงคำใหม่ |
| **Total** | **~14'** | |

### ระดับ 3: Acquisition (Deep) — "ฟังเพื่อจับภาษาเข้าไปในระบบ"
| ขั้นตอน | เวลา | รายละเอียด |
|---|---|---|
| 1-4. ระดับ 2 ทั้งหมด | 14' | — |
| 5. Vocabulary Deep Dive | 10' | 6 คำสำคัญ → 3-Column Notebook (Word+Stress | Collocation | My Sentence) |
| 6. Shadowing | 10' | เลือก 4-5 บรรทัด → Shadow 3 รอบ (ดู Transcript → ห่าง → ปิด) |
| 7. Retrieval | 3' | ปิดทุกอย่าง สรุปเนื้อหา 3 ประโยคภาษาอังกฤษ |
| **Total** | **~37'** | |

### ระดับ 4: Mastery (Output) — "ใช้ภาษาที่ได้มา"
- สรุปเนื้อหาเป็นเสียง/เขียน 100-150 คำ
- ใช้ 6 คำศัพท์ในประโยคใหม่ (ไม่ใช่ใน Episode)
- อภิปรายหัวข้อนี้กับเพื่อน/ครู/Community (Speaking Club)

---

## 4-Week Curriculum (Structured Path)

| สัปดาห์ | Theme | Episodes (แนะนำ) | Focus | Output |
|---|---|---|---|---|
| **1** | **Technology & AI** | AI in Daily Life / Chatbots / Future of Work / Smart Cities | Vocab: \`algorithm, automate, predict, ethical, replace, adapt\` | Shadowing + 3-sentence summary |
| **2** | **Health & Psychology** | Sleep & Coffee / Anxiety / Exercise & Brain / Loneliness | Vocab: \`caffeine, anxiety, cognitive, lonely, mental, benefit\` | 3-Column Notebook (24 คำ) |
| **3** | **Environment & Science** | Microplastics / Climate Change / Renewable Energy / Space | Vocab: \`microplastic, emission, renewable, orbit, satellite, threat\` | Retrieval: 3-min talk per episode |
| **4** | **Culture & Society** | Four-Day Week / Gig Economy / Urban Life / Language Change | Vocab: \`flexible, gig, commute, dialect, slang, evolve\` | Mini-presentation 3 min (1 topic) |

---

## Worksheet สำเร็จรูป (ดาวน์โหลดฟรี)

| ไฟล์ | เนื้อหา | Link |
|---|---|---|
| **BBC 6 Min Episode Tracker** | Track: Date, Episode, 6 Vocab, Shadowing Done, Summary | /downloads/bbc-6min-tracker.pdf |
| **Vocab Deep-Dive Template** | 3-Column Notebook สำหรับ BBC 6 คำ/ตอน | /downloads/bbc-vocab-template.pdf |
| **Shadowing Checklist** | 3 รอบ: With Text / Distracted / Blind | /downloads/shadowing-checklist.pdf |
| **Weekly Review Sheet** | สรุป 24 คำ/สัปดาห์ + Self-test | /downloads/weekly-review.pdf |

---

## เคสสตัทจริง: "คุณสมชาย อายุ 45 ปี พนักงานโรงงาน"

**พื้นฐาน:** จบ ม.3 ฟังอังกฤษไม่ได้ TOEIC Listening 200
**วิธี:** ทำ BBC 6 Minute English **ทุกวัน 1 ตอน** ตาม **ระดับ 3 (Acquisition)** ประมาณ 35-40 นาที/วัน
**Timeline:**
- **เดือนที่ 1:** ฟัง Ep 1-30 (Topic: Technology) → เริ่มจับคำศัพท์เทคนิคได้
- **เดือนที่ 2:** Ep 31-60 (Health) → Shadowing เริ่มคล่อง ฟัง VOA เข้าใจได้ 60%
- **เดือนที่ 3:** Ep 61-90 (Environment) → ฟัง BBC News ระดับ Intermediate เข้าใจ 70%
- **เดือนที่ 4:** Ep 91-120 (Culture) → TOEIC Mock Listening 400 → **TOEIC จริง Listening 410 (900 รวม)**

> *"ตอนแรก Shadowing รอบที่ 3 ปิด Transcript แล้วพูดไม่ทัน เหนื่อยมาก แต่วันที่ 14 เริ่มรู้สึกว่า 'หูเปิด' คำที่เคยฟังแล้วจับได้ชัดขึ้น เหมือนมีคนปรับแอมป์ในหูให้"* — คุณสมชาย

---

## Common Mistakes (และวิธีแก้)

| Mistake | ทำไมผิด | วิธีแก้ |
|---|---|---|
| **ฟังซ้ำตอนเดียวกัน 5-10 ครั้ง** | Diminishing returns — สมองจดจำเสียงไม่ใช่ภาษา | ทำตาม Protocol: 2 Listens + Shadowing 3 รอบ = พอ |
| **อ่าน Transcript ก่อนฟัง** | 变成 Reading practice ไม่ใช่ Listening | **ห้ามดู Transcript รอบแรก** บังคับให้สมอง decode เสียง |
| **จดคำศัพท์ทุกคำที่ไม่รู้** | Cognitive overload — จดเยอะ จดไม่ได้ ใช้ไม่ได้ | **จดแค่ 6 คำสำคัญ** ที่ BBC ให้มา + Collocation |
| **ข้าม Shadowing** | Shadowing = Motor memory + Phonological loop — ข้าม = ขาดครึ่งหนึ่ง | ทำแม้แค่ 1 ย่อหน้า 3 รอบ ดีกว่าไม่ทำเลย |
| **ไม่ Review** | Forgetting curve (Ebbinghaus) — 24 ชม. จำได้ 30% | Weekly Review Sheet (ดาวน์โหลดได้ข้างบน) บังคับ Review |

---

## Advanced: Combine with Other Sources (Narrow Listening Across Sources)

| หัวข้อ | BBC 6 Minute English | VOA Learning English | Breaking News English | British Council |
|---|---|---|---|---|
| **AI / Technology** | AI in Daily Life | AI Creates New Battery | AI & Jobs (Level 3) | Technology & Innovation |
| **Health** | Sleep & Coffee | Health Report: Sleep | Microplastics in Blood | Health & Lifestyle |
| **Environment** | Microplastics | Climate Change Report | Renewable Energy | Environment & Nature |
| **Work** | Four-Day Week | Future of Work | Gig Economy | Business & Work |

> **Strategy:** เลือก 1 หัวข้อ/สัปดาห์ → ฟัง/อ่านจาก 3-4 แหล่งข้างต้น (Narrow Listening Across Sources) → Vocabulary ซ้ำเอง Collocation ซ้ำเอง → **Acquisition เร็ว 3-4 เท่า**

---

## เริ่มต้นวันนี้: 3 Steps (15 นาที)

1. **เลือกหัวข้อ:** เข้า https://www.bbc.co.uk/learningenglish/english/features/6-minute-english เลือก 1 Episode ที่น่าสนใจ
2. **ดาวน์โหลด:** MP3 + PDF Transcript (ปุ่ม Download บนหน้าเว็บ)
3. **ทำระดับ 2 (Comprehension):** 14 นาที ตาม Protocol ข้างต้น

> **ทำต่อเนื่อง 7 วัน** 1 ตอน/วัน ถ้ารู้สึกว่า "เริ่มจับคำได้ชัดขึ้น" → ขึ้นไป ระดับ 3 (Acquisition) ได้เลยครับ

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — BBC 6 Minute English ฟรี ทุกตอน มี MP3 + PDF โหลดได้เลย ไม่มีโฆษณา ไม่ต้องสมัคร*`,
      coverImage: "/images/cover-listening.jpg",
      categorySlug: "listening",
      level: "B1-B2",
      tags: ["BBC", "6 Minute English", "Shadowing", "Narrow Listening", "Protocol"],
      authorName: "ครูพี่ต้น (บรรณาธิการ Eng4Thai)",
      isPinned: false,
      viewsCount: 0,
      likesCount: 0,
      publishedAt: new Date("2026-12-09T18:00:00Z"),
      resources: [
        {
          title: "BBC 6 Minute English Archive (MP3 + PDF Transcript)",
          url: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english",
          resourceType: "audio",
          fileNote: "ฟรี ทุกตอน มี MP3 + Transcript + 6 คำศัพท์",
          clickCount: 0,
        },
        {
          title: "VOA Let's Learn English (52 ตอน Video + Worksheet)",
          url: "https://learningenglish.voanews.com/p/5644.html",
          resourceType: "video",
          fileNote: "คอร์สวิดีโอ 52 บท พร้อม Lesson Plan",
          clickCount: 0,
        },
        {
          title: "Breaking News English (ข่าวเดียว 7 ระดับ)",
          url: "https://breakingnewsenglish.com/",
          resourceType: "website",
          fileNote: "Narrow Listening Across Sources สำหรับหัวข้อเดียวกัน",
          clickCount: 0,
        },
      ],
      comments: [],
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
