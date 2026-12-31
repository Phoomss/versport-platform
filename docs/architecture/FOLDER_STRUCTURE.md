# คู่มือโครงสร้างโฟลเดอร์และขอบเขตโมดูล (Versport Monorepo Architecture)

> อ้างอิงข้อกำหนดมาตรฐาน: [`docs/SRS_BASELINE_v1.1.0/01_SRS/02_Overall_Description.md`](../SRS_BASELINE_v1.1.0/01_SRS/02_Overall_Description.md)

---

## 1. ผังโครงสร้าง Monorepo (`pnpm` + `Turborepo`)

| พาธ | แพ็กเกจ | เทคโนโลยีหลัก | บทบาทความรับผิดชอบ |
|---|---|---|---|
| `apps/web` | `@versport/web` | Next.js 14+ (App Router), Tailwind, shadcn/ui, TanStack Query, Zustand, Serwist, Dexie.js | หน้าเว็บ Mobile-First PWA สำหรับผู้ชม, Scorekeeper (Offline-First), Team Manager, Event Admin, Super Admin, OBS Overlay และหน้าตรวจ E-Certificate |
| `apps/api` | `@versport/api` | NestJS Modular Monolith, Prisma, Socket.IO + Redis Adapter, Swagger, Terminus | REST API (`/api/v1/*`), WebSocket Gateway (`<= 1s`), ระบบ Guards 4.5 ชั้น, ACID Transactions และ Producer เข้าคิว BullMQ |
| `apps/worker` | `@versport/worker` | NestJS Standalone (`createApplicationContext`), BullMQ, Schedule, pdf-lib, sharp, exceljs | ประมวลผล Outbox Notifications (LINE Messaging API / Web Push), สร้าง E-Certificate PDF, บีบอัดภาพ WebP, Export XLSX, ส่งอีเมล และ Cron PDPA 365 วัน |
| `packages/shared` | `@versport/shared` | TypeScript, Zod, dayjs (`buddhistEra`) | แชร์ JSONB Schemas (`schema_version`), Error Codes (`SRS-ERR-01..12`), สิทธิ์ RBAC 23 รายการ, ชื่อคิว BullMQ และฟังก์ชันวันที่ พ.ศ. |
| `packages/database` | `@versport/database` | Prisma ORM (PostgreSQL 16), `uuidv7` | Schema 25 ตาราง, Migrations, RLS SQL Scripts, Idempotent Seed และ `TenantPrismaClient` (`SET LOCAL app.current_event_id`) |
| `infra` | — | Docker Compose, Caddy, PostgreSQL Init, Kustomize (K8s), Ops Scripts & Monitoring | ชุด Deploy มาตรฐาน (`2 vCPU / 4 GB RAM`, ติดตั้ง `<= 15 นาที`), ชุด Dev (MinIO/Mailpit), Reverse Proxy, Role `versport_app` (`NOBYPASSRLS`), Kubernetes Manifests (`infra/k8s/`) และ Operations Tooling (`infra/ops/`) |
| `tests` | `@versport/e2e` + k6 | Playwright, `@axe-core/playwright`, k6 | ทดสอบ E2E, Offline Queue, WCAG 2.1 Level AA และ Stress Test `500` concurrent users |
| `docs` | — | Markdown + Excel Source | เอกสาร SRS v1.1.0, SRS Baseline v1.0.0, Audit, Remediation และ Architecture |

---

## 2. ขอบเขต 13 Domain Modules ใน `apps/api/src/modules/`

> **กฎการสื่อสารข้ามโมดูล (Modular Monolith Boundary — SRS 02 §2.4):**
> ห้ามเรียก Prisma Repository หรือเข้าถึงตารางของโมดูลอื่นโดยตรง ต้องสื่อสารผ่าน Public Service Interface ที่โมดูลเจ้าของ Export ไว้เท่านั้น

1. `auth` — Login (`Argon2id`), JWT Access (`15m`) + Refresh Rotation (`7d`), MFA (TOTP), Rate Limit & Lockout, One-Time Token (`<= 24h`)
2. `tenant-context` — แปลง `:slug` → `event_id`, ตรวจวงจรชีวิตงาน (`draft|active|archived`) และส่งต่อบริบท Tenant
3. `events` — จัดการงานกีฬา, Theme Studio (`theme_config`), โคลนงาน, และ `event_memberships`
4. `venues` — สนามแข่ง, พิกัด/ภาพแผนที่ และ Venue QR (`qr_code_token` 256-bit)
5. `sports-divisions` — ชนิดกีฬา (Soft Delete), ระเบียบการ, รุ่นการแข่งขัน (`divisions`) และกฎ Tie-Breaker
6. `teams-athletes` — ทีม, นักกีฬา (`UNIQUE(event_id, team_id, student_code)` + PDPA Consent), E-ID Signed JWT และ `scorekeeper_assignments`
7. `entries` — การสมัครลงรุ่น (`entries`) และรายชื่อนักกีฬาในรายการ (`entry_athletes`) พร้อมตรวจโควตา
8. `matches-scoring` — จัดตาราง/สายแข่ง, เช็กอินหน้าสนาม, บันทึกคะแนน (Optimistic Lock + Idempotency), Verify/Officialize, Unlock Cascade และ OBS Token
9. `realtime` — Socket.IO Gateway + `@socket.io/redis-adapter` ส่งสกอร์สด `<= 1 วินาที`
10. `disputes` — คำร้องทักท้วงผลแข่งภายใน 30 นาทีหลัง `verified` พร้อมไฟล์หลักฐาน (`dispute_attachments`)
11. `placements-certificates` — คำนวณเหรียญ Olympic/ตารางคะแนนสด, ออก/เพิกถอน E-Certificate และตรวจ `/verify/:verify_code` ภายใต้ PDPA Whitelist
12. `news-media` — ข่าวประกาศ/Ticker (Soft Delete), คลังสื่อ (`file-type` Magic Bytes) และ Presigned URLs
13. `audit` — บันทึก `audit_logs` แบบเพิ่มอย่างเดียว (Append-Only) รวมถึง Break-Glass Audit ของ Super Admin

---

## 3. โครงสร้าง Route Groups ใน `apps/web/src/app/`

- `(public)/e/[slug]` — ผู้ชมทั่วไปและ Fan Mode (Zero-Login, Mobile-First `360–430px`)
- `(auth)/login` — เข้าสู่ระบบ / Re-Auth เมื่อ Offline Queue เจอ `401`
- `(scorekeeper)/e/[slug]/scorekeeper` — ผู้บันทึกคะแนนหน้าสนาม (Offline-First `Serwist` + `Dexie.js`, ปุ่ม `>= 44px`, QR Check-in)
- `(manager)/e/[slug]/manager` — ผู้จัดการทีม (จัดการนักกีฬา, ยื่นคำร้องทักท้วง, ดาวน์โหลดเกียรติบัตร)
- `(admin)/e/[slug]/admin` — แอดมินสถาบัน (Theme Studio, CMS, ตาราง/สายแข่ง, ยืนยัน/ปลดล็อกผล, Audit Log)
- `(platform)/admin` — แอดมินกลาง (จัดการงานกีฬา, บัญชีกลาง, รายงานรวม, Break-Glass)
- `obs/overlay/[token]` — หน้าซ้อนทับโปร่งใสสำหรับ OBS Browser Source (อนุญาต Framing เฉพาะ Route นี้)
- `verify/[verifyCode]` — หน้าตรวจสอบ E-Certificate แบบ Zero-Login (PDPA Whitelist)

---

## 4. โครงสร้างพื้นฐานและปฏิบัติการใน `infra/`

| พาธ | บทบาทความรับผิดชอบ |
|---|---|
| `infra/docker-compose.yml` และ `infra/docker-compose.dev.yml` | Docker Compose สำหรับ Full-Stack และ Local Development |
| `infra/caddy/` | Reverse Proxy (`Caddyfile`) สำหรับ HTTP/HTTPS, API และ Socket.IO |
| `infra/minio/` | สคริปต์สร้าง Bucket เริ่มต้น (`init-buckets.mjs`) สำหรับ S3-Compatible Dev |
| `infra/postgres/` | สคริปต์ Init PostgreSQL 16 (`citext` และ Role `versport_app` `NOBYPASSRLS`) |
| `infra/k8s/` | Kubernetes Manifests แบบ Kustomize (`base/`, `components/in-cluster-data/`, `jobs/db-migrate.yaml`, `overlays/{dev,staging,prod}`) |
| `infra/ops/` | Operations & DevOps Tooling (`ci/` workflow example, `monitoring/` ServiceMonitor/Alerts/Grafana notes, `scripts/`, `runbooks/`) |
