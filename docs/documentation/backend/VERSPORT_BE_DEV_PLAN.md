# แผนการพัฒนา Backend-Only — Versport Platform

> **ขอบเขตเอกสาร:** เฉพาะฝั่ง **Backend ล้วน 100%** (`apps/api`, `apps/worker`, `packages/database`, `packages/shared`, `infra`, `tests/load`) **ไม่รวมงาน Frontend (`apps/web`) ใดๆ ทั้งสิ้น**
> **มาตรฐานอ้างอิง:** SRS Baseline v1.1.0 (`CR-001`) — [Versport_SRS_Final_v1.1.0_TH.md](../../SRS_BASELINE_v1.1.0/Versport_SRS_Final_v1.1.0_TH.md) · [FOLDER_STRUCTURE.md](../../architecture/FOLDER_STRUCTURE.md)
> **สถานะอ้างอิงจาก Git:** Branch `develop` @ `0e387a6`

---

## 1. สถานะปัจจุบันของ Backend (Baseline Snapshot)

ก่อนเริ่มวางแผนงานที่เหลือ ตรวจสอบสถานะโค้ดปัจจุบันใน Monorepo ได้ดังนี้:

| ส่วนประกอบ | สถานะปัจจุบัน | รายละเอียดที่มีอยู่แล้ว | ช่องว่างที่ต้องพัฒนาต่อ |
|---|---|---|---|
| **Database (`packages/database`)** | เสร็จฐานแล้ว | [schema.prisma](../../../packages/database/prisma/schema.prisma) (25 ตาราง, UUID v7, Composite Tenant FK), Migrations + RLS (`versport_app`), Seed, `TenantPrismaService` | Minor Migration เสริมบางฟิลด์ (เช่น `matches.verified_at` สำหรับหน้าต่างทักท้วง 30 นาที, `news.ticker_expires_at`, ฟิลด์สถานะ/เหตุผลปฏิเสธนักกีฬา) |
| **Shared (`packages/shared`)** | เสร็จฐานแล้ว | [error-codes.ts](../../../packages/shared/src/constants/error-codes.ts), [queues.ts](../../../packages/shared/src/constants/queues.ts), [rbac.ts](../../../packages/shared/src/constants/rbac.ts), [jsonb.schema.ts](../../../packages/shared/src/schemas/jsonb.schema.ts), `date-th.ts` | เพิ่ม JSONB Schemas (`scoringConfig`, `qualificationConfig`, `notificationTypes`), Standard Pagination DTO และ HTML Sanitizer Config |
| **API Core & Infra (`apps/api`)** | ทำแล้ว ~60% | `DatabaseModule`, `RedisModule`, `HealthModule` (DB), `GlobalExceptionFilter`, `RequestIdInterceptor`, `ZodValidationPipe`, Global Layer 1 Guards (`JwtAuthGuard`, `ActiveUserGuard`), `SuperAdminGuard` | `StorageModule` (S3/R2/MinIO + Magic Bytes), `QueueModule` (`@nestjs/bullmq` Producer), `IdempotencyService`, `nestjs-pino` + PII Redaction, Redis Health + `/metrics` (`prom-client`), Global `@nestjs/throttler`, `@sentry/nestjs` |
| **API Domain Modules (`apps/api/src/modules`)** | ทำแล้ว **3 / 14** โมดูล | `auth`, `tenant-context` (Guards 4.5 ชั้น), `users` (Self/Platform/Event Memberships + Scorekeeper Assignment) พร้อม Unit/HTTP Tests | **อีก 11 โมดูลยังเป็น Stub ว่าง:** `audit`, `events`, `venues`, `sports-divisions`, `teams-athletes`, `entries`, `matches-scoring`, `realtime`, `disputes`, `placements-certificates`, `news-media` |
| **Worker (`apps/worker`)** | โครง Stub 100% | [worker.module.ts](../../../apps/worker/src/worker.module.ts) ลงทะเบียน 5 Queues + 3 Schedulers แล้ว | **ยังไม่มี Logic จริงทั้ง 5 Processors** (`email`, `media`, `certificate`, `notification`, `export`) **และ 3+ Schedulers** (`idempotency-cleanup`, `outbox-poller`, `pdpa-anonymizer` + `news-publisher`, `match-reminder`) และยังไม่มีไฟล์ฟอนต์ไทยใน `apps/worker/assets/fonts/` |
| **Load & Stress Test (`tests/load`)** | Template เบื้องต้น | [k6-scoreboard-stress.js](../../../tests/load/k6-scoreboard-stress.js) ยิงเฉพาะ `/health` | ขยายสคริปต์ยิงจริง 500 VU (REST + WebSocket + Scoring) ตาม `NFR-02`, `NFR-06` |

---

## 2. ข้อกำหนดควบคุมเชิงวิศวกรรมฝั่ง Backend (Guardrails & Boundaries)

ทุกโมดูลและ Sprint ต้องปฏิบัติตามกฎต่อไปนี้อย่างเคร่งครัด:

1. **Modular Monolith Boundary (SRS 02 §2.4):** ห้ามโมดูลหนึ่ง Query ตารางของอีกโมดูลโดยตรง ต้องเรียกผ่าน Exported Public Service ของโมดูลเจ้าของเท่านั้น
2. **Tenant Isolation 4.5 ชั้น + PostgreSQL RLS (`RULE-01`, `DEC-DB-001 Option A`, `DEC-SEC-006`):**
   - ห้ามรับ `event_id` จาก Request Body เด็ดขาด ต้อง Resolve จาก `:slug` ผ่าน `EventSlugGuard` เท่านั้น
   - ทุก Tenant Query/Mutation ต้องรันภายใต้ `TenantPrismaService.runInTenantTransaction(eventId, ...)` (`SET LOCAL app.current_event_id`) + ตรวจ `resource.eventId === tenant.eventId`
3. **Zero-Chromium Worker (`Guardrail #1`, `NFR-07`):** ห้ามใช้ Puppeteer/Chromium ใน `apps/worker` — ใช้ `pdf-lib` + `@pdf-lib/fontkit` (ฝังฟอนต์ไทย `.ttf`) สำหรับ PDF และ `exceljs` สำหรับ XLSX เพื่อให้รันได้ในสเปก `2 vCPU / 4 GB RAM`
4. **Single Redis 7+ 4 บทบาท (`Guardrail #2`, `SRS-IF-SW-02`):** Cache (Medals/Standings) + Socket.IO Pub/Sub (`@socket.io/redis-adapter`) + Rate Limiting (`@nestjs/throttler`) + Job Queue (`@nestjs/bullmq`)
5. **ไม่เก็บยอดเหรียญซ้ำ (`RULE-02`):** คำนวณตารางเหรียญสดจาก `placements` และตารางคะแนนสดจาก `match_entries` ผ่าน Redis Cache + Auto-Invalidation
6. **ACID & Concurrency (`NFR-04`, `RULE-04`, `SRS-ERR-05..07`):** ใช้ `SELECT ... FOR UPDATE` กับจุดแข่ง Race Condition (โควตานักกีฬา, เลื่อนสาย 2 รอบรองพร้อมกัน, Verify/Dispute/Unlock Cascade) + `Idempotency-Key` + Optimistic Lock `version`
7. **Swagger / OpenAPI 3.1 Contract (`NFR-13`, `SRS-IF-API-01`):** ทุก Controller ต้องมี Zod DTO (`nestjs-zod`) + `@nestjs/swagger` Annotations เพื่อให้สร้าง `openapi.json` อัตโนมัติ

---

## 3. ผังลำดับการพึ่งพาของงาน Backend (Dependency Flow)

