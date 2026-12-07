# 06 — Critical Decision Approval Template (BLANK — Formal Decision Owner Sign-Off)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **แพ็กเกจส่งมอบ:** Critical Decision Approval Handover Package (`remediation/06_Critical_Decision_Review/`)
> **วันที่จัดเตรียมแบบฟอร์ม:** 2026-12-07
> **สถานะปัจจุบันของแบบฟอร์ม:** **BLANK — PENDING ACTUAL DECISION OWNER APPROVAL (0 / 4 APPROVED)**

---

## คำชี้แจงและกฎความถูกต้องของการอนุมัติ (Approval Integrity Rules)

1. **ผู้มีสิทธิ์กรอกแบบฟอร์ม:** เฉพาะผู้มีอำนาจตัดสินใจตัวจริง (Actual Decision Owners) ตามบทบาทที่ระบุไว้ในแต่ละหัวข้อเท่านั้น **ห้าม AI กรอกชื่อผู้อนุมัติ บทบาท วันที่ ตัวเลือก หรือผลการอนุมัติแทน**
2. **ลำดับการพิจารณาที่แนะนำ (Recommended Review Sequence):**
   - **กลุ่มที่ 1 (พิจารณาควบคู่กันได้):** `DEC-DB-001` → `DEC-SEC-001` → `DEC-BIZ-007`
   - **กลุ่มที่ 2 (พิจารณาหลัง `DEC-BIZ-007` มีข้อสรุป):** `DEC-BIZ-009` *(อ้างอิงหลักฐานความพึ่งพาใน `03_DEC-BIZ-009_Unlock_Cascade.md` §7 และ `04_DEC-BIZ-007_Result_Approval.md` §7)*
3. **การใช้สถานะการอนุมัติ (`Approval Status`) — ระบุได้ 4 ค่าเท่านั้น:**
   - `Approved` — บันทึกเฉพาะเมื่อมีหลักฐานการอนุมัติจริงพร้อมระบุ `Selected Option` และ `Approval Evidence / Reference`
   - `Rejected` — บันทึกเหตุผลการปฏิเสธและแนวทางที่ต้องการแทนใน `Decision Rationale`
   - `Deferred` — คงสถานะ Readiness Blocker ไว้และระบุแผนงาน/กำหนดวันพิจารณารอบถัดไปใน `Conditions or Limitations`
   - `Pending` — คงสถานะรอพิจารณา (ไม่ถือว่าผ่านเกณฑ์)
4. **หลักฐานการอนุมัติที่ยอมรับได้ (`Approval Evidence / Reference`):** อีเมลยืนยันจากเจ้าของสิทธิ์, เอกสารลงนาม, บันทึกการประชุมที่มีการรับรอง (Approved Meeting Minutes), หรือ Ticket/บันทึกการอนุมัติที่ระบุตัวตนและอำนาจของผู้ลงนามได้อย่างชัดเจน

---

## Group 1 — Approval Section 1: `DEC-DB-001`

