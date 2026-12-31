# บทที่ 2 — ภาพรวมระบบและสถาปัตยกรรม

> Versport v1.2.0-RC · รอรับรอง · 30 ธันวาคม 2569 · [สารบัญ](../README.md)

## 2.1 มุมมองผลิตภัณฑ์และสถาปัตยกรรมหลัก (`CR-001`)
ระบบ Versport ใช้สถาปัตยกรรมแบบ **Modular Monolith + Standalone Background Worker** ภายใต้โครงสร้าง **`pnpm` + `Turborepo` Monorepo** แยกโปรเจกต์อย่างเป็นระบบออกเป็น 4 ส่วน ได้แก่ **`apps/web`** (`Next.js 14+` App Router PWA), **`apps/api`** (**`NestJS` Modular Monolith**), **`apps/worker`** (**`NestJS` Standalone Worker** บน `BullMQ`) และ **`packages/shared`** (แชร์ Zod Schemas, TypeScript Types, Error Codes และฟังก์ชันวันที่ พ.ศ.) เชื่อมต่อผ่าน Reverse Proxy (`Caddy` หรือ `Nginx`) ไปยังฐานข้อมูลส่วนกลาง **`PostgreSQL 16`** และ **`Redis 7+`** โดยบังคับแยกข้อมูลข้ามสถาบันแบบหลายชั้นด้วย `event_id NOT NULL` + Composite Tenant FK + PostgreSQL RLS ผ่าน **`TenantPrismaService`** (`DEC-DB-001 Option A`) ร่วมกับ NestJS Guards 4.5 ชั้น (`DEC-SEC-006`)

```mermaid
flowchart TD
    PUB["ผู้ชมทั่วไปและฝ่ายประชาสัมพันธ์ (Mobile PWA - ไม่ต้องล็อกอิน)"]
    SK["ผู้บันทึกคะแนนหน้าสนาม (Offline-First PWA: Serwist + Dexie.js)"]
    TM["ผู้จัดการทีม (หน้าเว็บจัดการทีม)"]
    EA["แอดมินสถาบัน (หน้าเว็บบริหารงานกีฬา)"]
    SA["แอดมินกลาง (หน้าเว็บควบคุมแพลตฟอร์ม)"]
    OBS["ทีมถ่ายทอดสด OBS (หน้าซ้อนทับโปร่งใสผ่านโทเค็นอ่านอย่างเดียว)"]

    RP["Reverse Proxy: Caddy (Auto-HTTPS/TLS + WebSocket) หรือ Nginx"]
    FE["apps/web: Next.js 14+ (App Router / Tailwind + shadcn/ui / TanStack Query / Zustand / PWA)"]
    SH["packages/shared: Zod Schemas + TS Types + Error Codes + dayjs (พ.ศ.)"]
    API["apps/api: NestJS Modular Monolith (Domain Modules + REST + Socket.IO Gateway)"]
    WRK["apps/worker: NestJS Standalone Worker (BullMQ Outbox / PDFKit-pdf-lib / sharp / exceljs / Cron)"]
    MW["NestJS Guards 4.5 ชั้น + TenantPrismaService (PostgreSQL RLS app.current_event_id)"]
    DB["ฐานข้อมูลหลัก: PostgreSQL 16 (25 ตาราง, UUID v7, Composite FK, WAL Archiving)"]
    RD["Redis 7+ ตัวเดียว 4 หน้าที่ (Cache / Socket.IO Pub-Sub / Rate Limit / BullMQ Queue)"]
    S3["Object Storage: Cloudflare R2 / AWS S3 (Dev: MinIO) ผ่าน @aws-sdk/client-s3"]
    OUT["แจ้งเตือนภายนอก: LINE Messaging API (@line/bot-sdk) และ Web Push (web-push VAPID)"]
    MAIL["ระบบส่งอีเมล: nodemailer / Resend (One-Time Token อายุไม่เกิน 24 ชั่วโมง)"]

    PUB -->|"HTTPS /e/:slug"| RP
    SK -->|"HTTPS บันทึกคะแนนและเช็กอิน QR"| RP
    TM -->|"HTTPS"| RP
    EA -->|"HTTPS"| RP
    SA -->|"HTTPS"| RP
    OBS -->|"HTTPS /obs/overlay/:token"| RP

    RP --> FE
    RP -->|"REST API + Socket.IO"| API
    FE -.->|"ใช้ร่วมกัน"| SH
    API -.->|"ใช้ร่วมกัน"| SH
    WRK -.->|"ใช้ร่วมกัน"| SH
    FE -->|"REST (TanStack Query Polling Fallback) + socket.io-client"| API
    API --> MW
    MW --> DB
    API --> RD
    API --> S3
    RD -->|"BullMQ Jobs"| WRK
    FE -->|"เก็บคะแนนเมื่อออฟไลน์"| LOCAL["คิวในอุปกรณ์"]
    LOCAL -->|"ซิงก์เมื่อเชื่อมต่อ ตรวจเวอร์ชันและคำขอซ้ำ"| API
    DB -->|"อ่าน notification_logs ที่รอส่ง"| POLL["Outbox Poller ใน apps/worker"]
    POLL -->|"เพิ่มงานแจ้งเตือน"| RD
    WRK --> DB
    WRK --> S3
    WRK --> OUT
    WRK --> MAIL
```

