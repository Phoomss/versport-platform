# 07 — SRS Readiness Impact Analysis of Unresolved Critical Decisions (Phase 5.1)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5.1 — Critical Decision Review & Status Integrity Audit
> **วันที่จัดทำ:** 2026-12-07
> **วัตถุประสงค์:** วิเคราะห์ผลกระทบของ Critical Decisions ทั้ง 4 รายการที่ยังไม่ได้รับอนุมัติ (`DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-009`, `DEC-BIZ-007`) ต่อองค์ประกอบทางวิศวกรรมครบทั้ง **9 ด้าน**

---

## 1. Cross-Domain Impact Matrix (4 Critical Decisions × 9 Engineering Domains)

| Engineering Domain (9 ด้าน) | `DEC-DB-001` (Tenant DB Isolation) | `DEC-SEC-001` (Event Admin Boundary) | `DEC-BIZ-007` (Result Approval) | `DEC-BIZ-009` (Unlock Cascade) |
|---|---|---|---|---|
| **1. Functional Requirements** | กระทบ `FR-12.1` (Tenant Scope Enforcement) และทุก FR ระดับงานที่อ่าน/เขียน 7 ตารางลูก | กระทบ `FR-12.1`, `FR-13.1` (Account/Membership CRUD), `FR-13.2` (Password Reset) — หากเลือก Option B ต้องแก้ Login Flow ให้ผูก `:slug` | กระทบ `FR-06.2`, `FR-07.1`, `FR-07.2`, `FR-08.1`, `FR-08.3`, `FR-08.4`, `FR-10.1`, `FR-15.1` (ตัวกระตุ้นแสดงผล/เลื่อนสาย/แจ้งเตือน) | กระทบ `FR-08.1c` (Unlock), `FR-08.3` (Medal Recalc), `FR-08.4` & `FR-15.4` (Certificate Revocation), `FR-11.1` (Audit Reason) |
| **2. Non-Functional Requirements** | กระทบ `NFR-03` (Tenant Isolation 100%) และ `NFR-02` (Option B Join-RLS อาจเพิ่ม DB Latency เกิน 500ms) | กระทบ `NFR-03` (Least Privilege & Privilege Escalation Prevention) และ `NFR-10` (PDPA การค้นหาบัญชีห้ามรั่ว PII) | กระทบ `NFR-02` (Live Score ≤ 1s ต้องไม่ถูกบล็อกโดยขั้นตอน Verify) และ `NFR-04` (ACID Transaction) | กระทบ `NFR-04` (ACID Transaction ครอบคลุม Cascade Reset + Cache Invalidation) |
| **3. RBAC** | กระทบ Layer 4.5 `verifyObjectTenant` (`DEC-SEC-006`) และ DB Role ที่ใช้รัน Platform Query ของ Super Admin (`ROLE-05`) | กระทบตรงต่อ `PERM-ACC-02`, `PERM-ACC-03`, `ROLE-04` (Event Admin) vs `ROLE-05` (Super Admin) และ `L1` (`requireActiveUser`) | กระทบการแยกสิทธิ์ `PERM-MAT-02` (`ROLE-02` Submit) vs `PERM-MAT-03` (`ROLE-04` Verify/Certify) และ `DEC-BIZ-008` (Maker-Checker) | กระทบ `PERM-MAT-03` (Admin-only Unlock) และ `PERM-PLC-01` (Revoke E-Cert) — ยืนยันว่า Scorekeeper ไม่มีสิทธิ์ปลดล็อก |
| **4. Database** | **กระทบสูงสุด:** เปลี่ยนโครงสร้าง 7 ตารางลูก (`event_id NOT NULL` + `UNIQUE(id,event_id)` + Composite FKs + RLS) หรือแก้ `RULE-01` + Triggers | Option A เพิ่ม `event_memberships.is_active` + Activation Token; Option B เปลี่ยน `users` ให้เพิ่ม `event_id` และปรับ `UNIQUE(event_id, username)` | กำหนด CHECK/Enum ของ `matches.result_status` และเงื่อนไข NOT NULL ของ `reported_by`/`verified_by` | กำหนด `matches.is_unlocked/unlocked_by/unlocked_at`, `audit_logs.reason`, `certificates.status/revoked_at/revoked_reason` และ Partial UNIQUE |
| **5. Business Rules** | กำหนดความหมายและข้อยกเว้นของ `RULE-01` (Tenant Isolation) อย่างเป็นทางการ | กำหนดกฎความเป็นเจ้าของบัญชีผู้ใช้ข้ามสถาบัน (Global Identity vs Event-Specific Account) | กำหนด `BR-007` (Result State Machine & Provisional vs Official Consumer Matrix) | กำหนด `RULE-03` (Bracket Lock) และ `BR-007` (Two-Tier Cascade Reset vs Strict Winner Freeze) |
| **6. API Design** | กำหนดมาตรฐาน Middleware Inject Tenant Context, Error Code (`404` vs `403` กัน Enumeration) และ Query Pattern ของทุก Route ภายใต้ `/api/v1/e/:slug/*` | เปลี่ยน Endpoint `/memberships` (Invite/Deactivate) vs `/users` (Create/Reset) และ Payload ของ `/auth/login` (ถ้า Option B ต้องรับ `event_slug`) | แยก Endpoint `/matches/:id/score` (live), `/submit`, `/verify`, `/certify` และฟิลด์ `is_provisional` ใน WebSocket/SSE Payload | เพิ่ม Endpoint `/matches/:id/unlock/preview` (Impact Preview) และ `/matches/:id/unlock/confirm` (บังคับ `reason` + Idempotency) |
| **7. Acceptance Criteria** | AC ของ `FR-12.1` และ `NFR-03` ต้องระบุการปฏิเสธ Cross-Tenant Object ID และ DB FK Rejection | AC ของ `FR-13.1` ต้องระบุเงื่อนไขห้าม Event Admin แก้ไขบัญชีที่มี Membership งานอื่น | AC ของ `FR-06.2`, `07.1`, `08.1`, `08.4`, `15.1` เปลี่ยนตามจำนวนสถานะและ Trigger ที่เลือก | AC ของ `FR-08.1c`, `08.4`, `15.4` เปลี่ยนสิ้นเชิงระหว่าง Option A (Cascade Reset + Revoke) กับ Option B (Block Winner Change) |
| **8. Test Cases** | กระทบ `T06` (Cross-Tenant Object IDOR Suite + DB Constraint Violation Test) และ `T30` (Query Plan/Load Test) | กระทบ `T06` (Cross-Tenant Account Escalation Negative Test + Suspended Membership Test) | กระทบ `T04`, `T05a`, `T05b`, `T07`, `T20`, `T25` (Verify Gate, Provisional Badge, Notification Trigger) | กระทบ `T07` (Unlock Cascade ACID Test + Rollback Test) และ `T05b` (Revoked QR Verify Test) |
| **9. SRS Baseline** | **HARD BLOCKER:** ไม่สามารถ Freeze Data Architecture & Security Requirements ใน SRS Baseline ได้ | **HARD BLOCKER:** ไม่สามารถ Freeze User Management, Auth & RBAC Section ใน SRS Baseline ได้ | **HARD BLOCKER:** ไม่สามารถ Freeze Core Scoring, Live Score & Bracket Workflow ใน SRS Baseline ได้ | **HARD BLOCKER:** ไม่สามารถ Freeze Result Integrity, Dispute & Certificate Section ใน SRS Baseline ได้ |

