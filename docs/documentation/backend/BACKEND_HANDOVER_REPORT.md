# Versport Platform — Backend Handover & Continuation Report

> **อัปเดตล่าสุด:** 2026-12-13
> **Branch ปัจจุบัน:** `chore/p3-runtime-verification`
> **ขอบเขต:** Backend-Only (`packages/shared`, `packages/database`, `apps/api`, `apps/worker`, `infra/`, `tests/`) — ไม่แตะ `apps/web`
> **เอกสารอ้างอิงหลัก:**
> - แผนการพัฒนา: `docs/documentation/backend/VERSPORT_BE_DEV_PLAN.md`
> - รายงานความพร้อม Production: `docs/documentation/backend/BACKEND_READINESS_REPORT.md`
> - รายงานตรวจสอบ Runtime & Infra จริง (P3): `docs/documentation/backend/P3_RUNTIME_VERIFICATION_REPORT.md`
> - สัญญา API (OpenAPI 3.1): `docs/documentation/backend/openapi.json` (**125 paths**)

---

## 1. สถานะปัจจุบัน (What Is Done)

การพัฒนา Backend ตามแผน **Sprint 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4** เสร็จครบทุกโมดูลหลักแล้ว (**0 `TODO` ค้างในโค้ด**, ผ่าน CI ทั้งหมด):

| ตัวชี้วัด | ผลลัพธ์ล่าสุด |
|---|---|
| Domain Modules (`apps/api`) | **15/15 Modules** ครบ (`audit`, `auth`, `tenant-context`, `users`, `events`, `venues`, `sports-divisions`, `teams-athletes`, `entries`, `matches-scoring`, `realtime`, `notifications`, `disputes`, `placements-certificates`, `news-media`) |
| Background Workers (`apps/worker`) | **5/5 Processors** (`email`, `media`, `certificate`, `notification`, `export`) + **5/5 Schedulers** (`idempotency-cleanup`, `news-publisher`, `match-reminder`, `outbox-poller`, `pdpa-anonymizer`) |
| OpenAPI 3.1 Contract | **125 paths** ส่งออกอัตโนมัติที่ `docs/documentation/backend/openapi.json` |
| API Tests (`@versport/api test:cov`) | **24/24 Test Suites, 139/139 Tests PASS** (Stmts `91.93%` / Branches `71.39%` / Funcs `92.28%` / Lines `92.13%`) |
| Worker Tests (`@versport/worker test`) | **6/6 Tests PASS** (รวม **145 Backend Tests PASS 100%**) |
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
| 12 | `chore/backend-hardening` | `ec88fb7` / `efd862a` | Phase 4: Security/RLS/Fuzzing/Concurrency Suite, Worker Unit Tests, OpenAPI 3.1 Export Script, 500-VU k6 Stress Script, Readiness & Handover Reports |
| 13 | `feat/backend-polish-p1` | `4ee6329` | P1 Production Polish: Real ISO/IEC 18004 QR Code & Sarabun Thai TTF Fonts in Worker PDFs, LINE OA Webhook HMAC-SHA256 (`POST /api/v1/webhooks/line`), Venue QR Verification |
| 14 | `feat/backend-polish-p2` | `97b608f` | P2 Enhancements: `EventStatus` `pending`/`suspended` migration & guard (`FR-13.4`), Bulk Import Athletes (`FR-04.2`), Offline Batch Score Sync (`FR-06.3`), Zero-Chromium Social Card PNG (`FR-09.2`) |
| 15 | `chore/p3-runtime-verification` | `HEAD` | P3 Live Runtime & Infra Verification: PostgreSQL 16 RLS + `EXPLAIN ANALYZE` (`T06`), Live Socket.IO/MinIO/Worker E2E (`16ms` WS, Thai PDF+QR), 500-VU k6 Stress (`p95=355ms`, `1,426 req/s`), `pg_dump/pg_restore` (`RTO 1.23s`), Cold-Start Docker Builds (`2m05s`), Production RLS/BullMQ/Dockerfile Fixes |

---

## 2. งานที่เหลือสำหรับกลับมาทำต่อ (Actionable Backlog)

### กลุ่ม P1 — ปิดช่องว่างระดับ Production (**เสร็จครบ 100% บน branch `feat/backend-polish-p1`**)

- [x] **P1.1 QR Code มาตรฐาน (ISO/IEC 18004) ใน E-Certificate PDF (`FR-08.4`):** ติดตั้ง `qrcode` + `@types/qrcode` และอัปเดต `CertificateProcessor.drawScannableQrCode()` วาดโมดูล QR จริงพร้อม quiet zone ชี้ไป `/verify/:verifyCode`
- [x] **P1.2 ฟอนต์ไทยจริง (Sarabun SIL OFL) ใน Certificate & Export PDF (`FR-08.4`, `FR-12.2`):** ติดตั้ง `apps/worker/assets/fonts/Sarabun-Regular.ttf` และ `Sarabun-Bold.ttf` + สร้าง `apps/worker/src/utils/thai-font.util.ts` และเปิดใช้ `@pdf-lib/fontkit` ในทั้ง `CertificateProcessor` และ `ExportProcessor`
- [x] **P1.3 LINE OA Webhook Receiver (`FR-10.1`):** สร้าง `POST /api/v1/webhooks/line` (`LineWebhookController` + `NotificationsService.handleLineWebhook`) ตรวจ `X-Line-Signature` HMAC-SHA256 ด้วย `timingSafeEqual` บน `rawBody` และ deactivate subscription อัตโนมัติเมื่อผู้ใช้ `unfollow`
- [x] **P1.4 Public Venue QR Shortcut Endpoint (`FR-05.1`):** ยืนยันการทำงานครบแล้วที่ `GET /api/v1/public/venues/qr/:qrCodeToken` (`PublicVenuesController` + `VenuesService.getPublicVenueByQrToken`)

