# 06 — Critical Decision Approval Template (BLANK — For Actual Decision Owners)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **คำแนะนำการใช้งาน:** เอกสารนี้สำหรับ **ผู้มีอำนาจตัดสินใจตัวจริง (Actual Decision Owners)** กรอกเพื่ออนุมัติ Critical Decisions ทั้ง 4 รายการ · **ช่องอนุมัติทั้งหมดถูกเว้นว่างไว้โดยเจตนาตามกฎ Phase 5.1 (ห้าม AI กรอกแทน)**
> **เมื่อกรอกและลงนามเสร็จ:** นำผลการอนุมัติและหลักฐานไปอัปเดตใน `remediation/03_Decision_Register/05_Decision_Log.md` และ `remediation/04_Updated_Specification/CHANGELOG.md` ก่อนทำ Re-Audit

---

## Approval Record 1 — `DEC-DB-001`: Multi-Tenant Database Isolation (`DBA-03`)

- **Reference Review Document:** `01_DEC-DB-001_Tenant_Isolation.md`
- **Available Options:**
  - [ ] Option A: Add `event_id NOT NULL` to 7 child tables + Composite Tenant FKs + PostgreSQL RLS *(Proposed)*
  - [ ] Option B: Keep Normalized Schema + Amend `RULE-01` + Join-Based RLS & Triggers
  - [ ] Option C: Hybrid (`event_id` + Composite Tenant FKs + App Repository Guard, no RLS in Phase 1)
  - [ ] Other (specify in Rationale below)
- **Selected Option:** ``
- **Decision Rationale:** ``
- **Conditions / Caveats (if any):** ``
- **Decision Owner Name & Title:** ``
- **Approval Date:** ``
- **Approval Evidence (Meeting Minutes / Signed Doc / Ticket / Email Ref):** ``
- **Signature / Confirmation:** ``

---

## Approval Record 2 — `DEC-SEC-001`: Event Admin Account & Permission Boundary (`RBA-08`)

- **Reference Review Document:** `02_DEC-SEC-001_Event_Admin_Permissions.md`
- **Available Options:**
  - [ ] Option A: Global `users` Table + Strict Tenant `event_memberships` Boundary + Self-Activation *(Proposed)*
  - [ ] Option B: Strictly Tenant-Scoped `users` Table (1 Event = 1 Isolated Account)
  - [ ] Option C: Centralized Provisioning Only (Super Admin Creates All Accounts)
  - [ ] Other (specify in Rationale below)
- **Selected Option:** ``
- **Decision Rationale:** ``
- **Conditions / Caveats (if any):** ``
- **Decision Owner Name & Title:** ``
- **Approval Date:** ``
- **Approval Evidence (Meeting Minutes / Signed Doc / Ticket / Email Ref):** ``
- **Signature / Confirmation:** ``

---

## Approval Record 3 — `DEC-BIZ-007`: Result Approval Workflow & Provisional Display (`BRA-02`)

- **Reference Review Document:** `04_DEC-BIZ-007_Result_Approval.md`
- **Available Options:**
  - [ ] Option A: 6-State Result Lifecycle (`pending → live_provisional → submitted → verified → official` + `disputed`) with Separated Consumers
  - [ ] Option B: Fast-Track Auto-Verify (Scorekeeper Submit Immediately Marks Official & Advances Bracket)
  - [ ] Option C: 6-State Lifecycle with Configurable Per-Event Toggle (`require_admin_verification`) *(Proposed)*
  - [ ] Other (specify in Rationale below)
- **Selected Option:** ``
- **Decision Rationale:** ``
- **Conditions / Caveats (if any):** ``
- **Decision Owner Name & Title:** ``
- **Approval Date:** ``
- **Approval Evidence (Meeting Minutes / Signed Doc / Ticket / Email Ref):** ``
- **Signature / Confirmation:** ``

---

## Approval Record 4 — `DEC-BIZ-009`: Unlock Cascade Policy (`BRA-02`)

- **Reference Review Document:** `03_DEC-BIZ-009_Unlock_Cascade.md`
- **Available Options:**
  - [ ] Option A: Two-Tier Controlled Cascade Reset + Certificate Revocation in ACID Transaction *(Proposed)*
  - [ ] Option B: Strict Winner Freeze (Score-Only Edit Allowed After Downstream Match Starts)
  - [ ] Option C: Manual Override With Warning Only (No Automated Cascade)
  - [ ] Other (specify in Rationale below)
- **Selected Option:** ``
- **Decision Rationale:** ``
- **Conditions / Caveats (if any):** ``
- **Decision Owner Name & Title:** ``
- **Approval Date:** ``
- **Approval Evidence (Meeting Minutes / Signed Doc / Ticket / Email Ref):** ``
- **Signature / Confirmation:** ``
