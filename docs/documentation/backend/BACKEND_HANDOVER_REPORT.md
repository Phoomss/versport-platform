# Versport Platform — Backend Handover & Continuation Report

> **อัปเดตล่าสุด:** 2026-12-10
> **Branch ปัจจุบัน:** `chore/backend-hardening` (`ec88fb7`)
> **ขอบเขต:** Backend-Only (`packages/shared`, `packages/database`, `apps/api`, `apps/worker`, `tests/load`) — ไม่แตะ `apps/web`
> **เอกสารอ้างอิงหลัก:**
> - แผนการพัฒนา: `docs/documentation/backend/VERSPORT_BE_DEV_PLAN.md`
> - รายงานความพร้อม Production: `docs/documentation/backend/BACKEND_READINESS_REPORT.md`
> - สัญญา API (OpenAPI 3.1): `docs/documentation/backend/openapi.json` (**121 paths**)

---

## 1. สถานะปัจจุบัน (What Is Done)

การพัฒนา Backend ตามแผน **Sprint 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4** เสร็จครบทุกโมดูลหลักแล้ว (**0 `TODO` ค้างในโค้ด**, ผ่าน CI ทั้งหมด):

| ตัวชี้วัด | ผลลัพธ์ล่าสุด |
|---|---|
| Domain Modules (`apps/api`) | **15/15 Modules** ครบ (`audit`, `auth`, `tenant-context`, `users`, `events`, `venues`, `sports-divisions`, `teams-athletes`, `entries`, `matches-scoring`, `realtime`, `notifications`, `disputes`, `placements-certificates`, `news-media`) |
| Background Workers (`apps/worker`) | **5/5 Processors** (`email`, `media`, `certificate`, `notification`, `export`) + **5/5 Schedulers** (`idempotency-cleanup`, `news-publisher`, `match-reminder`, `outbox-poller`, `pdpa-anonymizer`) |
| OpenAPI 3.1 Contract | **121 paths** ส่งออกอัตโนมัติที่ `docs/documentation/backend/openapi.json` |
| API Tests (`@versport/api test:cov`) | **24/24 Test Suites, 133/133 Tests PASS** (Stmts `91.75%` / Branches `71.76%` / Funcs `92.05%` / Lines `91.95%`) |
| Worker Tests (`@versport/worker test`) | **6/6 Tests PASS** (รวม **139 Backend Tests PASS 100%**) |
| Lint / Typecheck / Format / Build | **PASS (0 errors, 0 warnings)** ทุกแพ็กเกจ Backend |

### ลำดับ Stacked Branches จาก `develop` → `HEAD`

