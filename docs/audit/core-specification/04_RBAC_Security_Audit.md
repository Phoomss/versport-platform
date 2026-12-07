# 04 — RBAC & Security Audit

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ขอบเขตและภาพรวม

- ตรวจชีต `RBAC` ครบทุกแถว: Permission Matrix 5 Roles × 9 Feature rows (`RBAC!A2:G12`) และ 4-Layer Server Middleware (`RBAC!A15:D20`) พร้อมเชื่อมโยงกับ `Database` (`users`, `event_memberships`, `refresh_tokens`, `scorekeeper_assignments`) และ `NFR-03` / `FR-12.1`
- Findings ในหมวด RBAC & Security: **20 รายการ** (CRITICAL 1 / HIGH 6 / MEDIUM 10 / LOW 2 / INFO 1)

## 2. Role Audit (§6.1)

| Role ID (ในไฟล์) | Role Name (ต้นฉบับ RBAC!B2:F2) | Enum ใน DB (`event_memberships.role` / `users`) | Description (ในไฟล์) | Responsibilities (สกัดจาก Matrix) | Hierarchy | ประเด็นที่พบ |
|---|---|---|---|---|---|---|
| ✗ MISSING | Public / Fan (ผู้ชมทั่วไป) | ไม่มีบัญชี (Zero-Login) | ✗ MISSING (มีสรุป B12: 'Zero-Login ปลอดภัย') | ดูสาธารณะ/Live/OBS, อ่านข่าว/กีฬา, ดูรายชื่อทีม/ตาราง/เหรียญ, โหลด E-Cert ตน | ระดับล่างสุด | RBA-07 (พิสูจน์ตัวตนโหลด E-Cert ไม่ได้), RBA-16 (ข้อมูลส่วนบุคคล) |
| ✗ MISSING | Scorekeeper (ผู้บันทึกคะแนน) | `scorekeeper` | ✗ MISSING (C12: 'Scoped per Sport & Match') | ดูงานทั้งหมด, อ่านข่าว/กีฬา, ดูตารางเฉพาะกีฬา, สแกน QR + กรอกผลเฉพาะกีฬา, แก้รหัสตนเอง | Tenant + Sport scope | RBA-04 (Guard ขัด), RBA-10 (DB ไม่มี Match scope), RBA-19 (ดูตารางน้อยกว่า Public) |
| ✗ MISSING | Team Manager (ผู้จัดการทีม) | `team_manager` (+ `team_id`) | ✗ MISSING (D12: 'Scoped per Team ID') | ดูงาน, ดูตัวอย่างธีม, อ่านข่าว/กีฬา, ส่ง/แก้นักกีฬาทีมตนก่อนปิดรับ, ดูตารางทีม, กด Dispute, โหลด E-Cert ทีม, ดูประวัติทักท้วง | Tenant + Team scope | RBA-02 (Guard บล็อก Dispute), RBA-03 (Guard บล็อก E-Cert), RBA-04, RBA-05, RBA-11 |
| ✗ MISSING | Event Admin (แอดมินสถาบัน) | `event_admin` | ✗ MISSING (E12: 'Full Tenant Control') | ตั้งค่างาน/Theme, CMS ข่าว/กีฬา, อนุมัติ/จัดการทุกทีม, จัดตาราง/Auto-Schedule, กรอก/ยืนยัน/ปลดล็อกผล, ประกาศอันดับ/E-Cert/Export, สร้างบัญชี Scorekeeper/Manager, ดู Audit Log งานตน | Tenant Owner | RBA-08 (**CRITICAL**: ยึดบัญชีข้าม Tenant), RBA-12 (ไม่มี Maker-Checker) |
| ✗ MISSING | Super Admin (แอดมินกลาง) | `users.is_super_admin = TRUE` | ✗ MISSING (F12: 'Platform Owner') | ดู/จัดการทั้งแพลตฟอร์ม, เปิด/ระงับ/โคลนงาน, สร้าง Event Admin, ดูรายงานรวม, ดู Audit Log ทั้งระบบ | Platform Owner (Bypass Layer 3) | RBA-06 (สิทธิ์เขียนผลขัดแย้งระหว่าง Matrix กับ Layer 3; ขัด Least Privilege) |

### 2.1 Undefined / Overlapping / Duplicate Roles
- **Duplicate Roles:** ไม่พบใน 5 บทบาทหลัก
- **Undefined Roles (RBA-13):** กลุ่มผู้ใช้ที่อ้างถึงใน `Overview & Architecture` (`E34:E35`) และ `FR-09.2` (`FR!E29`) แต่ไม่อยู่ใน RBAC 5 บทบาท ได้แก่:
  1. `ทีมสตรีมสด (OBS Crew)` (`Overview!E34`) — ไม่ระบุว่าใช้ Public Token URL หรือบัญชีเฉพาะ
  2. `ฝ่ายประชาสัมพันธ์ (PR)` (`Overview!E35`, `FR!E29`) — ไม่ระบุว่าใช้ Role ใดสร้าง Social Card
  3. `ผู้บริหารสถาบัน` (`Overview!E35`, `FR!E35`) — รับรายงานจาก Event Admin หรือมีบัญชี Read-only?
- **Role Overlap & Unclear Boundaries:**
  - `Event Admin` vs `Super Admin`: ใน Layer 3 (`RBAC!C18`) `is_super_admin` ผ่านทุก `authorizeEventRole` ซึ่งขัดกับ `RBAC!F9` ที่จำกัด Super Admin ไว้แค่ดู Audit Log ในแถวผลการแข่งขัน (RBA-06)
  - `Event Admin` vs `Scorekeeper`: Event Admin ทั้งกรอกผลและยืนยันผลได้เอง (RBA-12)
  - **Role Hierarchy:** ไม่มีการนิยาม Formal Hierarchy มีเพียงการ Bypass ของ `is_super_admin` ใน Layer 3

## 3. Permission Audit (§6.2)

### 3.1 โครงสร้าง Permission ต้นฉบับ
ชีต RBAC มี **9 Feature rows (`RBAC!A3:A11`)** โดยไม่มีคอลัมน์ `Permission ID`, `Permission Name`, `Resource`, `Action`, `Scope`, `Access Condition` แต่ละเซลล์รวมหลาย Action ไว้ด้วยกัน (RBA-01)

