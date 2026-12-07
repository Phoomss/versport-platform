# 02 — ภาพรวมระบบและสถาปัตยกรรม (SRS เวอร์ชัน 1.1.0 — NestJS + Next.js)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

## 2.1 มุมมองผลิตภัณฑ์และสถาปัตยกรรมหลัก (`CR-001`)
ระบบ Versport ใช้สถาปัตยกรรมเว็บแอปพลิเคชันแยกฝั่งชัดเจนระหว่าง **Frontend (`Next.js 14+` App Router PWA)** และ **Backend (`NestJS` บน Node.js 20 LTS / TypeScript)** เชื่อมต่อกับฐานข้อมูลส่วนกลาง `PostgreSQL 16` และ `Redis 7+` โดยบังคับแยกข้อมูลข้ามสถาบันแบบหลายชั้นด้วย `event_id NOT NULL` + Composite Tenant FK + PostgreSQL RLS (`DEC-DB-001 Option A`) ร่วมกับ NestJS Guards 4.5 ชั้น (`DEC-SEC-006`)

```mermaid
flowchart TD
    PUB["ผู้ชมทั่วไปและฝ่ายประชาสัมพันธ์ (Next.js Mobile PWA - ไม่ต้องล็อกอิน)"]
    SK["ผู้บันทึกคะแนนหน้าสนาม (Next.js Offline-First PWA)"]
    TM["ผู้จัดการทีม (หน้าเว็บจัดการทีม)"]
    EA["แอดมินสถาบัน (หน้าเว็บบริหารงานกีฬา)"]
    SA["แอดมินกลาง (หน้าเว็บควบคุมแพลตฟอร์ม)"]
    OBS["ทีมถ่ายทอดสด OBS (หน้าซ้อนทับโปร่งใสผ่านโทเค็นอ่านอย่างเดียว)"]

    FE["ส่วนหน้าบ้าน: Next.js 14+ (App Router / React 18+ / TypeScript / Tailwind CSS PWA)"]
    BE["ส่วนหลังบ้าน: NestJS (Node.js 20 LTS / TypeScript / REST + WebSocket Gateway)"]
    MW["NestJS Guards 4.5 ชั้น + ตั้งค่า PostgreSQL RLS (app.current_event_id)"]
    DB["ฐานข้อมูลหลัก: PostgreSQL 16 (25 ตาราง, คีย์หลัก UUID v7, WAL Archiving)"]
    RD["แคชและคิวสด: Redis 7+ (Cache, WebSocket Pub/Sub, Rate Limit, Token Revoke)"]
    S3["พื้นที่เก็บไฟล์: Cloudflare R2 / AWS S3 (ภาพ WebP ไม่เกิน 300KB)"]
    OUT["ระบบส่งแจ้งเตือน Outbox: Web Push (VAPID) และ LINE Messaging API"]
    MAIL["ระบบส่งอีเมล: ลิงก์เปิดใช้งานและตั้งรหัสผ่านใหม่ (อายุไม่เกิน 24 ชั่วโมง)"]

    PUB -->|"HTTPS /e/:slug"| FE
    SK -->|"HTTPS + คิว IndexedDB"| FE
    TM -->|"HTTPS"| FE
    EA -->|"HTTPS"| FE
    SA -->|"HTTPS"| FE
    OBS -->|"HTTPS /obs/overlay/:token"| FE

    FE -->|"REST API + WebSocket (สำรองด้วย Polling)"| BE
    BE --> MW
    MW --> DB
    MW --> RD
    BE --> S3
    BE --> OUT
    BE --> MAIL
```

## 2.2 ชุดเทคโนโลยีและสภาพแวดล้อมการทำงานที่กำหนด (`CR-001`, `DEC-TECH-001..006`, `NFRA-09`)