```mermaid
flowchart TD
    S0["Sprint 0: Core Infra (Audit, Storage, Queue, Idempotency, Pino, Email Worker)"]
    P1A["Phase 1A: events + venues + sports-divisions"]
    P1B["Phase 1B: teams + entries + news-media (CMS & WebP Worker)"]
    P1C["Phase 1C: matches-scoring Core (Manual Bracket, Conflict, 6-State, Unlock Cascade)"]
    P1D["Phase 1D: placements & Olympic Medal Tally (Redis Cache)"]
    P2A["Phase 2A: teams-athletes (PDPA, Quota, Verify, E-ID JWT) + QR Check-in"]
    P2B["Phase 2B: realtime (Socket.IO Redis Adapter) + OBS Overlay + Gallery/Ticker"]
    P3A["Phase 3A: Auto-Scheduler + Round-Robin Standings Engine"]
    P3B["Phase 3B: disputes (30-Min Window) + E-Certificate PDF & /verify"]
    P3C["Phase 3C: Outbox Notifications (LINE OA/Web Push) + Exports + Platform Reports + PDPA Cron"]
    P4["Phase 4: Security Suite (T06), Fault Injection, k6 500-VU Load Test, Restore Drill"]

    S0 --> P1A
    P1A --> P1B
    P1B --> P1C
    P1C --> P1D
    P1D --> P2A
    P1D --> P2B
    P2A --> P3B
    P2B --> P3C
    P1D --> P3A
    P3A --> P3B
    P3B --> P3C
    P3C --> P4
```

---

## 4. รายละเอียดแผนการพัฒนาแยกตาม Phase และ Sprint

### Sprint 0: Foundation & Cross-Cutting Backend Infrastructure (ระยะเวลาแนะนำ: 1 สัปดาห์)

> **เป้าหมาย:** ปิดช่องว่างโครงสร้างพื้นฐานที่ใช้ร่วมกันทุกโมดูล เพื่อให้ Phase 1–3 พัฒนาได้เร็ว สะอาด และผ่านมาตรฐานความปลอดภัยตั้งแต่ต้น

1. **`AuditModule` (`apps/api/src/modules/audit`)** — อ้างอิง `FR-11.1`, `PERM-AUD-01`, `DEC-SEC-002`
   - สร้าง `AuditService` กลางแบบ Exported (`record(tx, entry)`) รองรับการแนบ `eventId`, `userId`, `action`, `targetTable`, `targetId`, `oldValue`, `newValue`, `reason`, `disputeNote`, `ipAddress`, `userAgent` และ Flag `isBreakGlass`
   - สร้าง Endpoints สืบค้นประวัติแบบ Read-only + Filter/Pagination:
     - `GET /api/v1/e/:slug/audit-logs` (`ROLE-04`, Tenant-scoped)
     - `GET /api/v1/admin/audit-logs` (`ROLE-05`, Platform-scoped รวม Break-Glass)
   - Refactor `AuthAuditService` และ `UserAuditService` ให้เรียกใช้ `AuditService` กลาง (หรือใช้ Contract เดียวกัน)