| Row | Feature / Scope (ต้นฉบับ) | Guard ในไฟล์ (`RBAC!G`) | ความสอดคล้องกับ Matrix (Col B–F) | Least Privilege & Scope Gaps |
|---:|---|---|---|---|
| 3 | ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS | `Public Endpoint (resolveEventFromSlug)` | ✓ สอดคล้อง | ต้องเช็ก `is_public = true` และ `status` ของงาน (RBA-15) |
| 4 | จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน) | `authenticateJWT + requireSuperAdmin` | ✓ สอดคล้อง | รวม Create/Approve/Suspend/Clone/Archive ไว้ในก้อนเดียว ไม่มีแยกสิทธิ์ |
| 5 | ตั้งค่างานและ Theme Studio (`/e/:slug`) | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` | ✗ **CONFLICT (RBA-05):** Team Manager มีสิทธิ์ 'ดูตัวอย่างธีม' แต่ Guard อนุญาตเฉพาะ `event_admin` | — |
| 6 | CMS ข่าวสาร แกลเลอรี และข้อมูลกีฬา | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` | △ Read เป็น Public/All ส่วน Write เป็น `event_admin` (Guard นี้ใช้กับ Write เท่านั้นแต่ไม่ได้ระบุ) | ไม่มีแยกสิทธิ์ Publish vs Delete หรือ PR Editor |
| 7 | ลงทะเบียนทีมและนักกีฬา / ออก E-ID | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','team_manager']) + checkTeamScope` | △ Guard รวม Create/Edit/Approve/E-ID ไว้ด้วยกัน ถ้าไม่แยก Endpoint `team_manager` อาจเรียก Endpoint อนุมัตินักกีฬาได้ | ต้องแยก Approve (`event_admin` only) และตรวจ Registration Window ('ก่อนปิดรับ') |
| 8 | จัดตารางแข่ง สนาม และ Auto-Schedule | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` | △ Guard สำหรับ Write เท่านั้น; มุมมอง Read ของ Scorekeeper/Manager แคบกว่า Public (RBA-19) | ขาดสิทธิ์จัดการ Entry/Seed/Group (RBA-14) |
| 9 | สแกนเช็กอิน E-ID และรายงานผลสด (PWA) | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope` | ✗ **CONFLICT (RBA-02, RBA-06):** Team Manager ต้อง 'กด Dispute' แต่ถูก Guard บล็อก; Super Admin ถูกจำกัดใน F9 แต่ Bypass Layer 3 | ต้องแยก Check-in, Submit Score, Verify Score, Unlock (Admin only), Dispute (Team Manager + checkTeamScope) |
| 10 | ประกาศอันดับ เหรียญ E-Cert และ Export PDF | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` | ✗ **CONFLICT (RBA-03, RBA-07):** Team Manager ต้อง 'โหลด E-Cert ทีมตน' แต่ถูก Guard บล็อก; Public 'โหลด E-Cert ตน' ไม่มีกลไกยืนยันตัวตน | Super Admin 'ดูรายงานรวมทั้งแพลตฟอร์ม' ต้องเป็น Platform Endpoint ไม่ใช่ `resolveEvent` |
| 11 | ดู Audit Log และจัดการบัญชีในงาน | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` | ✗ **CONFLICT (RBA-04, RBA-08):** Scorekeeper 'แก้รหัสผ่านตนเอง' และ Team Manager 'ดูประวัติทักท้วงทีมตน' ถูก Guard บล็อก; Event Admin สร้างบัญชีกลางเสี่ยง Cross-Tenant Escalation | Event Admin/Team Manager ไม่ได้ระบุสิทธิ์แก้รหัสผ่านตนเอง; ขาดสิทธิ์ Assign Scorekeeper เข้ากีฬา (RBA-14) |

## 4. Analytical Role-Permission Matrix (§6.3)

> [!IMPORTANT]
> ตารางด้านล่างเป็น **มุมมองวิเคราะห์เพิ่มเติม (Analytical View)** ที่ผู้ตรวจสกัดจาก `RBAC!A3:G11` เพื่อตรวจสอบ Least Privilege และหาจุดขัดแย้ง **ไม่ได้ใช้แทน Permission Definition ต้นฉบับ** (สัญลักษณ์: ✓ = ระบุสิทธิ์ในไฟล์, △ = มีเงื่อนไข/Scope/ขัดกับ Guard, ✗ = ไม่มีสิทธิ์, ? = ไม่ระบุในไฟล์)

| Role | Create | Read | Update | Delete | Approve | Manage |
|---|---|---|---|---|---|---|
| **Public / Fan** | ✗ (Fan Mode เฉพาะ localStorage; ไม่ระบุการสมัคร Push) | ✓ สาธารณะ/ข่าว/ตาราง/Live/OBS/ทีม/เหรียญ; △ โหลด E-Cert ตน (RBA-07) | ✗ | ✗ | ✗ | ✗ |
| **Scorekeeper** | △ บันทึก Check-in + ส่งผล (เฉพาะกีฬาที่มอบหมาย) | ✓ งานทั้งหมด; △ ตารางเฉพาะกีฬา (RBA-19) | △ แก้ผลก่อนล็อก (เฉพาะกีฬา); △ แก้รหัสตนเอง (Guard บล็อก RBA-04) | ✗ | ✗ | ✗ |
| **Team Manager** | △ ลงทะเบียนนักกีฬาทีมตน (ก่อนปิดรับ); △ ยื่น Dispute (Guard บล็อก RBA-02) | ✓ งาน/ตารางทีม/ผล/ประวัติทักท้วง (Guard บล็อก RBA-04); △ ตัวอย่างธีม (RBA-05); △ โหลด E-Cert ทีม (Guard บล็อก RBA-03) | △ แก้รายชื่อนักกีฬาทีมตน (ก่อนปิดรับ); ? แก้รหัสตนเอง | ? (ไม่ระบุว่าลบนักกีฬาก่อนปิดรับได้ไหม) | ✗ | ✗ |
| **Event Admin** | ✓ ข่าว/กีฬา/ทีม/สนาม/ตาราง/บัญชี Scorekeeper&Manager (⚠️ RBA-08)/E-Cert | ✓ ทุกข้อมูลและ Audit Log ในงานตน | ✓ ตั้งค่างาน/Theme/CMS/ตาราง/กรอกผล/ปลดล็อกผล | ✓ ข่าว/แกลเลอรี/กีฬา (RBAC!E6); ? การลบทีม/แมตช์/บัญชี | ✓ อนุมัติทีม/นักกีฬา, ยืนยันผล (⚠️ RBA-12), ประกาศอันดับ, ? ตัดสิน Dispute | ✓ ระดับ Tenant (`event_id` ตน) |
| **Super Admin** | ✓ สร้าง/โคลนงาน, สร้าง Event Admin | ✓ ทั้งแพลตฟอร์ม, Audit Log ทั้งระบบ, รายงานรวม | ✓ ทุกงาน (⚠️ ขัดกับ F9 ในแถวผลแข่ง RBA-06) | ? (ระบุ 'ระงับงาน' ไม่ระบุลบถาวร) | ✓ อนุมัติเปิดงาน (FR-01.1) | ✓ ทั้งแพลตฟอร์ม (Bypass Layer 3) |

