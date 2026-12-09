# Versport Platform

**ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)**
พัฒนาตามข้อกำหนด **SRS Baseline v1.1.0 (`CR-001`)** ภายใต้โครงสร้าง **`pnpm` + `Turborepo` Monorepo** แบบ **NestJS Modular Monolith + Standalone Worker + Next.js App Router PWA**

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
├── infra/              # Docker Compose (prod/dev), Caddyfile, PostgreSQL RLS Init Scripts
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

## เริ่มต้นพัฒนา (Quickstart)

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

## คำสั่งหลัก (Workspace Scripts)

| คำสั่ง                                      | หน้าที่                                                   |
| ----------------------------------------- | ------------------------------------------------------ |
| `pnpm dev`                                | รันทุกแอป (`web`, `api`, `worker`) พร้อมกันผ่าน Turborepo   |
| `pnpm dev:web` / `dev:api` / `dev:worker` | รันเฉพาะแอปที่ต้องการ                                      |
| `pnpm build`                              | Build ทุก Package และ App                               |
| `pnpm lint` / `pnpm typecheck`            | ตรวจสอบ ESLint และ TypeScript ทั้ง Monorepo              |
| `pnpm test` / `pnpm test:cov`             | รัน Unit/Integration Tests (`Jest` + `Supertest`)       |
| `pnpm test:e2e`                           | รัน E2E / PWA / WCAG 2.1 AA (`Playwright` + `axe-core`) |
| `pnpm infra:up` / `pnpm infra:down`       | เปิด/ปิดชุด Docker Dev (Postgres, Redis, MinIO, Mailpit)  |