2. **`StorageModule` (`apps/api/src/infrastructure/storage`)** — อ้างอิง `SRS-IF-SW-03`, `SRS-ERR-10`, `DEC-SEC-004`
   - Implement `StorageService` ด้วย `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (รองรับ MinIO Dev และ Cloudflare R2 / AWS S3 Prod)
   - สร้าง `FileValidationService` ตรวจ **Magic Bytes** ด้วย `file-type` + ขนาดไฟล์ (Images PNG/JPEG/WebP `<= 2MB`, PDF `<= 10MB`, ปฏิเสธ SVG/Executable)
   - แยก Prefix/Bucket: `public/` (โลโก้, แบนเนอร์, ข่าว, แกลเลอรี, ระเบียบการ — รองรับ CORS) vs `private/` (รูปนักกีฬา PII, หลักฐาน Dispute, E-Cert PDF, Export — เข้าถึงด้วย Short-lived Presigned URL เท่านั้น)
   - Utility สำหรับ Upload-before-Commit และ Delete Orphan Object เมื่อ DB Transaction Rollback (`SRS-ERR-10`)
3. **`QueueModule` (`apps/api/src/infrastructure/queue`) + Worker พื้นฐาน (`apps/worker`)**
   - ลงทะเบียน `@nestjs/bullmq` ใน `apps/api` เป็น Global Producer สำหรับทั้ง 5 คิว (`EMAILS`, `MEDIA`, `CERTIFICATES`, `NOTIFICATIONS`, `EXPORTS`)
   - Implement [email.processor.ts](../../../apps/worker/src/processors/email.processor.ts) (`nodemailer` SMTP/Resend) ส่งอีเมล Activation & Password Reset (`SRS-IF-INT-04`) ทดสอบจริงกับ Mailpit
   - Implement [idempotency-cleanup.scheduler.ts](../../../apps/worker/src/schedulers/idempotency-cleanup.scheduler.ts) ลบ `idempotency_keys` ที่หมดอายุ (`expires_at < NOW()`) ทุกชั่วโมง
4. **Idempotency & Shared Utilities (`apps/api/src/common` & `packages/shared`)**
   - สร้าง `IdempotencyService` + Decorator/Interceptor ใช้ตาราง `idempotency_keys` (`RULE-04`, `SRS-ERR-06`): ตรวจ `Idempotency-Key` / `client_request_id` (TTL 24h), เทียบ SHA-256 `request_hash`, คืน Cached Response เมื่อ Replay ซ้ำ หรือคืน `409 IDEMPOTENCY_CONFLICT` เมื่อคีย์ซ้ำแต่ Payload เปลี่ยน
   - เติม `packages/shared`: `scoringConfigV1Schema`, `qualificationConfigV1Schema`, `notificationTypesSchema`, Pagination/Filter Base Schemas, HTML XSS Sanitizer Utility (`NFR-03`)
5. **Observability, Health & Global Throttling (`NFR-11`, `SRS-IF-API-05`)**
   - ติดตั้ง `nestjs-pino` พร้อม Redact Secrets/PII (`req.headers.authorization`, `req.headers.cookie`, `*.password`, `*.token`, `*.mfaSecret`)
   - เพิ่ม `RedisHealthIndicator` ใน `GET /health` และเพิ่ม `GET /metrics` (`prom-client`, จำกัดสิทธิ์เข้าถึงภายใน)
   - เปิดใช้ `@nestjs/throttler` ระดับ Global ผูก Redis Store + เตรียม `@sentry/nestjs` hook (เปิดเมื่อตั้งค่า `SENTRY_DSN`)

**เกณฑ์ผ่าน Sprint 0 (Exit Criteria):**
- ส่งอีเมล Activation/Reset ผ่าน `auth` → BullMQ → `worker` → Mailpit สำเร็จ End-to-End
- Upload ไฟล์ผ่าน `StorageService` ไปยัง MinIO สำเร็จ + ทดสอบส่งไฟล์ปลอมนามสกุล (เช่น `.exe`/`.svg` เปลี่ยนชื่อเป็น `.png`) ถูกปฏิเสธด้วย `422`
- `GET /health` ตรวจทั้ง PostgreSQL + Redis ผ่าน และ `AuditService` บันทึก/อ่านได้ตามสิทธิ์

---

### Phase 1: Core Competition Backend MVP (Must Have — ระยะเวลาแนะนำ: 3–4 สัปดาห์)

> **เป้าหมาย:** รองรับวงจรการจัดแข่งขันกีฬาทีมได้ครบทั้งเส้น ตั้งแต่สร้างงาน → ตั้งค่าสนาม/กีฬา/รุ่น/ทีม → สร้างสายแข่ง Manual + ตรวจตารางชน → บันทึกสกอร์ + รับรองผล 6 สถานะ + เลื่อนสายอัตโนมัติ + ปลดล็อก Cascade → ตารางเหรียญ Olympic + ข่าวสาร CMS

#### Sprint 1.1: Event Lifecycle, Theme Backend, Venues & Sports-Divisions

1. **`EventsModule` (`apps/api/src/modules/events`)** — `FR-01.1`, `FR-01.2`, `FR-13.4`, `BR-001`
   - **Platform Admin APIs (`/api/v1/admin/events`, `PERM-EVT-01`, `ROLE-05`):**
     - `POST /admin/events`: สร้างงานใหม่ (ตรวจ `slug` ไม่ซ้ำและไม่อยู่ใน Reserved Slugs) พร้อมแต่งตั้ง Event Admin เริ่มต้นใน ACID Transaction
     - `POST /admin/events/:eventId/clone`: โคลนโครงสร้างกติกา (`venues`, `sports`, `divisions`, `themeConfig`) จากงานต้นแบบโดย **ไม่คัดลอก** `teams`, `athletes`, `entries`, `matches`, `placements`
     - `PATCH /admin/events/:eventId/status`: State Machine `draft → active → archived` (ห้าม Hard Delete — `DEC-DB-003`), บันทึก `approvedBy`/`approvedAt` + `audit_logs`
     - `GET /admin/events`, `GET /admin/events/:eventId`
   - **Tenant Event APIs (`/api/v1/e/:slug`, `PERM-EVT-02`):**
     - `GET /e/:slug/settings` (`ROLE-04` และ `ROLE-03` อ่านอย่างเดียว — `DEC-BIZ-013`)
     - `PATCH /e/:slug/settings` (`ROLE-04`): แก้ไข `name`, `description`, `teamLabel`, `startDate`, `endDate`, `registrationOpenAt`, `registrationCloseAt`, `isPublic`, `themeConfig` (Validate ด้วย `themeConfigV1Schema`)
     - `POST /e/:slug/assets/:type` (`logo|hero_banner|favicon`): อัปโหลดขึ้น Storage → Enqueue `QUEUE_NAMES.MEDIA` บีบอัด WebP
   - **Public API (`PERM-PUB-01`):**
     - `GET /api/v1/public/e/:slug`: คืนข้อมูลงาน + `themeConfig` (เฉพาะ `isPublic=true` และ `status IN ('active', 'archived')`)

2. **`VenuesModule` (`apps/api/src/modules/venues`)** — `FR-05.1`, `SRS-IF-INT-03`
   - **Tenant Admin APIs (`/api/v1/e/:slug/venues`, `PERM-SCH-01`, `ROLE-04`):**
     - Full CRUD (`POST`, `GET`, `GET /:id`, `PATCH /:id`, `DELETE /:id` โดยเคารพ `ON DELETE RESTRICT` คืน `409` เมื่อมีแมตช์อ้างอิง)
     - Validate พิกัด `mapLat` (`-90..90`), `mapLng` (`-180..180`), อัปโหลด `mapImageUrl`
     - สร้าง `qrCodeToken` อัตโนมัติด้วย CSPRNG **256-bit Base64URL** (`DEC-SEC-005`) + Endpoint `POST /:id/rotate-qr`
   - **Public APIs:**
     - `GET /api/v1/public/e/:slug/venues`
     - `GET /api/v1/public/venues/qr/:qrCodeToken` (Zero-login: คืนข้อมูลสนาม + แมตช์วันนี้/กำลังแข่งที่สนามนั้น)

3. **`SportsDivisionsModule` (`apps/api/src/modules/sports-divisions`)** — `FR-03.1`, `FR-03.2`, `BR-002`
   - **Sports APIs (`/api/v1/e/:slug/sports`, `PERM-CMS-01`, `ROLE-04`):**
     - CRUD + Soft Delete (`deletedAt` — `DEC-DB-003`) + Toggle `isActive`
     - ตรวจ `slug` ไม่ซ้ำในงานเดียวกัน (`WHERE deleted_at IS NULL`), ตรวจ `defaultVenueId` อยู่ `eventId` เดียวกัน (Layer 4.5), อัปโหลด Rulebook PDF (Magic Bytes) และ Sanitize HTML ใน `rulesContent`
   - **Divisions APIs (`/api/v1/e/:slug/sports/:sportId/divisions`, `PERM-CMS-01`, `ROLE-04`):**
     - CRUD รุ่นการแข่งขัน: Validate `format`, `thirdPlaceRule` (`single|shared`), `scoreType` (`points|sets|time|esports`), และ JSONB (`tieBreakerRules`, `scoringConfig`, `qualificationConfig`) พร้อมบังคับ `schema_version`
     - ป้องกันชื่อรุ่นซ้ำในชนิดกีฬาเดียวกัน (`409 CONFLICT_DUPLICATE`) และป้องกันการแก้ `format`/`scoreType` เมื่อมีแมตช์เริ่มแข่งแล้ว (`409 INVALID_STATE_TRANSITION`)
   - **Public APIs:** `GET /public/e/:slug/sports`, `GET /public/e/:slug/sports/:sportSlug/divisions`
   - **Export Public Services:** `SportsDivisionsService` เพื่อให้ `users` (ตรวจ `scorekeeper_assignments`), `entries`, `matches-scoring` เรียกใช้ผ่าน Interface

#### Sprint 1.2: Teams, Entries & News CMS (+ WebP Media Worker)

4. **`TeamsAthletesModule` — Part A: Teams (`apps/api/src/modules/teams-athletes`)** — `FR-04.1`
   - **Tenant Admin APIs (`/api/v1/e/:slug/teams`, `PERM-TEAM-01`, `ROLE-04`):**
     - CRUD ทีม (`name` unique per event, `shortName`, `colorHex` `#RRGGBB`, `logoUrl` upload)
   - **Public API:** `GET /api/v1/public/e/:slug/teams`
   - Export `TeamsService` ให้ `entries`, `matches-scoring`, `placements-certificates` เรียกใช้

5. **`EntriesModule` (`apps/api/src/modules/entries`)** — `FR-04.1`, `FR-14.2`, `BR-002`
   - **Tenant Admin APIs (`/api/v1/e/:slug/divisions/:divisionId/entries`, `PERM-TEAM-01`, `ROLE-04`):**
     - ลงทะเบียนทีมเข้าสู่รุ่น (M:N), แก้ไข `groupName`, `seedNumber`, `status` (`active|withdrawn|disqualified`)
     - ตรวจเพดาน `<= 32` ทีม/รุ่น (`NFR-06`) และกฎ Phase 1: กีฬาประเภททีม (`sportCategory = 'team'`) ส่งได้ 1 Entry ต่อ 1 ทีมในรุ่นเดียวกัน (`DEC-BIZ-001`)
     - ลบ Entry ได้เฉพาะกรณียังไม่ถูกผูกเข้า `match_entries` (`ON DELETE RESTRICT` → `409`)

6. **`NewsMediaModule` — Part A: News CMS (`apps/api/src/modules/news-media`) + `MediaProcessor` (`apps/worker`)** — `FR-02.1`, `FR-02.3`
   - **Tenant Admin APIs (`/api/v1/e/:slug/news`, `PERM-CMS-01`, `ROLE-04`):**
     - CRUD ข่าว (`draft|scheduled|published|archived`), `isPinned`, `isTicker`, `category`, `slug` unique per event, Soft Delete (`deletedAt`)
     - บังคับ Server-Side HTML Sanitization ป้องกัน XSS (`NFR-03`) ก่อนบันทึก `content`
   - **Public APIs (`PERM-PUB-01`):**
     - `GET /api/v1/public/e/:slug/news` (คืนเฉพาะ `status='published' AND deletedAt IS NULL`, เรียง `isPinned DESC, publishedAt DESC`, กรองตาม `category`)
     - `GET /api/v1/public/e/:slug/news/:newsSlug` (คืน `404` หากเป็น `draft`/`scheduled`/ถูกลบ)
   - **Worker Jobs (`apps/worker`):**
     - Implement [media.processor.ts](../../../apps/worker/src/processors/media.processor.ts): ดาวน์โหลดต้นฉบับจาก S3/MinIO → ใช้ `sharp` แปลง/บีบอัดเป็น **WebP `<= 300KB`** (`NFR-02`) → อัปโหลดไฟล์ WebP → อัปเดต URL ใน DB และลบไฟล์ Temp
     - เพิ่ม `NewsPublisherScheduler` (`@Cron(EVERY_MINUTE)`): เปลี่ยน `news` ที่ `status = 'scheduled' AND published_at <= NOW()` เป็น `published`