## 2. สรุปผลกระทบต่อแผนการจัดทำ SRS (SRS Readiness Impact Summary)

1. **ขอบเขตที่ถูกบล็อกโดยตรงจาก 4 Critical Decisions:**
   - **FR ที่ได้รับผลกระทบโดยตรง:** 17 จาก 43 FRs (`FR-06.2`, `07.1`, `07.2`, `08.1`, `08.3`, `08.4`, `10.1`, `11.1`, `12.1`, `12.2`, `13.1`, `13.2`, `13.3`, `15.1`, `15.3`, `15.4` และทุก Tenant-scoped FR)
   - **Database Entities ที่ได้รับผลกระทบโดยตรง:** 13 จาก 25 ตาราง (`users`, `event_memberships`, `divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `certificates`, `scorekeeper_assignments`, `audit_logs`, `disputes`, `idempotency_keys`)
   - **Security & Integrity Risks ที่ยังคงค้างในระดับ CRITICAL/HIGH:** `RISK-01` (Score 20), `RISK-03` (Score 20), `RISK-04` (Score 20), `RISK-02` (Score 15)
2. **ผลต่อ SRS Gate Decision:**
   - ขณะนี้ยังคงสถานะ **`NOT READY FOR SRS`** (ห้ามเข้าสู่ SRS Baseline)
   - **หลังอนุมัติครบ 4 Critical Decisions พร้อมหลักฐานจริง:** ปิดบล็อกเกอร์ CRITICAL ทั้ง 3 ข้อ (`DBA-03`, `RBA-08`, `BRA-02`) → สามารถเลื่อนสถานะเป็น **`READY FOR SRS DRAFT WITH OPEN ITEMS`** เพื่อเริ่มร่าง SRS ส่วนสถาปัตยกรรมหลักได้ทันที โดยคงป้าย `[OPEN DEC-*]` ไว้เฉพาะอีก 32 Non-Critical Decisions
   - **หลังอนุมัติครบทั้ง 36 Decisions (+ ปิด `DEC-BIZ-019`):** จึงจะสามารถอนุมัติ **`READY FOR SRS BASELINE`** ได้
