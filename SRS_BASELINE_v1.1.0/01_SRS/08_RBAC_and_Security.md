# 08 — ระบบสิทธิ์และความปลอดภัย (RBAC & Security · เวอร์ชัน 1.1.0 — NestJS)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

## 8.1 บทบาทผู้ใช้งานทั้ง 5 ระดับและกลุ่มผู้ใช้เฉพาะ (`DEC-BIZ-012`, `DEC-SEC-001`, `DEC-SEC-002`)

| รหัสบทบาท | ชื่อบทบาท | ขอบเขตสิทธิ์ | ข้อกำหนดการควบคุมที่รับรอง |
|---|---|---|---|
| `ROLE-01` | ผู้ชมทั่วไป (Public / Fan) | สาธารณะ (`is_public=true`) | อ่านข้อมูลสาธารณะ ใช้โหมดติดตามทีมโปรด และตรวจ E-Cert ภายใต้ PDPA Whitelist (กลุ่ม PR และผู้บริหารเข้าถึงและดาวน์โหลด Social Card ผ่านหน้าสาธารณะตาม `DEC-BIZ-012`) |
| `ROLE-02` | ผู้บันทึกคะแนน (Scorekeeper) | เฉพาะงาน + ชนิดกีฬาที่มอบหมาย (`sport_id`) | สแกน Signed JWT E-ID เช็กอิน (แสดงรูปถ่ายเทียบใบหน้าจริง), บันทึกผลแมตช์ที่ยังไม่ถูกล็อก (`!is_locked`), ใช้งานคิวออฟไลน์ |
| `ROLE-03` | ผู้จัดการทีม (Team Manager) | เฉพาะงาน + ทีมตนเอง (`team_id`) | ลงทะเบียนนักกีฬาก่อนวันปิดรับ, ดูตัวอย่างธีมแบบอ่านอย่างเดียว (`DEC-BIZ-013`), ยื่นคำร้องทักท้วงภายใน 30 นาทีหลัง `verified` (`PERM-DSP-01`), ดาวน์โหลดเกียรติบัตรทีม (`PERM-CRT-01`) |
| `ROLE-04` | แอดมินสถาบัน (Event Admin) | เฉพาะ 1 งาน (`event_id` ตนเอง) | บริหารจัดการงานแข่งขันทั้งหมดในสถาบันตน, จัดการเฉพาะ `event_memberships` งานตน (**ห้ามแก้ไขบัญชีกลางของผู้อื่น — `DEC-SEC-001 Option A`**), รับรอง/ปลดล็อกผลพร้อม Cascade, รีเซ็ต `obs_overlay_token` ให้ทีม OBS |
| `ROLE-05` | แอดมินกลาง (Super Admin) | ทั้งแพลตฟอร์ม (`users.is_super_admin`) | สร้าง/อนุมัติ/โคลน/จัดเก็บงานกีฬา, จัดการบัญชีระดับแพลตฟอร์ม, ดูรายงานรวมข้ามสถาบัน; **แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมบันทึกเหตุผลใน `audit_logs` และแจ้งเตือนแอดมินสถาบัน (`DEC-SEC-002`)** |

## 8.2 รายการสิทธิ์แบบละเอียด 23 รายการ (`PERM-*`)
- **สิทธิ์ระดับแพลตฟอร์ม / ตนเอง (5 รายการ):** `PERM-EVT-01` (R5), `PERM-PLT-01` (R5), `PERM-ACC-03` (R5), `PERM-ACC-01` (ตนเอง R2–R5), `PERM-AUD-01` (แพลตฟอร์ม R5 / งานตน R4)
- **สิทธิ์ระดับงานแข่งขัน (12 รายการ):** `PERM-PUB-01` (ทุกบทบาท), `PERM-EVT-02` (R4 แก้ไข / R3 ดูตัวอย่างอ่านอย่างเดียว), `PERM-CMS-01` (R4), `PERM-TEAM-01` (R4), `PERM-ATH-02` (R4), `PERM-EID-01` (R4), `PERM-SCH-01` (R4), `PERM-OBS-01` (R4 สร้าง/รีเซ็ต / ทีม OBS อ่านอย่างเดียว), `PERM-MAT-03` (R4), `PERM-DSP-02` (R4), `PERM-PLC-01` (R4), `PERM-ACC-02` (R4 เฉพาะสมาชิกงานตน)
- **สิทธิ์ระดับทรัพยากรเฉพาะรายการ (6 รายการ):** `PERM-ATH-01` (R3 ทีมตนก่อนปิดรับ / R4), `PERM-MAT-01` (R2 กีฬาที่มอบหมาย / R4), `PERM-MAT-02` (R2 กีฬาที่มอบหมายและ `!is_locked` / R4), `PERM-DSP-01` (R3 ทีมตนในแมตช์ / R4), `PERM-CRT-01` (R3 ทีมตน / R4), `PERM-CRT-02` (สาธารณะด้วย `verify_code` ภายใต้ PDPA Whitelist)