| ลำดับ | Branch | Commit | สรุปเนื้อหา |
|---|---|---|---|
| 1 | `feat/core-infra` | `2f8f41d` | Sprint 0: Core Infra (Audit, Storage Magic Bytes + Rollback, BullMQ Producer, Idempotency, Pino/Health/Metrics/Sentry/Redis Throttler, EmailProcessor, IdempotencyCleanup) |
| 2 | `feat/events-management` | `014e180` | Sprint 1.1A: `EventsModule` (CRUD, Theme Studio, Clone, Lifecycle, Branding, Public Profile) |
| 3 | `feat/venues-sports-divisions` | `7f901d5` | Sprint 1.1B: `VenuesModule` & `SportsDivisionsModule` (CRUD, Rulebook PDF, Cover WebP, ON DELETE RESTRICT) |
| 4 | `feat/teams-entries-news` | `a04a644` | Sprint 1.2: Teams, Entries (`<=32`), News CMS, Worker `MediaProcessor` (WebP `<=300KB`) & `NewsPublisherScheduler` |
| 5 | `feat/matches-scoring-core` | `f2c2ca0` | Sprint 1.3: Migration `verified_at`/`officialized_at`, Manual Bracket DAG, Conflict Detector, Multi-Sport Validator, 6-State Machine + Optimistic Lock + Idempotency, ACID Auto-Advance, Exceptions, Unlock Cascade |
| 6 | `feat/placements-medal-tally` | `29a5086` | Sprint 1.4: Official Placements (single/shared 3rd) + Dynamic Olympic Medal Tally + Redis Cache (**จบ Phase 1 MVP**) |
| 7 | `feat/athletes-eid-checkin` | `f3be332` | Sprint 2.1: Migration `rejection_reason`/`ticker_expires_at`, Athlete PDPA/Window/BR-005, Admin Verify/Reject & Digital E-ID JWT, `entry_athletes` Row-Lock Quota & Individual Sports, QR Match Check-in |
| 8 | `feat/realtime-obs-gallery` | `50bd875` | Sprint 2.2: `RealtimeModule` (`RedisIoAdapter`, `LiveScoreGateway`, `GET /obs/overlay/:token`, REST `/live`), Media Gallery & Live Ticker Auto-Expiry (**จบ Phase 2**) |
| 9 | `feat/auto-scheduler-standings` | `04f8304` | Sprint 3.1: `AutoSchedulerService` (Knockout/Round-Robin/Group-Knockout/Ranking + Constraint Solver) & `StandingsService` (Multi-Way Tie-Breaker + Redis Cache) |
| 10 | `feat/disputes-certificates` | `0984dca` | Sprint 3.2: `DisputesModule` (30m window, private evidence, `FOR UPDATE`, review) + E-Certificates API + `GET /verify/:verify_code` (PDPA Whitelist) + Zero-Chromium `CertificateProcessor` (`pdf-lib`) |
| 11 | `feat/outbox-exports-pdpa` | `867c9c4` | Sprint 3.3: `NotificationsModule` (Web Push/LINE OA + Outbox), Official Exports (`XLSX`/`PDF`), Super Admin Reports, Worker `MatchReminder`/`OutboxPoller`/`Notification`/`Export`/`PdpaAnonymizer` (**จบ Phase 3**) |
| 12 | `chore/backend-hardening` | `ec88fb7` | Phase 4: Security/RLS/Fuzzing/Concurrency Suite, Worker Unit Tests, OpenAPI 3.1 Export Script, 500-VU k6 Stress Script, Readiness Report (**HEAD ปัจจุบัน**) |

---

## 2. งานที่เหลือสำหรับกลับมาทำต่อ (Actionable Backlog)

### กลุ่ม P1 — ปิดช่องว่างระดับ Production (แนะนำทำเป็นอย่างแรกเมื่อกลับมาต่อ)

> แนะนำแตก branch ใหม่ชื่อ `feat/backend-polish-p1` จาก `chore/backend-hardening`

- [ ] **P1.1 QR Code มาตรฐาน (ISO/IEC 18004) ใน E-Certificate PDF (`FR-08.4`)**
  - **ไฟล์:** `apps/worker/package.json`, `apps/worker/src/processors/certificate.processor.ts`
  - **ปัญหาปัจจุบัน:** เมธอด `drawVerificationMatrix()` วาดตารางจาก SHA-256 hash ยังไม่ใช่ QR Code มาตรฐานที่กล้องมือถือสแกนเปิด URL `/verify/:verifyCode` ได้จริง
  - **วิธีแก้:** ติดตั้ง `qrcode` (`pnpm --filter @versport/worker add qrcode && pnpm --filter @versport/worker add -D @types/qrcode`) แล้วใช้ `QRCode.create(data.verifyUrl, { errorCorrectionLevel: 'M' })` วาดโมดูลจริงด้วย `page.drawRectangle(...)` ใน `pdf-lib` + เพิ่มเทสต์ตรวจใน `apps/worker/test/worker-processors.test.mjs`

