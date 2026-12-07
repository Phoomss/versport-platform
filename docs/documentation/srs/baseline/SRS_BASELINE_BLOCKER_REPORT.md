# SRS Baseline Blocker Report (PHASE 4 — Gate Failure Register)

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **วันที่จัดทำ:** 2026-12-07
> **Baseline Gate Status:** **`FAIL — NOT READY FOR SRS BASELINE (SRS REMAINS `v0.1-DRAFT`)`**
> **วัตถุประสงค์:** รวบรวม Blocker ทุกข้อที่ทำให้ GATE 0–6 ไม่ผ่าน พร้อมระบุ **Evidence Required**, **Responsible Owner** และ **Next Action** อย่างชัดเจนก่อนอนุญาตให้เข้าสู่ PHASE 5 (Baseline Preparation)

---

## 1. Tier 1 Hard Blockers — 4 Critical Decisions (GATE 1 & GATE 3)

> **ต้องปิดครบทั้ง 4 รายการก่อนทุกขั้นตอนอื่น** (หากไม่ผ่าน ห้ามประกาศแม้กระทั่ง `SRS Draft with Open Items`)

| Blocker ID | Gate | Decision / Finding | ปัญหาที่เป็น Blocker | Evidence Required เพื่อปิด Blocker | Responsible Owner | Next Action |
|---|---|---|---|---|---|---|
| **BLK-01** | GATE 1, 3, 5 | `DEC-DB-001` / `DBA-03` (**CRITICAL**), `XDA-06`, `RISK-01` | 7 ตารางลูกไม่มี `event_id` ขัด `RULE-01` และขาด Composite Tenant FK ป้องกัน Cross-Tenant IDOR/Corruption | แบบฟอร์ม `06_Decision_Approval_Template.md` (Section 1) ที่ลงนามเลือก Option A/B/C พร้อมหลักฐานอนุมัติจริง + อัปเดต `05_Decision_Log.md` และ DDL Spec | Database Architect & Security Architect | พิจารณา Group 1 ตาม `01_DEC-DB-001_Tenant_Isolation.md` และส่งมอบหลักฐานอนุมัติ |
| **BLK-02** | GATE 1, 3, 5 | `DEC-SEC-001` / `RBA-08` (**CRITICAL**), `FRA-36`, `RISK-02` | Event Admin สร้าง/จัดการบัญชีบนตารางกลาง `users` เสี่ยง Cross-Tenant Account Takeover | แบบฟอร์ม `06_Decision_Approval_Template.md` (Section 2) ที่ลงนามเลือก Option A/B/C พร้อมหลักฐานอนุมัติจริง | Security Architect & Business Owner | พิจารณา Group 1 ตาม `02_DEC-SEC-001_Event_Admin_Permissions.md` และส่งมอบหลักฐานอนุมัติ |
| **BLK-03** | GATE 1, 3, 5 | `DEC-BIZ-007` / `BRA-02` (**CRITICAL**), `FRA-22`, `DBA-02`, `RISK-03/04` | ไม่มี Result Approval State Machine และ Provisional vs Official Consumer Policy | แบบฟอร์ม `06_Decision_Approval_Template.md` (Section 3) ที่ลงนามเลือก Option A/B/C พร้อมหลักฐานอนุมัติจริง | Business Owner / Sports Director | พิจารณา Group 1 ตาม `04_DEC-BIZ-007_Result_Approval.md` (ต้องเสร็จก่อน `BLK-04`) |
| **BLK-04** | GATE 1, 3, 5 | `DEC-BIZ-009` / `BRA-02` (**CRITICAL**), `FRA-26`, `FRA-29`, `DBA-16`, `RISK-03` | ไม่มี Unlock Cascade Policy และ Certificate Revocation เมื่อเปลี่ยนผู้ชนะหลังรอบถัดไปเริ่ม/จบ | แบบฟอร์ม `06_Decision_Approval_Template.md` (Section 4) ที่ลงนามเลือก Option A/B/C พร้อมหลักฐานอนุมัติจริง | Business Owner / Sports Director | พิจารณา Group 2 ตาม `03_DEC-BIZ-009_Unlock_Cascade.md` ทันทีหลัง `BLK-03` |

---

## 2. Tier 2 Blockers — External Evidence & Core Policy Decisions (GATE 0, GATE 2, GATE 4, GATE 5)