### 4.1 ผลการตรวจ Access Control Anomalies จาก Matrix
- **Unauthorized Access Risks:** Public โหลด E-Cert โดยไม่ยืนยันตัวตน (RBA-07); Object-level IDOR ในตารางลูกที่ไม่มี `event_id` (XDA-06); งาน `is_public = false` หรือ `status = suspended` ไม่มีกฎบังคับชัดเจนใน Layer 2 (RBA-15)
- **Excessive Permissions:** Super Admin ผ่านทุก `authorizeEventRole` ทำให้แก้ผลแข่งได้ทุกงานขัดกับ `RBAC!F9` (RBA-06); Event Admin สร้าง/จัดการบัญชีในตารางกลาง `users` โดยไม่จำกัดขอบเขตบัญชีที่มี Membership ข้ามงาน (RBA-08)
- **Missing Permissions:** Assign Scorekeeper เข้ากีฬา (`scorekeeper_assignments`), สร้าง/เพิกถอน OBS Overlay Token, ออก/ออกใหม่ E-ID, ตัดสิน Dispute, จัดการ Entry/Seed/Group, เปลี่ยนรหัสผ่านของ Event Admin/Team Manager, ปรับสถานะการแจ้งเตือน (RBA-14)
- **Conflicting Permissions:** Guard ขัดกับ Matrix ใน 4 แถว (แถว 5, 9, 10, 11 → RBA-02, RBA-03, RBA-04, RBA-05) และ Super Admin ในแถว 9 vs Layer 3 (RBA-06)
- **Privilege Escalation:** (1) Event Admin งาน A แก้ไข/รีเซ็ตรหัสบัญชีที่ใช้ร่วมกับงาน B (RBA-08 — **CRITICAL**); (2) Endpoint รวม Role เช่น Row 7 (`['event_admin','team_manager']`) หากไม่แยก Route อนุมัติ Team Manager อาจเรียก Approve ได้
- **Missing Ownership / Resource-Level / Data-Level Checks:** ไม่มี Ownership Check สำหรับ `match_entries`, `placements`, `certificates`, `media_assets` (XDA-06); ไม่มี Field-level filtering สำหรับข้อมูล PII ของนักกีฬาบน Public API (RBA-16)

## 5. Access Control Scenarios Audit (§6.4)