- [ ] **P1.2 ใส่ไฟล์ฟอนต์ไทยจริง (Sarabun SIL OFL) และเปิดใช้งานในทั้ง Certificate & Export PDF (`FR-08.4`, `FR-12.2`)**
  - **ไฟล์:** `apps/worker/assets/fonts/Sarabun-Regular.ttf`, `apps/worker/assets/fonts/Sarabun-Bold.ttf`, `apps/worker/src/processors/export.processor.ts`, `apps/worker/nest-cli.json`
  - **ปัญหาปัจจุบัน:** `apps/worker/assets/fonts/` ยังไม่มีไฟล์ `.ttf` จริง ทำให้ `CertificateProcessor` fallback ไป `Helvetica` (อักษรไทยถูกแทนด้วย `?`) และ `ExportProcessor.buildPdfSummary()` ยังใช้ `StandardFonts.Helvetica` อย่างเดียว
  - **วิธีแก้:**
    1. ดาวน์โหลดฟอนต์โอเพนซอร์ส `Sarabun-Regular.ttf` และ `Sarabun-Bold.ttf` (Google Fonts / SIL OFL) วางใน `apps/worker/assets/fonts/`
    2. อัปเดต `ExportProcessor.buildPdfSummary()` ให้ register `@pdf-lib/fontkit` และฝังฟอนต์ไทยแบบเดียวกับ `CertificateProcessor`
    3. ตรวจ `apps/worker/nest-cli.json` / Dockerfile ให้คัดลอก `assets/fonts/**` เข้า build output ด้วย
    4. เพิ่มเทสต์ใน `worker-processors.test.mjs` ยืนยันการเรนเดอร์ข้อความภาษาไทย (สระ/วรรณยุกต์) ได้โดยไม่ตก fallback

- [ ] **P1.3 LINE OA Webhook Receiver (`FR-10.1`)**
  - **ไฟล์ใหม่:** `apps/api/src/modules/notifications/controllers/line-webhook.controller.ts` + เมธอดใน `notifications.service.ts`
  - **เป้าหมาย:** สร้าง `POST /api/v1/webhooks/line` (`@Public()`) ที่ตรวจลายเซ็น `X-Line-Signature` ด้วย HMAC-SHA256 (`LINE_CHANNEL_SECRET` จาก `env.schema.ts`):
    - เมื่อได้รับ event `unfollow` → ปิด `push_subscriptions.isActive = false` สำหรับ `lineUserId` นั้นอัตโนมัติ
    - เมื่อได้รับ event `follow` → บันทึก log / ตอบกลับพร้อมลิงก์ผูกทีม

- [ ] **P1.4 Public Venue QR Shortcut Endpoint (`FR-05.1`)**
  - **ไฟล์:** `apps/api/src/modules/venues/controllers/public-venues.controller.ts`, `apps/api/src/modules/venues/services/venues.service.ts`
  - **เป้าหมาย:** เพิ่ม `GET /api/v1/public/venues/qr/:token` (`@Public()`) เพื่อสแกน QR ป้ายสนามแล้วคืนข้อมูลสนาม + ข้อมูล Event (`slug`, `name`) + ตารางแมตช์ที่กำลังจะแข่งในสนามนั้นทันที (คืน `404` หาก event ไม่ public หรือ token ไม่ถูกต้อง)

---

### กลุ่ม P2 — Feature เสริม (Optional / ทำเมื่อฝั่ง Frontend หรือผู้ใช้ร้องขอ)

- [ ] **P2.1 Bulk Import นักกีฬา (`FR-04.2`):** เพิ่ม `POST /api/v1/e/:slug/teams/:teamId/athletes/bulk-import` (รับ JSON array หรือ CSV) สำหรับ Team Manager พร้อมบังคับตรวจ PDPA consent, registration window และ BR-005 duplicate check แบบ all-or-nothing หรือ partial report
- [ ] **P2.2 Offline Batch Score Sync (`FR-06.3`):** เพิ่ม `POST /api/v1/e/:slug/matches/:matchId/score/sync-batch` สำหรับรับคิวอัปเดตสกอร์ออฟไลน์หลายรายการรวดเดียว (ปัจจุบัน Frontend replay ทีละรายการด้วย `Idempotency-Key` + `version` บน `PATCH /score` ได้แล้ว)
- [ ] **P2.3 ขยาย `EventStatus` Enum เป็น `pending` / `suspended` (`FR-13.4`):** หากต้องการครบตาม FR-13.4 ให้เพิ่ม Prisma migration ขยาย enum `EventStatus` (`draft | pending | active | suspended | archived`) และปรับ `EventLifecycleGuard` + `EventsService` state machine
- [ ] **P2.4 Server-Side Social Card PNG (`FR-09.2`):** หากไม่สร้างบน Frontend Canvas ให้เพิ่ม `GET /api/v1/public/e/:slug/matches/:matchId/social-card.png` ใช้ `sharp` (composite SVG text + team colors + score) แคชใน Redis/S3

