# SRS CHANGELOG & SRS-Level ID Registry

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Directory:** `documentation/srs/`
> **Current Version:** `v0.1-DRAFT` (Controlled Working Draft — **NOT APPROVED BASELINE**)
> **Last Updated:** 2026-12-07

## 1. Document Version History

| Version | Date | Scope of Change | Source Trace | Approval Status | SRS Gate Status |
|---|---|---|---|---|---|
| `v0.1-DRAFT` | 2026-12-07 | สร้างเอกสาร IEEE-Style SRS Working Draft ครบทั้ง 15 ไฟล์ใน `documentation/srs/` จากการสังเคราะห์แหล่งข้อมูล 58 ไฟล์ โดยแยก `CONFIRMED`, `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ชัดเจนทุกข้อ | `remediation/04_Updated_Specification/CHANGELOG.md` (`CHG-001..108`), `03_Decision_Register/` (36 Decisions), `05_Re_Audit/09_Finding_Status_Integrity_Audit.md`, `06_Critical_Decision_Review/` | **DRAFT — NOT APPROVED** | **`NOT READY FOR SRS`** *(Unchanged)* |

## 2. SRS-Specific Requirement ID Registry (Zero Collision with Source IDs per §5)

> **ยืนยันการรักษา Original & Remediation Source IDs:** ไม่มีการเปลี่ยน ลบ หรือสร้างซ้ำรหัส `FR-01.1..16.1`, `NFR-01..14`, `RULE-01..04`, `BR-001..008`, `ROLE-01..05`, `PERM-*`, `T01..T30`, `DEC-*`, `CHG-*`, `GAP-*`, `RISK-*`, หรือ Audit Finding IDs ใดๆ

| SRS ID Range | Count | SRS Document | Purpose | Collision Check |
|---|---:|---|---|---|
| `SRS-IF-UI-01` – `SRS-IF-UI-05` | 5 | `04_External_Interface_Requirements.md` | User Interface Requirements | 0 collision |
| `SRS-IF-SW-01` – `SRS-IF-SW-04` | 4 | `04_External_Interface_Requirements.md` | Software Interface Requirements | 0 collision |
| `SRS-IF-API-01` – `SRS-IF-API-05` | 5 | `04_External_Interface_Requirements.md` | API Interface Requirements | 0 collision |
| `SRS-IF-COM-01` – `SRS-IF-COM-03` | 3 | `04_External_Interface_Requirements.md` | Communication Interface Requirements | 0 collision |
| `SRS-IF-INT-01` – `SRS-IF-INT-04` | 4 | `04_External_Interface_Requirements.md` | External Integration Requirements | 0 collision |
| `SRS-AUTH-01` – `SRS-AUTH-04` | 4 | `06_User_Roles_and_Access_Control.md` | Authentication Requirements | 0 collision |
| `SRS-AUTHZ-01` – `SRS-AUTHZ-05` | 5 | `06_User_Roles_and_Access_Control.md` | Authorization Requirements | 0 collision |
| `SRS-DATA-01` – `SRS-DATA-06` | 6 | `07_Data_Requirements.md` | Data Isolation, Validation, Retention & Migration | 0 collision |
| `SRS-ERR-01` – `SRS-ERR-12` | 12 | `09_Error_Handling_and_Exceptions.md` | Error Handling, Concurrency & Recovery Requirements | 0 collision |
| **Total New SRS-Specific IDs** | **48** | — | — | **0 collision** |