#### Sprint 1.3: Matches & Scoring Core Engine (`matches-scoring`)

> **หัวใจสำคัญที่สุดของ Backend** — แนะนำให้แยก Pure Domain Calculators/Validators ออกจาก Prisma Services เพื่อให้ Unit Test ครอบคลุม 90%+

7. **Minor Prisma Migration (เตรียมพร้อมสำหรับ Scoring & Dispute):**
   - เพิ่มคอลัมน์ `verified_at TIMESTAMPTZ(6)` และ `officialized_at TIMESTAMPTZ(6)` ในตาราง `matches` (เพื่อคำนวณหน้าต่างทักท้วง 30 นาทีอย่างแม่นยำตาม `BR-008`)

8. **Manual Schedule, Bracket Builder & Conflict Detection (`FR-05.2`, `FR-14.2`, `BR-006`)**
   - `POST / PATCH / DELETE /api/v1/e/:slug/matches` (`PERM-SCH-01`, `ROLE-04`):
     - สร้างแมตช์พร้อม `match_entries` (slots), `startAt`, `durationMinutes`, `scheduledEndAt`, `venueId`, 5 สถานะ (`scheduled|live|finished|postponed|cancelled`), สร้าง 256-bit `obsOverlayToken` อัตโนมัติ
     - ผูก `nextMatchId`/`nextSlot` และ `loserNextMatchId`/`loserNextSlot` + `isBye` (หาก `isBye=true` และมีคู่แข่ง 1 ฝั่ง ให้เลื่อนผู้ชนะอัตโนมัติ)
     - **Graph Integrity Validator:** ตรวจห้ามเกิด Cycle (DFS) และห้ามเชื่อมข้าม `divisionId` (`422`)
     - **Schedule Conflict Detector (`BR-006`):** ตรวจช่วงเวลาทับซ้อน `[startAt, startAt + durationMinutes)` ทั้ง **ระดับสนาม (`venueId`)** และ **ระดับทีม (`teamId` ข้ามรุ่นในงานเดียวกัน)** — คืน `409 CONFLICT_SCHEDULE` พร้อมรายการแมตช์ที่ชน (รองรับ `overrideConflict: true` พร้อมบังคับ `reason` ลง `audit_logs` ตาม `DEC-BIZ-006`)
   - `POST /api/v1/e/:slug/matches/:id/obs-token/rotate` (`PERM-OBS-01`, `ROLE-04`): รีเซ็ต `obsOverlayToken`

9. **Multi-Sport Score Validation & 6-State Scoring Workflow (`FR-06.2`, `FR-15.1`, `FR-15.2`, `BR-002`, `BR-004`, `BR-007`, `RULE-03/04`)**
   - **Pure Domain Score Validator:** ตรวจความถูกต้องตาม `division.scoreType` (`points`, `sets`, `time`, `esports` BO3/BO5) + `scoreDetailV1Schema` (`schema_version: 1`) + ห้ามผลเสมอใน Knockout (`BR-004`)
   - **Scorekeeper & Admin Scoring Endpoints:**
     - `PATCH /api/v1/e/:slug/matches/:id/score` (`PERM-MAT-02`, `SportScopeGuard`): อัปเดตคะแนนสด (`live_provisional`) + เปลี่ยน `match.status = 'live'`
     - `POST /api/v1/e/:slug/matches/:id/submit` (`PERM-MAT-02`, `SportScopeGuard`): ส่งผลจบแมตช์ (`submitted`, บันทึก `reportedBy`, `match.status = 'finished'`)
     - **บังคับทุก Scoring Endpoint:**
       - `Idempotency-Key` / `client_request_id` (`RULE-04`)
       - Optimistic Lock `version` (`409 OPTIMISTIC_LOCK_CONFLICT` พร้อมแนบ Server State ล่าสุด — `SRS-ERR-05`)
       - ตรวจ `!isLocked` (`RULE-03`: Scorekeeper แก้ไม่ได้ถ้า `nextMatch.status IN ('live', 'finished')` หรือ `resultStatus IN ('verified', 'official')`)
   - **Verification & Auto-Advance Endpoints (`PERM-MAT-03`, `ROLE-04`):**
     - `POST /api/v1/e/:slug/matches/:id/verify`: เปลี่ยน `submitted → verified` (บันทึก `verifiedBy`, `verifiedAt`); หาก `verifiedBy === reportedBy` ให้บันทึก Flag Self-Verification ใน `audit_logs` (`DEC-BIZ-008`)
     - **ACID Auto-Advance (ใน Transaction เดียวกับ `verify`):** ล็อกแถวด้วย `SELECT ... FOR UPDATE` (`match`, `nextMatch`, `loserNextMatch`) กัน Race Condition เมื่อรอบรอง 2 คู่จบพร้อมกัน (`SRS-ERR-06`) แล้วใส่ผู้ชนะลง `nextMatchId/nextSlot` และผู้แพ้ลง `loserNextMatchId/loserNextSlot` (เมื่อ `thirdPlaceRule === 'single'`)
     - `POST /api/v1/e/:slug/matches/:id/officialize`: เปลี่ยน `verified → official` (ตรวจว่าไม่มี Dispute `open|under_review` ค้างอยู่)
   - **Match Exceptions (`FR-15.2`, `PERM-MAT-03`/`PERM-SCH-01`):**
     - `POST /api/v1/e/:slug/matches/:id/exception`: บันทึก `walkover`, `dq`, `cancelled`, `postponed` (บังคับ `reason` ลง `audit_logs`; กรณี `postponed` ตรวจเวลาชนใหม่ด้วย `durationMinutes`)

10. **Bracket Lock & Controlled Unlock Cascade (`FR-08.1`, `RULE-03`, `DEC-BIZ-009 Option A`)**
    - `GET /api/v1/e/:slug/matches/:id/unlock-impact` (`ROLE-04`): คำนวณ Impact Preview แบบ Read-only (คืนรายชื่อแมตช์ปลายทางทั้งหมดใน DAG, `placements` ที่กระทบ, และ `certificates` Active ที่จะถูกเพิกถอน)
    - `POST /api/v1/e/:slug/matches/:id/unlock` (`ROLE-04` หรือ `ROLE-05` โหมด Break-Glass พร้อม `breakGlassReason`):
      - บังคับ Double Confirmation (`confirmCascade: true` + `expectedImpactHash`) และ `reason` (ห้ามว่าง)
      - รันใน **PostgreSQL ACID Transaction เดียว** (`SELECT ... FOR UPDATE` บนสายที่เกี่ยวข้อง):
        1. ตั้งค่า `isUnlocked = true`, `unlockedBy`, `unlockedAt`, รีเซ็ตผลแมตช์ต้นทางกลับสู่สถานะที่แก้ไขได้
        2. รีเซ็ตแมตช์ปลายทางทั้งหมดที่รับผู้ชนะ/ผู้แพ้จากแมตช์นี้ (ลบ/เคลียร์ slot, รีเซ็ตคะแนน/สถานะ)
        3. ลบ/คำนวณ `placements` ที่เกี่ยวข้องใหม่
        4. เพิกถอน `certificates` ที่ผูกกับ `placements` เหล่านั้น (`status = 'revoked'`, `revokedAt = NOW()`, `revokedReason`)
        5. บันทึก Append-only `audit_logs` พร้อม `oldValue` / `newValue` / `reason`
        6. หลัง Commit → Invalidate Redis Medal & Standings Cache
    - **Public Read APIs (`FR-05.4` Backend):**
      - `GET /api/v1/public/e/:slug/matches` (Filter: `sportId`, `divisionId`, `teamId`, `venueId`, `date`, `status` + Index-backed query `p95 <= 500ms`)
      - `GET /api/v1/public/e/:slug/divisions/:divisionId/bracket`

#### Sprint 1.4: Placements & Dynamic Olympic Medal Tally (`placements-certificates` Part A)

