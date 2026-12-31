# Versport Platform

[เอกสาร SRS v1.2.0-RC ฉบับทบทวน รอรับรอง](docs/SRS_v1.2.0-RC/README.md)

**ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)**
พัฒนาตามข้อกำหนด **SRS v1.1.0-RC (`CR-001`)** ภายใต้โครงสร้าง **`pnpm` + `Turborepo` Monorepo** แบบ **NestJS Modular Monolith + Standalone Worker + Next.js App Router PWA**

---

## สถาปัตยกรรมและโครงสร้างโฟลเดอร์หลัก

```text
versport-platform/
├── apps/
│   ├── web/            # Next.js 14+ App Router (Mobile-First PWA, Serwist + Dexie.js, OBS Overlay)
│   ├── api/            # NestJS Modular Monolith (13 Domain Modules, Guards 4.5 ชั้น, Socket.IO)
│   └── worker/         # NestJS Standalone Worker (BullMQ, pdf-lib, sharp, exceljs, LINE/Web Push, Cron)
├── packages/
│   ├── shared/         # Zod Schemas (schema_version), TS Types, Error Codes, RBAC, วันที่ พ.ศ. (dayjs)
│   └── database/       # Prisma ORM (PostgreSQL 16, 25 ตาราง, UUID v7, RLS + TenantPrismaService)
├── infra/              # Docker Compose (prod/dev), Caddyfile, PostgreSQL Init, Kubernetes & Ops
│   ├── k8s/            # Kubernetes Manifests (Kustomize base, db-migrate Job, dev/staging/prod)
│   └── ops/            # Operations/DevOps (CI Release Template, Prometheus/Alerts, Scripts, Runbooks)
├── tests/              # E2E / PWA / WCAG 2.1 AA (Playwright + axe-core) และ Load Test (k6)
├── docs/               # เอกสาร SRS v1.1.0, Baseline v1.0.0, Audit, Remediation และ Architecture
└── .github/workflows/  # CI Pipeline (ESLint, Prettier, Typecheck, Build, Tests)
```

> ดูรายละเอียดขอบเขตทั้ง 13 Domain Modules และ Architectural Guardrails เพิ่มเติมได้ที่ [`docs/architecture/FOLDER_STRUCTURE.md`](./docs/architecture/FOLDER_STRUCTURE.md)

---

## ข้อกำหนดควบคุมเชิงวิศวกรรม 3 ประการ (Architectural Guardrails)

1. **ไม่ใช้ Puppeteer / Chromium ใน Worker:** สร้าง E-Certificate PDF ด้วย `pdf-lib` + `@pdf-lib/fontkit` (ฝังฟอนต์ไทย Sarabun/Prompt) เพื่อคุม RAM ให้อยู่ในสเปก `2 vCPU / 4 GB RAM` (`NFR-07`)
2. **ใช้ `Redis 7+` ตัวเดียวทำ 4 หน้าที่:** Cache เหรียญ/ตารางคะแนน + Socket.IO Pub/Sub + Rate Limiting (`@nestjs/throttler`) + `BullMQ` Queue
3. **บังคับแยกข้อมูลข้ามสถาบันผ่าน `TenantPrismaService` ตั้งแต่ระยะที่ 1:** หุ้มทุก Tenant Transaction ด้วย `SET LOCAL app.current_event_id` คู่กับ PostgreSQL RLS (`DEC-DB-001 Option A`) และ NestJS Guards 4.5 ชั้น (`DEC-SEC-006`)

---

## Frontend Mock MVP v0.0.1

Mock Edition ครอบคลุมหน้าจอหลัก 32 กลุ่ม ใช้ข้อมูลและบัญชีตัวอย่าง และรันได้ด้วยเว็บแอปเพียงตัวเดียว
ใช้ Node.js 24 และ pnpm 11.1.1 ตามสภาพแวดล้อมที่ใช้ตรวจรับ เปิดเทอร์มินัลที่ราก repository แล้วรัน

```bash
pnpm install --frozen-lockfile
pnpm dev:web
```

