# 06 — User Roles & Access Control

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 6: 5 Roles, 23 Permissions & 9 Auth/AuthZ Requirements · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 6.1 Role Catalog (แยก Confirmed vs Proposed vs Pending Decisions)

- **Confirmed Baseline Elements:** ชื่อ 5 บทบาทหลัก (`RBAC!B2:F2`) และสถาปัตยกรรม 4-Layer Server Middleware (`RBAC!A16:D20`, `RBA-20` = `CONFIRMED` — *หมายเหตุ: ไม่ถือเป็น Closed Remediation*)
- **Proposed / Pending Elements:** รหัส `ROLE-01..05` (`PROPOSED`), 3 กลุ่มผู้ใช้ที่ยังไม่ได้นิยาม (`OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` — `DEC-BIZ-012`), ขอบเขต Event Admin บนตารางกลาง `users` (`DEC-SEC-001` — **CRITICAL**), ขอบเขต Super Admin (`DEC-SEC-002`)

| Proposed Role ID | Original Role Name | DB Representation | Scope | Status | Related Decisions |
|---|---|---|---|---|---|
| `ROLE-01` | Public / Fan (ผู้ชมทั่วไป) | Unauthenticated | Public (`is_public=true`) | **PENDING BUSINESS DECISION** | `DEC-BIZ-014` |
| `ROLE-02` | Scorekeeper (ผู้บันทึกคะแนน) | `event_memberships.role='scorekeeper'` | Tenant + Assigned Sport *(Match scope `DEC-BIZ-010`)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` |
| `ROLE-03` | Team Manager (ผู้จัดการทีม) | `event_memberships.role='team_manager'` + `team_id` | Tenant + Own `team_id` | **PENDING BUSINESS DECISION** | `DEC-BIZ-005`, `DEC-BIZ-013` |
| `ROLE-04` | Event Admin (แอดมินสถาบัน) | `event_memberships.role='event_admin'` | Single Tenant (`event_id`) | **PENDING BUSINESS DECISION** | **`DEC-SEC-001` (CRITICAL)**, `DEC-BIZ-008` |
| `ROLE-05` | Super Admin (แอดมินกลาง) | `users.is_super_admin=true` | Platform-wide | **PENDING BUSINESS DECISION** | `DEC-SEC-002` |
| *Undefined* | `OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` | `TBD` | `TBD` | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` |

## 6.2 Permission Matrix (`PROPOSED` / `PENDING DECISION` — แยกชัดเจนจาก Confirmed Baseline)

> **Important:** ตาราง 23 Permissions (`PERM-*`) ด้านล่างมาจาก `03_Updated_RBAC_Permission_Matrix.md` โดยแก้ Guard Conflict เดิม 3 จุด (`RBA-02`, `RBA-03`, `RBA-04` — สถานะ `RESOLVED`, รอ Sign-Off) **ไม่มีรายการใดที่ได้รับอนุมัติเป็น Approved Baseline แล้ว**

