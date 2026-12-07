# 08 — RBAC & Security Specification (SRS Baseline v1.0.0)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---

## 8.1 Approved Role Catalog & Undefined Group Resolution (`DEC-BIZ-012`, `DEC-SEC-001`, `DEC-SEC-002`)
| Role ID | Role Name | Scope | Approved Governance Rules (`v1.0.0`) |
|---|---|---|---|
| `ROLE-01` | Public / Fan (ผู้ชมทั่วไป) | Public (`is_public=true`) | อ่านข้อมูลสาธารณะ, Fan Mode, ตรวจ E-Cert ภายใต้ PDPA Whitelist (รวมกลุ่ม PR และผู้บริหารเข้าใช้งาน Social Card ผ่านหน้าสาธารณะ — `DEC-BIZ-012`) |
| `ROLE-02` | Scorekeeper (ผู้บันทึกคะแนน) | Tenant + Assigned `sport_id` (`DEC-BIZ-010`) | สแกน E-ID Check-in (แสดงรูปถ่ายเทียบใบหน้า), บันทึกผลแมตช์ที่ `!is_locked`, ใช้ Offline Queue |
| `ROLE-03` | Team Manager (ผู้จัดการทีม) | Tenant + Own `team_id` | ลงทะเบียนนักกีฬาก่อนปิดรับ, ดูตัวอย่างธีม Read-Only (`DEC-BIZ-013`), ยื่น Dispute ใน 30 นาทีหลัง `verified` (`PERM-DSP-01`), โหลด E-Cert ทีม (`PERM-CRT-01`) |
| `ROLE-04` | Event Admin (แอดมินสถาบัน) | Single Tenant (`event_id`) | บริหารงานแข่งขันของสถาบัน, จัดการเฉพาะ `event_memberships` งานตน (**ห้ามแก้ Global `users` ข้ามงาน — `DEC-SEC-001 Option A`**), รับรอง/ปลดล็อกผลพร้อม Cascade, รีเซ็ต `obs_overlay_token` ให้ OBS Crew |
| `ROLE-05` | Super Admin (แอดมินกลาง) | Platform (`users.is_super_admin`) | สร้าง/อนุมัติ/โคลน/จัดเก็บงานกีฬา, จัดการบัญชีระดับแพลตฟอร์ม, ดูรายงานรวม; **แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมกรอกเหตุผลลง `audit_logs` และแจ้งเตือน Event Admin (`DEC-SEC-002`)** |

## 8.2 Approved 23 Granular Permissions (`PERM-*` — All `APPROVED`)
- **System-Level (5):** `PERM-EVT-01` (R5), `PERM-PLT-01` (R5), `PERM-ACC-03` (R5), `PERM-ACC-01` (Self R2–R5), `PERM-AUD-01` (Platform R5 / Event R4)
- **Event-Level (11):** `PERM-PUB-01` (All), `PERM-EVT-02` (R4 Write; R3 Read-Only Preview), `PERM-CMS-01` (R4), `PERM-TEAM-01` (R4), `PERM-ATH-02` (R4), `PERM-EID-01` (R4), `PERM-SCH-01` (R4), `PERM-OBS-01` (R4 Create/Rotate/Revoke; OBS Crew Read-Only Token), `PERM-MAT-03` (R4), `PERM-DSP-02` (R4), `PERM-PLC-01` (R4), `PERM-ACC-02` (R4 Tenant Memberships Only)
- **Resource-Level (6):** `PERM-ATH-01` (R3 Own Team before reg close / R4), `PERM-MAT-01` (R2 Assigned `sport_id` / R4), `PERM-MAT-02` (R2 Assigned `sport_id` & `!is_locked` / R4), `PERM-DSP-01` (R3 Own Team in Match / R4), `PERM-CRT-01` (R3 Own Team / R4), `PERM-CRT-02` (Public Valid `verify_code` + PDPA Whitelist)

## 8.3 Approved 4.5-Layer Security Middleware Architecture
1. **Layer 1 (`authenticateJWT` + `requireActiveUser`):** JWT Access Token (`15 นาที`), Refresh Token Rotation (`7 วัน`, `HttpOnly; Secure; SameSite=Lax`), ตรวจ `users.is_active` + Revoke ทันทีเมื่อระงับบัญชี (`DEC-SEC-003`)
2. **Layer 2 (`resolveEventFromSlug` + `checkEventLifecycle` + RLS Context):** แปลง `:slug → resolved_event_id`, บังคับวงจรชีวิต `draft → active → archived`, ตั้งค่า PostgreSQL Session `app.current_event_id` ทุก Request (`DEC-DB-001 Option A`)
3. **Layer 3 (`authorizeEventRole`):** ตรวจ `event_memberships(user_id, event_id, role, is_active=true)` และบังคับ Break-Glass + Audit Reason สำหรับ Super Admin (`DEC-SEC-002`)
4. **Layer 4 (`checkSportScope` / `checkTeamScope`):** ตรวจ `scorekeeper_assignments.sport_id` หรือ `event_memberships.team_id`
5. **Layer 4.5 (`verifyObjectTenant`):** ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository คู่กับ PostgreSQL RLS (`DEC-SEC-006`)

## 8.4 Approved Authentication, Authorization & Privacy Controls (`SRS-AUTH-01..04`, `SRS-AUTHZ-01..05` — All `APPROVED`)
- **Password & Brute-Force (`DEC-TECH-001`, `DEC-SEC-004`):** `Argon2id`; ความยาวขั้นต่ำ `10` ตัวอักษร; Login Rate Limit `5` ครั้ง / `15` นาที + Lockout `15` นาที; Helmet Security Headers; Magic Bytes File Check; MFA (TOTP) Optional สำหรับ Super Admin
- **Public Token Standards (`DEC-SEC-005`):** `obs_overlay_token` และ `qr_code_token` = **256-bit Random Base64URL**; `e_id_qr_token` = **Signed JWT**; `verify_code` = **12-char Random**
- **Shared Account Protection (`DEC-SEC-001 Option A`):** One-Time Activation/Reset Token อายุ `<= 24 ชั่วโมง`; ห้าม Event Admin แก้ไขบัญชีกลางของผู้อื่นข้ามงาน
- **PDPA Privacy (`DEC-BIZ-014`, `NFR-10`):** Retention `365 วัน` หลังปิดงานแล้ว Anonymize; หน้าตรวจ E-Cert แสดงเฉพาะ `ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`; บังคับ Consent ก่อนบันทึกนักกีฬา