---

### กลุ่ม P3 — Runtime & Infrastructure Verification (ต้องรันเมื่อเปิด Docker Infra จริง)

> ปัจจุบันเทสต์ 139 ข้อรันผ่านด้วย Mock DB/Redis/S3 — ก่อนขึ้น Production ต้องรันตรวจสอบบน Infra จริงดังนี้:

- [ ] **P3.1 PostgreSQL 16 RLS Live Integration Test (`T06`):**
  1. `pnpm infra:up && pnpm db:migrate:deploy && pnpm db:seed`
  2. เชื่อมต่อด้วย role `versport_app` (`NOBYPASSRLS`) ยิง query ข้าม tenant และทดลอง `UPDATE`/`DELETE` บน `audit_logs` เพื่อยืนยันว่า PostgreSQL Engine ปฏิเสธจริง
  3. รัน `EXPLAIN ANALYZE` บน Hot Queries (Public Matches Filter, Medal Tally, Standings, Bracket, Audit Logs) ตรวจยืนยันไม่มี Seq Scan บนตารางใหญ่
- [ ] **P3.2 Real Socket.IO + Redis 7+ Adapter & MinIO E2E Smoke Test:**
  1. เปิด `apps/api` + `apps/worker` คู่กับ Redis + MinIO จริง
  2. ทดสอบ WebSocket `/live` latency `<= 1s`, OBS overlay หลัง rotate token ถูกตัดสายทันที, อัปโหลดภาพ → บีบอัด WebP `<= 300KB` จริง, ออก E-Certificate → เปิดไฟล์ PDF ตรวจอักษรไทยและสแกน QR จริง
- [ ] **P3.3 Load Testing (`T30`, `NFR-02`, `NFR-06`):**
  - รัน `API_BASE_URL=http://localhost:4000 EVENT_SLUGS=<slug> k6 run tests/load/k6-scoreboard-stress.js` ยืนยัน 500 VUs, `p95 <= 500ms`, `p99 <= 1000ms`, error `< 1%`
- [ ] **P3.4 Backup/Restore & Cold-Start Deployment Drill (`NFR-09`):**
  - ซ้อม `pg_dump` / `pg_restore` (เป้า `RTO <= 60m`, `RPO <= 15m`) และซ้อม Cold-Start Docker Compose บนสเปก `2 vCPU / 4 GB RAM` (เสร็จใน `<= 15 นาที`)

---

## 3. Quick Start เมื่อกลับมาทำงานต่อ

```bash
# 1. ตรวจสถานะ branch ปัจจุบัน
git status
git branch -a

# 2. ถ้าจะเริ่มปิดงานกลุ่ม P1 ให้แตก branch ใหม่จาก chore/backend-hardening
git checkout chore/backend-hardening
git checkout -b feat/backend-polish-p1

# 3. รันชุดตรวจสอบ Backend ทั้งหมด (ควรผ่าน 100% ก่อนเริ่มแก้)
pnpm format:check
pnpm --filter @versport/api lint && pnpm --filter @versport/worker lint
pnpm --filter @versport/api typecheck && pnpm --filter @versport/worker typecheck
pnpm --filter @versport/api test:cov
pnpm --filter @versport/worker test

# 4. หลังเพิ่ม/แก้ Endpoint อย่าลืมอัปเดต OpenAPI contract
pnpm --filter @versport/api openapi:export
```

### หมายเหตุเรื่อง Git Merge เข้า `develop`
- ปัจจุบันทุก branch ของ Backend ถูก stack เรียงต่อกันจนถึง `chore/backend-hardening` (`ec88fb7`)
- หากต้องการรวมทั้งหมดเข้า `develop` ในครั้งเดียวสามารถเปิด PR จาก `chore/backend-hardening` → `develop` หรือเปิด PR ทีละ Sprint ตามลำดับในตารางหัวข้อ 1 ได้ทันที (หลังแก้ P1 เสร็จค่อยรวมเข้าสายเดียวกัน)
