# Eng4Thai — คลังสื่อการสอนและเรียนภาษาอังกฤษด้วยตัวเอง

เว็บไซต์คลังสื่อการสอนภาษาอังกฤษสไตล์ e4thai (ปรับปรุงให้ทันสมัย) สร้างด้วย **Next.js 16 (App Router) + PostgreSQL + Drizzle ORM + Tailwind CSS 4**

## ฟีเจอร์

- หน้าแรกแบบบล็อกความรู้ 2 คอลัมน์ (ฟีดบทความ + แถบข้างสารบัญ)
- หน้ารายละเอียดบทความ `/posts/[slug]` พร้อมกล่องลิงก์สื่อดาวน์โหลด, ปุ่มถูกใจ, ตัวนับยอดอ่าน, คอมเมนต์
- หน้าคลังคำศัพท์/สำนวน `/expressions` (ฟังเสียงด้วย Web Speech API, UK/US, ปรับความเร็ว)
- หน้า `/about`
- ระบบหลังบ้าน `/admin` — ล็อกอินผู้ดูแล (session เก็บใน PostgreSQL), เขียน/แก้ไข/ปักหมุด/เผยแพร่บทความ, จัดการลิงก์สื่อ, จัดการสำนวน
- API routes: `/api/posts`, `/api/posts/[id]`, `/api/posts/[id]/comments`, `/api/posts/[id]/engage`, `/api/expressions`, `/api/categories`, `/api/auth/*`, `/api/health`
- ฐานข้อมูลจะสร้างข้อมูลตัวอย่างให้อัตโนมัติเมื่อว่าง (6 หมวดหมู่, 8 บทความ, 18 ลิงก์สื่อ, 5 สำนวน)

## บัญชีผู้ดูแลเริ่มต้น

```
username: admin
password: eng4thai2026
```

> ควรเปลี่ยนรหัสผ่านก่อนใช้งานจริง (แก้ที่ `src/db/seed.ts` หรืออัปเดตตาราง `admin_users`)

## รันในเครื่อง

```bash
npm install                       # ติดตั้ง dependencies
# ตั้งค่า DATABASE_URL ใน .env.local ให้ชี้ไปที่ PostgreSQL ของคุณ
npx drizzle-kit push              # สร้างตารางตาม schema
npm run dev                       # http://localhost:3000
```

ถ้าใช้ PostgreSQL ในเครื่องและยังไม่มีฐานข้อมูล:

```bash
psql -U postgres -c "CREATE DATABASE app_db;"
```

## Build สำหรับ production

```bash
npm run build
npm start
```

## Deploy (Vercel + Neon)

1. สร้างฐานข้อมูลฟรีที่ [Neon](https://neon.tech) → คัดลอก connection string (`postgresql://...?sslmode=require`)
2. นำเข้า repo นี้ใน Vercel แล้วตั้ง Environment Variable `DATABASE_URL`
3. สร้างตาราง (ทำครั้งเดียว จากเครื่องตัวเอง ชี้ไปที่ Neon):

   ```bash
   npx drizzle-kit push --url "$DATABASE_URL"
   ```

4. Deploy — ข้อมูลตัวอย่างจะถูก seed อัตโนมัติเมื่อเปิดหน้าเว็บครั้งแรก

## โครงสร้างโปรเจกต์

```
src/
  app/            # pages + API routes (App Router)
  components/     # UI components
  db/             # drizzle schema, connection pool, seed
  lib/            # auth, queries, constants
public/images/    # ภาพปกบทความ
```

## License

โค้ดนี้สร้างจากแชท Arena (โมเดล `gemini-4-neon-xhigh`) และนำมาใช้ต่อโดยเจ้าของโปรเจกต์