| Perm ID | Orig Row | Resource | Action | Scope / Condition | R1 | R2 | R3 | R4 | R5 | Status | Decision |
|---|---|---|---|---|:---:|:---:|:---:|:---:|:---:|---|---|
| `PERM-PUB-01` | 3,6,8 | public_event_data | `read` | `is_public=true` & `active\|archived` | ✓ | ✓ | ✓ | ✓ | ✓ | **PROPOSED** | — |
| `PERM-EVT-01` | 4 | events | `create\|approve\|clone\|suspend\|archive` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` |
| `PERM-EVT-02` | 5 | event_theme_settings | `read\|update` | Own `event_id` | ✗ | ✗ | *(DEC)* | ✓ | *(DEC)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-013`, `DEC-SEC-002` |
| `PERM-CMS-01` | 6 | news/media/sports/divisions | `create\|update\|publish\|delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-SEC-002` |
| `PERM-TEAM-01` | 7 | teams/entries/seeds | `create\|update\|delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-SEC-002` |
| `PERM-ATH-01` | 7 | athletes/entry_athletes | `create\|update` | Own `team_id` & before reg close | ✗ | ✗ | ✓ | ✓ | *(DEC)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-005` |
| `PERM-ATH-02` | 7 | athletes | `approve\|reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-BIZ-005` |
| `PERM-EID-01` | 7 | athlete_eid | `issue\|revoke\|reissue` | Own `event_id` (`is_verified=true`) | ✗ | ✗ | *(DEC)* | ✓ | *(DEC)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` |
| `PERM-SCH-01` | 8 | venues/matches/schedule | `create\|update\|reschedule\|cancel` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-BIZ-006` |
| `PERM-OBS-01` | 3,9 | obs_overlay_token | `create\|rotate\|revoke` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-SEC-005` |
| `PERM-MAT-01` | 9 | match_rosters | `checkin` | Assigned sport & `event_id` | ✗ | ✓ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-BIZ-010` |
| `PERM-MAT-02` | 9 | match_results | `submit\|update_unlocked` | Assigned sport & `!is_locked` | ✗ | ✓ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-BIZ-007` |
| `PERM-MAT-03` | 9 | match_results | `verify\|certify\|unlock` | Own `event_id` (+ audit reason) | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PENDING BUSINESS DECISION** | **`DEC-BIZ-007/009`**, `DEC-BIZ-008` |
| `PERM-DSP-01` | 9 | disputes | `create\|read_own` | Own `team_id` in target match | ✗ | ✗ | ✓ | ✓ | ✗ | **PROPOSED** *(แก้ RBA-02)* | `DEC-BIZ-011` |
| `PERM-DSP-02` | 9,11 | disputes | `review\|resolve\|reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` |
| `PERM-PLC-01` | 10 | placements/certs/export | `create\|issue\|revoke\|export` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC)* | **PROPOSED** | `DEC-BIZ-004/009` |
| `PERM-CRT-01` | 10 | certificates | `download_team` | Own `team_id` | ✗ | ✗ | ✓ | ✓ | ✗ | **PROPOSED** *(แก้ RBA-03)* | `DEC-BIZ-014` |
| `PERM-CRT-02` | 10 | certificates | `verify_public\|download_self` | Valid `verify_code` (+ PDPA rule) | ✓*(DEC)* | ✓ | ✓ | ✓ | ✓ | **PENDING BUSINESS DECISION** | `DEC-BIZ-014`, `DEC-SEC-005` |
| `PERM-PLT-01` | 10 | platform_reports | `read\|export` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | **PROPOSED** | `DEC-BIZ-013` |
| `PERM-ACC-01` | 11 | self_account | `change_password\|logout_all` | `target_user_id == req.user.id` | ✗ | ✓ | ✓ | ✓ | ✓ | **PROPOSED** *(แก้ RBA-04)* | `DEC-SEC-004` |
| `PERM-ACC-02` | 11 | event_memberships/assignments | `create\|update\|deactivate` | Own `event_id` (No cross-tenant edit) | ✗ | ✗ | ✗ | ✓ | ✓ | **PENDING BUSINESS DECISION** | **`DEC-SEC-001` (CRITICAL)** |
| `PERM-ACC-03` | 11 | event_admin/global_users | `create\|suspend_global` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | **PROPOSED** | **`DEC-SEC-001` (CRITICAL)** |
| `PERM-AUD-01` | 11 | audit_logs | `read_event\|read_platform` | Own `event_id` (R4) / All (R5) | ✗ | ✗ | ✗ | ✓ | ✓ | **PROPOSED** | `DEC-BIZ-015` |

## 6.3 Resource Scope & Event-Level Authorization (4.5-Layer Architecture)

