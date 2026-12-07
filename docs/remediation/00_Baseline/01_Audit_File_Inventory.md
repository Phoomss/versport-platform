# 01 — Audit File Inventory (Phase 0 Baseline)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 0 — Project Discovery & Baseline Verification
> **วันที่ตรวจสอบ:** 2026-12-07
> **สถานะไฟล์ต้นฉบับ:** Read-Only Baseline (ห้ามแก้ไขทับ)

## 1. Original Core Specification Source

| รายการ | ค่าที่ตรวจสอบจากไฟล์จริง |
|---|---|
| File Path | `/Users/mac/Desktop/versport-platform/Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` |
| File Size | 91,507 bytes |
| SHA-256 | `b024f240079204623bc247c97acc39dd776fda1d728a09797f7e59e6ced178d3` |
| Worksheets (5) | `Overview & Architecture` (visible), `FR` (visible), `NFR` (visible), `RBAC` (visible), `Database` (visible) |
| Extracted Totals | 32 FR · 7 NFR · 10 Test Cases · 5 Roles · 4 Middleware Layers · 20 Tables (162 Columns) · 4 Rules |

## 2. Initial Audit Directory Inventory (`audit/core-specification/` — 13 Files)

| # | Filename | Size (bytes) | Lines | SHA-256 (first 16 hex) | Main Sections (`##`) | Status |
|---:|---|---:|---:|---|---|---|
| 1 | [00_Executive_Summary.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/00_Executive_Summary.md) | 13,793 | 86 | `c5e1020cf6518583` | 1. ภาพรวมไฟล์ที่ตรวจสอบ; 2. สรุปผลการประเมินคุณภาพ (Internal Quality Score); 3. สรุปจำนวน Findings (รวม 134 รายการ); 4. Critical Findings (3 รายการ) และ Top High Findings; 5. Readiness Assessment (ความพร้อมในการนำไปใช้งานต่อ); 6. สารบัญรายงาน Audit ทั้ง 13 ไฟล์ | CONFIRMED |
| 2 | [01_Source_Inventory.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/01_Source_Inventory.md) | 43,506 | 246 | `52463539272d9509` | 1. ข้อมูลไฟล์ (File Identification); 2. ผลการตรวจโครงสร้างตาม Checklist (Requirement §1); 3. Sheet Inventory; 4. Merged Cells; 5. Formulas & Calculated Fields (ตรวจค่า cached เทียบการนับจริง); 6. สรุปจำนวนรายการ (Verified Counts) … | CONFIRMED |
| 3 | [02_FR_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/02_FR_Audit.md) | 121,920 | 1,091 | `0290200b17d94e05` | 1. ขอบเขตและวิธีการ; 2. Requirement Structure (18 คุณลักษณะ); 3. Requirement Quality Matrix (ทุก FR); 4. Functional Coverage รายโมดูล; 5. Requirement Feasibility; 6. ผลการตรวจรายข้อ (FR-by-FR) … | CONFIRMED |
| 4 | [03_NFR_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/03_NFR_Audit.md) | 31,184 | 227 | `0347823713e10e0e` | 1. ขอบเขต; 2. NFR Structure Check; 3. NFR-by-NFR Audit; 4. NFR Category Coverage (15 หมวด); 5. ค่าเป้าหมายที่เสนอ (PROPOSED — ไม่ใช่ข้อกำหนดเดิม ต้องยืนยันกับเจ้าของระบบ); 6. Core Test Case Audit (T01–T10) … | CONFIRMED |
| 5 | [04_RBAC_Security_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/04_RBAC_Security_Audit.md) | 64,316 | 350 | `335a0c46dcd6fc42` | 1. ขอบเขตและภาพรวม; 2. Role Audit (§6.1); 3. Permission Audit (§6.2); 4. Analytical Role-Permission Matrix (§6.3); 5. Access Control Scenarios Audit (§6.4); 6. Security Gap Analysis (§6.5) … | CONFIRMED |
| 6 | [05_Database_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/05_Database_Audit.md) | 100,421 | 745 | `dfb268de35c96e54` | 1. ขอบเขตและสถิติสรุป; 2. Entity Audit (ครบทั้ง 20 ตาราง — §7.1); 3. Column-Level Audit (ครบทุก 162 คอลัมน์ — §7.2); 4. Relationship Audit (§7.3); 5. Data Integrity & Architectural Rules Audit (§7.4); 6. Normalization Assessment (§7.5) … | CONFIRMED |
| 7 | [06_Sports_Business_Rules_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/06_Sports_Business_Rules_Audit.md) | 67,086 | 319 | `db1fd5a5449aa05c` | 1. ขอบเขตและแนวทาง; 2. การตรวจสอบกระบวนการแข่งขันกีฬาทั้ง 20 ด้าน (§8); 3. Business Rules Catalogue Audit (Existing vs Proposed / Needs Confirmation); 4. Edge Case & Failure Scenario Analysis (§10); 5. Findings Register — Sports Business Rules | CONFIRMED |
| 8 | [07_Cross_Domain_Consistency.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/07_Cross_Domain_Consistency.md) | 57,433 | 362 | `3a6d159517ea2b45` | 1. ภาพรวมการตรวจสอบความสอดคล้องข้ามโดเมน; 2. FR ↔ NFR Consistency (§9.1); 3. FR ↔ RBAC Consistency (§9.2); 4. FR ↔ Database Consistency (§9.3); 5. RBAC ↔ Database Consistency (§9.4); 6. Business Rules ↔ Database Consistency (§9.5) … | CONFIRMED |
| 9 | [08_Gap_Analysis.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/08_Gap_Analysis.md) | 21,820 | 107 | `ae7f3b4d428c7c9a` | 1. ภาพรวมช่องว่าง (Gap Summary); 2. รายการ Missing Requirements & Gaps ทั้งหมด (40 รายการ); 3. รายการประเด็นที่ต้องได้รับการยืนยันจากเจ้าของระบบ (Needs Confirmation Checklist) | CONFIRMED |
| 10 | [09_Risk_Register.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/09_Risk_Register.md) | 9,128 | 48 | `7dd382c47d7efe87` | 1. เกณฑ์การประเมินความเสี่ยง (Risk Matrix); 2. Risk Register (20 ความเสี่ยงหลัก); 3. สรุปกลุ่มความเสี่ยงวิกฤตที่ต้องบริหารก่อนเริ่มพัฒนา | CONFIRMED |
| 11 | [10_Improvement_Proposal.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/10_Improvement_Proposal.md) | 55,604 | 208 | `70677b6b17dfdb0c` | 1. หลักการจัดลำดับการปรับปรุง; 2. Must Fix — ต้องแก้ไขก่อนจัดทำ SRS / เริ่มพัฒนา (`P1-Must`); 3. Should Fix — ควรแก้ไขในขั้นตอน SRS / SDD (`P2-Should` — 54 รายการ); 4. Could Improve — ปรับปรุงคุณภาพเพิ่มเติม (`P3-Could` — 17 รายการ); 5. Future Enhancement — ข้อเสนอต่อยอดระยะถัดไป (`P4-Future`) | CONFIRMED |
| 12 | [11_Final_Audit_Report.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/11_Final_Audit_Report.md) | 29,260 | 159 | `d76db3b5102342d0` | 1. บทสรุปผลการตรวจสอบ (Audit Verdict); 2. จุดแข็งของสเปกต้นฉบับที่ได้รับการยืนยัน (Confirmed Strengths); 3. รายละเอียดการให้คะแนนแบบมีหลักฐาน (Detailed Scoring Breakdown); 4. สถิติสรุปผลการตรวจสอบทั้งหมด (Audit Metrics); 5. คำตอบต่อประเด็นสรุป 7 ข้อสำหรับเจ้าของโครงการ; 6. สรุปสาระสำคัญจากรายงานประกอบทั้ง 12 ไฟล์ (Cross-Report Synthesis) … | CONFIRMED |
| 13 | [12_Audit_Traceability_Matrix.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/12_Audit_Traceability_Matrix.md) | 16,105 | 114 | `3bf332dfdeb646ef` | 1. End-to-End Traceability Matrix (ครบทุก 32 FR); 2. Reverse Traceability: NFR → FR / Test Cases; 3. Reverse Traceability: Database Entity (20 Tables) → FR / RBAC / Rules; 4. Reverse Traceability: Data Integrity Rules (RULE-01..04); 5. Complete Finding Index (134 รายการ) | CONFIRMED |
| | **รวมทั้งหมด (13 ไฟล์)** | **631,576** | **4,062** | ดูฉบับเต็มใน `04_Baseline_Checksum.txt` | — | **13/13 VERIFIED** |

## 3. โครงสร้างโฟลเดอร์ ณ จุดเริ่มต้น Phase 0

```text
/Users/mac/Desktop/versport-platform/
├── Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx   [IMMUTABLE]
├── audit/
│   └── core-specification/   (13 Audit Markdown Reports)                                  [IMMUTABLE]
└── remediation/
    ├── PROGRESS.md
    └── 00_Baseline/          (Phase 0 Deliverables — สร้างใหม่ในขั้นตอนนี้)
```