## 2.2 ฐานเทคโนโลยีและสภาพแวดล้อมการทำงานที่กำหนด (`CR-001`, `DEC-TECH-001..006`, `NFRA-09`)

### 2.2.1 โครงสร้าง Monorepo และโค้ดที่ใช้ร่วมกัน
| ส่วนประกอบ | เทคโนโลยีมาตรฐานที่กำหนด | หน้าที่และขอบเขต |
|---|---|---|
| **Monorepo & Package Manager** | **`pnpm` + `Turborepo`** | บริหารจัดการ Workspace, Dependency Cache และ Pipeline Build/Test ให้ผ่านเกณฑ์ติดตั้ง `<= 15 นาที` (`NFR-07`) |
| **Shared Package (`packages/shared`)** | **TypeScript + `Zod` + `dayjs`** | แชร์ DTO/JSONB Schemas (`schema_version`), TypeScript Types, รหัส Error มาตรฐาน และฟังก์ชันแปลงวันที่ พ.ศ. ระหว่าง `apps/web`, `apps/api`, `apps/worker` |

### 2.2.2 ฝั่งหน้าบ้าน (`apps/web` — `Next.js 14+` App Router / TypeScript / PWA)
| หน้าที่ | เทคโนโลยีและไลบรารีมาตรฐาน | เหตุผลและข้อกำหนดที่รองรับ |
|---|---|---|
| **Framework หลัก** | **`Next.js 14+` (App Router / React 18+ / TypeScript)** | รองรับ SSR/CSR, Mobile-First PWA (`360–430px`), Tablet (`768px`), Desktop (`1280px+`) และ OBS Overlay (`NFR-01`, `NFR-12`) |
| **UI & Styling** | **`Tailwind CSS` + `shadcn/ui`** | ปรับแต่ง Dynamic CSS Variables Theme Engine ได้ยืดหยุ่น และคุมมาตรฐาน `WCAG 2.1 Level AA` / Auto-Contrast `>= 4.5:1` (`FR-01.3`, `NFR-05`) |
| **Server State & Fallback** | **`TanStack Query`** | จัดการ REST Caching, Auto-Retry และ **REST Polling Fallback** อัตโนมัติเมื่อ WebSocket ขาดการเชื่อมต่อ (`DEC-TECH-002`) |
| **Client State** | **`Zustand`** | น้ำหนักเบา เหมาะสำหรับ State หน้ากรอกคะแนนสด, โหมดแฟนกีฬา และการติดตามสถานะคิวออฟไลน์ |
| **Form & Validation** | **`React Hook Form` + `Zod`** | ตรวจสอบข้อมูลฝั่ง Client โดยใช้ Schema ร่วมจาก `packages/shared` |
| **PWA & Offline Queue** | **`Serwist` + `Dexie.js`** | `Serwist` จัดการ Service Worker แทน `next-pwa` ที่หยุดพัฒนาแล้ว และ `Dexie.js` หุ้ม IndexedDB สำหรับคิวส่งคะแนนออฟไลน์แบบ FIFO (TTL `24 ชั่วโมง`, Retry `5` ครั้ง — `FR-06.3`, `DEC-TECH-003`) |
| **Real-Time Client** | **`socket.io-client`** | เชื่อมต่อ NestJS WebSocket Gateway พร้อม Auto-Reconnect และ Full State Resync (`<= 1 วินาที` — `FR-07.1`, `FR-07.2`) |
| **QR & Social Card** | **`html5-qrcode`, `qrcode`, `html-to-image` (หรือ `html2canvas`)** | สแกน E-ID Check-in หน้าสนาม (`FR-06.1`), สร้าง Venue/Verify QR (`FR-05.1`, `FR-15.4`) และเรนเดอร์ Social Card PNG (`FR-09.2`) |
| **วันที่ภาษาไทย (พ.ศ.)** | **`dayjs` (`buddhistEra` + `timezone`)** | แปลงวันเวลา ISO-8601 UTC จากฐานข้อมูลเป็นรูปแบบ พ.ศ. ภาษาไทย (`DEC-BIZ-018`, `NFR-14`) |