11. **`PlacementsCertificatesModule` — Part A (`FR-08.3`, `RULE-02`, `BR-004`)**
    - **Tenant Admin APIs (`/api/v1/e/:slug/divisions/:divisionId/placements`, `PERM-PLC-01`, `ROLE-04`):**
      - `PUT /api/v1/e/:slug/divisions/:divisionId/placements`: บันทึก/อัปเดตอันดับ 1–3 (`rank`, `medalType`, `points`)
      - บังคับกฎ: ผลแข่งรุ่นต้องเป็น `official`, ตรวจ `rank ↔ medalType` (`1=gold, 2=silver, 3=bronze`), รองรับ 2 ทีมที่ `rank=3` เมื่อ `thirdPlaceRule='shared'` (และห้ามเกิน 1 ทีมเมื่อ `single`), กันซ้ำด้วย `UNIQUE(divisionId, entryId)`
      - Export `PlacementsService.revokeByDivision/Entries(tx, ...)` ให้ `matches-scoring` เรียกใน Unlock Cascade Transaction
    - **Public Medal Tally API (`RULE-02`):**
      - `GET /api/v1/public/e/:slug/medals`: คำนวณสดจากตาราง `placements` (ไม่เก็บยอดใน `teams`) เรียงแบบ **Olympic (`gold DESC, silver DESC, bronze DESC, points DESC`)** พร้อมแคชใน Redis Key `versport:event:{eventId}:medals` และ Auto-Invalidate เมื่อ `placements` เปลี่ยนหรือเกิด Unlock Cascade

**เกณฑ์ผ่าน Phase 1 (Exit Criteria):**
- ทดสอบ Integration Flow เต็มรูปแบบด้วย Supertest: สร้างงาน → โคลนงาน → สร้างสนาม/กีฬา/รุ่น/ทีม/Entry → จัดสาย Manual + ตรวจ Conflict → Scorekeeper ส่งผล (`Idempotency-Key` + `version`) → Admin Verify + Auto-Advance → Officialize → บันทึก Placement (รวม Shared 3rd Place) → ตรวจ Olympic Medal Tally → ทดสอบ Admin Unlock Cascade (ทั้ง Transaction Rollback เมื่อจำลอง Error และ Cascade สำเร็จพร้อม `audit_logs`)
- Unit/Integration Coverage บน Core Scoring & Bracket Logic `>= 70%`

---

### Phase 2: Athlete Registration, E-ID Check-in, Real-Time WebSocket & OBS, Gallery (Should Have — ระยะเวลาแนะนำ: 2–3 สัปดาห์)

> **เป้าหมาย:** เติมระบบนักกีฬาครบวงจร (PDPA + Quota + E-ID Signed JWT + QR Check-in), ช่องทาง Real-Time WebSocket `<= 1s` + OBS Overlay Backend, แกลเลอรีสื่อ/Live Ticker และกีฬาบุคคล (`individual` / `ranking`)

#### Sprint 2.1: Athlete Registration, Verification, E-ID JWT & QR Match Roster Check-in

1. **`TeamsAthletesModule` — Part B (`FR-04.2`, `FR-04.3`, `FR-14.1`, `BR-005`, `DEC-DB-004`, `DEC-BIZ-014`, `DEC-SEC-005`)**
   - **Minor Prisma Migration (หากจำเป็น):** เพิ่ม `verification_status` / `rejection_reason` ใน `athletes` (หรือบันทึกสถานะ Pending/Verified/Rejected ชัดเจน)
   - **Team Manager & Event Admin Athlete APIs (`/api/v1/e/:slug/teams/:teamId/athletes`, `PERM-ATH-01`, `TeamScopeGuard`):**
     - ลงทะเบียน/แก้ไขนักกีฬา:
       - บังคับตรวจช่วงเวลารับสมัคร `events.registrationOpenAt <= NOW() <= events.registrationCloseAt` สำหรับ `ROLE-03` (`403` เมื่อนอกเวลา)
       - บังคับ `consentAt` (PDPA Consent — `422` หากไม่ยินยอม)
       - ป้องกัน `studentCode` ซ้ำในทีมเดียวกัน (`UNIQUE(eventId, teamId, studentCode)`) และ **ห้ามซ้ำข้ามทีมในงานเดียวกัน** (`409 CONFLICT_DUPLICATE`)
       - อัปโหลดรูปนักกีฬาเข้า `private/` storage (Magic Bytes + WebP) และส่งคืนเฉพาะ Presigned URL ที่มีอายุสั้น (`SRS-IF-SW-03`)
   - **Entry Roster APIs (`/api/v1/e/:slug/entries/:entryId/athletes`):**
     - ผูกนักกีฬาเข้า `entry_athletes` พร้อมล็อก `SELECT ... FOR UPDATE` ตรวจโควตา `min/maxAthletesPerTeam` กัน Race Condition (`SRS-ERR-06`)
     - ขยาย `EntriesModule` รองรับกีฬาบุคคล (`sportCategory = 'individual'`, หลาย Entry/ทีม ผูก `athleteId`) และรุ่น `ranking` (`DEC-BIZ-001`)
   - **Event Admin Verification APIs (`FR-14.1`, `PERM-ATH-02`, `ROLE-04`):**
     - `PATCH /athletes/:id/verify` (`isVerified=true`), `POST /athletes/bulk-verify`, `PATCH /athletes/:id/reject` (บังคับ `reason`, `422` ถ้าไม่กรอก)
   - **Digital E-ID Signed JWT (`FR-04.3`, `PERM-EID-01`, `DEC-SEC-005`):**
     - `POST /athletes/:id/e-id/issue` & `/reissue`: ออกเฉพาะเมื่อ `isVerified = true` (`409` หากยังไม่ผ่าน); เซ็น JWT (`HS256`/`RS256` ด้วย Secret เฉพาะ E-ID, ใส่ `sub: athleteId`, `eid: eventId`, `tid: teamId`, `jti`) และเก็บ Token ล่าสุดใน `athletes.eIdQrToken` เพื่อรองรับการเพิกถอนทันทีเมื่อ Reissue

2. **QR Match Roster Check-in ใน `MatchesScoringModule` (`FR-06.1`, `PERM-MAT-01`, `SportScopeGuard`)**
   - `POST /api/v1/e/:slug/matches/:id/check-in/verify-qr`: ตรวจลายเซ็น Signed JWT `eIdQrToken` → เทียบตรงกับ `athletes.eIdQrToken` (กันบัตรที่ถูกเพิกถอน) → ตรวจ `eventId` ตรงกัน, `isVerified=true`, นักกีฬาอยู่ใน `entry_athletes` ของคู่แข่งในแมตช์นี้, ยังไม่เคยเช็กอินแมตช์นี้ → คืนข้อมูลนักกีฬา + **Presigned URL รูปถ่าย** ให้กรรมการเทียบใบหน้าจริง (`RISK-18`)
   - `POST /api/v1/e/:slug/matches/:id/check-in/confirm` (และ `/manual` กรณีกล้องเสีย): บันทึก `match_rosters` (`checkedInAt`, `checkedInBy`) แบบกันซ้ำ (`UNIQUE(matchId, athleteId)`)
   - `GET /api/v1/e/:slug/matches/:id/roster`: ดูรายชื่อนักกีฬาที่มีสิทธิ์ vs เช็กอินแล้ว

#### Sprint 2.2: Real-Time WebSocket Gateway, OBS Overlay Backend & Media Gallery/Ticker

