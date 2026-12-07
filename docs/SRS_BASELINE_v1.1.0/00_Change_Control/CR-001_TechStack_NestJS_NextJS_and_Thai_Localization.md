# คำขอเปลี่ยนแปลงข้อกำหนด (Change Request): `CR-001`

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง
> **อ้างอิงนโยบายควบคุมการเปลี่ยนแปลง:** `SRS_BASELINE/00_Governance/10_Baseline_Change_Control.md` (§7)
> **สถานะคำขอเปลี่ยนแปลง:** **`PENDING APPROVAL`** *(เว้นช่องลงนามให้ผู้มีอำนาจตาม `VERSPORT-CHARTER-2026-01` อนุมัติเพื่อประกาศเป็น `APPROVED SRS BASELINE v1.1.0`)*

---

## 1. ข้อมูลคำขอเปลี่ยนแปลง (ครบ 8 ฟิลด์บังคับตาม §7)

| ฟิลด์บังคับ | รายละเอียด |
|---|---|
| **รหัสคำขอเปลี่ยนแปลง (CR ID)** | `CR-001` |
| **ผู้ร้องขอ (Requester)** | เจ้าของคำสั่งโครงการ *(ร้องขอเมื่อ `2026-12-07` ผ่านช่องทางสั่งงานโครงการ)* |
| **เหตุผลในการเปลี่ยนแปลง (Reason)** | 1) ล็อกเฟรมเวิร์กฝั่ง Backend ให้ชัดเจนเพียงตัวเดียวคือ **`NestJS`** (ตัดตัวเลือก `Express` ออก) คู่กับฝั่ง Frontend คือ **`Next.js 14+`** ภายใต้โครงสร้าง **`pnpm` + `Turborepo` Monorepo** · 2) กำหนดสถาปัตยกรรมหลักเป็น **NestJS Modular Monolith (`apps/api`) + Standalone Background Worker (`apps/worker` บน `BullMQ`)** แทน Microservices เต็มรูปแบบ เพื่อรักษา PostgreSQL ACID Transaction/RLS 25 ตาราง และคุมการใช้ทรัพยากรให้ผ่านเกณฑ์ `2 vCPU / 4 GB RAM` + ติดตั้ง `<= 15 นาที` (`NFR-07`) · 3) ล็อกมาตรฐานไลบรารีระดับ Production ครบทุกชั้น (รวมถึงใช้ `PDFKit`/`pdf-lib` แทน Puppeteer, `Serwist` + `Dexie.js`, `sharp`, `exceljs`, `Caddy`/`Nginx`, `MinIO` สำหรับ dev) · 4) ปรับเนื้อหาเอกสาร SRS ทั้งชุดเป็น **ภาษาไทยเต็มรูปแบบ** เพื่อความสะดวกในการสื่อสาร ตรวจรับ และส่งมอบในบริบทสถาบันการศึกษาไทย |
| **รหัสข้อกำหนดและการตัดสินใจที่ได้รับผลกระทบ (Affected IDs)** | `DEC-TECH-001`–`006`, `SRS-IF-UI-01..05`, `SRS-IF-SW-01..04`, `SRS-IF-API-01..05`, `SRS-IF-COM-02..03`, `SRS-IF-INT-01..04`, `SRS-ERR-10`, `FR-06.3`, `FR-07.1`, `FR-08.4`, `FR-09.2`, `NFR-01`–`04`, `NFR-07`, `NFR-11`, `NFR-13`, `NFR-14`, `AC-FR-19`, `AC-FR-24`, `AC-FR-26` และเอกสารชุด `01_SRS/01..10` + `02_Appendices/A..D` ทั้งหมด *(คงรหัส `FR-01.1..16.1`, `NFR-01..14`, `RULE-01..04`, `BR-001..008`, 25 ชื่อตาราง และ `T01..T30` เดิม 100%)* |
| **การวิเคราะห์ผลกระทบ (Impact Analysis)** | **สถาปัตยกรรมและฐานเทคโนโลยี:** วางมาตรฐาน **Monorepo (`pnpm` + `Turborepo`)** แยก `apps/web` (`Next.js 14+`, `Tailwind CSS`, `shadcn/ui`, `TanStack Query`, `Zustand`, `React Hook Form` + `Zod`, `Serwist`, `Dexie.js`, `socket.io-client`, `dayjs`), `apps/api` (**`NestJS` Modular Monolith** แบ่ง Domain Modules ชัดเจน + Guards 4.5 ชั้น + `TenantPrismaService` RLS + `@nestjs/websockets` Socket.IO + `@socket.io/redis-adapter` + `nestjs-zod` + `@nestjs/swagger`), `apps/worker` (**`NestJS` Standalone Worker** ใช้ `@nestjs/bullmq` บน `Redis 7+` ตัวเดิม + `@nestjs/schedule` สำหรับ Outbox, `PDFKit`/`pdf-lib`, `sharp`, `exceljs`, PDPA Cron) และ `packages/shared` · ใช้ `Docker Compose` + `Caddy` (หรือ `Nginx`) + `PostgreSQL 16` + `Redis 7+` (+ `MinIO` dev / Cloudflare R2-AWS S3 prod) · **ขอบเขตธุรกิจ/ฐานข้อมูล/ความปลอดภัย:** ไม่มีผลกระทบต่อกติกาการแข่งขัน Schema 25 ตาราง หรือกฎ RBAC/RLS · **Immutability:** ชุด `SRS_BASELINE/` (`v1.0.0`) เดิมไม่ถูกแก้ไขทับ |
| **ผลกระทบต่อเวอร์ชัน (Version Impact)** | **`MINOR` (`v1.0.0` → `v1.1.0`)** — เป็นการล็อกมาตรฐานสถาปัตยกรรมและฐานเทคโนโลยีทั้งหมดพร้อมการแปลเอกสารเป็นภาษาไทยทั้งชุดโดยไม่เปลี่ยนขอบเขตธุรกิจหลัก |
| **ผลกระทบต่อการทดสอบ (Test Impact)** | คงครบทั้ง `97 AC-*` และ `T01`–`T30`; การทดสอบ Unit/Integration Coverage `>= 70%` (`NFR-13`, `T06`, `T08`) ใช้ `Jest` + `@nestjs/testing` + `Supertest`, E2E/PWA/WCAG ใช้ `Playwright` + `@axe-core/playwright`, Load Test ใช้ `k6` และ CI Pipeline บน `GitHub Actions` |
| **สถานะการอนุมัติ (Approval Status)** | **`PENDING APPROVAL`** *(รอลงนามผู้มีอำนาจในตารางข้อ 2)* |

---

## 2. บันทึกการลงนามอนุมัติ `CR-001` (`VERSPORT-CHARTER-2026-01`)

| บทบาทผู้มีอำนาจ | ชื่อ-นามสกุล | ตำแหน่ง | ลายเซ็น | วันที่อนุมัติ | สถานะ | หลักฐานอ้างอิง |
|---|---|---|---|---|---|---|
| **Project Owner / Solution Architect** | | | | | | |
| **Business Owner / QA Lead** | | | | | | |