### 2.2.3 ฝั่งหลังบ้าน (`apps/api` Modular Monolith + `apps/worker` Standalone Worker — `NestJS`)
| หน้าที่ | เทคโนโลยีและไลบรารีมาตรฐาน | เหตุผลและข้อกำหนดที่รองรับ |
|---|---|---|
| **Runtime & Framework** | **`NestJS` (Node.js 20 LTS / TypeScript)** *(ล็อกตัด `Express` ออกตาม `CR-001`)* | สถาปัตยกรรม Modular Monolith แบ่ง Domain Modules ชัดเจน พร้อม NestJS Guards 4.5 ชั้น (`DEC-TECH-001`, `DEC-SEC-006`) |
| **ORM & Database** | **`Prisma ORM` + `PostgreSQL 16` + `uuidv7`** | คีย์หลัก `UUID v7` ทุก 25 ตาราง, Composite Tenant FK, WAL Archiving (`RPO <= 15 นาที`) และ **`TenantPrismaService`** รัน `SET LOCAL app.current_event_id` ทุก Transaction (`DEC-DB-001`, `DEC-DB-002`) |
| **Validation & API Docs** | **`nestjs-zod`** *(หรือ `class-validator` + `Zod`)* + **`@nestjs/swagger`** | ตรวจ `schema_version` ในทุก JSONB (`DEC-TECH-005`) และสร้างเอกสาร OpenAPI 3.1 อัตโนมัติ (`NFR-13`) |
| **Auth & Security** | **`argon2`, `@nestjs/jwt`, `helmet`, `@nestjs/throttler` (Redis Store), `otplib`, `file-type`** | เข้ารหัสรหัสผ่าน `Argon2id`, Access `15 นาที` + Refresh Rotation `7 วัน` (`HttpOnly; Secure; SameSite=Lax`), Rate Limit `5 ครั้ง/15 นาที` + Lockout `15 นาที`, MFA (TOTP) สำหรับแอดมินกลาง และตรวจ Magic Bytes ไฟล์อัปโหลด (`NFR-03`, `DEC-SEC-003/004`) |
| **Real-Time Gateway** | **`@nestjs/websockets` + `@nestjs/platform-socket.io` + `@socket.io/redis-adapter` + `ioredis`** | รองรับ `100+` concurrent connections ต่อแมตช์ (`<= 1 วินาที`) และขยาย Horizontal Scaling ข้าม Instance ผ่าน Redis Pub/Sub (`NFR-02`, `NFR-06`, `DEC-TECH-002`) |
| **Queue & Background Jobs** | **`@nestjs/bullmq` (`BullMQ`) + `@nestjs/schedule`** | รันใน **`apps/worker`** โดยใช้ **`Redis 7+` ตัวเดิม** (ไม่เพิ่ม RabbitMQ/Kafka) สำหรับ Outbox Notification, สร้าง PDF/บีบอัดภาพ, PDPA Anonymize 365 วัน และล้าง `idempotency_keys` (`DEC-TECH-004`, `NFR-10`) |
| **Media & Document Engine** | **`sharp` (WebP `<= 300KB`), `PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit`, `exceljs`** | ประมวลผลภาพเร็วและใช้ RAM น้อย; **สร้าง E-Certificate PDF ภาษาไทย (ฝังฟอนต์ Sarabun/Prompt) โดยไม่ใช้ Puppeteer/Chromium** เพื่อคุม RAM ให้อยู่ใน `4 GB` (`NFR-02`, `NFR-07`, `FR-08.4`, `FR-12.2`) |
| **Notifications & Email** | **`@line/bot-sdk`, `web-push` (VAPID), `nodemailer` / `Resend`** | ส่งแจ้งเตือนผ่าน LINE Messaging API (ตัด LINE Notify), Web Push และอีเมล One-Time Activation/Reset Token อายุไม่เกิน 24 ชม. (`DEC-TECH-004`, `DEC-SEC-001`, `NFR-14`) |
| **Object Storage** | **`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`** | ใช้โค้ดชุดเดียวเชื่อม **Cloudflare R2 / AWS S3** (Production) และ **MinIO** (Development/Docker Compose) พร้อมตั้งค่า CORS Allowlist และ Signed URL สำหรับข้อมูล PII (`SRS-IF-SW-03`) |
| **Observability & Health** | **`nestjs-pino`, `@nestjs/terminus` (`/health`), `prom-client`, `@sentry/nestjs`** | Structured JSON Logs (เก็บ `90 วัน`, ห้ามรั่ว Secret/PII), Health Probe ตรวจ DB/Redis, Prometheus/Sentry Alert (`5xx > 2%` หรือ `p95 > 1s` ต่อเนื่อง `5 นาที` — `NFR-11`, `DEC-TECH-006`) |

