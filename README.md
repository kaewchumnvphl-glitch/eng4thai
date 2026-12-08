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

## บัญชีผู้ดูแล

ตอน seed ครั้งแรก ระบบจะสร้างบัญชีผู้ดูแลจาก environment variable:

| ตัวแปร | ค่าเริ่มต้นถ้าไม่ตั้ง |
| --- | --- |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | `eng4thai2026` |

> **สำคัญ:** ตั้ง `ADMIN_PASSWORD` ใน Vercel ก่อนเปิดเว็บครั้งแรก ไม่งั้นจะได้รหัสสาธารณะ
> ถ้า seed ไปแล้วและอยากเปลี่ยนรหัส ให้แก้ที่ตาราง `admin_users` (รหัสถูกเก็บเป็น scrypt hash)

## รันในเครื่อง

```bash
npm install                       # ติดตั้ง dependencies
copy .env.example .env.local      # แล้วแก้ DATABASE_URL ให้ชี้ไปที่ PostgreSQL ของคุณ
npm run db:push                   # สร้างตารางตาม schema (อ่าน DATABASE_URL จาก .env.local)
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

1. สร้างฐานข้อมูลฟรีที่ [Neon](https://neon.tech) → คัดลอก **pooled** connection string
   (`postgresql://...@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=require`)
2. สร้างตาราง (ทำครั้งเดียว จากเครื่องตัวเอง ชี้ไปที่ Neon):
   - เปิด `.env.local` แล้วเปลี่ยน `DATABASE_URL` เป็น connection string ของ Neon (ไม่ต้องพิมพ์ใน command line)
   - รัน:

   ```bash
   npm run db:push
   ```

3. นำเข้า repo นี้ใน Vercel แล้วตั้ง Environment Variables
   - `DATABASE_URL` = connection string ของ Neon
   - `ADMIN_USERNAME` = ชื่อผู้ดูแลที่ต้องการ
   - `ADMIN_PASSWORD` = รหัสผ่านที่ต้องการ (ตั้งก่อน deploy ครั้งแรก)
4. Deploy — ข้อมูลตัวอย่างจะถูก seed อัตโนมัติเมื่อเปิดหน้าเว็บครั้งแรก

> Vercel เป็น serverless: ทุก instance สร้าง connection pool ของตัวเอง จึงควรใช้
> connection string แบบ pooled ของ Neon เพื่อไม่ให้ชนเพดาน connection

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