| Blocker ID | Gate | Decision / Finding | ประเด็นที่ยังค้าง | Evidence Required | Responsible Owner | Next Action |
|---|---|---|---|---|---|---|
| **BLK-05** | GATE 0, 2, 6 | `DEC-BIZ-019` / `SRC-09`, `SRC-10` (`NEEDS EVIDENCE`) | เอกสารต้นทางภายนอก `A-F01..A-F08`, `B-F01..B-F10`, `A-D02/04/07`, `C06`, `B-Scope` ไม่อยู่ใน Workspace และ `B-F09` ซ้ำกัน | นำเข้าไฟล์เอกสารต้นทางตัวจริงเข้า Repository **หรือ** หนังสือ/บันทึกอนุมัติ Waiver ประกาศให้ Remediated Spec เป็น New Source of Truth | Project Manager / Business Owner | ส่งมอบไฟล์เอกสารต้นทางหรือลงนาม Waiver ใน `05_Decision_Log.md` |
| **BLK-06** | GATE 2, 3, 4, 5 | `DEC-BIZ-001` – `DEC-BIZ-006`, `008`, `010`, `011` (9 Sports Business Decisions) | กีฬาบุคคล/`ranking`, `score_type`, แต้ม/Tie-breaker, Walkover/DQ/KO Draw/Seeding/Medal Tally, Registration Window/Eligibility/Multi-role, 5 สถานะแมตช์, Maker-Checker, Event Lifecycle/Onboarding, Dispute SLA | บันทึกการอนุมัติจาก Sports Director & Business Owner พร้อมกติกาเฉพาะชนิดกีฬา (ห้ามใช้กติกากลางแทน) | Business Owner / Sports Director | ประชุมรับรองกติกาการแข่งขันและบันทึกใน `01_Business_Decisions.md` & `05_Decision_Log.md` |
| **BLK-07** | GATE 2, 3, 4, 5 | `DEC-BIZ-012` – `DEC-BIZ-018` (7 Scope, PDPA, Phase & SLA Decisions) | 3 Undefined Roles (PR/OBS/ผู้บริหาร), Secondary Scope, PDPA Retention & Public E-Cert Whitelist, Phase 1→3 Re-Alignment + MoSCoW Priority, Peak Capacity/Workload, Availability SLA & Backup RPO/RTO, Usability/WCAG/Compatibility/Localization | อนุมัติลายลักษณ์อักษรจาก Business Owner / DPO / Product Owner พร้อมค่าตัวเลข SLA/Retention ที่ยืนยันจริง | Business Owner / DPO / Product Owner / Infra Lead | กรอกค่าเป้าหมายจริงแทน `TBD` และลงนามอนุมัติใน `05_Decision_Log.md` |
| **BLK-08** | GATE 2, 3, 5 | `DEC-SEC-002` – `DEC-SEC-006` (5 Security Decisions) | Super Admin Break-Glass (`RBA-06`), `is_active` & Refresh Rotation (`RBA-09`), OWASP Security Baseline/MFA/Lockout (`RBA-17`), Public Token Entropy (`RBA-18`), Layer 4.5 Object Tenant Guard (`XDA-06`) | Security Architecture Sign-off จาก Security Architect & Business Owner | Security Architect & Business Owner | ลงนามอนุมัติใน `03_Security_Decisions.md` & `05_Decision_Log.md` |
| **BLK-09** | GATE 2, 3, 5 | `DEC-TECH-001` – `DEC-TECH-006` (6 Technical Decisions) | Backend Stack/Argon2id (`SRC-08`), WebSocket vs SSE (`FRA-24`), Offline Conflict & Optimistic Locking (`DBA-09`/`BRA-16`), LINE Messaging API & Web Push (`SRC-07`/`DBA-15`), JSONB Schema Versioning (`DBA-20`), Monitoring & Maintainability (`NFRA-02`) | Architecture Decision Records (ADRs) ที่ลงนามโดย Solution/Backend Architect | Solution Architect / Backend Architect / DevOps Lead | ลงนาม ADR ทั้ง 6 ข้อใน `02_Technical_Decisions.md` & `05_Decision_Log.md` |
| **BLK-10** | GATE 2, 3, 5 | `DEC-DB-002` – `DEC-DB-005` (4 Database Decisions) | ชนิด PK (`UUID v7` vs `BIGSERIAL`), `ON DELETE` & Soft Delete (`DBA-05`), Multi-Institution `student_code` Unique (`DBA-14`), Denormalization/`institutions` (`DBA-19`) | DB Architecture Sign-off จาก Database Architect & Business Owner | Database Architect & Business Owner | ลงนามอนุมัติใน `04_Database_Decisions.md` & `05_Decision_Log.md` |

---

## 3. Tier 3 Blockers — Remaining Finding Closure, Residual Gaps & Sign-Offs (GATE 3, GATE 4, GATE 6)

