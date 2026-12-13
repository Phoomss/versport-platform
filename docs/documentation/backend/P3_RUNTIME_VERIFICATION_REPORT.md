# Versport Platform — P3 Runtime & Infrastructure Verification Report

> **วันที่ทดสอบ:** 2026-12-13
> **Branch:** `chore/p3-runtime-verification`
> **สภาพแวดล้อมจริง:** PostgreSQL 16 (`postgres:16-alpine`), Redis 7 (`redis:7-alpine`), MinIO S3 (`cgr.dev/chainguard/minio:latest`), Mailpit, Node.js, BullMQ v5, `grafana/k6:latest`
> **ขอบเขต:** Backend-Only (`packages/shared`, `packages/database`, `apps/api`, `apps/worker`, `infra/`, `tests/`)

---

## 1. สรุปผลการตรวจสอบ P3 ทั้ง 4 ด้าน

| หัวข้อ | เป้าหมาย SLA / SRS | ผลลัพธ์จริง | สถานะ |
|---|---|---|---|
| **P3.1 PostgreSQL 16 RLS Live Proof (`T06`, `SRS-DATA-05`)** | `versport_app` (`NOBYPASSRLS`) ถูกบล็อกข้าม tenant + `audit_logs` immutable + ตรวจ index บน Hot Queries | 22/22 ตารางเปิด `ENABLE + FORCE RLS`, บล็อก Cross-Tenant `SELECT/INSERT/UPDATE/DELETE` จริง (`42501`), บล็อก `audit_logs UPDATE/DELETE` จริง, 32 indexes ครบ | **PASS** |
| **P3.2 Real Socket.IO + Redis 7 + MinIO + Worker E2E** | WS Latency `<= 1s`, OBS disconnect เมื่อหมุน token, WebP `<= 300KB`, Thai Sarabun + QR PDF จริง | WS Broadcast **`16 ms`** (SLA `<= 1000ms`), OBS revoked & disconnected, WebP **`2.95 KB`** (`<= 300KB`), Thai Sarabun PDF **`16.7 KB`** + `/verify` PDPA whitelist | **PASS** |
| **P3.3 Load Testing (`T30`, `NFR-02`, `NFR-06`)** | 500 VUs, `p95 <= 500ms`, `p99 <= 1000ms`, Error `< 1%`, Checks `> 99%` | **500 VUs / 65,418 reqs (1,426 req/s)** — **`p95 = 355.03 ms`**, **`p99 = 451.22 ms`**, Error **`0.00%`** (`1/65,418`), Checks **`99.99%`** | **PASS** |
| **P3.4 Backup/Restore & Cold-Start Drill (`NFR-07`, `NFR-09`)** | `RTO <= 60m`, `RPO <= 15m`, Cold-Start `<= 15m` | `pg_dump` (`360 ms`) + `pg_restore` (`867 ms`) = **RTO `1.23 s`** (22/22 RLS & 3/3 functions ครบ), Cold-Start Docker Build API (`68.6s`) + Worker (`56.3s`) = **`2m 05s`** | **PASS** |

---

## 2. ปัญหาระดับ Production ที่ค้นพบและแก้ไขทันทีระหว่างรัน P3

การทดสอบบน Infra จริง (แทน Mock) ช่วยดักจับบั๊กระดับ Production ที่สำคัญ **5 รายการ** และแก้ไขครบเรียบร้อยแล้ว:

