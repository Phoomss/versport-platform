# 06 — Specification Quality Score (Re-Audit)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5 — Remediation Verification & Re-Audit (Evidence-Based Scoring Using Identical Initial Audit Weights)
> **วันที่ตรวจสอบซ้ำ:** 2026-12-07
> **Re-Audit Governance:** ประเมินจากหลักฐานจริงเท่านั้น · **ไม่นับข้อเสนอที่ยังไม่ได้รับอนุมัติว่าแก้ไขสำเร็จ** · Excel ต้นฉบับและรายงาน Audit ทั้ง 13 ไฟล์ไม่ถูกแก้ไข

---

## 1. สรุปคะแนนรวม (Initial vs Updated Score)

| ตัวชี้วัด | ค่า |
|---|---|
| **Initial Score** | **42.75 / 100** (`Not Ready`) |
| **Updated Score (Working Copy)** | **58.25 / 100** (`Major Revision`) |
| **Score Difference** | **+15.50 คะแนน** |
| **Assessment Coverage** | **100%** (ประเมินครบ 6/6 หมวด) |
| **Unassessed Categories** | **0** (ไม่มี) |
| **Remaining Critical Findings** | **3** (`DBA-03`, `RBA-08`, `BRA-02`) |
| **Remaining High Findings** | **38** |
| **Pending Decisions** | **36** (Business 23 · Technical 12 · `NEEDS EVIDENCE` 1 · Approved 0) |

> **Anti-Inflation Audit Statement (§5 Phase 5):** คะแนนที่เพิ่มขึ้น `+15.50` มาจาก **การปรับปรุงที่มีหลักฐานตรวจสอบได้จริงใน Working Copy เท่านั้น** (โครงสร้าง 11 ฟิลด์, การแตก Sub-FR, การแก้ Guard ที่ขัดกัน, FK Indexes, ซ่อม 4 Broken Links, ขยาย Test Coverage เป็น 100%, และ Change Control 108 รายการ) **ไม่มีการบวกคะแนนให้กับ NFR Target ที่ยังเป็น `TBD`, กติกาการแข่งขันที่ยังไม่ได้รับอนุมัติ, หรือเอกสารภายนอกที่ยังขาด (`NEEDS EVIDENCE`)**

## 2. ตารางเปรียบเทียบคะแนนรายหมวด

| Category | Weight | Initial Score | Updated Score | Diff | Updated Weighted | Band |
|---|---:|---:|---:|---:|---:|---|
| Functional Requirements | 20% | 48 | **66** | +18 | 13.20 | Major Revision |
| Non-Functional Requirements | 15% | 48 | **61** | +13 | 9.15 | Major Revision |
| RBAC & Security | 20% | 46 | **60** | +14 | 12.00 | Major Revision |
| Database Design | 20% | 42 | **56** | +14 | 11.20 | Major Revision |
| Business Rules | 15% | 31 | **42** | +11 | 6.30 | Not Ready |
| Traceability & Consistency | 10% | 37 | **64** | +27 | 6.40 | Major Revision |
| **รวมทั้งหมด** | **100%** | **42.75** | — | **+15.50** | **58.25** | **Major Revision** *(Readiness Override: NOT READY)* |

## 3. เหตุผลประกอบคะแนนรายหัวข้อย่อย (เต็ม 25 ต่อหัวข้อ)