1. **Layer 1 — `authenticateJWT` + `requireActiveUser`:** ตรวจ JWT (15–30 นาที) + ตรวจ `users.is_active` (`DEC-SEC-003`) + Refresh Token (`revoked_at` & Rotation)
2. **Layer 2 — `resolveEventFromSlug` + `checkEventLifecycle`:** แปลง `:slug` → `resolved_event_id` และบังคับ Access Matrix ตาม `events.status` × `is_public` (`DEC-BIZ-010`)
3. **Layer 3 — `authorizeEventRole`:** ตรวจ `event_memberships(user_id, event_id, role, is_active=true)` โดยไม่ให้ Super Admin bypass เขียนผลแข่งโดยไม่มี Break-Glass (`DEC-SEC-002`)
4. **Layer 4 — `checkSportScope` / `checkTeamScope`:** ตรวจ `scorekeeper_assignments` / `team_id`
5. **Layer 4.5 *(Proposed)* — `verifyObjectTenant`:** บังคับ `WHERE event_id = :resolved_event_id` ผ่าน Repository Wrapper ควบคู่ DB Composite FK/RLS (`DEC-DB-001`, `DEC-SEC-006`)

## 6.4 Authentication Requirements (`SRS-AUTH-01` – `SRS-AUTH-04`)

### SRS-AUTH-01: JWT Access & HttpOnly Refresh Token Authentication

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-01` |
| **Requirement Title** | JWT Access & HttpOnly Refresh Token Authentication |
| **Description** | ยืนยันตัวตนด้วย JWT Access Token (อายุ 15–30 นาที, `CONFIRMED` จาก `RBAC!C16`) + Refresh Token ใน HttpOnly Cookie เก็บ Hash ใน `refresh_tokens` พร้อม Refresh Rotation, Reuse Detection และ CSRF Protection (`DEC-SEC-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-12.1, RBAC!C16, NFR-03 (`CHG-031`, `CHG-069`) |
| **Related Decision ID** | DEC-SEC-003, DEC-TECH-001 |
| **Related Finding ID** | FRA-36, RBA-17, DBA-17 |
| **Acceptance Criteria** | Access Token หมดอายุภายใน 15–30 นาที, Logout/Revoke บล็อก Refresh ทันที และ Reuse Token เก่าทำให้ Revoke ทั้ง Family (`T06`) |
| **Verification Method** | Auth Token Lifecycle & Reuse Detection Security Test (`T06`) |

### SRS-AUTH-02: Active Account & Membership Enforcement

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-02` |
| **Requirement Title** | Active Account & Membership Enforcement |
| **Description** | Layer 1 ต้องตรวจสอบ `users.is_active = true` และ Layer 3 ต้องตรวจสอบ `event_memberships.is_active = true` (ผ่าน Token Version/Redis Invalidation) เพื่อตัดสิทธิ์บัญชีที่ถูกระงับทันทีโดยไม่รอ Access Token หมดอายุ (`DEC-SEC-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RBAC!C16, users.is_active, RBA-09 (`CHG-069`, `CHG-073`) |
| **Related Decision ID** | DEC-SEC-003, DEC-SEC-001 |
| **Related Finding ID** | RBA-09, RBA-08 |
| **Acceptance Criteria** | เมื่อระงับบัญชีหรือ Membership Request ถัดไปที่ใช้ Access Token เดิมต้องถูกปฏิเสธด้วย `401/403` ทันที (`T06`) |
| **Verification Method** | Immediate Account Revocation Negative Test (`T06`) |

### SRS-AUTH-03: Password Policy, Brute-Force Protection & Super Admin MFA

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-03` |
| **Requirement Title** | Password Policy, Brute-Force Protection & Super Admin MFA |
| **Description** | บังคับ Password Hashing ด้วย Algorithm เดียว (`DEC-TECH-001`), กำหนดความยาวรหัสผ่านขั้นต่ำ, Login Rate Limiting + Account Lockout (`users.failed_login_count`/`locked_until`) และ MFA (TOTP) สำหรับ Super Admin (`DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR-03, FR-13.2, GAP-02, GAP-36 (`CHG-034`, `CHG-072`) |
| **Related Decision ID** | DEC-SEC-004, DEC-TECH-001 |
| **Related Finding ID** | FRA-36, NFRA-05, RBA-17, DBA-24 |
| **Acceptance Criteria** | เดารหัสผิดเกินเกณฑ์ที่อนุมัติ (`TBD`) คืน `429/423`; Super Admin ล็อกอินไม่ผ่าน MFA ถูกปฏิเสธ (`T06`) |
| **Verification Method** | Brute-Force Rate Limit, Lockout & MFA Test (`T06`) |

