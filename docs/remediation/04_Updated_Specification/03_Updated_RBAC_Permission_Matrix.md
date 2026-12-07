# 03 — Updated RBAC & Permission Matrix (Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (5 Roles Preserved + 23 Granular Permissions + 4.5-Layer Security Guard)
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. สถานะของเอกสาร RBAC Working Copy

- **Baseline Preserved (`CONFIRMED`):** 4-Layer Server Middleware (`RBAC!A16:D20`, `RBA-20`) และชื่อ 5 บทบาทหลัก (`RBAC!B2:F2`)
- **Proposed Remediation (`PROPOSED` / `PENDING DECISION`):** การเพิ่ม Role ID (`ROLE-01..05`), การแตก Permission 23 รายการ (`PERM-*`) แก้ Guard Conflict แถว 5/9/10/11, การปิดช่องโหว่ CRITICAL `RBA-08` และการเสริม Layer 4.5 Object Tenant Guard — **ทั้งหมดยังไม่ได้รับอนุมัติจากเจ้าของระบบ**

## 2. Role Catalogue (`PROPOSED` Role IDs + Original Names Preserved)

| Proposed Role ID | Original Role Name (`RBAC!B2:F2`) | DB Scope | Open Decisions | Status | Change Ref |
|---|---|---|---|---|---|
| `ROLE-01` | Public / Fan (ผู้ชมทั่วไป) | Unauthenticated (`is_public=true`) | `DEC-BIZ-014` (Public E-Cert & PII) | `PENDING BUSINESS DECISION` | `CHG-058` |
| `ROLE-02` | Scorekeeper (ผู้บันทึกคะแนน) | Tenant + `scorekeeper_assignments` | `DEC-BIZ-010` (Sport vs Match scope) | `PENDING BUSINESS DECISION` | `CHG-058` |
| `ROLE-03` | Team Manager (ผู้จัดการทีม) | Tenant + `event_memberships.team_id` | `DEC-BIZ-005` (Multi-team), `DEC-BIZ-013` (Theme preview) | `PENDING BUSINESS DECISION` | `CHG-058` |
| `ROLE-04` | Event Admin (แอดมินสถาบัน) | Single Tenant (`event_id`) | `DEC-SEC-001` (`RBA-08`), `DEC-BIZ-008` (Maker-Checker) | `PENDING BUSINESS DECISION` | `CHG-058` |
| `ROLE-05` | Super Admin (แอดมินกลาง) | Platform (`users.is_super_admin`) | `DEC-SEC-002` (`RBA-06` Break-glass) | `PENDING BUSINESS DECISION` | `CHG-058` |
| *Undefined* | `OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` | ยังไม่แมป | `DEC-BIZ-012` (`RBA-13`) | `PENDING BUSINESS DECISION` | `CHG-058` |

## 3. Updated Granular Permission Matrix (23 Permissions — `PROPOSED` / `PENDING DECISION`)