3. **`RealtimeModule` (`apps/api/src/modules/realtime`)** — `FR-07.1`, `FR-07.2`, `SRS-IF-COM-02`, `DEC-TECH-002`, `NFR-02`, `NFR-06`
   - สร้าง `RedisIoAdapter` เชื่อม `@socket.io/redis-adapter` กับ Redis 7+ (ขยายแนวนอนได้, รองรับ `100+` connections/แมตช์)
   - สร้าง `LiveScoreGateway` (`@WebSocketGateway`):
     - Rooms: `event:{eventId}`, `match:{matchId}`, `obs:{obsOverlayToken}`
     - ตรวจสิทธิ์ก่อน Join Room: Public room ตรวจ `isPublic=true`; OBS room ตรวจ `obsOverlayToken` ที่ยังไม่ถูก Rotate
     - Heartbeat & Client Reconnect Resync Payload
   - เชื่อม Event Publisher จาก `MatchesScoringModule`, `PlacementsCertificatesModule`, `NewsMediaModule` **เฉพาะหลัง PostgreSQL Transaction Commit สำเร็จ** เพื่อ Emit:
     - `match:score_updated`, `match:status_changed`, `match:result_verified` (แนบ `isProvisional: resultStatus !== 'official'` เสมอ — `BR-007`)
     - `medal:updated`, `ticker:updated`
   - **REST Polling Fallback & OBS Data Endpoints:**
     - `GET /api/v1/public/e/:slug/matches/:id/live` (Full State Resync)
     - `GET /obs/overlay/:token` (หรือ API Data endpoint รองรับ OBS: ตรวจ 256-bit `obsOverlayToken`, คืนชื่อทีม/โลโก้/สี/เวลา/สกอร์/ป้าย `isProvisional`, ตั้งค่า HTTP Header ยกเว้น `X-Frame-Options` / CSP `frame-ancestors` เฉพาะ Route OBS — `FR-07.2`)

4. **`NewsMediaModule` — Part B: Gallery & Live Ticker (`FR-02.2`)**
   - เพิ่ม Minor Migration `news.ticker_expires_at` (หากต้องการหมดอายุ Ticker อัตโนมัติ)
   - `POST / GET / DELETE /api/v1/e/:slug/media` (`PERM-CMS-01`, `ROLE-04`): อัปโหลดภาพแกลเลอรีผูก `eventId` และ optional `matchId` / `newsId` → บีบอัด WebP `<= 300KB` ผ่าน `MediaProcessor` → Soft Delete (`deletedAt`)
   - Public Endpoints: `GET /api/v1/public/e/:slug/media` (กรองตาม `matchId`), `GET /api/v1/public/e/:slug/tickers`

**เกณฑ์ผ่าน Phase 2 (Exit Criteria):**
- ทดสอบ Athlete Registration ครบเคส: นอกช่วงรับสมัคร (`403`), ขาด PDPA Consent (`422`), รหัสซ้ำข้ามทีม (`409`), เกินโควตาแบบ Concurrent Requests (ผ่านเฉพาะตามโควตาจริง), Reissue E-ID แล้วสแกน QR เก่าถูกปฏิเสธ
- ทดสอบ WebSocket Latency End-to-End (API Commit → Redis Adapter → Socket.IO Client 100 connections) ใช้เวลา `<= 1 วินาที` และ OBS Token หลัง Rotate คืน `404/403`

---

### Phase 3: Automation, Standings, Disputes, E-Certificate PDF, Notifications, Exports & PDPA (Could Have — ระยะเวลาแนะนำ: 3–4 สัปดาห์)

> **เป้าหมาย:** ปิดฟีเจอร์ขั้นสูงทั้งหมดฝั่ง API และ Worker ให้ครบทั้ง 43 FR และ 14 NFR

#### Sprint 3.1: Auto-Scheduler & Round-Robin Standings Engine

1. **`AutoSchedulerService` ใน `MatchesScoringModule` (`FR-05.3`, `BR-004`)**
   - Pure Algorithm Engine รองรับ 3 โหมด:
     - `knockout`: สร้างสายกำลังสอง (4/8/16/32), วาง Bye ให้ทีมวาง (`seedNumber`) อันดับต้น (`DEC-BIZ-004`), เชื่อม `nextMatchId` และ `loserNextMatchId` (เมื่อ `thirdPlaceRule='single'`)
     - `round_robin`: Circle Method จับคู่ครบทุกทีม
     - `group_knockout`: สร้างกลุ่มตาม `qualificationConfig` + จับคู่รอบแบ่งกลุ่ม + โครงรอบน็อกเอาต์รอทีมเข้ารอบ
   - Constraint Solver จัดสรรสนามและเวลาตาม Venue Windows, `durationMinutes`, และเวลาพักขั้นต่ำของทีม (Zero Venue/Team Overlap)
   - Endpoints (`PERM-SCH-01`, `ROLE-04`):
     - `POST /api/v1/e/:slug/divisions/:divisionId/auto-schedule/preview` (Dry-run ไม่แตะ DB; หากสล็อตไม่พอคืน `422` พร้อมรายการคู่ที่จัดไม่ได้)
     - `POST /api/v1/e/:slug/divisions/:divisionId/auto-schedule/commit` (บันทึกทั้งหมดใน ACID Transaction เดียว)

2. **`StandingsService` ใน `MatchesScoringModule` (`FR-08.2`, `BR-003`, `RULE-02`)**
   - คำนวณตารางคะแนนสดจาก `match_entries` ของแมตช์ที่ยืนยันแล้ว ตาม `divisions.scoringConfig` (Default: ชนะ `3` / เสมอ `1` / แพ้ `0`)
   - Multi-Way Tie-Breaker Engine ตามลำดับใน `divisions.tieBreakerRules` (`points → head_to_head → goal_difference → goals_for → set_ratio → point_ratio → fair_play → coin_toss`), แจ้ง Flag `needsManualTieBreak: true` เมื่อเท่ากันทุกเกณฑ์
   - แคชใน Redis Key `versport:division:{divisionId}:standings` + Auto-Invalidate เมื่อแมตช์เปลี่ยนผลหรือปลดล็อก
   - Endpoint: `GET /api/v1/public/e/:slug/divisions/:divisionId/standings`

#### Sprint 3.2: Disputes Workflow & E-Certificate PDF Pipeline

3. **`DisputesModule` (`apps/api/src/modules/disputes`)** — `FR-11.2`, `FR-15.3`, `BR-008`, `DEC-BIZ-011`
   - `POST /api/v1/e/:slug/matches/:id/disputes` (`PERM-DSP-01`, `TeamScopeGuard`, `ROLE-03`):
     - ตรวจว่าทีมของ Team Manager เป็นคู่แข่งในแมตช์นี้ (`403` ถ้าไม่ใช่)
     - ตรวจ `match.resultStatus === 'verified'` และเวลาปัจจุบันอยู่ภายใน **30 นาทีหลัง `match.verifiedAt`** (`409` หากพ้นเวลาหรือเป็น `official` แล้ว)
     - อัปโหลดไฟล์หลักฐานลง `dispute_attachments` (Magic Bytes validation, `private/` storage)
     - ใน ACID Transaction (`SELECT ... FOR UPDATE` บน `match`): สร้าง `disputes` (`status='open'`) + เปลี่ยน `matches.resultStatus = 'disputed'` (ระงับ Officialize & E-Certificate) + บันทึก `audit_logs`
   - `GET /api/v1/e/:slug/disputes` (Team Manager เห็นเฉพาะทีมตน / Event Admin เห็นทั้งงาน)
   - `PATCH /api/v1/e/:slug/disputes/:id/review` (`PERM-DSP-02`, `ROLE-04`):
     - เปลี่ยนสถานะ `open → under_review → upheld | dismissed` (ปฏิเสธ `409` หากปิดไปแล้ว)
     - บังคับ `decisionNote` (`422` หากว่าง) เมื่อตัดสิน `upheld`/`dismissed`, บันทึก `reviewedBy`, `resolvedAt`, `audit_logs`
     - หาก `dismissed`: ปลดสถานะ `disputed` กลับเป็น `verified` (พร้อมให้ Officialize/ออก E-Cert)
     - หาก `upheld`: เปิดทางให้ Event Admin ดำเนินการปลดล็อกแก้ไขผล + แจ้งผลกลับ Team Manager ผ่าน Outbox