| # | สถานการณ์ (Scenario) | กลไกที่มีในสเปก | ช่องว่าง / ความเสี่ยง | การประเมิน |
|---|---|---|---|---|
| 1 | ผู้ใช้ไม่มีสิทธิ์เข้าถึง Resource | Layer 3 `authorizeEventRole` (`RBAC!C18`), Test T06 | ไม่มีมาตรฐาน HTTP Response (403 vs 404 เพื่อกัน Enumeration) และไม่ได้ทดสอบทุก Role/Endpoint | △ บางส่วน |
| 2 | ผู้ใช้เข้าถึงข้อมูลของหน่วยงานอื่น (Cross-Tenant) | Layer 2 `resolveEventFromSlug` + Layer 3 + RULE-01 + T06 | ตารางลูก 7 ตารางไม่มี `event_id` (DBA-03) และไม่มี Composite FK; หากส่ง `match_id` ของงาน B ภายใต้ `/e/event-a/...` ไม่มีกลไกยืนยัน Object Ownership (XDA-06) | ✗ เสี่ยงสูง |
| 3 | ผู้ใช้แก้ไขข้อมูลที่ไม่ได้เป็นเจ้าของ | Layer 4 `checkSportScope` / `checkTeamScope` (`RBAC!C19`) | Scorekeeper ไม่ถูกจำกัดระดับ Match/Division (RBA-10); Team Manager ที่ส่ง Dispute ไม่ได้ผ่าน `checkTeamScope` (RBA-02); ไม่มีตรวจ `author_id` หรือ `reported_by` | △ บางส่วน |
| 4 | ผู้ใช้พยายามยกระดับสิทธิ์ (Privilege Escalation) | `requireSuperAdmin` (แถว 4), `authorizeEventRole` | **CRITICAL (RBA-08):** Event Admin จัดการบัญชีกลาง `users` อาจยึดบัญชีที่มีสิทธิ์สูงกว่าในงานอื่น; ไม่มีกฎห้ามแก้ Role ตนเองหรือตั้ง `is_super_admin` | ✗ ไม่ปลอดภัย |
| 5 | ผู้ใช้ถูกเปลี่ยน Role / ถอนสิทธิ์ | `refresh_tokens.revoked_at` (`RBAC!C16`, `FR-12.1`) | Access Token อายุ 15–30 นาที ยังใช้งานได้ต่อหาก Role ถูกอ่านจาก JWT Claim แทนการตรวจ DB (Layer 3 ตรวจ DB `event_memberships` ซึ่งดี แต่ควรยืนยันว่าไม่แคช Role ใน JWT) | △ ดีใน Layer 3 แต่ต้องระบุชัด |
| 6 | ผู้ใช้ถูกระงับบัญชี (`users.is_active = false`) | มีคอลัมน์ `users.is_active` (`Database!C5`) | Layer 1 (`RBAC!C16`) ไม่ได้ระบุให้ตรวจ `is_active` และไม่มีข้อกำหนดให้ Revoke Refresh Tokens ทันทีเมื่อระงับบัญชี (RBA-09) | ✗ MISSING |
| 7 | ผู้ใช้เข้าถึง API โดยตรง (Bypass UI) | 4-Layer Server Middleware (`RBAC!C20`) + RULE-01 ('ห้ามรับ event_id จาก Body') | แนวคิดถูกต้อง แต่ต้องแยก Guard ราย Endpoint (ไม่ใช่ราย Feature group) และบังคับ Validation ฝั่ง Server ทุก Field | △ แนวคิดดีแต่ Spec ยังหยาบ |
| 8 | ผู้ใช้ส่ง Request ที่ไม่มี Permission / ไม่มี Token | Layer 1 `authenticateJWT` + Layer 3 + NFR-03 Verification ('ยิง API ... ไม่มี Token') | Endpoint ที่ใช้ Bearer Token สาธารณะ (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`) ไม่มี Entropy/Expiry/Rate-limit spec (RBA-18) | △ บางส่วน |

## 6. Security Gap Analysis (§6.5)

แยกชัดเจนระหว่าง **ข้อกำหนดที่มีอยู่ในไฟล์ (Existing)** กับ **ข้อเสนอเพิ่มเติมที่ยังไม่ได้รับการยืนยัน (Proposed / Needs Confirmation)**:

| หัวข้อด้าน Security | ข้อกำหนดที่มีอยู่จริงใน Excel (Existing) | ช่องว่าง (Gap) | ข้อเสนอเพิ่มเติม (PROPOSED — Needs Confirmation) |
|---|---|---|---|
| 1. Authentication | JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie), Argon2/bcrypt (`FR-12.1`, `NFR-03`, `RBAC!C16`) | ไม่ระบุว่าใช้ username หรือ email ล็อกอิน; ยังไม่เลือกระหว่าง Argon2 กับ bcrypt; ไม่มี MFA สำหรับ Super Admin | เลือก Argon2id อย่างเดียว; บังคับ MFA (TOTP) สำหรับ Super Admin |
| 2. Authorization | 5 Roles, 4-Layer Middleware (`RBAC!A16:D19`), `event_memberships`, `scorekeeper_assignments` | Guard ขัดกับ Matrix 4 จุด; ไม่มี Object-level Auth; ขอบเขต Super Admin ขัดแย้ง | Permission Catalogue แยกราย Endpoint + Centralized Tenant-Scoped Repository |
| 3. Session Management | Access Token 15–30 นาที, `refresh_tokens(expires_at, revoked_at)` (`Database!C7`, `FR-12.1`) | ไม่มีอายุ Refresh Token, ไม่มี Refresh Token Rotation & Reuse Detection, ไม่มี Logout all devices, ไม่มีกำหนด Cookie flags (`Secure`, `SameSite`) | Refresh TTL 7–14 วัน + Rotation + `HttpOnly; Secure; SameSite=Lax/Strict` + CSRF token สำหรับ `/auth/refresh` |
| 4. Password Policy | ✗ ไม่มี (มีเพียง `RBAC!C11` 'แก้รหัสผ่านตนเอง') | ไม่มีเงื่อนไขความยาว/ความซับซ้อน, ไม่มี Forgot/Reset Password flow, ไม่มีบังคับเปลี่ยนรหัสครั้งแรก | ความยาวขั้นต่ำ 10–12 ตัวอักษร (อ้าง NIST SP 800-63B), Reset token อายุ ≤15 นาที ใช้ได้ครั้งเดียว |
| 5. Account Lifecycle | `users.is_active`, Event Admin สร้างบัญชี Scorekeeper/Manager, Super Admin สร้าง Event Admin (`RBAC!E11:F11`) | ไม่มี FR รองรับ CRUD บัญชี; ไม่ตรวจ `is_active` ใน Layer 1; ความเสี่ยง Cross-tenant account takeover (RBA-08) | แยกสิทธิ์ User Platform vs Event Membership; ห้าม Event Admin แก้รหัสบัญชีที่มี Membership งานอื่น |
| 6. Input Validation | 'Sanitize CMS กัน XSS' (`NFR-03`) | ไม่ครอบคลุม File Upload validation (Logo/Banner/PDF/Photo — ป้องกัน SVG XSS, Malicious PDF, Path traversal), JSONB schema validation, SQL/NoSQL injection verification | Whitelist MIME + Magic bytes, ปฏิเสธ SVG หรือ Sanitize เข้มงวด, Re-encode รูปภาพผ่าน Sharp, Parameterized queries |
| 7. Sensitive Data Protection | HTTPS (`NFR-03`), `password_hash`, `token_hash` (`Database!C5,C7`) | ไม่มี Data Classification, ไม่มี PDPA Consent/Retention สำหรับรูปถ่ายและรหัสนักศึกษา (`athletes`), Public E-Cert เสี่ยงเปิดเผย PII (RBA-07, RBA-16) | จัดชั้นข้อมูล (Public/Internal/PII), Public API ห้ามคืนค่า `student_code`, Encryption at rest สำหรับ DB/Backup |
| 8. Audit Logging | `FR-11.1`, `audit_logs` (user, action, table, id, old/new JSONB, ip, time), `RULE-03` | อยู่ Phase 3 แต่ต้องใช้ใน Phase 1; ไม่ครอบคลุม Login, Account changes, Athlete approval, Schedule edits; ไม่ระบุ Append-only/Immutability | ย้าย Audit write ไป Phase 1, ขยาย Event catalogue, ล็อกไม่ให้ UPDATE/DELETE ตาราง `audit_logs` |
| 9. API Security | 4-Layer Middleware, HTTPS | ไม่มี CORS policy (สำคัญกับ `html2canvas` ใน `FR-09.2`), ไม่มี Security Headers (CSP, HSTS, X-Frame-Options ยกเว้น OBS route), ไม่มี Request body size limit | กำหนด CORS allowlist, CSP + HSTS, อนุญาต Framing เฉพาะ OBS Overlay URL |
| 10. Rate Limiting | ✗ ไม่มี | เสี่ยง Brute-force Login, Enumeration บน `verify_code` / `obs_overlay_token` / `e_id_qr_token`, Spam API / Push | Rate limit แยกตาม Endpoint (Login 5/15m, Verify 30/m, General API) + Account lockout |
| 11. Data Isolation | `RULE-01` (`WHERE event_id`), Layer 2+3, `NFR-03`, T06 | 7 ตารางลูกไม่มี `event_id`, ไม่มี Composite FK ข้ามตาราง (DBA-03) | เพิ่ม `event_id` + Composite FK `(id, event_id)` หรือ PostgreSQL RLS |
| 12. Secure Error Handling | ✗ ไม่มี | เสี่ยงรั่ว Stack trace / SQL error / ความต่างระหว่าง "ไม่มีงาน" กับ "ไม่มีสิทธิ์" | Standard Error Envelope (ห้ามคืน Stack trace ใน Production), Log รายละเอียดไว้ฝั่ง Server เท่านั้น |

## 7. Findings Register — RBAC & Security

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| RBA-08 | RISK | CRITICAL | P1-Must | Cross-tenant account management | Event Admin สร้างบัญชี Scorekeeper/Manager ได้ แต่ตาราง users เป็นบัญชีกลางที่ 'ถือสิทธิ์ต่างกันในหลายงานได้' ไม่ระบุว่า Event Admin แก้ไข/ร… |
| RBA-01 | MISSING | HIGH | P1-Must | RBAC model | ไม่มี Role ID/คำอธิบาย/ความรับผิดชอบ และไม่มี Permission ID (Resource × Action × Scope) Matrix มี 9 Feature rows (แถว 3–11) ที่รวมหลาย Actio… |
| RBA-02 | CONFLICT | HIGH | P1-Must | Dispute permission | Team Manager 'ดูผล + กด Dispute' แต่ Guard ของแถวนี้คือ authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope ซึ่งไม่รวม team_… |
| RBA-06 | CONFLICT | HIGH | P1-Must | Super Admin scope | แถวผลการแข่งขันระบุ Super Admin เพียง 'ดู Audit Log ทั้งระบบ' แต่ Layer 3 อนุญาต is_super_admin ผ่านทุก authorizeEventRole ดังนั้นในทางปฏิบั… |
| RBA-07 | AMBIGUOUS | HIGH | P1-Must | Public E-Cert | Public 'โหลด E-Cert ตน' แต่ Public เป็น Zero-Login และนักกีฬาไม่มีบัญชีผู้ใช้ ระบบจึงพิสูจน์ความเป็นเจ้าของไม่ได้ ผลคือใครก็ดาวน์โหลดเกียรติ… |
| RBA-16 | RISK | HIGH | P1-Must | Personal data exposure | Public 'ดูรายชื่อทีมสาธารณะ' และหน้า Verify E-Cert ไม่ได้ระบุว่าเปิดเผยข้อมูลส่วนบุคคลใดได้ (ชื่อ-สกุล, รูปถ่าย, รหัสนักศึกษา) และไม่มีข้อกำ… |
| RBA-17 | MISSING | HIGH | P1-Must | Security controls | ไม่มีข้อกำหนด: Rate limiting/Brute-force protection, Account lockout, MFA (Super Admin), Password policy, Refresh token rotation/reuse detec… |
| RBA-03 | CONFLICT | MEDIUM | P1-Must | E-Cert download | Team Manager 'โหลด E-Cert ทีมตน' แต่ Guard คือ ['event_admin'] เท่านั้น |
| RBA-04 | CONFLICT | MEDIUM | P1-Must | Account self-service | Scorekeeper 'แก้รหัสผ่านตนเอง' และ Team Manager 'ดูประวัติทักท้วงทีมตน' แต่ Guard ของแถวคือ ['event_admin'] เท่านั้น อีกทั้ง Event Admin/Tea… |
| RBA-09 | RISK | MEDIUM | P2-Should | Suspended account | Layer 1 ตรวจ JWT และ revoked_at ของ Refresh Token แต่ไม่ตรวจ users.is_active บัญชีที่ถูกระงับจึงยังใช้ Access Token ได้จนหมดอายุ (15–30 นาที… |
| RBA-10 | CONFLICT | MEDIUM | P2-Should | Scorekeeper scope | RBAC สรุปว่า Scorekeeper 'Scoped per Sport & Match' แต่ scorekeeper_assignments เก็บเพียง (membership_id, sport_id) จึงจำกัดสิทธิ์ระดับแมตช์… |
| RBA-11 | NEEDS CONFIRMATION | MEDIUM | P2-Should | Multiple roles | UNIQUE(user_id, event_id) ทำให้ผู้ใช้ 1 คนมีได้ 1 Role ต่องาน และ Team Manager ผูกได้เพียง 1 team_id ต่องาน ยังไม่ได้ยืนยันว่าเป็นข้อกำหนดธุ… |
| RBA-12 | RISK | MEDIUM | P2-Should | Segregation of duties | Event Admin 'กรอก/ยืนยัน' ผลได้ทั้งคู่ ไม่มีกฎห้ามยืนยันผลที่ตนเองเป็นคนกรอก (reported_by = verified_by) |
| RBA-13 | MISSING | MEDIUM | P2-Should | Undefined roles | Overview อ้างกลุ่มผู้ใช้ 'ทีมสตรีมสด (OBS Crew)', 'ผู้บริหารสถาบัน', 'ฝ่ายประชาสัมพันธ์ (PR)' และ FR-09.2 อ้าง 'ฝ่าย PR' ซึ่งไม่อยู่ใน RBAC … |
| RBA-14 | MISSING | MEDIUM | P2-Should | Unassigned permissions | ไม่ได้กำหนดผู้มีสิทธิ์ในการ: มอบหมาย Scorekeeper เข้ากีฬา, สร้าง/หมุน OBS URL, ออก/ออกใหม่ E-ID, ตัดสินข้อพิพาท, จัดการ Entry/Seed/Group, ระ… |
| RBA-15 | AMBIGUOUS | MEDIUM | P2-Should | Event status in guard | Layer 2 ตรวจเพียง 'Active หรือ Archived' แต่ RBAC!A4 มี 'ระงับงาน' และ FR-01.1 มีการ 'อนุมัติ' (สถานะรออนุมัติ) ไม่ระบุว่างาน Archived อ่านอ… |
| RBA-18 | RISK | MEDIUM | P2-Should | Bearer tokens | Endpoint ที่ไม่ต้องล็อกอินแต่ใช้ Token (obs_overlay_token, e_id_qr_token, verify_code, qr_code_token) ไม่ได้ระบุ Entropy/ความยาว อายุ การหมุ… |
| RBA-05 | CONFLICT | LOW | P2-Should | Theme preview | Team Manager 'ดูตัวอย่างธีม' แต่ Guard คือ ['event_admin'] และไม่มี FR ที่ให้ Team Manager ดูตัวอย่างธีม |
| RBA-19 | AMBIGUOUS | LOW | P3-Could | Schedule visibility | Scorekeeper 'ดูเฉพาะกีฬาที่รับผิดชอบ' และ Team Manager 'ดูตารางทีมตนเอง' ได้น้อยกว่า Public ('ดูตารางและแผนที่') ไม่ชัดว่าเป็นข้อจำกัดของหน้… |
| RBA-20 | CONFIRMED | INFO | P4-Future | 4-layer middleware | การออกแบบ Middleware 4 ชั้น (Authenticate → Resolve tenant → Authorize role → Scope check) สอดคล้องกับ NFR-03/RULE-01/T06 เป็นแนวคิด Defense… |


### 7.1 รายละเอียดพร้อมหลักฐาน

#### RBA-01 — RBAC model

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 2 · Col A · ID/Entity: ฟังก์ชันและขอบเขตงาน (Feature / Scope)<br>“ฟังก์ชันและขอบเขตงาน (Feature / Scope)”<br><br>`RBAC` · Row 2 · Col B · ID/Entity: ฟังก์ชันและขอบเขตงาน (Feature / Scope)<br>“Public / Fan (ผู้ชมทั่วไป)”<br><br>`RBAC` · Row 3 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS<br>“ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS”<br><br>`RBAC` · Row 11 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“ดู Audit Log และจัดการบัญชีในงาน” |
| Audit Finding / Explanation | ไม่มี Role ID/คำอธิบาย/ความรับผิดชอบ และไม่มี Permission ID (Resource × Action × Scope) Matrix มี 9 Feature rows (แถว 3–11) ที่รวมหลาย Action ไว้ในเซลล์เดียว (เช่น แถว 9 รวม Check-in + กรอกผล + ยืนยัน + ปลดล็อก + Dispute) จึงแปลงเป็น Policy ในโค้ดและทดสอบแบบ Negative test ไม่ได้ครบ |
| Recommendation | สร้าง Permission Catalogue (เช่น match.result.submit, match.result.verify, match.unlock) และ Map กับ Role/Scope |

#### RBA-02 — Dispute permission

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 9 · Col D — Team Manager (ผู้จัดการทีม) · ID/Entity: สแกนเช็กอิน E-ID และรายงานผลสด (PWA)<br>“ดูผล + กด Dispute ทักท้วงผล”<br><br>`RBAC` · Row 9 · Col G — กลไกความปลอดภัย (Security / Endpoint Guard) · ID/Entity: สแกนเช็กอิน E-ID และรายงานผลสด (PWA)<br>“authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope” |
| Audit Finding / Explanation | Team Manager 'ดูผล + กด Dispute' แต่ Guard ของแถวนี้คือ authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope ซึ่งไม่รวม team_manager ถ้า implement ตาม Guard ผู้จัดการทีมจะยื่นทักท้วงไม่ได้ (FR-11.2 ใช้งานไม่ได้) |
| Recommendation | แยก Endpoint Dispute และใช้ Guard ['team_manager'] + checkTeamScope (ทีมต้องเป็นคู่แข่งในแมตช์นั้น) |

#### RBA-03 — E-Cert download

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 10 · Col D — Team Manager (ผู้จัดการทีม) · ID/Entity: ประกาศอันดับ เหรียญ E-Cert และ Export PDF<br>“โหลด E-Cert ทีมตน”<br><br>`RBAC` · Row 10 · Col G — กลไกความปลอดภัย (Security / Endpoint Guard) · ID/Entity: ประกาศอันดับ เหรียญ E-Cert และ Export PDF<br>“authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])” |
| Audit Finding / Explanation | Team Manager 'โหลด E-Cert ทีมตน' แต่ Guard คือ ['event_admin'] เท่านั้น |
| Recommendation | แยก Guard สำหรับการดาวน์โหลดเกียรติบัตรพร้อม checkTeamScope |

#### RBA-04 — Account self-service

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 11 · Col C — Scorekeeper (ผู้บันทึกคะแนน) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“แก้รหัสผ่านตนเอง”<br><br>`RBAC` · Row 11 · Col D — Team Manager (ผู้จัดการทีม) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“ดูประวัติทักท้วงทีมตน”<br><br>`RBAC` · Row 11 · Col G — กลไกความปลอดภัย (Security / Endpoint Guard) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])” |
| Audit Finding / Explanation | Scorekeeper 'แก้รหัสผ่านตนเอง' และ Team Manager 'ดูประวัติทักท้วงทีมตน' แต่ Guard ของแถวคือ ['event_admin'] เท่านั้น อีกทั้ง Event Admin/Team Manager ไม่ได้ระบุสิทธิ์แก้รหัสผ่านตนเอง |
| Recommendation | แยก Self-service endpoints (ทุก Role ที่ล็อกอิน) ออกจาก Admin endpoints |

#### RBA-05 — Theme preview

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 5 · Col D — Team Manager (ผู้จัดการทีม) · ID/Entity: ตั้งค่างานและ Theme Studio (/e/:slug)<br>“ดูตัวอย่างธีม”<br><br>`RBAC` · Row 5 · Col G — กลไกความปลอดภัย (Security / Endpoint Guard) · ID/Entity: ตั้งค่างานและ Theme Studio (/e/:slug)<br>“authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])” |
| Audit Finding / Explanation | Team Manager 'ดูตัวอย่างธีม' แต่ Guard คือ ['event_admin'] และไม่มี FR ที่ให้ Team Manager ดูตัวอย่างธีม |
| Recommendation | ตัดสิทธิ์นี้ออก หรือเพิ่ม FR/Guard ให้สอดคล้องกัน |

#### RBA-06 — Super Admin scope

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 9 · Col F — Super Admin (แอดมินกลาง) · ID/Entity: สแกนเช็กอิน E-ID และรายงานผลสด (PWA)<br>“ดู Audit Log ทั้งระบบ”<br><br>`RBAC` · Row 18 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: ชั้นที่ 3<br>“ตรวจสอบตาราง event_memberships ว่า user_id มีสิทธิ์ตรงกับบทบาทที่ Route ต้องการใน event_id นี้ หรือเป็น is_super_admin”<br><br>`RBAC` · Row 8 · Col F — Super Admin (แอดมินกลาง) · ID/Entity: จัดตารางแข่ง สนาม และ Auto-Schedule<br>“จัดการได้ทุกงาน”<br><br>`RBAC` · Row 12 · Col F — Super Admin (แอดมินกลาง) · ID/Entity: สรุปการควบคุมสิทธิ์<br>“Platform Owner” |
| Audit Finding / Explanation | แถวผลการแข่งขันระบุ Super Admin เพียง 'ดู Audit Log ทั้งระบบ' แต่ Layer 3 อนุญาต is_super_admin ผ่านทุก authorizeEventRole ดังนั้นในทางปฏิบัติ Super Admin กรอก/ยืนยัน/ปลดล็อกผลได้ทุกงาน ขณะที่แถว 4–8 ระบุ 'จัดการได้ทุกงาน' ขอบเขตจริงของ Super Admin จึงไม่ชัดและขัดหลัก Least Privilege |
| Recommendation | กำหนดชัดว่า Super Admin มีสิทธิ์เขียนข้อมูลการแข่งขันหรือไม่ ถ้ามี ให้ใช้แบบ Break-glass ที่บังคับระบุเหตุผลและบันทึก Audit |

#### RBA-07 — Public E-Cert

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 10 · Col B — Public / Fan (ผู้ชมทั่วไป) · ID/Entity: ประกาศอันดับ เหรียญ E-Cert และ Export PDF<br>“ดูเหรียญ + โหลด E-Cert ตน”<br><br>`RBAC` · Row 12 · Col B — Public / Fan (ผู้ชมทั่วไป) · ID/Entity: สรุปการควบคุมสิทธิ์<br>“Zero-Login ปลอดภัย”<br><br>`Database` · Row 18 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: certificates<br>“id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP)” |
| Audit Finding / Explanation | Public 'โหลด E-Cert ตน' แต่ Public เป็น Zero-Login และนักกีฬาไม่มีบัญชีผู้ใช้ ระบบจึงพิสูจน์ความเป็นเจ้าของไม่ได้ ผลคือใครก็ดาวน์โหลดเกียรติบัตรของผู้อื่นได้ (ชื่อ-ผลงาน) หรือดาวน์โหลดไม่ได้เลย |
| Recommendation | กำหนดกลไกพิสูจน์ตัวตน (เช่น verify_code + รหัสนักศึกษา) หรือให้ Team Manager แจกจ่าย และกำหนดข้อมูลที่แสดงสาธารณะ |

#### RBA-08 — Cross-tenant account management

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **CRITICAL** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 11 · Col E — Event Admin (แอดมินสถาบัน) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“สร้างบัญชี Scorekeeper/Manager + ดู Audit Log งานตน”<br><br>`Database` · Row 5 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: users<br>“id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at”<br><br>`Database` · Row 5 · Col F — วัตถุประสงค์และบทบาทในระบบ (Purpose & Architectural Role) · ID/Entity: users<br>“บัญชีผู้ใช้กลาง สามารถถือสิทธิ์ต่างกันในหลายงานได้” |
| Audit Finding / Explanation | Event Admin สร้างบัญชี Scorekeeper/Manager ได้ แต่ตาราง users เป็นบัญชีกลางที่ 'ถือสิทธิ์ต่างกันในหลายงานได้' ไม่ระบุว่า Event Admin แก้ไข/รีเซ็ตรหัส/ระงับบัญชีที่มี Membership ในงานอื่นได้หรือไม่ ถ้าทำได้ Event Admin งาน A จะยึดบัญชีที่เป็น Event Admin ของงาน B ได้ (Cross-tenant privilege escalation) |
| Recommendation | กำหนดว่า Event Admin จัดการได้เฉพาะ Membership ในงานตน และห้ามแก้ Credential ของบัญชีที่มี Membership นอก Tenant (ให้เป็นสิทธิ์ของ Super Admin หรือเจ้าของบัญชีเท่านั้น) |

#### RBA-09 — Suspended account

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 16 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: ชั้นที่ 1<br>“ตรวจ JWT Access Token (อายุ 15–30 นาที) ใน Authorization Header และตรวจ Refresh Token (HttpOnly Cookie) เทียบกับ revoked_at ใน DB”<br><br>`Database` · Row 5 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: users<br>“id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at” |
| Audit Finding / Explanation | Layer 1 ตรวจ JWT และ revoked_at ของ Refresh Token แต่ไม่ตรวจ users.is_active บัญชีที่ถูกระงับจึงยังใช้ Access Token ได้จนหมดอายุ (15–30 นาที) |
| Recommendation | ตรวจ is_active (หรือใช้ Token version/Deny-list) ใน Layer 1 และ Revoke Refresh Token ทั้งหมดทันทีเมื่อระงับ |

#### RBA-10 — Scorekeeper scope

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 12 · Col C — Scorekeeper (ผู้บันทึกคะแนน) · ID/Entity: สรุปการควบคุมสิทธิ์<br>“Scoped per Sport & Match”<br><br>`Database` · Row 21 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: scorekeeper_assignments<br>“id (PK), membership_id (FK event_memberships), sport_id (FK sports)” |
| Audit Finding / Explanation | RBAC สรุปว่า Scorekeeper 'Scoped per Sport & Match' แต่ scorekeeper_assignments เก็บเพียง (membership_id, sport_id) จึงจำกัดสิทธิ์ระดับแมตช์/รุ่น/สนามไม่ได้ |
| Recommendation | ยืนยัน Scope ที่ต้องการ ถ้าต้องการระดับแมตช์ให้เพิ่ม division_id/match_id/venue_id |

#### RBA-11 — Multiple roles

| Field | Value |
|---|---|
| Status | **NEEDS CONFIRMATION** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 6 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: event_memberships<br>“UNIQUE(user_id, event_id)”<br><br>`Database` · Row 6 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: event_memberships<br>“id (PK), user_id (FK), event_id (FK), role (event_admin \| team_manager \| scorekeeper), team_id (FK nullable), created_at” |
| Audit Finding / Explanation | UNIQUE(user_id, event_id) ทำให้ผู้ใช้ 1 คนมีได้ 1 Role ต่องาน และ Team Manager ผูกได้เพียง 1 team_id ต่องาน ยังไม่ได้ยืนยันว่าเป็นข้อกำหนดธุรกิจหรือไม่ (เช่น อาจารย์ที่ดูแล 2 ทีม หรือเป็นทั้ง Scorekeeper และ Manager) |
| Recommendation | ยืนยันกับเจ้าของระบบ และหากต้องการหลาย Role ให้เปลี่ยนเป็น UNIQUE(user_id, event_id, role, team_id) |

#### RBA-12 — Segregation of duties

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 9 · Col E — Event Admin (แอดมินสถาบัน) · ID/Entity: สแกนเช็กอิน E-ID และรายงานผลสด (PWA)<br>“กรอก/ยืนยัน/ปลดล็อกผลย้อนหลัง”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…” |
| Audit Finding / Explanation | Event Admin 'กรอก/ยืนยัน' ผลได้ทั้งคู่ ไม่มีกฎห้ามยืนยันผลที่ตนเองเป็นคนกรอก (reported_by = verified_by) |
| Recommendation | ยืนยันว่าต้องการ Maker-Checker หรือไม่ ถ้าใช่ ให้เพิ่ม CHECK/Business Rule |

#### RBA-13 — Undefined roles

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 34 · Col E — กลุ่มผู้ใช้งานหลัก (Target Roles) · ID/Entity: Phase 2<br>“Team Manager, Scorekeeper, ทีมสตรีมสด (OBS Crew), ผู้ชมทั่วไป”<br><br>`Overview & Architecture` · Row 35 · Col E — กลุ่มผู้ใช้งานหลัก (Target Roles) · ID/Entity: Phase 3<br>“ผู้บริหารสถาบัน, ฝ่ายประชาสัมพันธ์ (PR), Team Manager, Event Admin”<br><br>`FR` · Row 29 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.2<br>“Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที” |
| Audit Finding / Explanation | Overview อ้างกลุ่มผู้ใช้ 'ทีมสตรีมสด (OBS Crew)', 'ผู้บริหารสถาบัน', 'ฝ่ายประชาสัมพันธ์ (PR)' และ FR-09.2 อ้าง 'ฝ่าย PR' ซึ่งไม่อยู่ใน RBAC 5 Role และไม่อยู่ใน enum event_memberships.role |
| Recommendation | ระบุว่ากลุ่มเหล่านี้ใช้ Role ใด (เช่น Public) หรือเพิ่ม Role ใหม่ |

#### RBA-14 — Unassigned permissions

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 3 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS<br>“ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS”<br><br>`RBAC` · Row 11 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“ดู Audit Log และจัดการบัญชีในงาน”<br><br>`Database` · Row 21 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: scorekeeper_assignments<br>“id (PK), membership_id (FK event_memberships), sport_id (FK sports)” |
| Audit Finding / Explanation | ไม่ได้กำหนดผู้มีสิทธิ์ในการ: มอบหมาย Scorekeeper เข้ากีฬา, สร้าง/หมุน OBS URL, ออก/ออกใหม่ E-ID, ตัดสินข้อพิพาท, จัดการ Entry/Seed/Group, ระงับ/เก็บถาวรงาน (ระบุแค่ Super Admin ใน A4) และการลบ/ระงับผู้ใช้ |
| Recommendation | เพิ่ม Permission rows ให้ครอบคลุมทุก Action ใน FR/DB |

#### RBA-15 — Event status in guard

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 17 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: ชั้นที่ 2<br>“แยก :slug จาก URL เพื่อค้นหา event_id จากฐานข้อมูล ตรวจสอบสถานะงานว่า Active หรือ Archived”<br><br>`RBAC` · Row 4 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน)<br>“จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน)”<br><br>`Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at” |
| Audit Finding / Explanation | Layer 2 ตรวจเพียง 'Active หรือ Archived' แต่ RBAC!A4 มี 'ระงับงาน' และ FR-01.1 มีการ 'อนุมัติ' (สถานะรออนุมัติ) ไม่ระบุว่างาน Archived อ่านอย่างเดียวหรือไม่ และงาน is_public=false จะตอบสนอง Public อย่างไร |
| Recommendation | กำหนด Event Status enum และ Access behaviour ต่อสถานะ |

#### RBA-16 — Personal data exposure

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 7 · Col B — Public / Fan (ผู้ชมทั่วไป) · ID/Entity: ลงทะเบียนทีมและนักกีฬา / ออก E-ID<br>“ดูรายชื่อทีมสาธารณะ”<br><br>`Database` · Row 12 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: athletes<br>“id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN)”<br><br>`RBAC` · Row 10 · Col B — Public / Fan (ผู้ชมทั่วไป) · ID/Entity: ประกาศอันดับ เหรียญ E-Cert และ Export PDF<br>“ดูเหรียญ + โหลด E-Cert ตน” |
| Audit Finding / Explanation | Public 'ดูรายชื่อทีมสาธารณะ' และหน้า Verify E-Cert ไม่ได้ระบุว่าเปิดเผยข้อมูลส่วนบุคคลใดได้ (ชื่อ-สกุล, รูปถ่าย, รหัสนักศึกษา) และไม่มีข้อกำหนด PDPA/การจัดชั้นข้อมูล |
| Recommendation | กำหนด Data Classification และ Public field whitelist |