| หมวด | หัวข้อย่อย | Initial | Updated | เหตุผลเชิงหลักฐาน |
|---|---|---:|---:|---|
| Functional Requirements | Coverage ของโมดูล | 15/25 | **16/25** | เพิ่ม 11 Draft FR ปิด Orphan Permissions แต่รออนุมัติ |
|  | โครงสร้างของ Requirement | 5/25 | **18/25** | ขยายครบ 11 ฟิลด์ทั้ง 32+11 FR; Priority และบาง AC ยัง TBD |
|  | คุณภาพ (ชัดเจน/ทดสอบได้/Atomic) | 12/25 | **15/25** | แตก 15 FR ไม่ Atomic + แก้ Visibility; หลายข้อยังรอ Decision |
|  | ความสอดคล้อง | 16/25 | **17/25** | ซ่อม FR-06.3→NFR-04 และ FR-02.3; Conflict หลักยังรอ Decision |
| Non-Functional Requirements | Coverage ของหมวด | 10/25 | **17/25** | เพิ่ม 7 Draft NFR ครบ 14 หมวด แต่ Target ยัง TBD |
|  | วัดผลได้ (Target) | 15/25 | **15/25** | +0: ไม่เพิ่มคะแนนเพราะยังไม่มี Target ใหม่ที่ได้รับการอนุมัติจริง |
|  | Verification | 10/25 | **14/25** | แยก Test T03a/b, T05a/b และเพิ่ม T30 สำหรับ NFR-06 |
|  | Traceability/ความสอดคล้อง | 13/25 | **15/25** | ซ่อม Traceability ผิด 3 จุด; เอกสาร A-D04 ยัง NEEDS EVIDENCE |
| RBAC & Security | นิยาม Role | 12/25 | **15/25** | เพิ่ม Role ID/Scope ใน Working Copy; ยังรอ Decision 3 กลุ่มผู้ใช้ |
|  | ความละเอียดของ Permission | 8/25 | **15/25** | สร้าง 23 Granular PERM-* ใน Working Copy; รออนุมัติ |
|  | การออกแบบการบังคับใช้ | 18/25 | **19/25** | เพิ่มออกแบบ Layer 4.5 Object Tenant Guard; รอ Tech Decision |
|  | ความสอดคล้อง/Least privilege/Security controls | 8/25 | **11/25** | แก้ Guard ขัด Matrix 3 แถว (`RBA-02..04`); ยังจำกัดคะแนนเพราะ CRITICAL `RBA-08` และ Security Baseline รอ Decision |
| Database Design | Coverage ของ Entity | 15/25 | **19/25** | ออกแบบ 5 New Tables พร้อม Impact Analysis; รออนุมัติ |
|  | ข้อกำหนดระดับคอลัมน์ | 6/25 | **13/25** | กำหนด Data Dictionary Standard + Audit Cols; Enum & PK Type ยังรอ Decision |
|  | Constraints/Integrity | 10/25 | **13/25** | เพิ่ม FK Indexes + UNIQUE/CHECK; ยังจำกัดคะแนนเพราะ CRITICAL `DBA-03` และ `ON DELETE` รอ Decision |
|  | ความสอดคล้องกับ Rules/FR | 11/25 | **11/25** | +0: แนวทางแก้ RULE-01/RULE-04 อยู่ใน Working Copy แต่ยังไม่ได้รับอนุมัติ `DEC-DB-001`/`DEC-TECH-003` |
| Business Rules | กฎที่ระบุชัดเจน | 8/25 | **14/25** | สร้าง Business Rules Catalogue `BR-001..008` ครบ 11 ฟิลด์; รออนุมัติ |
|  | Coverage ของตรรกะการแข่งขัน | 9/25 | **11/25** | วางโครง Configurable 20 กระบวนการ แต่ยังไม่ได้รับอนุมัติจากเจ้าของระบบ |
|  | Exception handling | 4/25 | **7/25** | ออกแบบทางเลือก Walkover/DQ/KO Draw/Cascade แต่ CRITICAL `BRA-02` ยังรอ Decision |
|  | ข้อมูลรองรับกฎ | 10/25 | **10/25** | +0: Schema รองรับกติกาใหม่ยังรอ Decision Approval |
| Traceability & Consistency | มีการอ้างอิง | 12/25 | **19/25** | สร้าง 8-Layer Traceability + 108 `CHG-*` + ID Change Log |
|  | ตรวจย้อนกลับได้ | 6/25 | **6/25** | +0: เอกสารต้นทางภายนอก (`SRC-09`/`SRC-10`) ยัง `NEEDS EVIDENCE` |
|  | ความสอดคล้องสองทาง | 10/25 | **18/25** | ซ่อม 4 Broken Links, แก้สูตร/ข้อความรับรอง, บันทึก Baseline Risk Discrepancy |
|  | Test coverage | 9/25 | **21/25** | ขยาย Test Mapping จาก 43.75% เป็น 100% ของ 43 FRs และ 14 NFRs |
