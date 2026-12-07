# 06 — Cross-Domain & Source Consistency Remediation Design

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 2 — Root Cause Analysis & Remediation Design (Category F: Cross-Domain Consistency & Governance)
> **วันที่จัดทำ:** 2026-12-07
> **ขอบเขต Findings:** **20 รายการ** (CRITICAL 0 · HIGH 4 · MEDIUM 8 · LOW 8 · INFO 0)
> **สถานะรวม:** `CONFIRMED` 0 · `PROPOSED` 8 · `PENDING BUSINESS DECISION` 7 · `PENDING TECHNICAL DECISION` 3 · `NEEDS EVIDENCE` 2
> **ข้อกำหนดการควบคุม:** ทุกการออกแบบในเอกสารนี้เป็น **PROPOSED / PENDING DECISION** ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว และไม่ได้แก้ไขไฟล์ Excel ต้นฉบับหรือรายงาน Audit เดิม

---

## 1. Root Cause Analysis (8 `XDA-*` + 12 `SRC-*` = 20 Findings)

| Root Cause Cluster | Findings | สาเหตุเชิงระบบ | แนวทางแก้ไข |
|---|---|---|---|
| **RC-XD-1: Phase Planning ไม่สอดคล้องกับ Dependency** | `XDA-01`, `SRC-05`, `SRC-06`, `SRC-07` | จัดแบ่ง Phase โดยไม่ได้ทำ Dependency Graph (Phase 1 พึ่ง Audit Log, Round Robin Standings และ Manual Bracket ใน Phase 3) และเขียน Roadmap อ้างระดับโมดูลซ้ำซ้อน รวมถึงอ้าง LINE Notify เก่า | เสนอ Phase Re-alignment Plan (`DEC-BIZ-015`) และแก้ไข Roadmap ให้ตรง FR รายข้อ |
| **RC-XD-2: ขาด Two-Way Cross-Check ระหว่างชีต** | `XDA-02`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-07`, `XDA-08` | เขียนชีต FR, NFR, RBAC, Database แยกกันโดยไม่ตรวจความสอดคล้องสองทาง ทำให้เกิด Orphan Permissions, FR ขาด DB/Test, Trace ผิดเป้าหมาย และ Fan Mode ไม่เชื่อม Notification | สร้าง End-to-End 8-Layer Traceability Blueprint ใน Phase 4 และบังคับ Change Control ทุกครั้งที่แก้ |
| **RC-XD-3: Object-Level Security Gap ข้าม Layer** | `XDA-06` (+ `DBA-03`, `RBA-08`) | แยกออกแบบ RBAC ระดับ Route กับ DB ระดับตารางโดยไม่เชื่อมกันตรง Object Ownership | บังคับ Tenant-Scoped Repository + Composite Tenant FK/RLS + Object-level IDOR Test |
| **RC-XD-4: Governance, Formula & External Evidence** | `SRC-01`, `SRC-02`, `SRC-03`, `SRC-04`, `SRC-08`, `SRC-09`, `SRC-10`, `SRC-11`, `SRC-12` | ข้อความสรุปรับรองเกินจริง, สูตร Excel นับซ้ำ/รวมต่างหน่วย, Tech Stack ยังไม่เลือก, Onboarding เขียนไม่ตรงกัน 3 ที่, เอกสารต้นทางภายนอกไม่อยู่ใน Workspace | แก้ Governance/Formulas ใน Working Copy, ส่ง Tech/Onboarding เข้า Decision Register, คง `NEEDS EVIDENCE` สำหรับ `SRC-09`/`SRC-10` |

## 2. การตรวจสอบและออกแบบแก้ไขครบทั้ง 8 ด้านความสอดคล้อง (§5 Phase 2F)

| # | ด้านความสอดคล้อง | สถานะใน Baseline | การออกแบบแก้ไข (`PROPOSED` / `PENDING DECISION`) |
|---:|---|---|---|
| 1 | **Orphan Requirements & Permissions** | 8 สิทธิ์ใน RBAC ไม่มี FR (`XDA-04`); `FR-05.4` หายจาก Roadmap (`SRC-05`); `FR-09.3` หน้าผู้พัฒนาไม่มี DB/ยืนยันความจำเป็น (`FRA-32`) | เพิ่ม Draft FR `FR-13.1`–`FR-16.1` รองรับทุกสิทธิ์ใน RBAC; เพิ่ม `FR-05.4` ใน Phase 1; ยืนยัน Scope หน้าผู้พัฒนา |
| 2 | **Missing Traceability** | 18/32 FR และ `NFR-06` ไม่มี Test (`XDA-03`); Trace ผิด 4 จุด (`XDA-02`); เอกสารภายนอกขาด (`SRC-09`) | ซ่อม 4 จุดผิดทันทีใน Working Copy (`FR-06.3→NFR-04`, ลบ `NFR-01→T03`, ลบ `NFR-03→T09`, เพิ่ม `NFR-05↔T09`); ขยาย Test Matrix ครบ 32 FR; คง `NEEDS EVIDENCE` สำหรับเอกสารภายนอก |
| 3 | **Conflicting Definitions** | 19 Conflicts ข้ามชีต (`RULE-01` vs DB, `RULE-04` vs DB, RBAC Guard vs Matrix, Super Admin, Phase 1 vs Phase 3, LINE Notify vs Messaging API, Onboarding 3 แบบ) | ชี้ขาดส่วนที่เป็นข้อเท็จจริงทางเทคนิคใน Working Copy (`PROPOSED`) และส่งส่วนที่เป็นนโยบายธุรกิจเข้า Phase 3 Decision Register |
| 4 | **Duplicate / Overlapping Requirements** | `FR-06.3` ซ้ำกับ `NFR-04` (Offline Queue), `FR-11.1` ซ้ำกับ `NFR-04` (Audit Log), `FR-05.1` ซ้อน `Roadmap P2` (Campus Map), `FR-02.2` ซ้ำ Phase 1 & 2 | แยกบทบาทชัดเจน: FR = พฤติกรรมระบบ, NFR = เกณฑ์วัดคุณภาพ/ความน่าเชื่อถือ; ยืนยัน Phase เดียวต่อ 1 FR |
| 5 | **Missing Database Mapping** | 10 FR ขาด Entity/Column (`XDA-05`), 7 ตารางลูกขาด `event_id` (`DBA-03`) | ปิดครบด้วย 5 Proposed Tables + Column Additions ใน `04_Database_Remediation.md` |
| 6 | **Missing Authorization** | 7 FR มีปัญหาสิทธิ์ (`FR-11.2, 08.4, 09.2, 07.2, 10.1, 04.3, 06.2`); ขาด Object-level Authorization (`XDA-06`) | แมปทุก FR เข้ากับ `PERM-*` ใน `03_RBAC_Security_Remediation.md` + Layer 4.5 Object Tenant Guard |
| 7 | **Missing Test Coverage** | Test ครอบคลุมเพียง 14/32 FR (43.75%) และ 6/7 NFR | เสนอขยาย Test Scenarios `T11`–`T25` ให้ครอบคลุม 100% ของ FR/NFR ใน Phase 4 |
| 8 | **Inconsistent Status / Terminology** | `Overview!D22` อ้าง 'สมบูรณ์ 100%' ขณะที่ `FR!G4:G35` เป็น `Not Started`; 'LINE Notify' vs 'LINE Messaging API'; 'Venue Map' vs 'Campus Map'; Baseline Risk Summary ใน `11_Final_Audit_Report.md` ไม่ตรง `09_Risk_Register.md` | ปรับคำศัพท์และสถานะให้สม่ำเสมอใน Working Copy; ใช้ Glossary กลาง; บันทึกและยึดตัวเลข Risk จริงจาก `09_Risk_Register.md` (CRITICAL 6 / HIGH 10 / MEDIUM 4) |

## 3. End-to-End 8-Layer Traceability Blueprint

โครงสร้างความเชื่อมโยงมาตรฐานที่จะนำไปบังคับใช้ใน Phase 4 (`06_Updated_Cross_Domain_Traceability.md`):

```text
Feature (Module 01..16)
  └── FR (FR-01.1..FR-16.1 + Sub-FRs)
        ├── NFR (NFR-01..NFR-14)
        ├── RBAC (ROLE-01..05 + PERM-* + 4.5-Layer Guard)
        ├── Business Rules (RULE-01..04 + BR-*)
        ├── Database (20 Existing + 5 Proposed Tables + Columns)
        ├── API Surface (Proposed REST / WS Contract Group)
        └── Test Cases (T01..T10 Expanded + T11..T25)