- **Decision ID:** `DEC-DB-001` *(Related Findings: `DBA-03` [CRITICAL], `XDA-06`, `DBA-04`, `DBA-18`, `DBA-29`, `XDA-07`, `RISK-01`)*
- **Decision Title:** Multi-Tenant Database Isolation Strategy (`RULE-01` & 7 Child Tables)
- **Decision Owner Role:** Database Architect & Security Architect *(Consulted: Backend Architect / Solution Architect)*
- **Decision Context:** `RULE-01` บังคับให้ทุก Query ระดับงานกรองด้วย `WHERE event_id = :resolved_event_id` แต่ใน Schema ต้นฉบับมี 7 ตารางลูกระดับ Tenant (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`) ที่ไม่มีคอลัมน์ `event_id` และทุก FK เป็น Single-column FK จึงไม่ป้องกัน Cross-Tenant FK Corruption หรือ Object-Level IDOR ในระดับ Database Engine *(รายละเอียดใน `01_DEC-DB-001_Tenant_Isolation.md` และ `03_Decision_Register/04_Database_Decisions.md`)*
- **Available Options:**
  - [ ] **Option A** *(Proposed — Recommended)*: เพิ่ม `event_id NOT NULL` ใน 7 ตารางลูก + `UNIQUE(id, event_id)` ในตารางแม่ + เปลี่ยน Intra-Tenant FKs เป็น Composite FK `(ref_id, event_id)` + เปิด PostgreSQL RLS (พร้อมระบุข้อยกเว้น Platform Tables ใน `RULE-01`)
  - [ ] **Option B**: คง Schema เดิม (ไม่เพิ่ม `event_id` ใน 7 ตารางลูก) + แก้ไขข้อความ `RULE-01` + ใช้ Join-Based RLS Policies และ DB Triggers ตรวจ Cross-Tenant FK
  - [ ] **Option C** *(Added in Phase 5.1 Review)*: Hybrid — เพิ่ม `event_id` + Composite Tenant FK ในระดับ DB และคุม Read Isolation ผ่าน ORM Repository Middleware (ยังไม่เปิด PostgreSQL RLS ใน Phase 1)
  - [ ] **Other:** *(ระบุรายละเอียดในช่อง Decision Rationale ด้านล่าง)*
- **Selected Option:**
- **Decision Rationale:**
- **Conditions or Limitations:**
- **Approver Name:**
- **Approver Role:**
- **Approval Date:**
- **Approval Evidence / Reference:**
- **Approval Status:** *(Allowed values: `Approved` | `Rejected` | `Deferred` | `Pending` — leave blank until recorded)*

---

## Group 1 — Approval Section 2: `DEC-SEC-001`

- **Decision ID:** `DEC-SEC-001` *(Related Findings: `RBA-08` [CRITICAL], `FRA-36`, `RBA-01`, `RBA-09`, `RBA-11`, `XDA-04`, `RISK-02`)*
- **Decision Title:** Event Admin Account Provisioning & Cross-Tenant Credential Boundary
- **Decision Owner Role:** Security Architect & Business Owner (Product Owner) *(Consulted: Backend Architect)*
- **Decision Context:** ตาราง `users` เป็นบัญชีผู้ใช้กลางที่ใช้สิทธิ์ข้ามหลายงานได้ (`Database!F5`) ขณะที่ `RBAC!E11` อนุญาตให้ Event Admin สร้าง/จัดการบัญชี Scorekeeper และ Team Manager โดยไม่มีข้อห้ามแก้ไข `password_hash`, `email` หรือ `users.is_active` ของบัญชีที่มี Membership ในงานอื่น ทำให้เสี่ยง Cross-Tenant Account Takeover *(รายละเอียดใน `02_DEC-SEC-001_Event_Admin_Permissions.md` และ `03_Decision_Register/03_Security_Decisions.md`)*
- **Available Options:**
  - [ ] **Option A** *(Proposed — Recommended)*: คงตาราง `users` เป็นบัญชีกลาง + จำกัด Event Admin จัดการได้เฉพาะ `event_memberships` ของงานตนเอง (`event_memberships.is_active`), ใช้ One-Time Activation Link สำหรับผู้ใช้ใหม่, ห้าม Event Admin แก้ Credential/`users.is_active` ของบัญชีที่มี Membership งานอื่นหรือ Super Admin
  - [ ] **Option B**: เปลี่ยนตาราง `users` เป็น Tenant-Scoped (1 งาน = 1 บัญชีแยก, เพิ่ม `event_id` ใน `users` และเปลี่ยน `UNIQUE(event_id, username)` — *กระทบข้อยกเว้น Platform Tables ใน `DEC-DB-001`*)
  - [ ] **Option C** *(Added in Phase 5.1 Review)*: Centralized Provisioning Only — ให้ Super Admin สร้างบัญชีผู้ใช้ทั้งหมดและ Event Admin ทำเพียงมอบหมายกีฬา/ทีม
  - [ ] **Other:** *(ระบุรายละเอียดในช่อง Decision Rationale ด้านล่าง)*
- **Selected Option:**
- **Decision Rationale:**
- **Conditions or Limitations:**
- **Approver Name:**
- **Approver Role:**
- **Approval Date:**
- **Approval Evidence / Reference:**
- **Approval Status:** *(Allowed values: `Approved` | `Rejected` | `Deferred` | `Pending` — leave blank until recorded)*

---

## Group 1 — Approval Section 3: `DEC-BIZ-007`

- **Decision ID:** `DEC-BIZ-007` *(Related Findings: `BRA-02` [CRITICAL], `FRA-22`, `DBA-02`, `FRA-24`, `BRA-17`, `RBA-12`, `RISK-03`, `RISK-04`)*
- **Decision Title:** Result Approval Workflow & Provisional vs Official Consumer Display Policy
- **Decision Owner Role:** Business Owner / Sports Director (เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน) *(Consulted: Product Owner / Backend Architect)*
- **Decision Context:** ตาราง `matches` มีคอลัมน์ `result_status`, `reported_by`, `verified_by` และ `RBAC!E9` ระบุสิทธิ์ 'ยืนยัน' ของ Event Admin แต่ไม่มีการนิยาม State Machine ของ `result_status` และไม่ระบุว่า Live Scoreboard (`FR-07.1`), Auto-Advance (`FR-08.1`), Notification (`FR-10.1`) และ E-Certificate (`FR-08.4`) อ่านผลจากสถานะชั่วคราวหรือผลยืนยันแล้ว *(รายละเอียดใน `04_DEC-BIZ-007_Result_Approval.md` และ `03_Decision_Register/01_Business_Decisions.md`)*
- **Available Options:**
  - [ ] **Option A** *(Proposed in Decision Register)*: ใช้ Result Lifecycle 6 สถานะ (`pending → live_provisional → submitted → verified → official` + `disputed`) ทุกงาน — Live Score/OBS แสดงตั้งแต่ `live_provisional` พร้อมป้าย "ผลไม่เป็นทางการ"; Auto-Advance & Notification ทำงานเมื่อ `verified`/`official`; E-Certificate ออกเมื่อ `official` เท่านั้น
  - [ ] **Option B**: Fast-Track Auto-Verify (`pending → live_provisional → official` + `disputed`) — Scorekeeper กดจบแมตช์แล้วถือเป็น `official` และเลื่อนสายทันที (Event Admin แก้ไขเฉพาะเมื่อมีข้อพิพาทหรือปลดล็อก)
  - [ ] **Option C** *(Proposed — Recommended in Phase 5.1 Review)*: ใช้ State Machine 6 สถานะแบบ Option A พร้อมสวิตช์ตั้งค่าต่อ Event (`require_admin_verification BOOLEAN`) เพื่อรองรับทั้งงานที่ต้องการความเร็ว (กีฬาสี) และงานที่ต้องการความเข้มงวด (กีฬาสัมพันธ์)
  - [ ] **Other:** *(ระบุรายละเอียดในช่อง Decision Rationale ด้านล่าง)*
- **Selected Option:**
- **Decision Rationale:**
- **Conditions or Limitations:**
- **Approver Name:**
- **Approver Role:**
- **Approval Date:**
- **Approval Evidence / Reference:**
- **Approval Status:** *(Allowed values: `Approved` | `Rejected` | `Deferred` | `Pending` — leave blank until recorded)*

---

## Group 2 (Review After `DEC-BIZ-007`) — Approval Section 4: `DEC-BIZ-009`

- **Decision ID:** `DEC-BIZ-009` *(Related Findings: `BRA-02` [CRITICAL], `FRA-26`, `FRA-29`, `DBA-13`, `DBA-16`, `RISK-03`)*
- **Decision Title:** Unlock Cascade Policy When Changing Winner After Downstream Match Started/Completed
- **Decision Owner Role:** Business Owner / Sports Director (เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน) *(Consulted: Backend Architect / Database Architect)*
- **Decision Context:** `FR-08.1` และ `RULE-03` อนุญาตให้ Event Admin ปลดล็อกแก้ผลแมตช์ที่ `next_match_id` เริ่มหรือจบแล้วได้ แต่ไม่มีกฎระบุผลกระทบเมื่อผู้ชนะเปลี่ยนไป (ต่อแมตช์รอบถัดไป, `placements` เหรียญรางวัล และ `certificates` ที่ออกไปแล้ว) เสี่ยงข้อมูลสายแข่งและ QR เกียรติบัตรขัดแย้งกัน — **ขึ้นอยู่กับสถานะผลและเงื่อนไขออกเกียรติบัตรที่ตัดสินใจใน `DEC-BIZ-007`** *(รายละเอียดใน `03_DEC-BIZ-009_Unlock_Cascade.md` และ `03_Decision_Register/01_Business_Decisions.md`)*
- **Available Options:**
  - [ ] **Option A** *(Proposed — Recommended)*: Two-Tier Controlled Cascade Reset + Certificate Revocation ใน ACID Transaction เดียว — (Tier 1: `next_match` ยัง `scheduled` ให้อัปเดตคู่แข่งอัตโนมัติ; Tier 2: `next_match` เริ่ม/จบแล้ว บังคับแสดง Impact Preview + Two-Step Confirm + บันทึก `audit_logs.reason` + Reset แมตช์ปลายทาง + คำนวณ `placements` ใหม่ + เปลี่ยน `certificates` เดิมเป็น `revoked`)
  - [ ] **Option B**: Strict Winner Freeze — หลัง `next_match` เริ่มแข่งแล้ว Event Admin แก้ได้เฉพาะรายละเอียดสกอร์ ห้ามเปลี่ยนผู้ชนะในสาย Bracket
  - [ ] **Option C** *(Added in Phase 5.1 Review — Not Recommended)*: Manual Override With Warning Only — อนุญาตเปลี่ยนผู้ชนะโดยแสดงคำเตือนให้ Event Admin ตามไปแก้แมตช์ปลายทาง/เหรียญ/เกียรติบัตรเอง
  - [ ] **Other:** *(ระบุรายละเอียดในช่อง Decision Rationale ด้านล่าง)*
- **Selected Option:**
- **Decision Rationale:**
- **Conditions or Limitations:**
- **Approver Name:**
- **Approver Role:**
- **Approval Date:**
- **Approval Evidence / Reference:**
- **Approval Status:** *(Allowed values: `Approved` | `Rejected` | `Deferred` | `Pending` — leave blank until recorded)*
