# 05 — Critical Decision Summary (Phase 5.1)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5.1 — Critical Decision Review & Status Integrity Audit
> **วันที่จัดทำ:** 2026-12-07
> **สถานะรวมของ 4 Critical Decisions:** **4 / 4 PENDING (0 APPROVED)**

## 1. ตารางสรุปเปรียบเทียบ 4 Critical Decisions

| # | Decision ID | CRITICAL Finding | หัวข้อหลัก | Recommended Option (`PROPOSED`) | Required Decision Owner | Upstream / Cross Dependencies | Status | เอกสารฉบับเต็ม |
|---:|---|---|---|---|---|---|---|---|
| 1 | `DEC-DB-001` | `DBA-03` | Multi-Tenant DB Isolation (7 ตารางลูก) | Option A: `event_id` + Composite FK + RLS *(รอง: Option C)* | DB Architect & Security Architect | `DEC-DB-002` (PK Type), `DEC-TECH-001` (ORM) → ปลดล็อก `DEC-SEC-006` | **PENDING TECHNICAL DECISION** | [`01_DEC-DB-001_Tenant_Isolation.md`](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/01_DEC-DB-001_Tenant_Isolation.md) |
| 2 | `DEC-SEC-001` | `RBA-08` | Event Admin Account & Permission Boundary | Option A: Global `users` + Tenant Membership Boundary *(รอง: Option B)* | Security Architect & Business Owner | `DEC-SEC-003` (`is_active`), `DEC-SEC-004` (Password Reset) | **PENDING BUSINESS DECISION** | [`02_DEC-SEC-001_Event_Admin_Permissions.md`](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/02_DEC-SEC-001_Event_Admin_Permissions.md) |
| 3 | `DEC-BIZ-007` | `BRA-02` | Result Approval Workflow & Provisional Display | Option C (6-State + Per-Event Toggle) หรือ Option A | Business Owner / Sports Director | `DEC-BIZ-006` (5 Match States) → **Prerequisite ของ `DEC-BIZ-009`** | **PENDING BUSINESS DECISION** | [`04_DEC-BIZ-007_Result_Approval.md`](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/04_DEC-BIZ-007_Result_Approval.md) |
| 4 | `DEC-BIZ-009` | `BRA-02` | Unlock Cascade Policy หลังรอบถัดไปเริ่ม/จบ | Option A: Controlled Cascade Reset + Revoke Certificate (ACID) | Business Owner / Sports Director | ขึ้นกับ `DEC-BIZ-007`, `DEC-BIZ-011` (Dispute Freeze) | **PENDING BUSINESS DECISION** | [`03_DEC-BIZ-009_Unlock_Cascade.md`](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/03_DEC-BIZ-009_Unlock_Cascade.md) |

## 2. ลำดับการตัดสินใจที่แนะนำ (Decision Sequencing)

```text
Step 1 (Parallel Foundation Decisions):
  ├── DEC-DB-001 (Tenant DB Isolation)  [+ DEC-DB-002 PK Type]
  ├── DEC-SEC-001 (Event Admin Boundary)
  └── DEC-BIZ-007 (Result Approval Workflow) [+ DEC-BIZ-006 Match 5 States]
                │
                ▼
Step 2 (Dependent Critical Decision):
  └── DEC-BIZ-009 (Unlock Cascade Policy) — ต้องอ้างอิงสถานะผลจาก DEC-BIZ-007
                │
                ▼
Step 3 (Gate Transition):
  └── บันทึกผลอนุมัติพร้อมหลักฐานใน 06_Decision_Approval_Template.md & 05_Decision_Log.md
      → อัปเดต Working Copy → Re-Verify 3 CRITICAL Findings → เลื่อน Gate สู่ READY FOR SRS DRAFT WITH OPEN ITEMS
```

## 3. กฎการอนุมัติ (Strict Approval Governance)

1. AI **ห้าม** เลือกตัวเลือก กรอกชื่อผู้อนุมัติ วันที่อนุมัติ หรือเปลี่ยนสถานะเป็น `APPROVED` แทนผู้มีอำนาจจริง
2. การอนุมัติต้องมีหลักฐานตรวจสอบได้ (เช่น บันทึกการประชุมที่ลงนาม, อีเมล/ข้อความยืนยันจาก Decision Owner, หรือแบบฟอร์ม `06_Decision_Approval_Template.md` ที่กรอกครบโดยผู้มีอำนาจ)
3. การอนุมัติเฉพาะ 4 Critical Decisions จะปลดล็อกสู่ **`READY FOR SRS DRAFT WITH OPEN ITEMS`** เท่านั้น — การเข้าสู่ **`READY FOR SRS BASELINE`** ยังต้องอนุมัติ Decision Items ที่เหลืออีก 32 รายการใน `remediation/03_Decision_Register/`