| Blocker ID | Gate | Items Affected | รายละเอียด | Evidence Required | Responsible Owner | Next Action |
|---|---|---|---|---|---|---|
| **BLK-11** | GATE 3 | **38 HIGH Open Findings** + **41 MEDIUM Open** + **14 LOW Open** (รวมใน 97 OPEN) | ทุกข้อผูกตรงกับ `BLK-01..BLK-10` — หลังอนุมัติ Decisions ต้องอัปเดต Working Copy + SRS และทำ Independent Re-Verification ให้เปลี่ยนสถานะจาก `OPEN` → `VERIFIED` (หรือ `DEFERRED` พร้อม Risk Acceptance) | Re-Audit Verification Evidence ใน `remediation/05_Re_Audit/` หลังอัปเดต SRS | BA Lead / QA Lead / Domain Architects | อัปเดตเอกสารหลังได้รับ Decision Approvals และรัน Re-Audit รอบอนุมัติ |
| **BLK-12** | GATE 2, 3 | **`NFRA-09` (`NFR-07` Residual LOW Gap)** | เกณฑ์ `<= 15 นาที` ยืนยันแล้ว แต่ Baseline Hardware/Network Environment Spec ยังเป็น `TBD` | บันทึกกำหนด Baseline Environment Spec (CPU/RAM/Network/Pre-pulled vs Cold Pull) จาก DevOps Lead | DevOps Lead / Technical Lead | กำหนด Baseline Spec สำหรับ `T08` เพื่อปิด `NFRA-09` |
| **BLK-13** | GATE 3, 4 | **23 `RESOLVED` Findings ที่ยังไม่ `VERIFIED`** (`RBA-01..04`, `RBA-19`, `FRA-02/04/06`, `DBA-01/06/08/11/13/17/18/22/23/26/28/29`, `BRA-01`, `XDA-03/05`) | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยังมี `Approval Status = PENDING APPROVAL` | Stakeholder Sign-off รับรอง 108 `CHG-*` และ ID Change Log + Independent Verification | Product Owner / Technical Lead / QA Lead | ทบทวนและลงนามรับรอง Working Copy + ID Change Log |
| **BLK-14** | GATE 4, 6 | **20 Residual Risks (`Owner = TBD`)** | ยังไม่มีการแต่งตั้ง Risk Owner และ Risk Acceptance Sign-off สำหรับความเสี่ยงที่เหลือ (โดยเฉพาะ 4 CRITICAL Risks: `RISK-01`, `RISK-03`, `RISK-04`, `RISK-14`) | Risk Register ที่มีชื่อ Risk Owner จริงและ Risk Acceptance Approval สำหรับความเสี่ยงที่ยอมรับได้ | Project Manager / Business Owner | แต่งตั้ง Risk Owner ตัวจริงและอนุมัติ Mitigation/Acceptance |

---

## 4. ลำดับขั้นตอนปลดล็อกเพื่อเข้าสู่ PHASE 5 (Unblocking Playbook)

1. **Step 1 — ปิด Tier 1 (`BLK-01`..`BLK-04`):** Decision Owners กรอกและลงนาม [`remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md`](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md) ตามลำดับ Group 1 (`DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007`) → Group 2 (`DEC-BIZ-009`) พร้อมแนบหลักฐานการอนุมัติจริง
2. **Step 2 — ปิด Tier 2 (`BLK-05`..`BLK-10`):** เจ้าของระบบ, Sports Director, DPO และ Architects ลงนามอนุมัติ Decisions ที่เหลืออีก 32 รายการ (หรือระบุ `DEFERRED` พร้อมขอบเขตและการยอมรับความเสี่ยงสำหรับรายการ Phase 3/Future) และปิด `DEC-BIZ-019` (ส่งมอบเอกสารต้นทางหรืออนุมัติ Waiver)
3. **Step 3 — Reconcile & Re-Verify (`BLK-11`..`BLK-14`):** อัปเดต `05_Decision_Log.md`, `04_Updated_Specification/`, `CHANGELOG.md` และ `documentation/srs/` ให้สอดคล้องกับ Approved Decisions, กำหนด `NFRA-09` Baseline Env, แต่งตั้ง Risk Owners และรัน Re-Audit รอบใหม่จน GATE 0–6 ผ่านครบ
4. **Step 4 — ขอคำสั่งอนุมัติเข้าสู่ PHASE 5–7:** เมื่อทุก Mandatory Gate ผ่านแล้วจึงดำเนินการจัดทำ `SRS v1.0.0` (Approved Baseline) ใน `documentation/srs/baseline/` พร้อม Approval Record และ Checksums
