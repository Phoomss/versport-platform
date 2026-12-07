# บันทึกการปล่อยเวอร์ชัน (Release Notes — `v1.1.0-RC` ภายใต้ `CR-001`)

> **วันที่จัดทำ:** `2026-12-07` · **เวอร์ชันก่อนหน้า (แช่แข็ง):** `v1.0.0` (`SRS_BASELINE/`) · **คำขอเปลี่ยนแปลง:** `CR-001`

## สรุปการเปลี่ยนแปลงจาก `v1.0.0` → `v1.1.0`
1. **ล็อกชุดเทคโนโลยีมาตรฐานเป็น `NestJS` + `Next.js` (`DEC-TECH-001` อัปเดตโดย `CR-001`):**
   - ฝั่งหลังบ้าน (Backend): กำหนดใช้ **`NestJS`** เพียงตัวเดียว (ตัดตัวเลือก `Express` ออกทั้งหมด) ครอบคลุม NestJS Guards 4.5 ชั้น, `@nestjs/websockets` (Socket.IO + Redis Pub/Sub), `@nestjs/swagger` (OpenAPI 3.1), `@nestjs/terminus` (`/health`), `nestjs-pino` และ `@nestjs/testing`
   - ฝั่งหน้าบ้าน (Frontend): กำหนดใช้ **`Next.js 14+`** (App Router / React 18+ / TypeScript / Tailwind CSS PWA)
2. **ปรับเอกสารทั้งชุดเป็นภาษาไทยเต็มรูปแบบ:**
   - แปลและเรียบเรียงหัวข้อ หัวตาราง คำอธิบาย แผนภาพ Mermaid และภาคผนวกทั้งหมดใน `SRS_BASELINE_v1.1.0/01_SRS/` (10 ไฟล์) และ `02_Appendices/` (4 ไฟล์) เป็นภาษาไทยทั้งหมด โดยคงรหัสข้อกำหนดต้นฉบับครบ 100%
3. **การรักษานโยบาย Baseline Immutability (§7):**
   - เอกสารชุด `SRS_BASELINE/` (`v1.0.0`) เดิมและ `SHA256_MANIFEST.txt` ทั้ง 29 ไฟล์ยังคงสภาพเดิม 100% ไม่ถูกแก้ไขทับ
   - เมื่อผู้มีอำนาจลงนามอนุมัติ `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` จึงประกาศแช่แข็งเป็น **`APPROVED SRS BASELINE (v1.1.0)`**