เปิด [หน้ารวมงานกีฬา](http://localhost:3000/) หรือ [หน้าเข้าสู่ระบบ](http://localhost:3000/login)
บัญชีด้านล่างใช้รหัสผ่าน `versport-demo` สำหรับโหมดพัฒนา

| บัญชีตัวอย่าง        | พื้นที่หรือสถานการณ์ที่ใช้ทดสอบ            |
| ---------------- | --------------------------------- |
| `demo`           | งานตัวอย่างหลายงาน รวมถึงพื้นที่ผู้ดูแลระบบ |
| `event-admin`    | ผู้ดูแลงาน NPRU Sport Games          |
| `limited`        | ผู้บันทึกคะแนนเฉพาะกีฬาที่ได้รับมอบหมาย    |
| `team-manager`   | ผู้จัดการทีมวิทยาศาสตร์ในพื้นที่อ่านอย่างเดียว |
| `platform-admin` | ผู้ดูแลระบบสำหรับจัดการงานและบัญชีกลาง   |
| `mfa`            | ขั้นตอน MFA ด้วยรหัสจำลอง `000000`    |

เริ่มสำรวจที่ [NPRU Sport Games](http://localhost:3000/e/npru-games) ใช้
`npru-games-2568` สำหรับงานเก็บถาวร และ `private-demo` สำหรับตรวจการปฏิเสธการเข้าถึงสาธารณะ
ข้อมูลและการเปลี่ยนแปลงอยู่ใน runtime จำลองของแต่ละแท็บ เมื่อเริ่ม runtime ใหม่จะกลับสู่ข้อมูลตั้งต้น
Production build แสดงหน้าสถานะเป็นกลางจนกว่าจะเชื่อมต่อระบบจริงตามสัญญา API ที่ผ่านการอนุมัติ

ดูคำสั่งทดสอบ ผลตรวจรับ และ release notes สำหรับ `fe-v0.0.1` ใน
[บันทึก FE-09A](./docs/documentation/frontend/VERSPORT_FE_QA.md#fe-09a-mock-mvp-release-acceptance)

## เริ่มต้นพัฒนาทั้งระบบ (Quickstart)

```bash
# 1. คัดลอกไฟล์ตัวแปรสภาพแวดล้อม
cp .env.example .env

# 2. สตาร์ตบริการพื้นฐานสำหรับพัฒนา (PostgreSQL 16, Redis 7, MinIO, Mailpit)
pnpm infra:up

# 3. ติดตั้ง Dependencies ทั้ง Monorepo
pnpm install

# 4. สร้าง Prisma Client และรัน Migration / Seed
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 5. รันระบบทั้งหมดในโหมดพัฒนา (web :3000, api :4000, worker)
pnpm dev
```

## รันทั้งระบบผ่าน Docker Compose (Database → Client)

รันทุกบริการครบในชุดเดียว (`postgres`, `redis`, `minio`, `minio-init`, `mailpit`, `migrate`, `api`, `worker`, `web`, `caddy`):

```bash
cp .env.example .env
pnpm docker:up
# หรือ: docker compose up -d --build
```

Docker builds use the frozen lockfile and a shared pnpm cache. Runtime images
omit dependency source maps and compiled workspace declarations/source maps;
API/worker images retain the generated Prisma client and native libraries.
TypeScript source-map stack traces are therefore unavailable in runtime images.
All containers rotate logs at 10 MB per file and keep three files, in both
Compose configurations.

After changing Dockerfiles, run `docker compose build` followed by
`docker compose up -d` to apply the new images and log settings. Use
`docker compose images` to inspect image sizes and `docker stats --no-stream`
to measure CPU/RAM. Smaller image files do not guarantee lower RAM use;
measure runtime resources with a representative workload.

| บริการ                                   | ช่องทางเข้าถึง (ค่าเริ่มต้น)                             |
| --------------------------------------- | ------------------------------------------------- |
| Reverse Proxy (`caddy` → `web` + `api`) | `http://localhost` (พอร์ต `80`)                    |
| Web Client (`web` Next.js)              | `http://localhost:3000`                           |
| Backend API (`api` NestJS)              | `http://localhost:4000/health`                    |
| MinIO Console / S3 API                  | `http://localhost:9001` / `http://localhost:9000` |
| Mailpit Web UI / SMTP                   | `http://localhost:8025` / `localhost:1025`        |
| PostgreSQL 16 / Redis 7                 | `localhost:5432` / `localhost:6379`               |

### บัญชีผู้ใช้เริ่มต้นในระบบ (`pnpm db:seed` / Real Auth Mode)

สร้างอัตโนมัติผ่าน [`packages/database/prisma/seed.ts`](./packages/database/prisma/seed.ts) สำหรับงานตัวอย่าง `versport-demo` และเข้าสู่ระบบได้ที่ `http://localhost/login` หรือ `http://localhost:3000/login` (สามารถเปลี่ยนรหัสผ่านตั้งต้นผ่าน `SEED_ADMIN_PASSWORD` และ `SEED_STAFF_PASSWORD` ใน `.env`):

| บทบาท        | Username      | Email                        | Password              | สิทธิ์ / ขอบเขต                                         |
| ------------ | ------------- | ---------------------------- | --------------------- | ---------------------------------------------------- |
| Super Admin  | `superadmin`  | `admin@versport.local`       | `Admin@Versport2026!` | Platform Super Admin + Event Admin (`versport-demo`) |
| Event Admin  | `eventadmin`  | `eventadmin@versport.local`  | `Staff@Versport2026!` | Event Admin (`versport-demo`)                        |
| Scorekeeper  | `scorekeeper` | `scorekeeper@versport.local` | `Staff@Versport2026!` | Scorekeeper (`versport-demo`, ทุกรายการแข่งขันตัวอย่าง)   |
| Team Manager | `teammanager` | `teammanager@versport.local` | `Staff@Versport2026!` | Team Manager (`versport-demo`, `ทีมสีแดง`)             |

### นำเข้าข้อมูลตัวอย่าง `/e/versport-demo`

ชุดข้อมูลใน [Prisma seed](./packages/database/prisma/demo-competition.ts) ใช้กับฐาน PostgreSQL ของโปรเจกต์ได้โดยตรงหลังลง schema migration แล้ว

```bash
pnpm db:migrate:deploy
pnpm db:seed
```

ข้อมูลจำลองประกอบด้วย 4 ทีม 3 สนาม ข่าวประชาสัมพันธ์ รายชื่อผู้เข้าแข่งขันสมมติ และ 13 แมตช์ของฟุตบอล วอลเลย์บอล กรีฑา อีสปอร์ต และตอบปัญหาวิชาการ มีตัวอย่างแมตช์รอแข่งขัน คะแนนระหว่างแข่ง ผลรอรับรอง ผลทางการ และอันดับร่วมในตารางเหรียญ

เข้า `/e/versport-demo` ผ่านเว็บโหมด Real API หลัง seed เสร็จ รันซ้ำได้เพื่อเติมรายการที่ยังไม่มี ข้อมูลที่มีอยู่และผลที่เจ้าหน้าที่แก้ไว้จะไม่ถูกเขียนทับ ชุดข้อมูลนี้กำหนดวันแข่งขันไว้ที่ 24–26 ธันวาคม 2569 และสถานะแมตช์เป็นส่วนหนึ่งของตัวอย่าง

ก่อนทดสอบ QR ให้เปิด **นักกีฬาและ E-ID** แล้วกด **ออก E-ID** สำหรับผู้เข้าแข่งขันในแมตช์ที่ต้องการ บัตรออกจาก API ของฐานข้อมูลที่ใช้งานอยู่ ส่วนรายชื่อสำหรับเช็กชื่อด้วยมือมีพร้อมหลัง seed แล้ว

## Deploy บน Kubernetes และเครื่องมือ Operations (`infra/k8s/` และ `infra/ops/`)

ชุด Manifest และสคริปต์สำหรับ Deploy **Versport Platform** (`api`, `web`, `worker`, `db-migrate`) บน Kubernetes ด้วย **Kustomize**:

- **`infra/k8s/`** — `base/` (Deployment, Service, HPA, PDB, Ingress, NetworkPolicy, `secret.template.yaml`), `components/in-cluster-data/` (PostgreSQL/Redis สำหรับ dev), `jobs/db-migrate.yaml` และ `overlays/{dev,staging,prod}` (ดูรายละเอียดใน [คู่มือ Kubernetes](./infra/k8s/README.md))
- **`infra/ops/`** — `ci/` (ตัวอย่าง GitHub Actions release workflow), `monitoring/` (`ServiceMonitor`, `PrometheusRule`, Grafana notes), `scripts/` และ `runbooks/` (ดูรายละเอียดใน [คู่มือ Operations](./infra/ops/README.md))

```bash
# ตรวจสอบและ render Kustomize manifests (base + dev/staging/prod)
./infra/ops/scripts/k8s-validate.sh

# Build (และ push) container images ทั้ง 4 ตัว (api, migrate, web, worker)
PUSH=true TAG=v0.1.0 ./infra/ops/scripts/build-images.sh

# สำรองฐานข้อมูลก่อนรัน migration และ deploy
./infra/ops/scripts/db-backup.sh
./infra/ops/scripts/k8s-deploy.sh staging v0.1.0
```

- เช็กลิสต์การปล่อยเวอร์ชันและคำสั่ง Rollback: [Deployment Checklist](./infra/ops/runbooks/deployment-checklist.md)
- คู่มือรับมือเหตุฉุกเฉิน: [Incident Response Runbook](./infra/ops/runbooks/incident-response.md)

## คำสั่งหลัก (Workspace Scripts)

| คำสั่ง                                      | หน้าที่                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                                | รันทุกแอป (`web`, `api`, `worker`) พร้อมกันผ่าน Turborepo                      |
| `pnpm dev:web` / `dev:api` / `dev:worker` | รันเฉพาะแอปที่ต้องการ                                                         |
| `pnpm build`                              | Build ทุก Package และ App                                                  |
| `pnpm lint` / `pnpm typecheck`            | ตรวจสอบ ESLint และ TypeScript ทั้ง Monorepo                                 |
| `pnpm test` / `pnpm test:cov`             | รัน Unit/Integration Tests (`Jest` + `Supertest`)                          |
| `pnpm test:e2e`                           | รัน E2E / PWA / WCAG 2.1 AA (`Playwright` + `axe-core`)                    |
| `pnpm docker:up` / `pnpm docker:down`     | เปิด/ปิดชุด Docker Compose ครบทุกบริการตั้งแต่ Database ถึง Client                 |
| `pnpm infra:up` / `pnpm infra:down`       | เปิด/ปิดชุด Docker Dev เฉพาะ Infra (`postgres`, `redis`, `minio`, `mailpit`) |