| ชั้นสถาปัตยกรรม | เทคโนโลยีมาตรฐานที่กำหนด (`NestJS + Next.js`) | ไลบรารีและกลไกสำคัญ |
|---|---|---|
| **ฝั่งหน้าบ้าน (Frontend / PWA)** | **`Next.js 14+` (App Router / React 18+ / TypeScript)** | Tailwind CSS + Dynamic CSS Theme Engine, Service Worker + IndexedDB Offline Queue, HTML5 Canvas Social Card |
| **ฝั่งหลังบ้าน (Backend Framework)** | **`NestJS` (Node.js 20 LTS / TypeScript)** *(ล็อกตาม `CR-001`)* | Modular Architecture, NestJS Guards 4.5 ชั้น, Pipes/Zod DTO Validation (`DEC-TECH-005`), `@nestjs/swagger` (OpenAPI 3.1) |
| **การสื่อสารเวลาจริง (Real-Time)** | **NestJS WebSocket Gateway (`@nestjs/websockets` + Socket.IO)** | เชื่อมต่อ `Redis 7+` Pub/Sub Adapter พร้อม REST Polling Fallback (`<= 1 วินาที` — `DEC-TECH-002`) |
| **การเข้าถึงข้อมูลและฐานข้อมูล** | **Prisma ORM + `PostgreSQL 16` + `Redis 7+`** | คีย์หลัก `UUID v7`, Composite Tenant FK + PostgreSQL RLS (`app.current_event_id`), WAL Archiving (`RPO <= 15 นาที`) |
| **ความปลอดภัยและการยืนยันตัวตน** | **`Argon2id` + JWT / Refresh Token + Helmet** | Access `15 นาที` + Refresh Rotation `7 วัน` (`HttpOnly; Secure; SameSite=Lax`), Rate Limit `5 ครั้ง/15 นาที` + Lockout `15 นาที`, ตรวจ Magic Bytes ไฟล์อัปโหลด, MFA (TOTP) ทางเลือกสำหรับแอดมินกลาง |
| **การแจ้งเตือนภายนอก** | **NestJS Outbox Worker** | Transactional Outbox ส่งผ่าน Web Push (VAPID) และ LINE Messaging API (Timeout `5 วินาที`, Retry `3` ครั้ง — ไม่ใช้ LINE Notify) |
| **การเฝ้าระวังและคุณภาพโค้ด** | **`nestjs-pino` + `@nestjs/terminus` (`/health`)** | Structured JSON Logs (เก็บ `90 วัน`), Prometheus/Sentry Alert (`5xx > 2%` หรือ `p95 > 1s` นาน `5 นาที`), ESLint + Prettier + Typecheck + Test Coverage `>= 70%` บน Core Logic |
| **อุปกรณ์และเบราว์เซอร์ที่รองรับ** | **Mobile-First + Desktop + OBS** | iOS `16+` (Safari), Android `11+` (Chrome `110+`), Desktop Chrome/Edge/Firefox 2 เวอร์ชันล่าสุด, OBS Studio `29+` · Breakpoints: มือถือ `360–430px`, แท็บเล็ต `768px`, เดสก์ท็อป `1280px+` |
| **สภาพแวดล้อมติดตั้งมาตรฐาน (`T08`)** | **Docker Compose (`NFRA-09` ครบ 8/8)** | `2 vCPU (x86_64/ARM64)`, `4 GB RAM`, อินเทอร์เน็ต `>= 50 Mbps`, รวม `docker compose pull/build` + Seed + Smoke Test เสร็จใน `<= 15 นาที` ทั้ง 2 รอบ |

## 2.3 ข้อจำกัดด้านการออกแบบและสมมติฐานที่ยืนยันแล้ว
1. **การแยกข้อมูลข้ามสถาบันอย่างเด็ดขาด (`DEC-DB-001 Option A`, `DEC-SEC-006`):** ทุกคำขอภายใต้ `/e/:slug` ต้องตั้งค่า `app.current_event_id` ใน PostgreSQL Session หลังผ่าน NestJS Guard ชั้นที่ 2 และตรวจสอบ `resource.event_id === req.event.id` ในทุก Service/Repository
2. **การคำนวณตารางเหรียญและคะแนนสด (`RULE-02`):** คำนวณตารางเหรียญจาก `placements` (เรียงแบบ Olympic ทอง→เงิน→ทองแดง รองรับอันดับ 3 ร่วม) และคำนวณตารางคะแนนจาก `match_entries` ไม่เก็บยอดสะสมซ้ำซ้อนในตาราง `teams`
3. **การคุ้มครองบัญชีผู้ใช้ร่วมข้ามงาน (`DEC-SEC-001 Option A`):** บัญชีกลางใน `users` เข้าร่วมได้หลายงาน แต่แอดมินสถาบันจัดการได้เฉพาะ `event_memberships` ของงานตนเอง การตั้ง/รีเซ็ตรหัสผ่านใช้ One-Time Token อายุไม่เกิน `24 ชั่วโมง`
4. **การคุ้มครองข้อมูลส่วนบุคคลและภาษาไทย (`DEC-BIZ-014`, `DEC-BIZ-018`):** เก็บข้อมูลส่วนบุคคล `365 วัน` หลังปิดงานแล้วทำ Anonymize โดยไม่กระทบยอดเหรียญ บังคับเก็บ Consent ก่อนบันทึกนักกีฬา แสดงวันที่บนหน้าเว็บเป็น พ.ศ. และจัดเก็บในฐานข้อมูลเป็น ISO-8601 UTC