1. **BullMQ v5 ห้ามใช้ `:` ในชื่อคิว:** `QUEUE_NAMES` เดิม (`versport:notifications` ฯลฯ) ทำให้ `apps/worker` crash ตอนบูต (`Error: Queue name cannot contain :`) → แก้ไขใน `packages/shared/src/constants/queues.ts` เป็น `versport-notifications`, `versport-certificates`, `versport-media`, `versport-exports`, `versport-emails`
2. **`IdempotencyService` ถูก `FORCE ROW LEVEL SECURITY` ปฏิเสธ (`42501`):** ตาราง `idempotency_keys` เป็น Dual-Scope RLS Table แต่เดิมเรียกผ่าน `this.prisma.platform.idempotencyKey` → แก้ไขใน `apps/api/src/common/idempotency/idempotency.service.ts` ให้รันใน `this.prisma.withTenant(eventId, ...)` เมื่อมี `eventId`
3. **Public Token-Only Endpoints ภายใต้ `FORCE ROW LEVEL SECURITY`:** Endpoint ที่รับเฉพาะ token โดยไม่มี `:slug` (`/obs/overlay/:token`, `/verify/:verify_code`, `/api/v1/public/venues/qr/:qrCodeToken`) ถูก RLS ซ่อนแถวเมื่อเชื่อมต่อด้วย `versport_app` (`NOBYPASSRLS`) → เพิ่ม migration `20261213000002_add_rls_token_resolver_functions` สร้าง 3 ฟังก์ชัน `SECURITY DEFINER` (`resolve_obs_token_event_id`, `resolve_certificate_verify_event_id`, `resolve_venue_qr_event_id`) ที่คืนเฉพาะ `event_id uuid` แล้วจึง query ใน `withTenant(eventId, ...)` โดยไม่ลดระดับ RLS เลย พร้อมปรับ Worker Schedulers (`OutboxPollerScheduler`, `MatchReminderScheduler`, `IdempotencyCleanupScheduler`) ให้วนรันต่อ tenant ด้วย `withTenant()`
4. **MinIO Public Docker Image (`minio/minio:latest`) ถูกปิดการเข้าถึง:** ปรับ `infra/docker-compose.dev.yml` เป็น `cgr.dev/chainguard/minio:latest` และรองรับ `${POSTGRES_PORT:-5432}` เพื่อป้องกันพอร์ตชนบนเครื่อง dev
5. **Production Dockerfiles (`apps/api/Dockerfile`, `apps/worker/Dockerfile`) Node Version Mismatch:** `pnpm@11.1.1` ต้องการ `Node >= 22.13` แต่ Dockerfile เดิมใช้ `node:20-alpine` → อัปเกรดเป็น `node:22-alpine` พร้อม `COPY pnpm-lock.yaml` ให้ build deterministic และยืนยันว่าฟอนต์ไทย `Sarabun-Regular.ttf` / `Sarabun-Bold.ttf` ถูกบรรจุใน image จริง

---

## 3. รายละเอียดผลวัดประสิทธิภาพ & คำแนะนำ Production Tuning

### ผลเปรียบเทียบ k6 Stress Test (500 Concurrent VUs)

| การตั้งค่า | Throughput | `avg` | `p(95)` | `p(99)` | Error Rate | สถานะ SLA |
|---|---|---|---|---|---|---|
| Default Pool + `LOG_LEVEL=info` | `667.8 req/s` | `611.1 ms` | `1,460 ms` | `1,880 ms` | `0.00%` | เกิน SLA |
| **Tuned: `connection_limit=50&pool_timeout=20` + `LOG_LEVEL=warn`** | **`1,426.3 req/s`** | **`160.7 ms`** | **`355.0 ms`** | **`451.2 ms`** | **`0.00%`** | **PASS 100%** |

> **คำแนะนำ Production (`.env`):** กำหนด `?schema=public&connection_limit=50&pool_timeout=20` ใน `DATABASE_URL` และตั้ง `LOG_LEVEL=warn` บน Production เพื่อให้ single-node API รองรับผู้ชมพร้อมกัน 500+ VUs ได้ต่ำกว่า SLA อย่างมีระยะปลอดภัย

---

## 4. สคริปต์ตรวจสอบซ้ำได้ (Reproducible Verification Suite)

- **P3.1 RLS & `EXPLAIN ANALYZE`:** `tests/verification/p3-rls-and-query-plan.sql`
- **P3.2 Live E2E Smoke (Socket.IO, OBS, MinIO WebP, Thai PDF + QR, Social Card):** `tests/verification/p3-live-e2e-smoke.mjs`
- **P3.3 500-VU Load Test:** `tests/load/k6-scoreboard-stress.js` (รองรับ `K6_PROFILE=fast` สำหรับรัน 45s หรือค่าเริ่มต้น 6m soak test)