#### RBA-17 — Security controls

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 5 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-03<br>“HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS”<br><br>`RBAC` · Row 16 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: ชั้นที่ 1<br>“ตรวจ JWT Access Token (อายุ 15–30 นาที) ใน Authorization Header และตรวจ Refresh Token (HttpOnly Cookie) เทียบกับ revoked_at ใน DB”<br><br>`FR` · Row 34 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-12.1<br>“เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน” |
| Audit Finding / Explanation | ไม่มีข้อกำหนด: Rate limiting/Brute-force protection, Account lockout, MFA (Super Admin), Password policy, Refresh token rotation/reuse detection, CSRF/SameSite สำหรับ Cookie, CORS, Security headers, File upload validation (SVG/PDF), Secure error handling |
| Recommendation | เพิ่ม Security Requirements แยกรายการ (ดู 04_RBAC_Security_Audit §6) |

#### RBA-18 — Bearer tokens

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…”<br><br>`Database` · Row 12 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: athletes<br>“id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN)”<br><br>`Database` · Row 18 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: certificates<br>“id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP)”<br><br>`Database` · Row 8 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: venues<br>“id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR)” |
| Audit Finding / Explanation | Endpoint ที่ไม่ต้องล็อกอินแต่ใช้ Token (obs_overlay_token, e_id_qr_token, verify_code, qr_code_token) ไม่ได้ระบุ Entropy/ความยาว อายุ การหมุนเวียน หรือ Rate limit และ qr_code_token ไม่มี UNIQUE |
| Recommendation | กำหนดมาตรฐาน Token (≥128-bit random, PROPOSED) และ Rate limit |