### 2.2.4 โครงสร้างพื้นฐาน การทดสอบ และ CI/CD
| หน้าที่ | เทคโนโลยีและเครื่องมือมาตรฐาน | เกณฑ์การตรวจสอบ |
|---|---|---|
| **Container & Reverse Proxy** | **`Docker Compose` + `Caddy`** *(Auto-HTTPS/TLS + HTTP/2 + WS)* หรือ **`Nginx`** | ชุด Service มาตรฐาน: `caddy`, `web`, `api`, `worker`, `postgres:16`, `redis:7` (+ `minio` ใน dev/staging) ติดตั้งเครื่องเปล่า (`2 vCPU / 4 GB RAM / >= 50 Mbps`) รวม Build + Migrate + Seed + Smoke Test เสร็จใน **`<= 15 นาที`** ทั้ง 2 รอบ (`NFR-07`, `T08`) |
| **Cluster Deployment (ทางเลือกเสริม)** | **`Kubernetes` (`Kustomize` — `infra/k8s/`)** | รองรับการขยายแนวนอน (`HPA`, `PDB`, `Ingress` พร้อม Sticky Cookie สำหรับ Socket.IO, `NetworkPolicy`) แยก Secret ระหว่าง `versport_app` (`NOBYPASSRLS`) กับ `db-migrate` Job (`versport_owner` — `DEC-DB-001`) และคง `versport-worker` ที่ `1` replica โดยไม่แทนที่เกณฑ์ติดตั้ง `Docker Compose` (`NFR-06`, `NFR-07`) |
| **Operations & Monitoring** | **`infra/ops/` (`ServiceMonitor`, `PrometheusRule`, Scripts, Runbooks)** | ชุดสคริปต์ตรวจ Manifest (`k8s-validate.sh`), Build/Deploy (`build-images.sh`, `k8s-deploy.sh`), สำรองข้อมูล (`db-backup.sh`), กฎแจ้งเตือน Prometheus (`/metrics` ผ่าน `METRICS_TOKEN`) และคู่มือ Release/Incident (`NFR-08`, `NFR-09`, `NFR-11`) |
| **Unit & Integration Test** | **`Jest` + `@nestjs/testing` + `Supertest`** | Coverage **`>= 70%`** บน Core Logic (Bracket, RBAC, Tenant Isolation, Cascade — `NFR-13`, `T06`) |
| **E2E, PWA & Accessibility** | **`Playwright` + `@axe-core/playwright`** | ทดสอบ Flow หลัก, Offline Queue, และตรวจสอบ `WCAG 2.1 Level AA` อัตโนมัติ (`NFR-05`, `T04`, `T09`, `T10`) |
| **Load & Stress Test** | **`k6`** | จำลอง `500` concurrent users, `100+` WebSocket/แมตช์, `p95 <= 500ms`, Error Rate `< 1%` (`NFR-02`, `NFR-06`, `T30`) |
| **CI/CD Pipeline** | **`GitHub Actions` (`.github/workflows/` + `infra/ops/ci/`)** | บังคับผ่าน ESLint + Prettier + `tsc --noEmit` + Unit/Integration Tests + Docker Build และมีเทมเพลต Release Workflow (`docker-release.workflow.example.yml`) สำหรับ Build/Push GHCR และตรวจ Kustomize (`NFR-13`) |