---

### กลุ่ม P2 — Feature เสริม (**เสร็จครบ 100% บน branch `feat/backend-polish-p2`**)

- [x] **P2.1 Bulk Import นักกีฬา (`FR-04.2`):** เพิ่ม `POST /api/v1/e/:slug/teams/:teamId/athletes/bulk-import` (`TeamAthletesController` + `AthletesService.bulkImportAthletes`) รองรับโหมด `atomic` (rollback ทั้งชุดด้วย `409`) และ `partial` (นำเข้าแถวที่ถูกต้อง + รายงานแถวซ้ำ) พร้อมตรวจ PDPA consent, registration window และ BR-005 duplicate check
- [x] **P2.2 Offline Batch Score Sync (`FR-06.3`):** เพิ่ม `POST /api/v1/e/:slug/matches/:matchId/score/sync-batch` (`TenantMatchesController` + `MatchesScoringService.syncOfflineScoreBatch`) ประมวลผลคิวออฟไลน์เรียงตามลำดับพร้อม `Idempotency-Key`, หยุดทันทีเมื่อเจอ `conflict`/`failed`, ทำเครื่องหมายรายการถัดไปเป็น `skipped`, และคืน `latestMatch` สำหรับ client reconcile
- [x] **P2.3 ขยาย `EventStatus` Enum เป็น `pending` / `suspended` (`FR-13.4`):** เพิ่ม Prisma migration `20261213000001_extend_event_status_lifecycle` ขยาย enum `event_status` เป็น `draft | pending | active | suspended | archived`, อัปเดต `ALLOWED_EVENT_STATUS_TRANSITIONS` + `PlatformReportsService`, บล็อก mutating request เมื่อ `suspended` ด้วย `403 EVENT_SUSPENDED` ใน `EventLifecycleGuard` และซ่อนจาก Public/OBS endpoints
- [x] **P2.4 Server-Side Social Card PNG (`FR-09.2`):** เพิ่ม `GET /api/v1/public/e/:slug/matches/:matchId/social-card.png` (`PublicLiveMatchController` + `SocialCardService`) เรนเดอร์การ์ดผลแข่งขัน `1200x630` PNG แบบ Zero-Chromium (SVG → PNG ด้วย `sharp`) พร้อมป้าย `PROVISIONAL`/`OFFICIAL RESULT` (`BR-007`) และ XML escaping ป้องกัน injection

---

### กลุ่ม P3 — Runtime & Infrastructure Verification (**เสร็จครบ 100% บน branch `chore/p3-runtime-verification`**)

> รายละเอียดผลทดสอบฉบับเต็มและบั๊กระดับ Production 5 รายการที่แก้ไขแล้วดูได้ที่ `docs/documentation/backend/P3_RUNTIME_VERIFICATION_REPORT.md`

- [x] **P3.1 PostgreSQL 16 RLS Live Integration Test (`T06`):** รัน `tests/verification/p3-rls-and-query-plan.sql` ด้วย `versport_app` (`NOBYPASSRLS`) ยืนยัน 22/22 FORCE RLS tables, บล็อก Cross-Tenant `SELECT/INSERT/UPDATE/DELETE` (`42501`), บล็อก `audit_logs UPDATE/DELETE` และตรวจ 32 indexes + `EXPLAIN ANALYZE` ผ่านทั้งหมด
- [x] **P3.2 Real Socket.IO + Redis 7+ Adapter & MinIO E2E Smoke Test:** รัน `tests/verification/p3-live-e2e-smoke.mjs` ผ่านครบ 9/9 checks — WS `/live` latency **`16 ms`** (`<= 1s`), OBS disconnect เมื่อ rotate token, MinIO + Worker WebP **`2.95 KB`** (`<= 300KB`), E-Cert PDF ฟอนต์ไทย Sarabun + QR **`16.7 KB`** + `/verify` PDPA whitelist และ Social Card PNG `1200x630`
- [x] **P3.3 Load Testing (`T30`, `NFR-02`, `NFR-06`):** รัน `grafana/k6` ที่ **500 concurrent VUs** (65,418 requests, `1,426.3 req/s`) ผ่านทุก SLA — **`p95 = 355.03 ms`** (`<= 500ms`), **`p99 = 451.22 ms`** (`<= 1000ms`), Error **`0.00%`** (`< 1%`), Checks **`99.99%`**
- [x] **P3.4 Backup/Restore & Cold-Start Deployment Drill (`NFR-07`, `NFR-09`):** ซ้อม `pg_dump -Fc` + `pg_restore` ครบจบใน **`1.23 s`** (RTO `<= 60m`) คืนครบทั้ง 22 RLS tables & 3 resolver functions และซ้อม Cold-Start Docker Build (`apps/api/Dockerfile` + `apps/worker/Dockerfile` บน `node:22-alpine`) เสร็จใน **`2m 05s`** (`<= 15m`) พร้อมฟอนต์ไทยครบใน image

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
- ปัจจุบันทุก branch ของ Backend ถูก stack เรียงต่อกันจนถึง `chore/p3-runtime-verification`
- งานพัฒนาและทดสอบ Backend ทั้งหมด (**Sprint 0 → Phase 4 + P1 + P2 + P3**) เสร็จสมบูรณ์ 100% พร้อมสำหรับเปิด PR รวมเข้า `develop` ได้ทันที