```

## 4. Phase Re-Alignment Options (`XDA-01`, `SRC-05`, `SRC-06` — `DEC-BIZ-015`)

| Dependency Conflict ใน Baseline | Option A (Recommended — `PROPOSED`) | Option B |
|---|---|---|
| `FR-08.1` (P1) พึ่ง `FR-11.1` Audit Log (P3) | ย้ายการบันทึก `FR-11.1a` (Backend Append-only Audit Log) มา **Phase 1**; คง UI สืบค้น `FR-11.1b` ไว้ Phase 3 | ยกเว้นการปลดล็อกใน Phase 1 (ขัด RULE-03 & T07 — ไม่แนะนำ) |
| `FR-03.2` `round_robin` (P1) พึ่ง `FR-08.2` Standings (P3) | ย้าย `FR-08.2` (ตารางคะแนน RR) มา **Phase 1** เพื่อให้ Use Case 1 (เฟื่องฟ้าเกมส์) ใช้ได้จริง | ปิดการเลือก Format `round_robin` ใน Phase 1 และเปิดพร้อม `FR-08.2` ใน Phase 3 |
| Roadmap P1 'Knockout + Bye' แต่ไม่มี Manual Bracket (Auto อยู่ P3 `FR-05.3`) | เพิ่ม `FR-14.2` (สร้าง Bracket & วาง Bye แบบ Manual) ใน **Phase 1**; คง Auto-Scheduler ไว้ Phase 3 | เลื่อน `FR-05.3` มา Phase 1 (เพิ่มความซับซ้อน Phase 1 สูง) |
| Roadmap P1 ซ้ำ `FR-02.2` และขาด `FR-05.4` | ระบุ FR รายข้อใน Roadmap: คง `FR-02.2` ใน Phase 2 และเพิ่ม `FR-05.4` ใน Phase 1 | — |

## 5. แผนการแก้ไขราย Finding (ครบทั้ง 8 `XDA-*` + 12 `SRC-*` = 20 Findings)

| Finding ID | Audit Cls | Sev | Priority | Source | Root Cause | Remediation Design (Proposed) | Decision / Deps | Status |
|---|---|---|---|---|---|---|---|---|
| `XDA-01` | `CONFLICT` | **HIGH** | Must Fix | `Overview & Architecture!R33(D); FR!R24(C); FR!R32(C); FR!R17(C); FR!R25(C); NFR!R18(D)` | การจัด Phase ไม่ได้วิเคราะห์ Technical & Functional Dependency (Phase 1 พึ่ง Audit Log, Round Robin Standings และ Manual Bracket จาก Phase 3) | ทำ Dependency map และปรับ Phase หรือเพิ่ม FR รองรับใน Phase ต้น | Product Owner / Project Manager / FRA-27, FRA-34, SRC-05 | **PENDING BUSINESS DECISION** |
| `XDA-03` | `MISSING` | **HIGH** | Must Fix | `NFR!R14(D); NFR!R23(D)` | ออกแบบ Test Cases เพียง 10 กรณีรวม โดยไม่แมปให้ครอบคลุม FR รายข้อ (ขาด 18/32 FR = 56.25%) | เพิ่ม Test Scenario อย่างน้อย 1 Positive + 1 Negative ต่อ FR | QA Lead / FRA-02 | **PROPOSED** |
| `XDA-05` | `MISSING` | **HIGH** | Must Fix | `FR!R33(E); FR!R13(E); Database!R30(C); FR!R16(E)` | ไม่ได้ตรวจสอบความครบถ้วนของ Database Entities/Columns เทียบกับทุก FR ก่อนสรุปสเปก | ปรับ Schema ตาม DBA-07..DBA-16 | Database Architect & System Analyst / DBA-07, DBA-08, DBA-09, DBA-10, DBA-11, DBA-12, DBA-13, DBA-15, DBA-16, DBA-21 | **PROPOSED** |
| `XDA-06` | `RISK` | **HIGH** | Must Fix | `RBAC!R9(G); RBAC!R19(C); Database!R15(C)` | Middleware ตรวจสิทธิ์ระดับ Route/Role แต่ตารางลูก 7 ตารางไม่มี `event_id` จึงเสี่ยงที่ Handler จะลืม Join ตรวจ Tenant Ownership | บังคับตรวจ Object ownership แบบรวมศูนย์ (Repository scope) และเพิ่ม Test Case IDOR ระดับ Object | Security Architect / Backend Architect / DBA-03, RBA-01 | **PENDING TECHNICAL DECISION** |
| `SRC-01` | `ISSUE` | **MEDIUM** | Must Fix | `Overview & Architecture!R22(D); Overview & Architecture!R13(D); NFR!R10(D); NFR!R24(C); FR!R4(G)` | ข้อความสรุปในชีต Overview และ NFR ถูกเขียนเชิงรับรองความสมบูรณ์ล่วงหน้าโดยไม่ได้ผูกกับสถานะจริงใน FR!G4:G35 และไม่มีผลการทดสอบจริง | ลบหรือเปลี่ยนข้อความเชิงรับรองเป็นสถานะจริง เช่น 'Draft v1 – รอทบทวน' และแยกคอลัมน์ 'ผลการทดสอบ' ออกจาก 'เกณฑ์การทดสอบ' | Project Manager / Document Owner / None | **PROPOSED** |
| `SRC-05` | `CONFLICT` | **MEDIUM** | Must Fix | `Overview & Architecture!R33(F); Overview & Architecture!R34(F); FR!R8(C); FR!R18(C)` | Roadmap อ้างอิงระดับโมดูล ('FR-02') แทนรายข้อ ทำให้ดึง FR-02.2 (Phase 2) ไปซ้ำใน Phase 1 และตกหล่น FR-05.4 | อ้าง FR รายข้อใน Roadmap (ไม่ใช้ระดับโมดูล) และเพิ่ม FR-05.4 ใน Phase 1 | Product Owner / Project Manager / XDA-01 | **PENDING BUSINESS DECISION** |
| `SRC-07` | `CONFLICT` | **MEDIUM** | Must Fix | `Overview & Architecture!R35(D); FR!R31(E)` | Overview!D35 อ้างอิงบริการเก่า 'LINE Notify' ขณะที่ FR-10.1 ระบุ 'LINE Messaging API' | ใช้ LINE Messaging API อย่างเดียว และกำหนดเงื่อนไขการเป็นเพื่อนกับ LINE OA, โควตาข้อความ และค่าใช้จ่าย | Product Owner / Technical Lead / None | **PENDING TECHNICAL DECISION** |
| `SRC-09` | `MISSING` | **MEDIUM** | Should Fix | `FR!R4(D); FR!R13(D); FR!R14(D); FR!R25(D); FR!R32(D); NFR!R3(E)` | เอกสารต้นทางที่ถูกอ้าง (A-F01..A-F08, B-F01..B-F10, A-D02/04/07, C06) ไม่ได้แนบมาใน Workspace และบางแถวใช้ป้ายกำกับที่ไม่ใช่รหัส | แนบ/อ้างอิงเอกสารต้นทางพร้อมเวอร์ชัน และแทนป้ายกำกับด้วยรหัสอ้างอิงที่ตรวจย้อนกลับได้ | Project Manager / Business Owner / None | **NEEDS EVIDENCE** |
| `SRC-11` | `CONFLICT` | **MEDIUM** | Must Fix | `Overview & Architecture!R9(B); FR!R4(E); NFR!R22(B)` | ระบุกระบวนการเปิดงานสถาบันใหม่ไม่ตรงกัน 3 แห่ง (สร้างทันทีผ่าน Super Admin vs อนุมัติสร้าง vs สมัครเปิดงานใหม่) | เลือกโมเดล Onboarding ให้ชัดเจน และหากมีการสมัคร ให้เพิ่ม FR/สถานะ/ตารางคำขอ | Business Owner / Product Owner / None | **PENDING BUSINESS DECISION** |
| `XDA-02` | `ISSUE` | **MEDIUM** | Should Fix | `NFR!R3(E); NFR!R5(E); NFR!R7(E); NFR!R22(D); FR!R21(D)` | การกรอกคอลัมน์ Traceability Ref ผิดเป้าหมาย 3 จุด และไม่เป็นสองทาง 1 จุด | ปรับ Traceability ให้ถูกต้องและตรวจสองทาง | Business Analyst / QA Lead / None | **PROPOSED** |
| `XDA-04` | `MISSING` | **MEDIUM** | Should Fix | `RBAC!R11(E); RBAC!R10(F); RBAC!R7(E); RBAC!R4(A)` | ชีต FR และชีต RBAC ถูกเขียนแยกกันโดยไม่ทำ Cross-Check สองทาง (มี 8 สิทธิ์ใน RBAC ที่ไม่มี FR และ 4+ FR ที่ไม่มีสิทธิ์ชัด) | ปิดช่องว่างทั้งสองทิศทาง | Business Analyst & Product Owner / RBA-01, RBA-14 | **PENDING BUSINESS DECISION** |
| `XDA-08` | `AMBIGUOUS` | **MEDIUM** | Should Fix | `FR!R28(E); FR!R31(E); Database!R23(C)` | FR-09.1 เก็บทีมโปรดฝั่ง Client (`localStorage`) ขณะที่ FR-10.1 ต้องส่งแจ้งเตือนจากฝั่ง Server โดยไม่ระบุ Flow เชื่อมต่อ | ระบุ Flow การสมัครรับแจ้งเตือนจาก Fan Mode | Product Owner / System Analyst / FRA-33 | **PENDING BUSINESS DECISION** |
| `SRC-02` | `ISSUE` | **LOW** | Could Improve | `Overview & Architecture!R22(C); Overview & Architecture!R22(B)` | สูตรรวมใน Overview!C22 บวกจำนวนรายการต่างชนิด (FR + NFR + TC + Tables + Rules) เข้าด้วยกันโดยไม่แยกหน่วย และข้าม RBAC | เลิกใช้ผลรวมนี้ หรือแสดงเป็นรายการแยกหมวด | Document Owner / None | **PROPOSED** |
| `SRC-03` | `ISSUE` | **LOW** | Could Improve | `FR!R2(D); FR!R36(F)` | การใช้ COUNTIF ด้วย wildcard '*Frontend*' และ '*Backend*' นับค่า 'Backend/Frontend' (6 แถว) ซ้ำทั้งสองฝั่ง (รวม 38 ≠ 32) | ใช้การนับแบบ exact match ต่อหมวด และเพิ่มหมวด Backend/Frontend แยก | Document Owner / None | **PROPOSED** |
| `SRC-04` | `RISK` | **LOW** | Could Improve | `Overview & Architecture!R13(C); FR!R2(B); NFR!R10(B)` | สูตรอ้างอิงช่วงเซลล์แบบตายตัว (เช่น FR!A4:A35) และตัวเลขในหัวตารางถูกพิมพ์แบบ Hard-coded | ใช้ Named Range / Table หรือช่วงเปิด และเพิ่มการตรวจนับใน Review checklist | Document Owner / None | **PROPOSED** |
| `SRC-06` | `CONFLICT` | **LOW** | Should Fix | `Overview & Architecture!R34(D); FR!R15(E); FR!R15(C)` | ใช้คำเรียกแผนที่ไม่สอดคล้องกัน ('Interactive Venue Map' ใน FR-05.1 Phase 1 vs 'Interactive Campus Map' ใน Roadmap Phase 2) | ยืนยันว่าแผนที่อยู่ Phase ใด และแยกความต่างระหว่าง Venue Map (FR-05.1) กับแผนที่หน้าแรกของ Fan Mode (FR-09.1) | Product Owner / SRC-05 | **PENDING BUSINESS DECISION** |
| `SRC-08` | `NEEDS CONFIRMATION` | **LOW** | Should Fix | `Overview & Architecture!R27(C); Overview & Architecture!R27(D); NFR!R5(C)` | Tech Stack ยังไม่ตัดสินใจ (Node.js vs Go, Argon2 vs bcrypt) และจัดหมวด 'JWT (Argon2)' ผิดประเภทไลบรารี | ตัดสินใจ Tech Stack ให้เป็นค่าเดียว (ADR) และแยก Password Hashing ออกจาก Token | Solution Architect / Technical Lead / None | **PENDING TECHNICAL DECISION** |
| `SRC-10` | `ISSUE` | **LOW** | Should Fix | `FR!R21(D); FR!R22(D); FR!R31(D); NFR!R6(C)` | คัดลอกหรืออ้างรหัสผิด (FR-06.3 อ้าง NFR-02 แทน NFR-04; FR-07.1 และ FR-10.1 อ้าง B-F09 ซ้ำกัน) | แก้ Source Ref ของ FR-06.3 เป็น NFR-04 และยืนยัน B-F09 กับเอกสารต้นทาง | Business Analyst / Document Owner / SRC-09 | **NEEDS EVIDENCE** |
| `SRC-12` | `AMBIGUOUS` | **LOW** | Should Fix | `Overview & Architecture!R7(B); FR!R12(E); NFR!R16(B)` | ใช้ถ้อยคำปลายเปิด ('4–6 สี', '4–6 ทีมหรือมากกว่า') โดยไม่ระบุขอบเขตบน | ระบุจำนวนทีม/Entry สูงสุดต่อรุ่นและต่องานที่ต้องรองรับ | Business Owner / None | **PENDING BUSINESS DECISION** |
| `XDA-07` | `CONFLICT` | **LOW** | Could Improve | `FR!R37(B); Database!R27(E)` | หมายเหตุ FR!B37 เขียนแบบเหมารวมว่า 'ทุกข้อกำหนดต้องเชื่อมโยงกับ event_id' โดยไม่ยกเว้นฟังก์ชันระดับแพลตฟอร์ม | ระบุรายการ FR ระดับ Platform ที่ได้รับการยกเว้น | Business Analyst / Solution Architect / DBA-03 | **PROPOSED** |