4. **`PlacementsCertificatesModule` — Part B: E-Certificate PDF & Verification (`FR-08.4`, `FR-15.4`, `SRS-IF-SW-04`)**
   - จัดเตรียมไฟล์ฟอนต์ไทย (Sarabun / Prompt `.ttf`) ลงใน `apps/worker/assets/fonts/`
   - **Issuance API (`PERM-PLC-01`, `ROLE-04`):**
     - `POST /api/v1/e/:slug/divisions/:divisionId/certificates/issue`: ตรวจว่าผลรุ่นเป็น `official`, ไม่มี Dispute ค้าง, มีรายชื่อนักกีฬาใน `entry_athletes` → สร้างระเบียน `certificates` พร้อม `verifyCode` สุ่ม 12 ตัวอักษร (`DEC-SEC-005`, กันออกซ้ำเฉพาะ `status='active'`) → Enqueue `QUEUE_NAMES.CERTIFICATES`
   - **Worker (`apps/worker`):** Implement [certificate.processor.ts](../../../apps/worker/src/processors/certificate.processor.ts):
     - สร้าง PDF ด้วย **`pdf-lib` + `@pdf-lib/fontkit`** (ห้ามใช้ Puppeteer!) ฝังฟอนต์ไทย + วาด QR Code ชี้ไป `/verify/:verifyCode` + ใส่วันที่ พ.ศ. (`date-th.ts`)
     - อัปโหลดขึ้น `private/` storage แล้วอัปเดต `certificates.pdfUrl` แบบ Idempotent (`SRS-ERR-10`)
   - **Download & Revocation APIs:**
     - `GET /api/v1/e/:slug/certificates/:id/download` (`PERM-CRT-01`, `TeamScopeGuard` สำหรับ `ROLE-03` / ทั้งงานสำหรับ `ROLE-04`): ปฏิเสธ `409/410` หาก `status === 'revoked'`, คืน Short-lived Presigned URL
     - `POST /api/v1/e/:slug/certificates/:id/revoke` (`PERM-PLC-01`, `ROLE-04`) + เชื่อม Automatic Cascade Revocation กับ `matches-scoring` Unlock
   - **Zero-Login Public Verification API (`PERM-CRT-02`, `NFR-10`, `DEC-BIZ-014`):**
     - `GET /verify/:verify_code` (Rate Limited เข้มงวด, คืน `404` กลางๆ ป้องกัน Enumeration)
     - แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อม `revokedAt` / `revokedReason`) และคืนข้อมูลเฉพาะ **PDPA Whitelist เท่านั้น**: `fullName`, `teamName`, `sportName`, `divisionName`, `rank`, `medalType`, `issuedAt` (**ห้ามคืน `studentCode`, `photoUrl` หรือ PII อื่นเด็ดขาด**)

#### Sprint 3.3: Transactional Outbox Notifications, Official Exports, Platform Reports & PDPA Cron

5. **Notifications & Transactional Outbox (`FR-10.1`, `SRS-IF-INT-01/02`, `SRS-ERR-09`, `NFR-14`, `DEC-TECH-004`)**
   - **Subscription APIs (`/api/v1/public/e/:slug/subscriptions`):**
     - สมัคร/ยกเลิก Web Push (`webPushEndpoint`, `p256dh`, `auth`) หรือ LINE OA (`lineUserId`) พร้อม `teamId` และ `notificationTypes`
     - Feature Flag เปิด/ปิด LINE Messaging API รายงาน (ใน `events` config) เพื่อคุมโควตา
   - **Outbox Writers (ใน ACID Transaction ของโดเมนต้นทาง):**
     - บันทึก `notification_logs` (`status='queued'`, `dedupKey` แบบ Deterministic กันส่งซ้ำ) เมื่อ: แมตช์เลื่อน/ย้ายสนาม (`postponed`), ผล `official`, คำตัดสิน Dispute
   - **Worker (`apps/worker`):**
     - เพิ่ม `MatchReminderScheduler` (`@Cron(EVERY_MINUTE)`): หาแมตช์ที่จะเริ่มใน 15 นาที (`start_at BETWEEN NOW()+14m AND NOW()+16m`) แล้วสร้าง `notification_logs` พร้อม `dedupKey`
     - Implement [outbox-poller.scheduler.ts](../../../apps/worker/src/schedulers/outbox-poller.scheduler.ts): ดึง `notification_logs` สถานะ `queued` เข้าคิว `QUEUE_NAMES.NOTIFICATIONS`
     - Implement [notification.processor.ts](../../../apps/worker/src/processors/notification.processor.ts): ส่งผ่าน `web-push` (VAPID) และ `@line/bot-sdk` (**LINE Messaging API เท่านั้น ห้ามใช้ LINE Notify**), Timeout `5 วินาที`, Retry สูงสุด `3` ครั้ง (Exponential Backoff), เมื่อได้ `410 Gone` ปิด `push_subscriptions.is_active = false` อัตโนมัติ, บันทึก `sentAt`/`providerError`

6. **Official Exports & Platform Reports (`FR-12.2`, `FR-16.1`, `SRS-IF-SW-04`)**
   - **Event Official Export (`PERM-PLC-01`, `ROLE-04`):**
     - `POST /api/v1/e/:slug/exports` (เลือก `xlsx` หรือ `pdf`, ทั้งงานหรือระบุ `sportId`) → Enqueue `QUEUE_NAMES.EXPORTS`
     - `GET /api/v1/e/:slug/exports/:jobId` → ตรวจสถานะและรับ Presigned URL เมื่อเสร็จ
     - Implement [export.processor.ts](../../../apps/worker/src/processors/export.processor.ts): สร้าง XLSX ด้วย `exceljs` และสรุป PDF ด้วย `pdf-lib` ใช้รูปแบบวันที่ พ.ศ. (`date-th.ts`), ใส่ป้าย `"DRAFT"` หากยังมีแมตช์ในขอบเขตที่ยังไม่ `official` (`DEC-BIZ-011`)
   - **Platform Cross-Institution Report (`FR-16.1`, `PERM-PLT-01`, `ROLE-05` เท่านั้น):**
     - `GET /api/v1/admin/reports/overview` (+ Query filter `year`, `status`) และ `POST /api/v1/admin/reports/export`: สรุปจำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์, ความคืบหน้าทุกสถาบัน (ห้ามคืน PII, คืน `403` หากไม่ใช่ Super Admin)

7. **PDPA 365-Day Post-Event Anonymizer (`NFR-10`, `DEC-BIZ-014`)**
   - Implement [pdpa-anonymizer.scheduler.ts](../../../apps/worker/src/schedulers/pdpa-anonymizer.scheduler.ts) (`@Cron(EVERY_DAY_AT_2AM)`):
     - ค้นหางาน `status = 'archived'` ที่ปิดงานครบ `>= 365 วัน` และมีนักกีฬาที่ `anonymized_at IS NULL`
     - ทำ Anonymize ใน Transaction: แทนที่ `fullName`, Hash/Mask `studentCode`, ลบไฟล์ `photoUrl` จาก Object Storage และตั้ง `photoUrl = NULL`, ตั้ง `eIdQrToken = revoked`, `anonymizedAt = NOW()` โดย **ไม่กระทบ `placements` และยอดเหรียญ** + บันทึก `audit_logs`

**เกณฑ์ผ่าน Phase 3 (Exit Criteria):**
- ทดสอบ Auto-Scheduler ได้ตาราง 0 Conflicts + Standings Multi-Way Tie-Breaker ตรงตามสูตร
- ทดสอบ Dispute ภายใน 30 นาทีระงับการออก E-Cert และเกิน 30 นาทีถูกปฏิเสธ `409`
- เปิดไฟล์ PDF E-Certificate ที่สร้างจาก `pdf-lib` ภาษาไทยแสดงสระ/วรรณยุกต์ครบถ้วน (ไม่เป็นสี่เหลี่ยม) + ยิง `GET /verify/:code` ไม่พบ `studentCode` รั่วไหล และเมื่อ Unlock Cascade สถานะเปลี่ยนเป็น `REVOKED` ทันที
- จำลอง LINE/WebPush Timeout & `410 Gone` ไม่กระทบ Transaction บันทึกคะแนน และไม่ส่งซ้ำเมื่อ Outbox Poller รันซ้ำ
- รัน PDPA Anonymizer Job ทดสอบกับ Mock Event 365+ วัน ยอดเหรียญรวมยังเท่าเดิม 100%