### SRS-AUTH-04: Public Bearer Token Security Standard

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-04` |
| **Requirement Title** | Public Bearer Token Security Standard |
| **Description** | Token สาธารณะ (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`) ต้องสร้างด้วย CSPRNG Entropy สูง (`>= 128-bit` Proposed), มี `UNIQUE` Constraint, อยู่ภายใต้ Rate Limit และรองรับการ Rotate/Revoke (`DEC-SEC-005`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | venues, athletes, matches, certificates, RBA-18 (`CHG-062`, `CHG-075`) |
| **Related Decision ID** | DEC-SEC-005 |
| **Related Finding ID** | RBA-18, FRA-17, FRA-18, FRA-25 |
| **Acceptance Criteria** | Token ทุกตัวมี UNIQUE ใน DB, ไม่คาดเดาได้, หมุนเวียนได้ และ Endpoint สาธารณะจำกัดอัตราเรียก (`429`) |
| **Verification Method** | Token Entropy Audit, Rotation & Rate Limit Test (`T04`, `T05b`) |

## 6.5 Authorization Requirements (`SRS-AUTHZ-01` – `SRS-AUTHZ-05`)

### SRS-AUTHZ-01: CRITICAL: Cross-Tenant Account Boundary for Event Admin (`DEC-SEC-001`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-01` |
| **Requirement Title** | CRITICAL: Cross-Tenant Account Boundary for Event Admin (`DEC-SEC-001`) |
| **Description** | Event Admin ต้องจัดการได้เฉพาะ `event_memberships` ของ `event_id` ตนเอง **ห้ามแก้ไข `password_hash`, `email`, `is_super_admin` หรือ `users.is_active` ของบัญชีที่มี Membership ในงานอื่นหรือ Super Admin** (หรือแยกตารางบัญชีตาม Option ที่อนุมัติใน `DEC-SEC-001`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!E11, users, event_memberships (`CHG-033`, `CHG-067`) |
| **Related Decision ID** | DEC-SEC-001 (CRITICAL) |
| **Related Finding ID** | RBA-08 (CRITICAL), FRA-36 |
| **Acceptance Criteria** | Event Admin งาน A ส่ง Request แก้รหัส/ระงับบัญชีที่มีสิทธิ์ในงาน B ต้องถูกปฏิเสธ `403` 100% (`T06`) |
| **Verification Method** | Cross-Tenant Account Escalation Negative Test (`T06`) |

### SRS-AUTHZ-02: Super Admin Least Privilege & Break-Glass Policy (`DEC-SEC-002`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-02` |
| **Requirement Title** | Super Admin Least Privilege & Break-Glass Policy (`DEC-SEC-002`) |
| **Description** | กำหนดขอบเขตสิทธิ์ของ Super Admin ต่อข้อมูลการแข่งขันระดับงานให้ชัดเจนระหว่าง Read-Only หรือ Audited Break-Glass (บังคับระบุ `reason` + บันทึก `audit_logs` + แจ้งเตือน Event Admin) เพื่อแก้ความขัดแย้ง `RBAC!F9` vs Layer 3 (`DEC-SEC-002`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!F9, RBAC!C18 (`CHG-069`) |
| **Related Decision ID** | DEC-SEC-002 |
| **Related Finding ID** | RBA-06 |
| **Acceptance Criteria** | Super Admin ไม่สามารถแก้ผลแข่งโดยไม่มี Break-Glass Reason (หรือถูกปฏิเสธ 403 หากเลือก Option A) และบันทึก Audit ทุกครั้ง (`T06`) |
| **Verification Method** | Super Admin Privilege Boundary Test (`T06`) |

### SRS-AUTHZ-03: Object-Level Tenant Ownership Verification (Layer 4.5)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-03` |
| **Requirement Title** | Object-Level Tenant Ownership Verification (Layer 4.5) |
| **Description** | ทุก Operation ที่รับ Object ID (เช่น `match_id`, `entry_id`, `athlete_id`, `placement_id`) ภายใต้ `/e/:slug` ต้องตรวจสอบว่า Object นั้นสังกัด `resolved_event_id` ผ่าน Repository Guard + DB Composite FK/RLS (`DEC-DB-001`, `DEC-SEC-006`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RULE-01, RBAC!A16:D20, XDA-06 (`CHG-070`) |
| **Related Decision ID** | DEC-DB-001 (CRITICAL), DEC-SEC-006 |
| **Related Finding ID** | DBA-03 (CRITICAL), XDA-06 |
| **Acceptance Criteria** | ส่ง `match_id` ของงาน B ภายใต้ `/api/v1/e/event-a/matches/{id-B}` ต้องถูกปฏิเสธ `403/404` 100% (`T06`) |
| **Verification Method** | Object-Level Cross-Tenant IDOR Automated Suite (`T06`) |

### SRS-AUTHZ-04: Granular Resource-Action Endpoint Guards

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-04` |
| **Requirement Title** | Granular Resource-Action Endpoint Guards |
| **Description** | แยก Guard ราย Endpoint ตามตาราง 23 `PERM-*` แก้ไขข้อขัดแย้งเดิม: `PERM-DSP-01` ให้ Team Manager ยื่น Dispute (`RBA-02`), `PERM-CRT-01` ให้โหลด E-Cert ทีมตน (`RBA-03`), `PERM-ACC-01` ให้ทุก Role แก้รหัสตนเอง (`RBA-04`) และแยก `PERM-ATH-02` อนุมัตินักกีฬาเฉพาะ Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PROPOSED** |
| **Source Reference** | RBAC!A3:G11 (`CHG-059..068`) |
| **Related Decision ID** | DEC-BIZ-011, DEC-BIZ-012, DEC-BIZ-013 |
| **Related Finding ID** | RBA-01, RBA-02, RBA-03, RBA-04, RBA-14 |
| **Acceptance Criteria** | Team Manager ยื่น Dispute/โหลด E-Cert ทีมตนได้ (`200/201`) แต่ถูกปฏิเสธเมื่อเรียก Approve นักกีฬาหรือเข้าถึงทีมอื่น (`403`) |
| **Verification Method** | Role-by-Endpoint Positive & Negative Authorization Matrix Test (`T06`, `T26`) |

### SRS-AUTHZ-05: Event Lifecycle & Registration Window Access Enforcement

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-05` |
| **Requirement Title** | Event Lifecycle & Registration Window Access Enforcement |
| **Description** | Layer 2 บังคับสิทธิ์อ่าน/เขียนตาม `events.status` × `is_public` (`DEC-BIZ-010`) และ `PERM-ATH-01` บังคับให้ Team Manager แก้ไขรายชื่อนักกีฬาได้เฉพาะภายใน `registration_open_at..close_at` (`DEC-BIZ-005`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!A4, RBAC!C17, RBAC!D7 (`CHG-036`, `CHG-037`, `CHG-061`) |
| **Related Decision ID** | DEC-BIZ-005, DEC-BIZ-010 |
| **Related Finding ID** | RBA-15, BRA-18, FRA-16 |
| **Acceptance Criteria** | งาน `archived` ปฏิเสธการเขียน (`403/409`), งาน `suspended` ปฏิเสธ Public, และเลย `registration_close_at` บล็อก Team Manager (`T02`, `T11`) |
| **Verification Method** | Event Status & Registration Window Boundary Test (`T02`, `T11`) |

