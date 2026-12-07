# ข้อมูลเวอร์ชันเอกสาร SRS (`v1.1.0-RC` — ฉบับภาษาไทย · NestJS + Next.js)

| หัวข้อ | รายละเอียด |
|---|---|
| **ชื่อระบบ** | Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง |
| **เวอร์ชันเอกสาร** | **`1.1.0-RC`** *(สืบทอดจาก Baseline `1.0.0` ที่แช่แข็งใน `SRS_BASELINE/`)* |
| **สถานะเอกสาร** | **`PENDING APPROVAL (CR-001)`** *(รอลงนามใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` เพื่อประกาศเป็น `APPROVED SRS BASELINE v1.1.0`)* |
| **สถาปัตยกรรมหลัก (`CR-001`)** | **`pnpm` + `Turborepo` Monorepo** (`apps/web` + `apps/api` **NestJS Modular Monolith** + `apps/worker` **NestJS Standalone Worker** + `packages/shared`) — *ไม่แยกเป็น Microservices เต็มรูปแบบ* |
| **ชุดเทคโนโลยีหลัก (`CR-001`)** | **Backend:** `NestJS` (Node.js 20 LTS / TypeScript / `nestjs-zod` / `BullMQ` / `PDFKit` หรือ `pdf-lib` / `sharp` / `exceljs`) · **Frontend:** `Next.js 14+` (React 18+ / TypeScript / `Tailwind CSS` + `shadcn/ui` / `TanStack Query` / `Zustand` / `Serwist` + `Dexie.js` PWA) |
| **ฐานข้อมูล แคช และโครงสร้างพื้นฐาน** | `PostgreSQL 16` (`UUID v7`, Composite Tenant FK, RLS ผ่าน `TenantPrismaService`) + `Prisma ORM` + `Redis 7+` (Cache / Socket.IO Pub/Sub / Rate Limit / BullMQ) + `Caddy`/`Nginx` + `Docker Compose` + R2/S3 (`MinIO` dev) |
| **ภาษาเอกสาร** | ภาษาไทยทั้งหมด (คงรหัส ID มาตรฐานและศัพท์เทคนิคเฉพาะทาง) |
| **วันที่จัดทำ** | `2026-12-07` |
| **ผู้จัดทำ** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ |
