# 03 — RBAC & Security Remediation Design

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 2 — Root Cause Analysis & Remediation Design (Category C: RBAC & Security)
> **วันที่จัดทำ:** 2026-12-07
> **ขอบเขต Findings:** **20 รายการ** (CRITICAL 1 · HIGH 6 · MEDIUM 10 · LOW 2 · INFO 1)
> **สถานะรวม:** `CONFIRMED` 1 · `PROPOSED` 5 · `PENDING BUSINESS DECISION` 12 · `PENDING TECHNICAL DECISION` 2 · `NEEDS EVIDENCE` 0
> **ข้อกำหนดการควบคุม:** ทุกการออกแบบในเอกสารนี้เป็น **PROPOSED / PENDING DECISION** ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว และไม่ได้แก้ไขไฟล์ Excel ต้นฉบับหรือรายงาน Audit เดิม

---

## 1. Root Cause Analysis (20 `RBA-*` Findings + `XDA-06`)

| Root Cause Cluster | Findings | สาเหตุเชิงระบบ | ความรุนแรงสูงสุด |
|---|---|---|---|
| **RC-SEC-1: โมเดลบัญชีกลางขัดกับสิทธิ์ระดับ Tenant** | `RBA-08` (**CRITICAL**), `RBA-09` | ตาราง `users` เป็นบัญชีกลางใช้ข้ามงาน แต่ให้ Event Admin สร้าง/จัดการบัญชีได้โดยไม่มีขอบเขตห้ามแก้ Credential ของบัญชีที่มี Membership งานอื่น และ Layer 1 ไม่ตรวจ `users.is_active` | **CRITICAL** |
| **RC-SEC-2: Permission หยาบเกินไปจน Guard ขัดกับ Matrix** | `RBA-01`, `RBA-02`, `RBA-03`, `RBA-04`, `RBA-05`, `RBA-14`, `RBA-19` | เขียน Guard 1 บรรทัดต่อ 1 แถว Feature ที่รวมหลาย Action ของหลาย Role ทำให้ Guard บล็อก Team Manager (Dispute, E-Cert, History) และ Scorekeeper (แก้รหัสผ่าน) | **HIGH** |
| **RC-SEC-3: ขอบเขต Role และ Least Privilege ไม่ชัดเจน** | `RBA-06`, `RBA-10`, `RBA-11`, `RBA-12`, `RBA-13`, `RBA-15` | Super Admin Bypass Layer 3 ขัดกับ `RBAC!F9`; Scorekeeper DB ขาด Match scope; กลุ่ม PR/OBS Crew/ผู้บริหารไม่อยู่ใน RBAC; Layer 2 ขาดสถานะ Pending/Suspended/`is_public` | **HIGH** |
| **RC-SEC-4: ขาด Object-Level Isolation, PII Protection และ Security Baseline** | `RBA-07`, `RBA-16`, `RBA-17`, `RBA-18`, `XDA-06` | Public โหลด E-Cert โดยไม่ยืนยันตัวตน; ไม่มี PDPA Field Whitelist; ขาด Rate Limit/Lockout/MFA/CSRF/Upload Validation/Token Entropy; ขาด Object-level Tenant check บนตารางลูก | **HIGH** |

## 2. การออกแบบแก้ไข CRITICAL Finding `RBA-08` (Cross-Tenant Account Takeover)

