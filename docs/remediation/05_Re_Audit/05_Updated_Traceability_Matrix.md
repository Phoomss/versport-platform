# 05 — Updated Traceability Matrix Verification

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5 — Remediation Verification & Re-Audit (Re-Audit of 8-Layer Cross-Domain Traceability)
> **วันที่ตรวจสอบซ้ำ:** 2026-12-07
> **Re-Audit Governance:** ประเมินจากหลักฐานจริงเท่านั้น · **ไม่นับข้อเสนอที่ยังไม่ได้รับอนุมัติว่าแก้ไขสำเร็จ** · Excel ต้นฉบับและรายงาน Audit ทั้ง 13 ไฟล์ไม่ถูกแก้ไข

---

## 1. ผลการตรวจสอบ Traceability เทียบ Baseline vs Working Copy

| มิติ Traceability | Initial Audit Baseline | Working Copy (`06_Updated_Cross_Domain_Traceability.md`) | Re-Audit Result |
|---|---|---|---|
| **FR Count & ID Preservation** | 32 FR (`FR-01.1..12.2`) | 32 Original (คงเดิม 100%) + 11 Proposed (`FR-13.1..16.1`) = **43 FRs** | **VERIFIED** (0 ID lost, 0 duplicate) |
| **FR ↔ NFR** | 4 broken/wrong links (`XDA-02`) | ซ่อมครบ 4 จุด (`FR-06.3→NFR-04`, ลบ `NFR-01→T03`, ลบ `NFR-03→T09`, สองทาง `NFR-05↔T09`) | **VERIFIED** |
| **FR ↔ RBAC** | 8 Orphan Permissions + 4 Guard Conflicts (`XDA-04`, `RBA-02..05`) | แมปครบ 43 FRs ↔ 23 `PERM-*` + ปิด 8 Orphan Permissions ด้วย `FR-13.1..16.1` | **RESOLVED** *(Guard `RBA-02..04` VERIFIED; RBAC ใหม่รอ Sign-off)* |
| **FR ↔ Database** | 10 FR ขาด Entity/Column (`XDA-05`), 7 ตารางขาด `event_id` (`DBA-03`) | แมปครบ 43 FRs ↔ 25 Tables (20 Original + 5 Proposed) | **RESOLVED** *(DB Changes รอ `DEC-DB-001..005`)* |
| **FR ↔ Business Rules** | 4 Rules (`RULE-01..04`) ไม่มี BR Catalogue | แมปครบ 4 Rules + 8 Structured Rules (`BR-001..008`) | **PENDING BUSINESS DECISION** *(รอเจ้าของระบบอนุมัติ)* |
| **Requirements ↔ Acceptance Criteria** | 0/32 FR มี AC (`FRA-02`) | 43/43 FR + 14/14 NFR + 8/8 BR มี AC แบบ Given/When/Then | **RESOLVED** *(หลายข้อยืนพื้นบน `[PENDING DEC-*]`)* |
| **Requirements ↔ Test Cases** | 14/32 FR (43.75%) · 6/7 NFR (`XDA-03`) | **43/43 FR (100%) · 14/14 NFR (100%)** ผ่าน `T01`–`T30` | **VERIFIED** |
| **Change Control Traceability** | 0 Change Log | **108 Change Entries (`CHG-001..108`)** + ID Change Log ครบทุก ID ใหม่ | **VERIFIED** |
| **Backward Traceability (External Docs)** | 32/32 อ้างเอกสารที่ไม่มีใน Workspace (`SRC-09`) | คงสถานะ **`NEEDS EVIDENCE`** (`DEC-BIZ-019`) | **UNRESOLVED (NEEDS EVIDENCE)** |

> ตารางรายละเอียดรายข้อทั้ง 43 FRs อยู่ใน [`remediation/04_Updated_Specification/06_Updated_Cross_Domain_Traceability.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/06_Updated_Cross_Domain_Traceability.md)