## 2.3 ข้อจำกัดด้านการออกแบบและสมมติฐานที่ยืนยันแล้ว
1. **การแยกข้อมูลข้ามสถาบันอย่างเด็ดขาด (`DEC-DB-001 Option A`, `DEC-SEC-006`):** ทุกคำขอภายใต้ `/e/:slug` ต้องตั้งค่า `app.current_event_id` ใน PostgreSQL Session ผ่าน **`TenantPrismaService`** หลังผ่าน NestJS Guard ชั้นที่ 2 และตรวจสอบ `resource.event_id === req.event.id` ในทุก Service/Repository
2. **การคำนวณตารางเหรียญและคะแนนสด (`RULE-02`):** คำนวณตารางเหรียญจาก `placements` (เรียงแบบ Olympic ทอง→เงิน→ทองแดง รองรับอันดับ 3 ร่วม) และคำนวณตารางคะแนนจาก `match_entries` ไม่เก็บยอดสะสมซ้ำซ้อนในตาราง `teams`
3. **การคุ้มครองบัญชีผู้ใช้ร่วมข้ามงาน (`DEC-SEC-001 Option A`):** บัญชีกลางใน `users` เข้าร่วมได้หลายงาน แต่แอดมินสถาบันจัดการได้เฉพาะ `event_memberships` ของงานตนเอง การตั้ง/รีเซ็ตรหัสผ่านใช้ One-Time Token อายุไม่เกิน `24 ชั่วโมง`
4. **การคุ้มครองข้อมูลส่วนบุคคลและภาษาไทย (`DEC-BIZ-014`, `DEC-BIZ-018`):** เก็บข้อมูลส่วนบุคคล `365 วัน` หลังปิดงานแล้วทำ Anonymize โดยไม่กระทบยอดเหรียญ บังคับเก็บ Consent ก่อนบันทึกนักกีฬา แสดงวันที่บนหน้าเว็บเป็น พ.ศ. (`dayjs`) และจัดเก็บในฐานข้อมูลเป็น ISO-8601 UTC

