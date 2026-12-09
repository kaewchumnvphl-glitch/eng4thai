# ภาษาอังกฤษสำหรับโปรแกรมเมอร์ (English for Developers) — คู่มือเต็มสำหรับ Dev ไทย

**ปัญหา:** เขียนโค้ดได้ แต่: อ่าน docs ช้า / standup พูดไม่ออก / PR review ไม่มั่นใจ / คุยกับต่างชาติไม่รู้จะเริ่มยังไง

**ความจริง:** Dev ไทยเก่ง technical มาก แต่ "ภาษาอังกฤษเฉพาะทาง" คือคอขวดของ career growth — โดยเฉพาะงาน remote/ต่างประเทศ

---

## ทำไม Dev ต้องเก่งภาษาอังกฤษ (ไม่ใช่แค่ "อ่านออก")

| สถานการณ์ | ถ้าพูด/เขียนไม่ได้ | ถ้าพูด/เขียนได้ |
|---|---|---|
| Daily standup | เงียบ / ตอบสั้นมาก | อธิบาย blockers ชัดเจน |
| Code review | ไม่กล้าคอมเมนต์ | ให้ feedback สร้างสรรค์ ได้ merge งาน |
| Technical discussion | พยักหน้าอย่างเดียว | เสนอไอเดีย / คัดค้านอย่างมืออาชีพ |
| Writing docs | ขี้เกียจ/ลวก | เอกสารดี → ทีมเข้าใจ → งานเร็วขึ้น |
| สัมภาษณ์งานต่างประเทศ | ผ่านไม่ได้ | ได้งาน remote $3-8k/month |

---

## หมวดคำศัพท์ Dev ที่ใช้จริง (Top 100)

### A. ใน Code & PR
| อังกฤษ | ความหมาย | ใช้ยังไง |
|---|---|---|
| **bug** | บั๊ก | "There's a bug in the login flow." |
| **feature** | ฟีเจอร์ | "This feature is ready for review." |
| **refactor** | ปรับโครงสร้างโค้ด | "I refactored the auth module." |
| **deprecated** | เลิกใช้แล้ว | "This API is deprecated. Use v2." |
| **legacy** | ระบบเก่า | "We're migrating the legacy codebase." |
| **breaking change** | เปลี่ยนแล้วพังคนอื่น | "This is a breaking change — needs migration guide." |
| **workaround** | แก้ขัดชั่วคราว | "This is a workaround until the lib updates." |
| **edge case** | กรณีพิเศษ | "We need to handle this edge case." |
| **race condition** | แข่งกันทำงาน | "There's a race condition in the checkout flow." |
| **bottleneck** | คอขวด | "The database query is the bottleneck." |

### B. ใน Meeting / Standup
| คำ/ประโยค | ใช้เมื่อ |
|---|---|
| "I'm **blocked** on..." | ติดปัญหา |
| "I **finished** [task]." | รายงานงานเสร็จ |
| "I'm **working on** [task]." | รายงานงานที่กำลังทำ |
| "I **need help** with..." | ขอความช่วยเหลือ |
| "**ETA** is [date/time]." | คาดว่าเสร็จเมื่อไหร่ |
| "**Can you clarify**...?" | ขอให้ชี้แจง |
| "**To be clear**, ..." | ย้ำความเข้าใจ |
| "**Makes sense** to me." | เห็นด้วย |
| "**I'm not sure** — let me check." | ไม่แน่ใจแต่จะหาคำตอบ |

### C. Code Review Language (สุภาพแต่ชัดเจน)
| สถานการณ์ | ตัวอย่างประโยค |
|---|---|
| ชม | "Nice work on this! The error handling here is solid." |
| เสนอแนะ | "Could we simplify this with a map/filter?" |
| ชี้ปัญหา | "This might cause a race condition. What do you think about...?" |
| ถาม | "Why did we choose X over Y?" |
| แนะนำเล็กน้อย | "nit: naming — maybe `userList` instead of `ul`?" |
| ขัดแย้งสุภาพ | "I see the reasoning, but I'm worried about..." |

---

## Standup Script (พูดได้เลย)

```
"Good morning everyone.

Yesterday I [finished/worked on] ...
Today I'm [working on/planning to] ...
No blockers. / I'm blocked on [X] — I need [Y] from [person].
"
```

**ตัวอย่างจริง:**
> "Good morning. Yesterday I finished the payment retry logic — it's in review. Today I'm starting on the refund endpoint. No blockers. If anyone has context on the refund policy, I'd love a quick pointer."

---

## การอ่าน Docs/Stack Overflow อย่างมีประสิทธิภาพ

