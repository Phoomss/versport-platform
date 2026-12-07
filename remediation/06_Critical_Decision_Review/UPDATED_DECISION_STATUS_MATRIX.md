# Updated Decision Status Matrix (Post Evidence Verification)

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **วันที่อัปเดต:** 2026-12-07 (17:26 +07:00)
> **สถานะรวมทั้ง Decision Register (36 รายการ):** **`APPROVED = 0` · `PENDING BUSINESS = 23` · `PENDING TECHNICAL = 12` · `NEEDS EVIDENCE = 1`**

---

## 1. Critical Decisions Status Matrix (4 Hard Blockers)

| # | Decision ID | Topic | Related CRITICAL Finding | Previous Status | Evidence Check (§2) | Updated Status | Selected Option | Approver & Date | Evidence Ref | Missing Evidence |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | **`DEC-DB-001`** | Multi-Tenant Database Isolation | `DBA-03` | `PENDING TECHNICAL DECISION` | **FAIL** | **`PENDING TECHNICAL DECISION`** | *(None)* | *(None)* | *(None)* | Selected Option (A/B/C), Approver Name/Role (DB & Security Architect), Date, Rationale, Evidence Ref |
| 2 | **`DEC-SEC-001`** | Event Admin & Shared `users` Boundary | `RBA-08` | `PENDING BUSINESS DECISION` | **FAIL** | **`PENDING BUSINESS DECISION`** | *(None)* | *(None)* | *(None)* | Selected Option (A/B/C), Approver Name/Role (Security Architect & Business Owner), Date, Rationale, Evidence Ref |
| 3 | **`DEC-BIZ-007`** | Result Approval Workflow & Provisional Display | `BRA-02` | `PENDING BUSINESS DECISION` | **FAIL** | **`PENDING BUSINESS DECISION`** | *(None)* | *(None)* | *(None)* | Selected Option (A/B/C), Approver Name/Role (Business Owner / Sports Director), Date, Rationale, Evidence Ref |
| 4 | **`DEC-BIZ-009`** | Unlock Cascade Policy *(After `DEC-BIZ-007`)* | `BRA-02` | `PENDING BUSINESS DECISION` | **FAIL** | **`PENDING BUSINESS DECISION`** | *(None)* | *(None)* | *(None)* | Selected Option (A/B/C), Approver Name/Role (Business Owner / Sports Director), Date, Rationale, Evidence Ref |

---

## 2. Summary of Remaining 32 Non-Critical Decisions (`remediation/03_Decision_Register/`)

| Register File | Scope | Total | APPROVED | PENDING BUSINESS | PENDING TECHNICAL | NEEDS EVIDENCE |
|---|---|---:|---:|---:|---:|---:|
| `01_Business_Decisions.md` *(excl. `DEC-BIZ-007`, `009`)* | กติกาเฉพาะกีฬา, Registration, Scope, PDPA, Phase, SLA, Backup, External Docs (`DEC-BIZ-019`) | 17 | 0 | 16 | 0 | 1 (`DEC-BIZ-019`) |
| `02_Technical_Decisions.md` | Tech Stack, WS vs SSE, Offline/Locking, LINE/Push, JSONB, Monitoring | 6 | 0 | 0 | 6 | 0 |
| `03_Security_Decisions.md` *(excl. `DEC-SEC-001`)* | Break-Glass, `is_active`/Rotation, Security Baseline, Token Entropy, Layer 4.5 | 5 | 0 | 2 | 3 | 0 |
| `04_Database_Decisions.md` *(excl. `DEC-DB-001`)* | PK Type (`UUID v7`), `ON DELETE`, Multi-Inst `student_code`, Denormalization | 4 | 0 | 2 | 2 | 0 |
| **รวม Remaining Decisions** | **32 Decisions** | **32** | **0** | **20** | **11** | **1** |
| **รวมทั้งโครงการ (Critical + Remaining)** | **36 Decisions** | **36** | **0** | **23** | **12** | **1** |

---

## 3. ข้อมูลขั้นต่ำที่ต้องส่งมอบเพื่ออนุมัติ 4 Critical Decisions ในรอบถัดไป

เพื่อให้ระบบสามารถตรวจผ่าน §2 และดำเนินการ Update (§3) + Re-Verification (§4) ได้จริง กรุณากรอก [`06_Decision_Approval_Template.md`](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md) หรือส่งข้อมูลต่อไปนี้ครบทุกข้อสำหรับแต่ละ Decision:
1. **Selected Option** ที่ชัดเจน (`Option A` / `Option B` / `Option C` / ระบุเอง)
2. **Approver Name & Approver Role** ที่มีอำนาจตาม Governance ของข้อนั้นๆ
3. **Approval Date** (`YYYY-MM-DD`)
4. **Decision Rationale & Conditions** (เหตุผลและเงื่อนไขประกอบ)
5. **Approval Evidence Reference** (เช่น เลขที่เอกสารลงนาม, อีเมลยืนยัน, บันทึกการประชุม, หรือคำยืนยันที่เป็นทางการพร้อมระบุผู้มีอำนาจจริง)