| Perm ID | Original RBAC Row | Resource | Action | Scope / Condition | ROLE-01 | ROLE-02 | ROLE-03 | ROLE-04 | ROLE-05 | Endpoint Guard (PROPOSED) | Related FR | Status | Change Ref |
|---|---|---|---|---|:---:|:---:|:---:|:---:|:---:|---|---|---|---|
| `PERM-PUB-01` | Row 3, 6, 8 | public_event_data | `read` | `is_public=true` & `active\|archived` | ✓ | ✓ | ✓ | ✓ | ✓ | `L2 + requirePublicReadable` | `FR-02.3, 05.4, 07.1, 09.1, 09.3` | `PROPOSED` | `CHG-059` |
| `PERM-EVT-01` | Row 4 | events | `create\|approve\|clone\|suspend\|archive` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | `L1 + requireSuperAdmin` | `FR-01.1, FR-13.4` | `PENDING BUSINESS DECISION` | `CHG-059` |
| `PERM-EVT-02` | Row 5 | event_theme_settings | `read\|update` | Own `event_id` | ✗ | ✗ | *(DEC-BIZ-013)* | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin'])` | `FR-01.2, FR-01.3` | `PENDING BUSINESS DECISION` | `CHG-060` |
| `PERM-CMS-01` | Row 6 | news / media / sports / divisions | `create\|update\|publish\|delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-02.1, 02.2, 03.1, 03.2` | `PROPOSED` | `CHG-059` |
| `PERM-TEAM-01` | Row 7 | teams / entries / seeds | `create\|update\|delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-04.1, FR-14.2` | `PROPOSED` | `CHG-059` |
| `PERM-ATH-01` | Row 7 | athletes / entry_athletes | `create\|update` | Own `team_id` & before reg close | ✗ | ✗ | ✓ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin','team_manager']) + checkTeamScope + checkRegWindow` | `FR-04.2` | `PENDING BUSINESS DECISION` | `CHG-061` |
| `PERM-ATH-02` | Row 7 | athletes | `approve\|reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-14.1` | `PROPOSED` | `CHG-061` |
| `PERM-EID-01` | Row 7 | athlete_eid | `issue\|revoke\|reissue` | Own `event_id` (`is_verified=true`) | ✗ | ✗ | *(DEC-BIZ-012)* | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-04.3` | `PENDING BUSINESS DECISION` | `CHG-061` |
| `PERM-SCH-01` | Row 8 | venues / matches / schedule | `create\|update\|reschedule\|cancel` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-05.1, 05.2, 05.3, 15.2` | `PROPOSED` | `CHG-059` |
| `PERM-OBS-01` | Row 3, 9 | obs_overlay_token | `create\|rotate\|revoke` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-07.2` | `PENDING BUSINESS DECISION` | `CHG-062` |
| `PERM-MAT-01` | Row 9 | match_rosters | `checkin` | Assigned sport & `event_id` | ✗ | ✓ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin','scorekeeper']) + checkSportScope + L4.5` | `FR-06.1` | `PROPOSED` | `CHG-063` |
| `PERM-MAT-02` | Row 9 | match_results | `submit\|update_unlocked` | Assigned sport & `!is_locked` | ✗ | ✓ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin','scorekeeper']) + checkSportScope + checkBracketLock + L4.5` | `FR-06.2, FR-06.3, FR-15.1` | `PROPOSED` | `CHG-063` |
| `PERM-MAT-03` | Row 9 | match_results | `verify\|certify\|unlock` | Own `event_id` (+ audit reason) | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + checkSoD(DEC) + L4.5` | `FR-08.1, FR-15.1, FR-15.2` | `PENDING BUSINESS DECISION` | `CHG-063` |
| `PERM-DSP-01` | Row 9 *(แก้ RBA-02)* | disputes | `create\|read_own` | Own `team_id` in match | ✗ | ✗ | ✓ | ✓ | ✗ | `L1 + L2 + L3(['team_manager']) + checkTeamScope + verifyMatchParticipant` | `FR-11.2` | `PROPOSED` | `CHG-064` |
| `PERM-DSP-02` | Row 9, 11 | disputes | `review\|resolve\|reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-15.3` | `PENDING BUSINESS DECISION` | `CHG-064` |
| `PERM-PLC-01` | Row 10 | placements / certificates / export | `create\|issue\|revoke\|export` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-08.3, 08.4, 12.2, 15.4` | `PROPOSED` | `CHG-065` |
| `PERM-CRT-01` | Row 10 *(แก้ RBA-03)* | certificates | `download_team` | Own `team_id` | ✗ | ✗ | ✓ | ✓ | ✗ | `L1 + L2 + L3(['event_admin','team_manager']) + checkTeamScope` | `FR-08.4` | `PROPOSED` | `CHG-065` |
| `PERM-CRT-02` | Row 10 *(แก้ RBA-07)* | certificates | `verify_public\|download_self` | Valid `verify_code` (+ PDPA rule) | ✓ *(DEC)* | ✓ | ✓ | ✓ | ✓ | `L2 + rateLimit + verifyCodeGuard(DEC-BIZ-014)` | `FR-08.4, FR-15.4` | `PENDING BUSINESS DECISION` | `CHG-065` |
| `PERM-PLT-01` | Row 10 | platform_reports | `read\|export` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | `L1 + requireSuperAdmin` | `FR-16.1` | `PROPOSED` | `CHG-065` |
| `PERM-ACC-01` | Row 11 *(แก้ RBA-04)* | self_account | `change_password\|logout_all` | `target_user_id == req.user.id` | ✗ | ✓ | ✓ | ✓ | ✓ | `L1 + requireSelf` | `FR-12.1, FR-13.2` | `PROPOSED` | `CHG-066` |
| `PERM-ACC-02` | Row 11 *(แก้ RBA-08)* | event_memberships / scorekeeper_assignments | `create\|update\|deactivate` | Own `event_id` (ห้ามแก้ Global Credential ข้ามงาน) | ✗ | ✗ | ✗ | ✓ | ✓ | `L1 + L2 + L3(['event_admin']) + enforceTenantMembershipBoundary` | `FR-13.1, FR-13.3` | `PENDING BUSINESS DECISION` | `CHG-067` |
| `PERM-ACC-03` | Row 11 | event_admin_accounts / global_users | `create\|suspend_global` | Platform | ✗ | ✗ | ✗ | ✗ | ✓ | `L1 + requireSuperAdmin` | `FR-13.1` | `PROPOSED` | `CHG-067` |
| `PERM-AUD-01` | Row 11 | audit_logs | `read_event\|read_platform` | Own `event_id` (Admin) / All (Super) | ✗ | ✗ | ✗ | ✓ (งานตน) | ✓ (ทั้งหมด) | `L1 + L2 + L3(['event_admin'])` หรือ `requireSuperAdmin` | `FR-11.1` | `PROPOSED` | `CHG-068` |