- **ปัญหา:** `users` 1 บัญชีสามารถถือ `event_memberships` ได้หลายงาน (`Database!F5`) หาก Event Admin งาน A สามารถแก้ไข `password_hash`, `email` หรือ `is_active` ของบัญชีที่มี Membership ในงาน B ได้ จะเกิด Cross-Tenant Privilege Escalation ทันที
- **การออกแบบแก้ไข (`PROPOSED` — รออนุมัติใน `DEC-SEC-001`):**
  1. **แยกคำสั่ง Account Provisioning ออกจาก Global Credential Management:**
     - Event Admin สามารถ **"เชิญ/ผูก Membership"** (`event_memberships`) ใน `event_id` ของตนเอง และ **"ถอน/ปิด Membership"** ในงานตนเองเท่านั้น
     - หากสร้างผู้ใช้ใหม่ที่ไม่เคยมีในระบบ: ระบบส่ง Activation/Set-Password Link ให้เจ้าของบัญชีตั้งรหัสเอง (ห้าม Event Admin เห็นหรือรีเซ็ตรหัสของบัญชีที่มี Membership ในงานอื่น หรือบัญชี `is_super_admin`)
     - การระงับบัญชีระดับแพลตฟอร์ม (`users.is_active = false`) สงวนไว้เฉพาะ **Super Admin** เท่านั้น; ส่วน Event Admin ใช้คอลัมน์เสนอใหม่ `event_memberships.is_active` เพื่อปิดสิทธิ์เฉพาะในงานตนเอง
  2. **เพิ่ม Safeguard ใน Layer 1 (`RBA-09`):** ตรวจสอบ `users.is_active = true` และ `event_memberships.is_active = true` (ผ่าน DB/Redis token version) พร้อม Revoke Refresh Tokens เมื่อถูกระงับ

## 3. Proposed Role Definitions (`PROPOSED` — ยังไม่อนุมัติ)

> คงชื่อ 5 บทบาทเดิมจาก `RBAC!B2:F2` และเสนอ `Role ID` เพื่อปิด `RBA-01` (บันทึกใน ID Change Log ใน Phase 4)

| Proposed Role ID | Original Role Name (`RBAC!B2:F2`) | DB Representation | Scope | ขอบเขตความรับผิดชอบ (PROPOSED) | Open Decision |
|---|---|---|---|---|---|
| `ROLE-01` *(PROPOSED)* | Public / Fan (ผู้ชมทั่วไป) | Unauthenticated | Public (`is_public=true` & `Active/Archived`) | อ่านข้อมูลสาธารณะ, Live Score, ตาราง, แผนที่, เหรียญ, Verify E-Cert (ตามนโยบาย PII) | `DEC-SEC-003` (Public E-Cert & PII) |
| `ROLE-02` *(PROPOSED)* | Scorekeeper (ผู้บันทึกคะแนน) | `event_memberships.role = 'scorekeeper'` | Tenant + Assigned Sport *(Match scope รอ Confirm)* | สแกน QR Check-in, บันทึก/แก้ไขคะแนนก่อนล็อกเฉพาะกีฬาที่ได้รับมอบหมาย, แก้รหัสผ่านตนเอง | `DEC-BIZ-010` (`RBA-10`: Sport vs Match scope) |
| `ROLE-03` *(PROPOSED)* | Team Manager (ผู้จัดการทีม) | `event_memberships.role = 'team_manager'` + `team_id` | Tenant + Own `team_id` | ลงทะเบียน/แก้ไขนักกีฬาทีมตนก่อนปิดรับ, ยื่น/ดูประวัติ Dispute แมตช์ทีมตน, โหลด E-Cert ทีมตน, แก้รหัสตนเอง | `DEC-BIZ-005` (`RBA-11`: Multi-team), `DEC-BIZ-013` (`RBA-05`: Theme preview) |
| `ROLE-04` *(PROPOSED)* | Event Admin (แอดมินสถาบัน) | `event_memberships.role = 'event_admin'` | Single Tenant (`event_id`) | ตั้งค่างาน/Theme, CMS ข่าว/กีฬา/สนาม/ทีม, อนุมัตินักกีฬา, จัดตาราง, ยืนยัน/ปลดล็อกผล, ตัดสิน Dispute, ประกาศอันดับ/E-Cert/Export, จัดการ Membership ในงานตน, ดู Audit Log งานตน | `DEC-SEC-001` (`RBA-08`), `DEC-BIZ-008` (`RBA-12` Maker-Checker) |
| `ROLE-05` *(PROPOSED)* | Super Admin (แอดมินกลาง) | `users.is_super_admin = TRUE` | Platform-wide | อนุมัติ/สร้าง/โคลน/ระงับ/เก็บถาวรงาน, จัดการ Event Admin, ดูรายงานรวมแพลตฟอร์ม, ดู Audit Log ทั้งระบบ *(สิทธิ์เขียนผลแข่งรอตัดสินใจ Break-glass)* | `DEC-SEC-002` (`RBA-06`: Break-glass policy) |
| *Undefined Groups* | `OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` (`RBA-13`) | ยังไม่กำหนด | TBD | ต้องให้เจ้าของระบบตัดสินใจว่าจะแมปเข้า 5 Roles เดิม หรือเพิ่ม Role ใหม่ | `DEC-BIZ-012` (`RBA-13`) |