## 2.4 เหตุผลการเลือกสถาปัตยกรรม Modular Monolith + Worker และข้อกำหนดควบคุมเชิงวิศวกรรม (`CR-001`)
1. **เหตุผลที่ไม่แยกเป็น Microservices เต็มรูปแบบ:**
   - **ความผูกพันของข้อมูลและ ACID Transaction:** 25 ตารางใน `PostgreSQL 16` เชื่อมโยงด้วย Composite FK `(ref_id, event_id)` และ PostgreSQL RLS โดยกระบวนการยืนยันผล→เลื่อนสาย→คำนวณเหรียญ→เพิกถอนเกียรติบัตร→บันทึก Audit/Outbox ต้องสำเร็จหรือ Rollback พร้อมกันใน Transaction เดียว (`NFR-04`, `DEC-BIZ-009`)
   - **ข้อจำกัดทรัพยากรเครื่องเป้าหมาย (`NFR-07`):** สเปกมาตรฐาน `2 vCPU / 4 GB RAM` พร้อมเวลาติดตั้ง `<= 15 นาที` ไม่เหมาะกับการรัน Node.js Microservices หลาย Container + Message Broker แยก
   - **ความเหมาะสมกับขนาดโหลดและทีมพัฒนา (`NFR-06`):** โหลด `500` concurrent users / `20` แมตช์สด สามารถรองรับได้ด้วย `apps/api` เดียว และรองรับการขยายแนวนอน (Horizontal Scaling) ผ่าน `@socket.io/redis-adapter` ได้ทันทีเมื่อโหลดเติบโต
2. **ขอบเขต Domain Modules ภายใน `apps/api` (Modular Monolith Boundaries):**
   - แบ่งโมดูลชัดเจน ได้แก่ `auth`, `tenant-context`, `events`, `venues`, `sports-divisions`, `teams-athletes`, `entries`, `matches-scoring`, `realtime`, `disputes`, `placements-certificates`, `news-media` และ `audit` โดยห้ามเรียกข้าม Prisma Repository ของโมดูลอื่นโดยตรง (ต้องสื่อสารผ่าน Public Service Interface ของโมดูลเท่านั้น) เพื่อรองรับการแยก Service ในอนาคตหากมีความจำเป็น
3. **ข้อกำหนดควบคุมเชิงวิศวกรรมที่บังคับใช้ตั้งแต่ระยะที่ 1 (3 Architectural Guardrails):**
   - **ห้ามใช้ Puppeteer / Headless Chromium สำหรับสร้าง E-Certificate PDF:** ใช้ **`PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit`** ฝังฟอนต์ไทยบน Template เพื่อประหยัด RAM และลดขนาด Docker Image ให้ผ่านเกณฑ์ `NFR-07`
   - **ใช้ `Redis 7+` ตัวเดียวทำ 4 หน้าที่:** Cache เหรียญ/ตารางคะแนน + Socket.IO Pub/Sub + Rate Limiting (`@nestjs/throttler`) + `BullMQ` Queue โดยไม่เพิ่ม Message Broker อื่น
   - **บังคับใช้ `TenantPrismaService` ตั้งแต่ระยะที่ 1:** หุ้ม Interactive `$transaction` เพื่อยิง `SET LOCAL app.current_event_id` อัตโนมัติทุกคำขอระดับ Tenant ควบคู่ Guard ชั้นที่ 4.5 (`DEC-DB-001`, `DEC-SEC-006`)

## 2.5 เส้นทางข้อมูลที่ต้องแยกจากกัน

- เว็บผู้ชมใช้ข้อมูลที่เผยแพร่ ทีมโปรดอยู่ในเบราว์เซอร์ภายใต้ `versport:fan:<eventId>` การติดดาวไม่ใช่การสมัคร Web Push หรือ LINE
- พื้นที่เจ้าหน้าที่โหลดข้อมูลตามสมาชิกภาพและขอบเขตงาน เมื่อโหลดหน้าใหม่ต้องตรวจสิทธิ์ซ้ำโดยไม่พึ่งข้อมูลสาธารณะ
- เมื่อขาดการเชื่อมต่อ อุปกรณ์เก็บคำสั่งคะแนนพร้อมรหัสคำขอและเวอร์ชัน เมื่อเชื่อมต่ออีกครั้งให้ใช้ผลตอบกลับรายคำสั่งเพื่อปรับคิว คะแนนที่ยังไม่ซิงก์ไม่ใช่ผลที่ผู้ชมเห็น
- งานวิชาการใช้ sports, divisions, entries และ matches ร่วมกับกีฬา ไม่ต้องสร้างฐานข้อมูลแยก
