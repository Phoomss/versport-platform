# บันทึกการปล่อยเวอร์ชัน (Release Notes — `v1.1.0-RC` ภายใต้ `CR-001`)

> **วันที่จัดทำ:** `2026-12-07` · **เวอร์ชันก่อนหน้า (แช่แข็ง):** `v1.0.0` (`SRS_BASELINE/`) · **คำขอเปลี่ยนแปลง:** `CR-001`

## สรุปการเปลี่ยนแปลงจาก `v1.0.0` → `v1.1.0`
1. **ล็อกสถาปัตยกรรมหลักและโครงสร้าง Monorepo (`CR-001`):**
   - กำหนดใช้ **`pnpm` + `Turborepo` Monorepo** แยกเป็น `apps/web` (`Next.js`), `apps/api` (**NestJS Modular Monolith**), `apps/worker` (**NestJS Standalone Background Worker**) และ `packages/shared` (แชร์ Zod Schemas, Types, Error Codes, ฟังก์ชันวันที่ พ.ศ.)
   - **ยืนยันไม่แยกเป็น Microservices เต็มรูปแบบ** เพื่อรักษาความสมบูรณ์ของ PostgreSQL ACID Transactions/RLS 25 ตาราง และคุมทรัพยากรให้ผ่านเกณฑ์ `2 vCPU / 4 GB RAM` และติดตั้งเสร็จใน `<= 15 นาที` (`NFR-07`)
2. **ล็อกฐานเทคโนโลยีและไลบรารีระดับ Production ครบทุกชั้น (`DEC-TECH-001`–`006` อัปเดตโดย `CR-001`):**
   - **ฝั่งหลังบ้าน (`apps/api` + `apps/worker`):** `NestJS` (ตัด `Express`), `Prisma ORM` (`TenantPrismaService` RLS + `uuidv7`), `nestjs-zod`, `@nestjs/swagger`, `argon2`, `@nestjs/jwt`, `helmet`, `@nestjs/throttler` (Redis Store), `otplib`, `file-type`, `@nestjs/websockets` (Socket.IO + `@socket.io/redis-adapter` + `ioredis`), `@nestjs/bullmq` + `@nestjs/schedule`, `sharp`, **`PDFKit` / `pdf-lib` + `@pdf-lib/fontkit`** (ตัด Puppeteer/Chromium เพื่อลดการใช้ RAM), `exceljs`, `@line/bot-sdk`, `web-push`, `nodemailer`/`Resend`, `@aws-sdk/client-s3` (R2/S3 + MinIO dev), `nestjs-pino`, `@nestjs/terminus`, `prom-client`, `@sentry/nestjs`
   - **ฝั่งหน้าบ้าน (`apps/web`):** `Next.js 14+` (App Router / React 18+ / TypeScript), `Tailwind CSS` + `shadcn/ui`, `TanStack Query`, `Zustand`, `React Hook Form` + `Zod`, `Serwist` + `Dexie.js` (PWA Offline Queue), `socket.io-client`, `html5-qrcode`, `qrcode`, `html-to-image` (หรือ `html2canvas`), `dayjs` (`buddhistEra` + `timezone`)
   - **โครงสร้างพื้นฐานและการทดสอบ:** `Docker Compose` + `Caddy` (หรือ `Nginx`), `Jest` + `@nestjs/testing` + `Supertest`, `Playwright` + `@axe-core/playwright`, `k6`, `GitHub Actions`
3. **ปรับเอกสารทั้งชุดเป็นภาษาไทยเต็มรูปแบบ:**
   - แปลและเรียบเรียงหัวข้อ หัวตาราง คำอธิบาย แผนภาพ Mermaid และภาคผนวกทั้งหมดใน `SRS_BASELINE_v1.1.0/01_SRS/` (10 ไฟล์) และ `02_Appendices/` (4 ไฟล์) เป็นภาษาไทยทั้งหมด โดยคงรหัสข้อกำหนดต้นฉบับครบ 100%
4. **การรักษานโยบาย Baseline Immutability (§7):**
   - เอกสารชุด `SRS_BASELINE/` (`v1.0.0`) เดิมและ `SHA256_MANIFEST.txt` ทั้ง 29 ไฟล์ยังคงสภาพเดิม 100% ไม่ถูกแก้ไขทับ
   - เมื่อผู้มีอำนาจลงนามอนุมัติ `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` จึงประกาศแช่แข็งเป็น **`APPROVED SRS BASELINE (v1.1.0)`**