## 4. Proposed Granular Permission Matrix (`PROPOSED` — ห้ามถือว่าได้รับอนุมัติ)

> **สำคัญ (§5 Phase 2C):** ตารางด้านล่างอยู่ในสถานะ **`PROPOSED`** เพื่อแก้ Conflict ของ Guard (`RBA-02..06`) และปิด Missing Permissions (`RBA-14`) โดยยังคงเชื่อมโยงกับแถวต้นฉบับใน `RBAC!Row 3..11` ทุกข้อ

| Proposed Perm ID | Original RBAC Row | Resource | Action | Scope / Ownership Condition | Public | Scorekeeper | Team Mgr | Event Admin | Super Admin | Proposed Endpoint Guard | Status |
|---|---|---|---|---|:---:|:---:|:---:|:---:|:---:|---|---|
| `PERM-PUB-01` | Row 3, 6, 8 | public_event_data | `read` | `is_public=true` & `status IN (active,archived)` | ✓ | ✓ | ✓ | ✓ | ✓ | `resolveEventFromSlug + requirePublicReadable` | `PROPOSED` |
| `PERM-EVT-01` | Row 4 | events | `create / approve / clone / suspend / archive` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | `authenticateJWT + requireActiveUser + requireSuperAdmin` | `PENDING BUSINESS DECISION` |
| `PERM-EVT-02` | Row 5 | event_theme_settings | `read / update` | Own `event_id` | ✗ | ✗ | *(DEC)* | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin'])` | `PENDING BUSINESS DECISION` |
| `PERM-CMS-01` | Row 6 | news / media / sports / divisions | `create / update / publish / delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PROPOSED` |
| `PERM-TEAM-01` | Row 7 | teams / entries / seeds | `create / update / delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PROPOSED` |
| `PERM-ATH-01` | Row 7 | athletes / entry_athletes | `create / update` | Own `team_id` & `before_reg_close` | ✗ | ✗ | ✓ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin','team_manager']) + checkTeamScope + checkRegWindow` | `PENDING BUSINESS DECISION` |
| `PERM-ATH-02` | Row 7 | athletes | `approve / reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PROPOSED` |
| `PERM-EID-01` | Row 7 | athlete_eid | `issue / revoke / reissue` | Own `event_id` (verified only) | ✗ | ✗ | *(DEC)* | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PENDING BUSINESS DECISION` |
| `PERM-SCH-01` | Row 8 | venues / matches / auto_schedule | `create / update / reschedule / cancel` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PROPOSED` |
| `PERM-OBS-01` | Row 3, 9 | obs_overlay_token | `create / rotate / revoke` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PENDING BUSINESS DECISION` |
| `PERM-MAT-01` | Row 9 | match_rosters | `checkin` | Assigned Sport & `event_id` | ✗ | ✓ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin','scorekeeper']) + checkSportScope + verifyObjectTenant` | `PROPOSED` |
| `PERM-MAT-02` | Row 9 | match_results | `submit / update_unlocked` | Assigned Sport & `!is_locked` | ✗ | ✓ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin','scorekeeper']) + checkSportScope + checkBracketLock` | `PROPOSED` |
| `PERM-MAT-03` | Row 9 | match_results | `verify / certify / unlock` | Own `event_id` (+ Audit reason) | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant + checkSoD(DEC)` | `PENDING BUSINESS DECISION` |
| `PERM-DSP-01` | Row 9 *(แก้ RBA-02)* | disputes | `create / read_own` | Own `team_id` in target match | ✗ | ✗ | ✓ | ✓ | ✗ | `L1 + L2 + L3(['team_manager']) + checkTeamScope + verifyMatchParticipant` | `PROPOSED` |
| `PERM-DSP-02` | Row 9, 11 | disputes | `review / resolve / reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PENDING BUSINESS DECISION` |
| `PERM-PLC-01` | Row 10 | placements / certificates / export | `create / issue / revoke / export` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | `L1 + L2 + L3(['event_admin']) + verifyObjectTenant` | `PROPOSED` |
| `PERM-CRT-01` | Row 10 *(แก้ RBA-03)* | certificates | `download_team` | Own `team_id` | ✗ | ✗ | ✓ | ✓ | ✗ | `L1 + L2 + L3(['event_admin','team_manager']) + checkTeamScope` | `PROPOSED` |
| `PERM-CRT-02` | Row 10 *(แก้ RBA-07)* | certificates | `verify_public / download_self` | Valid `verify_code` (+ Auth rule DEC) | ✓ *(DEC)* | ✓ | ✓ | ✓ | ✓ | `resolveEventFromSlug + rateLimit + verifyCodeGuard(DEC)` | `PENDING BUSINESS DECISION` |
| `PERM-PLT-01` | Row 10 | platform_reports | `read / export` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | `authenticateJWT + requireActiveUser + requireSuperAdmin` | `PROPOSED` |
| `PERM-ACC-01` | Row 11 *(แก้ RBA-04)* | self_account | `change_password / logout_all` | `target_user_id == req.user.id` | ✗ | ✓ | ✓ | ✓ | ✓ | `authenticateJWT + requireActiveUser + requireSelf` | `PROPOSED` |
| `PERM-ACC-02` | Row 11 *(แก้ RBA-08)* | event_memberships / scorekeeper_assignments | `create / update / deactivate` | Own `event_id` (ห้ามแก้ Global Credential ของ Multi-tenant user) | ✗ | ✗ | ✗ | ✓ | ✓ | `L1 + L2 + L3(['event_admin']) + enforceTenantMembershipBoundary` | `PENDING BUSINESS DECISION` |
| `PERM-ACC-03` | Row 11 | event_admin_accounts / global_users | `create / suspend_global` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | `authenticateJWT + requireActiveUser + requireSuperAdmin` | `PROPOSED` |
| `PERM-AUD-01` | Row 11 | audit_logs | `read_event` / `read_platform` | Own `event_id` (Event Admin) / All (Super Admin) | ✗ | ✗ | ✗ | ✓ (งานตน) | ✓ (ทั้งหมด) | `L1 + L2 + L3(['event_admin'])` หรือ `requireSuperAdmin` | `PROPOSED` |

## 5. การเสริมสถาปัตยกรรม 4-Layer Middleware + Security Baseline (15 หัวข้อ §5 Phase 2C)

- **Layer 1 (`authenticateJWT` + `requireActiveUser`):** ตรวจ JWT signature/expiry + ตรวจ `users.is_active = true` + ตรวจ Refresh Token rotation & reuse detection (`RBA-09`, `RBA-17`)
- **Layer 2 (`resolveEventFromSlug` + `checkEventLifecycle`):** แปลง `:slug` → `event_id` + บังคับ Access Matrix ตาม `events.status` × `is_public` (`RBA-15`)
- **Layer 3 (`authorizeEventRole`):** ตรวจ `event_memberships(user_id, event_id, role, is_active)` โดยไม่ให้ Super Admin bypass แบบไม่มีเงื่อนไขหากเจ้าของระบบเลือก Break-glass (`RBA-06`)
- **Layer 4 (`checkSportScope` / `checkTeamScope`):** ตรวจ Scope เฉพาะกีฬา/ทีม และตรวจสิทธิ์เข้าถึง Object จริง
- **Layer 4.5 (Object-Level Tenant Guard — `XDA-06`, `DBA-03`):** ทุก Repository Query ต้องบังคับ `event_id = :resolved_event_id` ร่วมกับ Composite Tenant FK / PostgreSQL RLS เพื่อให้ ID ของงาน B ถูกปฏิเสธเสมอแม้อยู่ภายใต้ Route งาน A
- **API & Data Protection Controls (`RBA-16`, `RBA-17`, `RBA-18`):** กำหนด Rate Limiting, Account Lockout, Password Policy, Cookie `HttpOnly; Secure; SameSite` + CSRF protection, CORS allowlist (สำหรับ `html2canvas` ใน `FR-09.2`), Security Headers (CSP/HSTS/Frame exception เฉพาะ OBS), File Upload Magic-byte validation + Reject/Sanitize SVG, Public PII Field Whitelist, Token CSPRNG ≥128-bit และ Secure Error Handling (ทุกค่าที่เป็นนโยบายส่งเข้า Phase 3 `03_Security_Decisions.md`)

## 6. แผนการแก้ไขราย Finding (ครบทั้ง 20 `RBA-*` Findings)

| Finding ID | Audit Cls | Sev | Priority | Source | Root Cause | Remediation Design (Proposed) | Decision / Deps | Status |
|---|---|---|---|---|---|---|---|---|
| `RBA-08` | `RISK` | **CRITICAL** | Must Fix | `RBAC!R11(E); Database!R5(C); Database!R5(F)` | ตาราง `users` เป็นบัญชีกลางที่ถือสิทธิ์ได้หลายงาน แต่ RBAC!E11 ให้ Event Admin สร้าง/จัดการบัญชีได้โดยไม่จำกัดขอบเขตบัญชีที่ใช้ร่วมข้ามงาน | กำหนดว่า Event Admin จัดการได้เฉพาะ Membership ในงานตน และห้ามแก้ Credential ของบัญชีที่มี Membership นอก Tenant (ให้เป็นสิทธิ์ของ Super Admin หรือเจ้าของบัญชีเท่านั้น) | Security Architect / Business Owner / RBA-01, GAP-01 | **PENDING BUSINESS DECISION** |
| `RBA-01` | `MISSING` | **HIGH** | Must Fix | `RBAC!R2(A); RBAC!R2(B); RBAC!R3(A); RBAC!R11(A)` | ชีต RBAC ไม่มี Role ID, Role Description และ Permission ID (รวมหลาย Action ใน 9 แถว Feature) | สร้าง Permission Catalogue (เช่น match.result.submit, match.result.verify, match.unlock) และ Map กับ Role/Scope | Security Architect / System Analyst / None | **PROPOSED** |
| `RBA-02` | `CONFLICT` | **HIGH** | Must Fix | `RBAC!R9(D); RBAC!R9(G)` | เขียน Guard รวมทั้งแถว 9 เป็น `['event_admin','scorekeeper'] + checkSportScope` โดยลืมสิทธิ์ Dispute ของ `team_manager` | แยก Endpoint Dispute และใช้ Guard ['team_manager'] + checkTeamScope (ทีมต้องเป็นคู่แข่งในแมตช์นั้น) | Security Architect / Backend Architect / RBA-01 | **PROPOSED** |
| `RBA-06` | `CONFLICT` | **HIGH** | Must Fix | `RBAC!R9(F); RBAC!R18(C); RBAC!R8(F); RBAC!R12(F)` | Layer 3 ให้ `is_super_admin` ผ่านทุก `authorizeEventRole` ขัดกับ RBAC!F9 ที่จำกัด Super Admin ไว้แค่ดู Audit Log ในส่วนผลการแข่งขัน | กำหนดชัดว่า Super Admin มีสิทธิ์เขียนข้อมูลการแข่งขันหรือไม่ ถ้ามี ให้ใช้แบบ Break-glass ที่บังคับระบุเหตุผลและบันทึก Audit | Business Owner / Security Architect / RBA-01 | **PENDING BUSINESS DECISION** |
| `RBA-07` | `AMBIGUOUS` | **HIGH** | Must Fix | `RBAC!R10(B); RBAC!R12(B); Database!R18(C)` | ระบุให้ Public (Zero-Login) 'โหลด E-Cert ตน' โดยไม่มีกลไกพิสูจน์ตัวตนความเป็นเจ้าของ | กำหนดกลไกพิสูจน์ตัวตน (เช่น verify_code + รหัสนักศึกษา) หรือให้ Team Manager แจกจ่าย และกำหนดข้อมูลที่แสดงสาธารณะ | Business Owner / Legal (PDPA) / GAP-27 | **PENDING BUSINESS DECISION** |
| `RBA-16` | `RISK` | **HIGH** | Must Fix | `RBAC!R7(B); Database!R12(C); RBAC!R10(B)` | ไม่มีการจัดชั้นข้อมูล (Data Classification) และ Public Field Whitelist สำหรับข้อมูลส่วนบุคคลของนักกีฬา (ชื่อ, รูป, รหัสนักศึกษา) | กำหนด Data Classification และ Public field whitelist | Business Owner / DPO (PDPA) / GAP-27 | **PENDING BUSINESS DECISION** |
| `RBA-17` | `MISSING` | **HIGH** | Must Fix | `NFR!R5(C); RBAC!R16(C); FR!R34(E)` | สเปกความปลอดภัยขาดมาตรการพื้นฐานหลายด้าน (Rate Limiting, Lockout, MFA, Password Policy, CSRF, CORS, Headers, Upload Validation, Secure Errors) | เพิ่ม Security Requirements แยกรายการ (ดู 04_RBAC_Security_Audit §6) | Security Architect / Business Owner / NFRA-05 | **PENDING BUSINESS DECISION** |
| `RBA-03` | `CONFLICT` | **MEDIUM** | Must Fix | `RBAC!R10(D); RBAC!R10(G)` | เขียน Guard รวมทั้งแถว 10 เป็น `['event_admin']` โดยลืมสิทธิ์ดาวน์โหลด E-Cert ของ `team_manager` | แยก Guard สำหรับการดาวน์โหลดเกียรติบัตรพร้อม checkTeamScope | Security Architect / Backend Architect / RBA-01 | **PROPOSED** |
| `RBA-04` | `CONFLICT` | **MEDIUM** | Must Fix | `RBAC!R11(C); RBAC!R11(D); RBAC!R11(G)` | เขียน Guard รวมแถว 11 เป็น `['event_admin']` บล็อกการแก้รหัสผ่านของ Scorekeeper และการดูประวัติทักท้วงของ Team Manager และตกหล่นสิทธิ์แก้รหัสของ Role อื่น | แยก Self-service endpoints (ทุก Role ที่ล็อกอิน) ออกจาก Admin endpoints | Security Architect / Backend Architect / RBA-01, GAP-02 | **PROPOSED** |
| `RBA-09` | `RISK` | **MEDIUM** | Should Fix | `RBAC!R16(C); Database!R5(C)` | Layer 1 `authenticateJWT` ตรวจเฉพาะ JWT และ `refresh_tokens.revoked_at` ไม่ระบุให้ตรวจ `users.is_active` | ตรวจ is_active (หรือใช้ Token version/Deny-list) ใน Layer 1 และ Revoke Refresh Token ทั้งหมดทันทีเมื่อระงับ | Security Architect / Backend Architect / None | **PENDING TECHNICAL DECISION** |
| `RBA-10` | `CONFLICT` | **MEDIUM** | Should Fix | `RBAC!R12(C); Database!R21(C)` | RBAC!C12 ระบุ 'Scoped per Sport & Match' แต่ `scorekeeper_assignments` เก็บเฉพาะ `(membership_id, sport_id)` | ยืนยัน Scope ที่ต้องการ ถ้าต้องการระดับแมตช์ให้เพิ่ม division_id/match_id/venue_id | Business Owner / None | **PENDING BUSINESS DECISION** |
| `RBA-11` | `NEEDS CONFIRMATION` | **MEDIUM** | Should Fix | `Database!R6(D); Database!R6(C)` | กำหนด `UNIQUE(user_id, event_id)` ทำให้ 1 ผู้ใช้ถือได้ 1 Role และ 1 `team_id` ต่องานเท่านั้น | ยืนยันกับเจ้าของระบบ และหากต้องการหลาย Role ให้เปลี่ยนเป็น UNIQUE(user_id, event_id, role, team_id) | Business Owner / None | **PENDING BUSINESS DECISION** |
| `RBA-12` | `RISK` | **MEDIUM** | Should Fix | `RBAC!R9(E); Database!R14(C)` | RBAC!E9 ให้ Event Admin ทั้ง 'กรอก' และ 'ยืนยัน' ผลได้โดยไม่มีกฎ Segregation of Duties (`reported_by != verified_by`) | ยืนยันว่าต้องการ Maker-Checker หรือไม่ ถ้าใช่ ให้เพิ่ม CHECK/Business Rule | Business Owner / Sports Director / BRA-02 | **PENDING BUSINESS DECISION** |
| `RBA-13` | `MISSING` | **MEDIUM** | Should Fix | `Overview & Architecture!R34(E); Overview & Architecture!R35(E); FR!R29(E)` | Overview และ FR อ้างกลุ่มผู้ใช้ OBS Crew, ฝ่าย PR, ผู้บริหารสถาบัน แต่ไม่ได้แมปเข้ากับ 5 Roles ใน RBAC | ระบุว่ากลุ่มเหล่านี้ใช้ Role ใด (เช่น Public) หรือเพิ่ม Role ใหม่ | Product Owner / RBA-01 | **PENDING BUSINESS DECISION** |
| `RBA-14` | `MISSING` | **MEDIUM** | Should Fix | `RBAC!R3(A); RBAC!R11(A); Database!R21(C)` | RBAC Matrix ขาดสิทธิ์ปฏิบัติการหลายรายการ (Assign Scorekeeper, OBS URL, E-ID Reissue, ตัดสิน Dispute, จัดการ Entry/Seed, ระงับผู้ใช้) | เพิ่ม Permission rows ให้ครอบคลุมทุก Action ใน FR/DB | Business Owner & Security Architect / RBA-01 | **PENDING BUSINESS DECISION** |
| `RBA-15` | `AMBIGUOUS` | **MEDIUM** | Should Fix | `RBAC!R17(C); RBAC!R4(A); Database!R4(C)` | Layer 2 ตรวจเฉพาะ 'Active หรือ Archived' ไม่ครอบคลุมสถานะ Pending/Suspended และไม่ระบุพฤติกรรมของ `is_public=false` | กำหนด Event Status enum และ Access behaviour ต่อสถานะ | Business Owner / Security Architect / BRA-18, DBA-02 | **PENDING BUSINESS DECISION** |
| `RBA-18` | `RISK` | **MEDIUM** | Should Fix | `Database!R14(C); Database!R12(C); Database!R18(C); Database!R8(C)` | Bearer Tokens ที่ใช้บน Public/QR Endpoints ไม่มีข้อกำหนด Entropy, ความยาว, อายุ, การหมุนเวียน และ Rate limit | กำหนดมาตรฐาน Token (≥128-bit random, PROPOSED) และ Rate limit | Security Architect / RBA-17, DBA-17 | **PENDING TECHNICAL DECISION** |
| `RBA-05` | `CONFLICT` | **LOW** | Should Fix | `RBAC!R5(D); RBAC!R5(G)` | RBAC!D5 ระบุ Team Manager 'ดูตัวอย่างธีม' แต่ Guard อนุญาตเฉพาะ `event_admin` และไม่มี FR รองรับ | ตัดสิทธิ์นี้ออก หรือเพิ่ม FR/Guard ให้สอดคล้องกัน | Product Owner / RBA-01 | **PENDING BUSINESS DECISION** |
| `RBA-19` | `AMBIGUOUS` | **LOW** | Could Improve | `RBAC!R8(C); RBAC!R8(D); RBAC!R8(B)` | สิทธิ์ดูตารางของ Scorekeeper/Team Manager ในแถว 8 แคบกว่า Public ในคอลัมน์ B โดยไม่ระบุว่าเป็นมุมมอง Back-office | ระบุว่าหมายถึงมุมมองในระบบหลังบ้าน | Business Analyst / RBA-01 | **PROPOSED** |
| `RBA-20` | `CONFIRMED` | **INFO** | Future | `RBAC!R16(A); RBAC!R19(A); RBAC!R20(C); NFR!R19(B)` | สถาปัตยกรรม 4-Layer Server Middleware ออกแบบตามหลัก Defense-in-Depth สอดคล้องกับ NFR-03 และ T06 | คงไว้ และเพิ่ม Object-level authorization (XDA-06) | None / None | **CONFIRMED** |