#### RBA-19 — Schedule visibility

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 8 · Col C — Scorekeeper (ผู้บันทึกคะแนน) · ID/Entity: จัดตารางแข่ง สนาม และ Auto-Schedule<br>“ดูเฉพาะกีฬาที่รับผิดชอบ”<br><br>`RBAC` · Row 8 · Col D — Team Manager (ผู้จัดการทีม) · ID/Entity: จัดตารางแข่ง สนาม และ Auto-Schedule<br>“ดูตารางทีมตนเอง”<br><br>`RBAC` · Row 8 · Col B — Public / Fan (ผู้ชมทั่วไป) · ID/Entity: จัดตารางแข่ง สนาม และ Auto-Schedule<br>“ดูตารางและแผนที่” |
| Audit Finding / Explanation | Scorekeeper 'ดูเฉพาะกีฬาที่รับผิดชอบ' และ Team Manager 'ดูตารางทีมตนเอง' ได้น้อยกว่า Public ('ดูตารางและแผนที่') ไม่ชัดว่าเป็นข้อจำกัดของหน้า Back-office หรือข้อจำกัดของข้อมูล |
| Recommendation | ระบุว่าหมายถึงมุมมองในระบบหลังบ้าน |

#### RBA-20 — 4-layer middleware

| Field | Value |
|---|---|
| Status | **CONFIRMED** |
| Severity | **INFO** |
| Fix Priority | P4-Future |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 16 · Col A — ชั้นการป้องกัน (Layer) · ID/Entity: ชั้นที่ 1<br>“ชั้นที่ 1”<br><br>`RBAC` · Row 19 · Col A — ชั้นการป้องกัน (Layer) · ID/Entity: ชั้นที่ 4<br>“ชั้นที่ 4”<br><br>`RBAC` · Row 20 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: สรุปผลลัพธ์ความปลอดภัย<br>“ทุก Request วิ่งผ่าน 4 ชั้นตามลำดับก่อนถึง Controller Logic”<br><br>`NFR` · Row 19 · Col B — สถานการณ์และขั้นตอนการทดสอบ (Test Scenario & Steps) · ID/Entity: T06<br>“ทดสอบความปลอดภัยข้ามบทบาทและข้ามสถาบัน (Cross-Tenant IDOR)” |
| Audit Finding / Explanation | การออกแบบ Middleware 4 ชั้น (Authenticate → Resolve tenant → Authorize role → Scope check) สอดคล้องกับ NFR-03/RULE-01/T06 เป็นแนวคิด Defense-in-depth ที่ดี |
| Recommendation | คงไว้ และเพิ่ม Object-level authorization (XDA-06) |