## 8.3 สถาปัตยกรรม NestJS Guards 4.5 ชั้น (`CR-001` + `DEC-SEC-006`)
1. **ชั้นที่ 1 (`JwtAuthGuard` + `ActiveUserGuard`):** ตรวจ JWT Access Token (`15 นาที`), Refresh Token Rotation (`7 วัน`, `HttpOnly; Secure; SameSite=Lax`), ตรวจ `users.is_active` และเพิกถอนทันทีเมื่อบัญชีถูกระงับ (`DEC-SEC-003`)
2. **ชั้นที่ 2 (`EventSlugGuard` + `EventLifecycleGuard` + `TenantPrismaService` RLS Context):** แปลง `:slug → resolved_event_id`, ตรวจวงจรชีวิต `draft → active → archived`, และตั้งค่า PostgreSQL Session `SET LOCAL app.current_event_id` อัตโนมัติในทุก Interactive `$transaction` ผ่าน **`TenantPrismaService`** (`DEC-DB-001 Option A`)
3. **ชั้นที่ 3 (`EventRoleGuard`):** ตรวจ `event_memberships(user_id, event_id, role, is_active=true)` และบังคับโหมด Break-Glass + Audit Reason สำหรับแอดมินกลาง (`DEC-SEC-002`)
4. **ชั้นที่ 4 (`SportScopeGuard` / `TeamScopeGuard`):** ตรวจสิทธิ์ระดับชนิดกีฬา (`scorekeeper_assignments`) หรือทีม (`team_id`)
5. **ชั้นที่ 4.5 (`ObjectTenantGuard` ใน Service/Repository):** ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository ควบคู่ PostgreSQL RLS (`DEC-SEC-006`)

## 8.4 มาตรฐานการยืนยันตัวตน โทเค็น และ PDPA (`SRS-AUTH-01`–`04`, `SRS-AUTHZ-01`–`05`)
- **รหัสผ่านและการป้องกันการเดารหัส (`DEC-TECH-001`, `DEC-SEC-004`):** เข้ารหัสด้วย **`Argon2id`** (`argon2`), ความยาวขั้นต่ำ `10` ตัวอักษร, Rate Limit `5` ครั้ง / `15` นาที (`@nestjs/throttler` + Redis Store) + Lockout `15` นาที, `helmet` Headers, ตรวจ Magic Bytes ของไฟล์อัปโหลดด้วย `file-type`, MFA (TOTP ผ่าน `otplib`) ทางเลือกสำหรับแอดมินกลาง
- **มาตรฐานโทเค็นสาธารณะ (`DEC-SEC-005`):** `obs_overlay_token` และ `qr_code_token` = **256-bit Random Base64URL**; `e_id_qr_token` = **Signed JWT**; `verify_code` = **12 ตัวอักษรสุ่ม**
- **ลิงก์เปิดใช้งาน/รีเซ็ตรหัสผ่าน (`DEC-SEC-001 Option A`):** ใช้ One-Time Token อายุไม่เกิน `24 ชั่วโมง`
- **การคุ้มครองข้อมูลส่วนบุคคล (`DEC-BIZ-014`, `NFR-10`):** เก็บข้อมูลส่วนบุคคล `365 วัน` หลังปิดงานแล้วทำ Anonymize; หน้าตรวจ E-Cert แสดงเฉพาะ `ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`; บังคับเก็บ Consent ก่อนลงทะเบียนนักกีฬา