| เทคนิค | วิธีทำ |
|---|---|
| **อ่านแค่ที่ต้องการ** | อย่าอ่านทุกอย่าง — หา "Getting Started" → "Configuration" → "API Reference" |
| **Search ด้วย error message เต็ม** | Copy error ทั้งบรรทัด → Google / GitHub Issues |
| **ดู Examples ก่อน** | โค้ดตัวอย่าง > อ่านทฤษฎี |
| **Check version** | เลือก docs เวอร์ชันที่ตรงกับ project |
| **ดู GitHub Issues** | ปัญหาที่เจอ มักมีคนเจอแล้ว |

---

## เขียน Technical Documentation ให้ดี

### โครง README ที่ดี
```markdown
# Project Name
สิ่งที่โปรเจกต์นี้ทำ (1 ประโยค)

## Quick Start
1. Install
2. Configure
3. Run

## Usage
ตัวอย่างโค้ดที่ใช้จริง

## Configuration
ตาราง env vars / config options

## Contributing
วิธี contribute / run tests / style guide
```

### กฎการเขียน Docs
- **สั้น ชัด กระชับ** — ทุกประโยคต้องมีประโยชน์
- **ใช้ Active Voice** — "Click the button" ไม่ใช่ "The button should be clicked"
- **ตัวอย่างจริง** — โค้ด copy-paste ได้เลย
- **อัปเดตเสมอ** — docs เก่า = อันตรายกว่าไม่มี docs

---

## คำถามที่ Dev ไทยควรฝึกถาม (ใน standup/Slack)

| สถานการณ์ | ประโยค |
|---|---|
| ไม่เข้าใจ requirement | "Could you clarify the expected behavior when...?" |
| ต้องการ context | "What's the reasoning behind this approach?" |
| ติดบั๊ก | "I'm seeing [error]. I've tried [X, Y]. Any ideas?" |
| ขอเวลาเพิ่ม | "This is more complex than expected. Can we extend the deadline to...?" |
| เสนอวิธีอื่น | "What if we did [X] instead? It might be simpler because..." |
| แจ้งความเสี่ยง | "One risk I see is... We could mitigate it by..." |

---

## เตรียมสัมภาษณ์งานต่างประเทศ (Technical English)

| ประเภทคำถาม | ตัวอย่าง |
|---|---|
| **Behavioral** | "Tell me about a time you debugged a hard bug." (ใช้ STAR) |
| **Technical** | "Explain how you'd design a URL shortener." |
| **Culture** | "How do you handle disagreement with a teammate?" |
| **Questions to ask** | "What does success look like in the first 90 days?" |

**เทคนิค:** ฝึกพูดให้ **ชัด ไม่ใช่เร็ว** — คนต่างชาติเข้าใจสำเนียงไทยได้ ถ้าพูดช้าและชัด

---

## แผนฝึก 8 สัปดาห์

| สัปดาห์ | Focus | Practice |
|---|---|---|
| 1-2 | คำศัพท์ Dev 100 คำ | Anki deck + อ่าน docs วันละ 1 หน้า |
| 3-4 | Standup + PR comments | เขียน standup ทุกวัน + คอมเมนต์ใน PR งานจริง |
| 5-6 | Technical writing | เขียน README/docs 1 ชิ้น |
| 7-8 | Mock interview | ฝึกตอบคำถามเทคนิคกับเพื่อน/ครู |

---

## ทรัพยากรฟรี

| แหล่ง | ใช้ทำอะไร |
|---|---|
| **GitHub Discussions / Issues** | อ่าน dev จริงคุยกัน |
| **Stack Overflow** | หา error + วิธีแก้ |
| **freeCodeCamp (YouTube)** | เรียน + ฟังสำเนียง |
| **The Pragmatic Programmer** | หนังสือแนะนำสำหรับ dev |
| **Toastmasters** | ฝึกพูดสาธารณะ |

---

## เริ่มต้นวันนี้: 15 นาที

1. **เขียน standup 3 บรรทัด** เป็นภาษาอังกฤษ (Yesterday/Today/Blockers)
2. **อ่าน 1 หน้า docs** ของ library ที่ใช้อยู่ + จด 5 คำศัพท์ใหม่
3. **เขียน 1 คอมเมนต์** ใน PR งานจริงเป็นภาษาอังกฤษ

> Dev ที่เก่งภาษาอังกฤษ = โอกาสงาน remote/ต่างประเทศ/เงินเดือนสูงขึ้น 2-3 เท่า

---

*ครูพี่ต้น (บรรณาธิการ Eng4Thai) — โค้ดเก่ง + สื่อสารเก่ง = โปรแกรมเมอร์ระดับโลก*