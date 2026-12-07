# 02 — Overall Description (SRS Baseline v1.0.0)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---

## 2.1 Product Perspective & Approved System Architecture
Versport เป็นแพลตฟอร์มเว็บแบบ **Path-Based Multi-Tenant (`/e/:slug`)** บนฐานข้อมูลส่วนกลางชุดเดียว (`PostgreSQL 16` + `Redis 7+`) ที่ป้องกันข้อมูลข้ามสถาบันแบบ Defense-in-Depth ด้วย `event_id NOT NULL` + Composite Tenant FK + PostgreSQL RLS (`DEC-DB-001 Option A`) คู่กับ Middleware 4.5 ชั้น (`DEC-SEC-006`)

```mermaid
flowchart TD
    PUB["Public / Fan & PR (Mobile PWA - Zero Login)"]
    SK["Scorekeeper (Offline-First Field PWA)"]
    TM["Team Manager (Web Back-Office)"]
    EA["Event Admin (Tenant Back-Office)"]
    SA["Super Admin (Platform Admin + Optional TOTP MFA)"]
    OBS["OBS Studio Crew (Read-Only Overlay Token)"]

    FE["Frontend: Next.js 14+ / React 18+ / TypeScript PWA"]
    BE["Backend: Node.js 20 LTS (TS + NestJS/Express) + Prisma ORM"]
    MW["4.5-Layer Middleware + PostgreSQL RLS Session Context"]
    DB["PostgreSQL 16 (25 Approved Tables, UUID v7, WAL Archiving)"]
    RD["Redis 7+ (Cache, WebSocket Pub/Sub, Rate Limit, Token Revoke)"]
    S3["Object Storage (Cloudflare R2 / AWS S3 - WebP <= 300KB)"]
    OUT["Transactional Outbox Worker (Web Push VAPID + LINE Messaging API)"]
    MAIL["Email / SMTP Service (One-Time Activation/Reset Token <= 24h)"]

    PUB -->|"HTTPS /e/:slug"| FE
    SK -->|"HTTPS + IndexedDB Queue"| FE
    TM -->|"HTTPS"| FE
    EA -->|"HTTPS"| FE
    SA -->|"HTTPS"| FE
    OBS -->|"HTTPS /obs/overlay/:token"| FE

    FE -->|"REST + WebSocket (Polling Fallback)"| BE
    BE --> MW
    MW --> DB
    MW --> RD
    BE --> S3
    BE --> OUT
    BE --> MAIL
```

## 2.2 Approved Technology Stack & Operating Environment (`DEC-TECH-001`, `DEC-TECH-002`, `DEC-BIZ-018`, `NFRA-09`)
| Layer | Approved Baseline Standard |
|---|---|
| **Frontend / PWA** | Next.js 14+ / React 18+ / TypeScript, Tailwind CSS (Dynamic CSS Theme Engine), IndexedDB Offline Queue, HTML5 Canvas Social Card |
| **Backend Runtime & ORM** | **Node.js 20 LTS (TypeScript + NestJS/Express)** + **Prisma ORM** + Zod/DTO Validation (`DEC-TECH-001`, `DEC-TECH-005`) |
| **Real-Time Engine** | **WebSocket (`Socket.IO` / `ws`) + Redis Pub/Sub** พร้อม REST Polling Fallback (`DEC-TECH-002`) |
| **Database & Cache** | **PostgreSQL 16** (`UUID v7` PKs, Composite Tenant FK, RLS, WAL Archiving) + **Redis 7+** (`DEC-DB-001`, `DEC-DB-002`, `NFR-09`) |
| **Security & Auth** | **`Argon2id`**, JWT Access (`15 min`) + Refresh Token Rotation (`7 days`, `HttpOnly; Secure; SameSite=Lax`), Rate Limit `5/15m` + Lockout `15m`, Helmet Headers, Magic Bytes Upload Check, Optional TOTP MFA for Super Admin (`DEC-SEC-003`, `DEC-SEC-004`) |
| **Notifications** | Transactional Outbox Pattern → **Web Push (VAPID)** & **LINE Messaging API** (Timeout `5s`, Retry `3` — LINE Notify excluded) (`DEC-TECH-004`) |
| **Observability & CI** | Pino Structured JSON Logs (90d retention), `/health`, Prometheus/Sentry Alerting (`5xx > 2%` or `p95 > 1s` for 5m), ESLint + Prettier + Typecheck + Coverage `>= 70%` Core Logic (`DEC-TECH-006`, `NFR-11`, `NFR-13`) |
| **Supported Clients** | iOS 16+ (Safari), Android 11+ (Chrome 110+), Desktop Chrome/Edge/Firefox (latest 2 versions), OBS Studio 29+; Breakpoints: Mobile `360–430px`, Tablet `768px`, Desktop `1280px+` (`NFR-01`, `NFR-12`) |
| **Deployment Baseline (`T08`)** | `2 vCPU (x86_64/ARM64)`, `4 GB RAM`, `>= 50 Mbps` Broadband, Docker Compose including `pull`/`build` + Seed + Smoke Test `<= 15 min` across 2 clean runs (`NFRA-09`) |

## 2.3 Approved Design Constraints, Assumptions & Dependencies
1. **Strict Tenant Isolation (`DEC-DB-001 Option A`, `DEC-SEC-006`):** ทุก Request หลัง Middleware Layer 2 ต้องตั้งค่า `app.current_event_id` ใน PostgreSQL Session และตรวจ `resource.event_id === req.event.id` ในทุก Service/Repository
2. **Real-Time Derived Aggregates (`RULE-02`):** คำนวณตารางเหรียญ (`placements`, เรียงแบบ Olympic ทอง→เงิน→ทองแดง) และตารางคะแนน (`match_entries`) สด/แคช ไม่เก็บยอดสะสมใน `teams`
3. **Dual-Role Account Separation (`DEC-SEC-001 Option A`):** บัญชีกลางใน `users` เข้าร่วมได้หลายงาน; Event Admin จัดการได้เฉพาะ `event_memberships` ของงานตนเอง; Activation/Reset ใช้ One-Time Token อายุ `<= 24 ชั่วโมง`
4. **PDPA & Localization (`DEC-BIZ-014`, `DEC-BIZ-018`):** เก็บ PII `365 วัน` หลังปิดงานแล้ว Anonymize; บังคับ Consent ก่อนบันทึกนักกีฬา; หน้า UI แสดงวันที่ พ.ศ. และจัดเก็บฐานข้อมูลเป็น ISO-8601 UTC
5. **Confirmed Assumptions:** อุปกรณ์ Scorekeeper หน้าสนามรัน iOS 16+/Android 11+ รองรับกล้อง QR, Service Worker และ IndexedDB; สถาบันมีบัญชีอีเมลใช้งานจริงสำหรับรับลิงก์ Activation/Reset `<= 24h` และมี LINE OA Quota สำหรับเหตุการณ์สำคัญ