## 4. Updated 4.5-Layer Middleware Architecture (Preserved L1–L4 + Proposed Enhancements)

| Layer | Middleware | Specification (Updated Working Copy) | Status | Change Ref |
|---|---|---|---|---|
| **Layer 1** | `authenticateJWT` + `requireActiveUser` | ตรวจ JWT Access Token (15–30 นาที) + ตรวจ `users.is_active = true` (`RBA-09`) + ตรวจ Refresh Token (`revoked_at` & rotation `DEC-SEC-003`) | `PENDING TECHNICAL DECISION` | `CHG-069` |
| **Layer 2** | `resolveEventFromSlug` + `checkEventLifecycle` | แปลง `:slug` → `resolved_event_id` + บังคับ Access Matrix ตาม `events.status` × `is_public` (`RBA-15`, `DEC-BIZ-010`) | `PENDING BUSINESS DECISION` | `CHG-069` |
| **Layer 3** | `authorizeEventRole` | ตรวจ `event_memberships(user_id, event_id, role, is_active=true)` โดยไม่ให้ Super Admin bypass เขียนผลแข่งโดยไม่มี Break-glass (`RBA-06`, `DEC-SEC-002`) | `PENDING BUSINESS DECISION` | `CHG-069` |
| **Layer 4** | `checkSportScope` / `checkTeamScope` | ตรวจ `scorekeeper_assignments` / `event_memberships.team_id` และสิทธิ์ในแมตช์ที่ร้องขอ | `CONFIRMED` *(Scope granularity pending `DEC-BIZ-010`)* | `CHG-069` |
| **Layer 4.5** *(NEW)* | `verifyObjectTenant` (Repository Guard) | บังคับ `WHERE event_id = :resolved_event_id` อัตโนมัติใน Repository + Composite Tenant FK/RLS ระดับ DB (`XDA-06`, `DBA-03`, `DEC-SEC-006`) | `PENDING TECHNICAL DECISION` | `CHG-070` |