---

### Phase 4: Backend Hardening, Security Audit, Performance & Operations Readiness (ระยะเวลาแนะนำ: 1–2 สัปดาห์)

> **เป้าหมาย:** ยืนยันว่า Backend ผ่านเกณฑ์ NFR ทุกข้อ (`NFR-02` ถึง `NFR-14`) ก่อนขึ้น Production

1. **Automated Security & Isolation Test Suite (`T06`, `NFR-03`)**
   - ทดสอบ PostgreSQL RLS ด้วย Role `versport_app` (`NOBYPASSRLS`) ครบทุกตารางลูกที่มี `event_id`
   - Cross-Tenant IDOR Suite: ส่ง `matchId`/`teamId`/`athleteId`/`venueId` ของงาน B ภายใต้ URL `/e/event-a/*` ทุก Endpoint ต้องถูกปฏิเสธ `403/404` + บันทึก Audit
   - Append-Only `audit_logs` Verification: ทดสอบคำสั่ง `UPDATE`/`DELETE` บน `audit_logs` ด้วย `versport_app` ต้องถูก PostgreSQL Engine ปฏิเสธ
   - Break-Glass Super Admin Audit Verification (`DEC-SEC-002`)
   - File Upload Fuzzing (Magic Bytes, Size limits, Forbidden MIME) + XSS Payload Fuzzing ใน News & Sport Rules
2. **Concurrency & ACID Fault Injection Tests (`T05a`, `T07`, `T10`, `NFR-04`)**
   - ยิงคะแนนพร้อมกัน 2 Scorekeepers (`409` Optimistic Lock) + Replay `Idempotency-Key` ซ้ำ
   - จบแมตช์รอบรอง 2 คู่พร้อมกัน (Verify `SELECT ... FOR UPDATE` บน `next_match_id` ไม่มี Lost Update)
   - สมัครนักกีฬาคนสุดท้ายพร้อมกัน 5 Requests (ไม่เกิน `max_athletes_per_team`)
   - Inject DB Error กลาง Unlock Cascade Transaction → ยืนยัน Rollback 100% ไม่มีข้อมูลค้างครึ่งกลาง
3. **Database Query Tuning & k6 Load Testing (`T30`, `NFR-02`, `NFR-06`)**
   - รัน `EXPLAIN ANALYZE` บน Hot Queries (Public Matches Filter, Medal Tally, Standings, Bracket, Audit Logs) และปรับ Composite Indexes หากพบ Seq Scan
   - อัปเกรด [k6-scoreboard-stress.js](../../../tests/load/k6-scoreboard-stress.js) ทดสอบจริงที่ **`500` Concurrent Users**, **`5` Active Events**, **`20` Live Matches**, **`100+` WebSocket/Match**:
     - ยืนยัน REST `p95 <= 500ms`, `p99 <= 1000ms`, Error Rate `< 1%`, WebSocket Latency `<= 1s`
4. **OpenAPI Export, Coverage Gate, Backup/Restore & Deployment Drill (`T08`, `NFR-07`, `NFR-09`, `NFR-13`)**
   - รัน `pnpm --filter @versport/api test:cov` ยืนยัน Core Logic Coverage **`>= 70%`**
   - Export `openapi.json` (OpenAPI 3.1) ผ่าน `@nestjs/swagger` เป็น Contract มาตรฐานสำหรับฝั่งเชื่อมต่อ
   - ทดสอบ WAL Backup & Point-in-Time Restore บนเครื่องจำลอง (จับเวลา `RTO <= 60 นาที`, `RPO <= 15 นาที`)
   - ซ้อม Cold-Start Docker Compose (`postgres` + `redis` + `api` + `worker` + `caddy`) บนสเปกจำกัด `2 vCPU / 4 GB RAM` ยืนยัน RAM ของ `apps/worker` ขณะสร้าง PDF/WebP ไม่เกินงบ และ Deploy + Migrate + Seed + Smoke Test เสร็จใน `<= 15 นาที`

---

## 5. สรุปตาราง Timeline และปริมาณงานโดยรวม

| ระยะ (Phase) | โฟกัสหลัก (Backend Only) | โมดูล / Worker ที่ส่งมอบ | ระยะเวลาประมาณการ |
|---|---|---|---|
| **Sprint 0** | Core Infrastructure & Shared Utilities | `audit`, `storage`, `queue`, `idempotency`, `pino/metrics/throttler`, `email.processor`, `idempotency-cleanup` | 1 สัปดาห์ |
| **Phase 1** | Core Competition MVP (Must Have) | `events`, `venues`, `sports-divisions`, `teams` (Part A), `entries`, `news` (Part A), `media.processor`, `matches-scoring` Core (Manual Bracket, Conflict, 6-State, Unlock Cascade), `placements` + Medal Tally | 3–4 สัปดาห์ |
| **Phase 2** | Athletes, E-ID, Real-Time & Media (Should Have) | `teams-athletes` (Part B: PDPA/Quota/Verify/E-ID JWT), QR Check-in, `realtime` (Socket.IO + Redis Adapter) + OBS Backend, `news-media` (Gallery/Ticker), Individual/Ranking | 2–3 สัปดาห์ |
| **Phase 3** | Automation, Disputes, PDF, Outbox & PDPA (Could Have) | `AutoScheduler`, `Standings`, `disputes`, `certificate.processor` (`pdf-lib`) + `/verify`, `notification.processor` (LINE OA/Web Push) + Outbox/Reminder, `export.processor`, Platform Reports, `pdpa-anonymizer` | 3–4 สัปดาห์ |
| **Phase 4** | Hardening, Security & Load Test | Security Suite (`T06`), Concurrency/Fault Injection, `EXPLAIN ANALYZE`, `k6` 500-VU Load Test, Restore Drill, OpenAPI 3.1 Contract | 1–2 สัปดาห์ |
| **รวมทั้งหมด** | **Backend ครบ 14 โมดูล + 5 Workers + 5 Schedulers** | **รองรับ SRS v1.1.0 100% ฝั่ง Backend** | **~10–14 สัปดาห์** *(1 Dev Full-time; ลดเหลือ ~6–8 สัปดาห์หากแบ่ง 2 คนทำ API + Worker คู่ขนาน)* |

---

## 6. ประเด็นทางเทคนิคที่แนะนำให้ยืนยันก่อนลงมือเขียนโค้ด

1. **Minor Schema Migration 3 จุดเล็กๆ (ไม่กระทบโครงสร้าง 25 ตารางเดิม):**
   - `matches.verified_at` และ `matches.officialized_at` เพื่อจับเวลา Dispute Window 30 นาทีอย่างแม่นยำ (`BR-008`)
   - `athletes.rejection_reason` (หรือ `verification_status`) สำหรับเก็บเหตุผลเมื่อ Event Admin ปฏิเสธสิทธิ์นักกีฬา (`FR-14.1`)
   - `news.ticker_expires_at` สำหรับควบคุมเวลาหมดอายุ Live Ticker (`FR-02.2`)
2. **แนวทางการแตก Branch (Git Flow):** จากประวัติ Git ปัจจุบันใช้รูปแบบ PR เข้า `develop` (`feat/setup-database`, `feat/authentication`, `feat/user-management`) แนะนำให้คง Pattern เดิมแยก PR ตาม Sprint/Domain Module (เช่น `feat/core-infra-audit-storage`, `feat/events-venues`, `feat/sports-divisions`, `feat/matches-scoring`, ฯลฯ) เพื่อให้ CI ตรวจ Lint/Typecheck/Tests ทีละโมดูลได้ง่าย
