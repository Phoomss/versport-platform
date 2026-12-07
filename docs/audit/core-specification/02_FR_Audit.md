# 02 — Functional Requirements Audit

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ขอบเขตและวิธีการ

- ตรวจ FR **ครบทั้ง 32 ข้อ** (FR!A4:G35) ไม่ได้สุ่มตัวอย่าง
- ตรวจโครงสร้าง 18 คุณลักษณะ (§2), คุณภาพ 10 ด้าน (§3), Coverage รายโมดูล (§4), Feasibility (§5), ผลตรวจรายข้อ (§6) และรายการ Finding พร้อมหลักฐาน (§7)
- สัญลักษณ์: ✓ = เป็นไปตามเกณฑ์, △ = บางส่วน/มีเงื่อนไข, ✗ = ไม่เป็นไปตามเกณฑ์/ไม่มีข้อมูล (**ห้ามสมมติ**: ถ้าไม่มีข้อมูลในไฟล์ให้ถือเป็น ✗/Missing)
- Finding ในหมวด FR: **37 รายการ** (CRITICAL 0 / HIGH 15 / MEDIUM 13 / LOW 8 / INFO 1)

## 2. Requirement Structure (18 คุณลักษณะ)

ชีต FR มีเพียง 7 คอลัมน์ (FR!A3:G3) ผลการเทียบกับ 18 คุณลักษณะที่ต้องมี **ใช้กับทุก FR**:

| คุณลักษณะ | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|
| Unique Requirement ID | ✓ CONFIRMED | FR!A4:A35 ไม่ซ้ำกัน 32 ค่า รูปแบบ FR-NN.N สม่ำเสมอ |
| Requirement Name | ✗ MISSING | ไม่มีคอลัมน์ชื่อ (Module ใน B ไม่ใช่ชื่อ Requirement) |
| Description | ✓ | FR!E4:E35 (1 ประโยคต่อข้อ) |
| Actor / User Role | △ | ไม่มีคอลัมน์; ระบุในคำอธิบาย 10 ข้อ ที่เหลือต้องอนุมานจาก RBAC (FRA-05) |
| Trigger | ✗ MISSING | — |
| Preconditions | ✗ MISSING | — |
| Main Flow | ✗ MISSING | — |
| Alternative Flow | ✗ MISSING | — |
| Exception Flow | ✗ MISSING | — |
| Input | ✗/△ | ระบุฟิลด์บางส่วนในคำอธิบาย (เช่น FR-01.2, FR-04.1) ไม่มี Type/Validation |
| Output | ✗ MISSING | — |
| Validation Rules | △ | มีบางข้อ เช่น 'ตรวจโควตา กันชื่อซ้ำ' (FR-04.2), 'Conflict Detection' (FR-05.2) แต่ไม่มีเกณฑ์ |
| Expected Result | ✗ MISSING | มีเฉพาะใน Test Case 10 ข้อ (NFR!C14:C23) |
| Business Rules Reference | ✗ MISSING | ไม่มีใน FR; RULE-02/03/04 อ้าง FR ย้อนกลับ (Database!F28:F30) แบบทางเดียว |
| Related Features | △ | จัดกลุ่มตาม Module เท่านั้น |
| Related Database Entities | ✗ MISSING | ไม่มีคอลัมน์ (ผู้ตรวจแมปเองใน 07/12) |
| Priority | ✗ MISSING | มีเพียง Phase (FRA-03) |
| Acceptance Criteria | ✗ MISSING | (FRA-02) |

**สรุป:** ครบ 3/18 (ID, Description, Module grouping แบบบางส่วน) + บางส่วน 4 ข้อ ⇒ **FR อยู่ในระดับ Feature List/Backlog ยังไม่ใช่ระดับ SRS**

## 3. Requirement Quality Matrix (ทุก FR)

คอลัมน์: Cor = Correct, Cmp = Complete, Cns = Consistent, Una = Unambiguous, Fea = Feasible, Ver = Verifiable, Trc = Traceable, Nec = Necessary, Atm = Atomic, Pri = Prioritized

| FR | Phase | Cor | Cmp | Cns | Una | Fea | Ver | Trc | Nec | Atm | Pri | Tests | Findings |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FR-01.1 | 1 | △ | ✗ | ✗ | ✗ | ✓ | ✗ | △ | ✓ | ✗ | ✗ | — | SRC-11, FRA-04, FRA-07, RBA-15, XDA-03, XDA-05 |
| FR-01.2 | 1 | ✓ | ✗ | △ | △ | ✓ | △ | ✓ | ✓ | ✗ | ✗ | T01 | FRA-04, FRA-08 |
| FR-01.3 | 1 | ✓ | ✗ | △ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | T09 | FRA-06, FRA-09 |
| FR-02.1 | 1 | ✓ | ✗ | △ | △ | ✓ | ✗ | △ | ✓ | ✗ | ✗ | — | FRA-04, FRA-05, FRA-10, XDA-03 |
| FR-02.2 | 2 | △ | ✗ | ✗ | △ | ✓ | ✗ | ✗ | ✓ | ✗ | ✗ | — | SRC-05, FRA-04, FRA-05, FRA-11, XDA-03 |
| FR-02.3 | 1 | ✓ | ✗ | △ | △ | ✓ | ✗ | △ | ✓ | ✓ | ✗ | — | FRA-12, XDA-03 |
| FR-03.1 | 1 | ✓ | ✗ | △ | △ | ✓ | ✗ | △ | ✓ | ✗ | ✗ | — | FRA-04, FRA-05, FRA-13, XDA-03 |
| FR-03.2 | 1 | △ | ✗ | ✗ | ✗ | △ | ✗ | △ | ✓ | ✓ | ✗ | — | FRA-05, FRA-06, FRA-14, FRA-27, DBA-27, BRA-15, XDA-01, XDA-03 |
| FR-04.1 | 1 | ✓ | ✗ | △ | △ | ✓ | ✗ | △ | ✓ | ✓ | ✗ | — | FRA-05, FRA-06, FRA-15, XDA-03 |
| FR-04.2 | 2 | △ | ✗ | ✗ | ✗ | △ | △ | △ | ✓ | ✗ | ✗ | T02 | FRA-04, FRA-16, DBA-08, XDA-05 |
| FR-04.3 | 2 | ✓ | ✗ | △ | △ | ✓ | △ | △ | ✓ | ✓ | ✗ | T02 | FRA-05, FRA-17 |
| FR-05.1 | 1 | △ | ✗ | ✗ | △ | ✓ | ✗ | △ | ✓ | ✗ | ✗ | — | SRC-06, FRA-04, FRA-05, FRA-06, FRA-18, XDA-03, XDA-04 |
| FR-05.2 | 1 | ✓ | ✗ | △ | ✗ | △ | △ | ✓ | ✓ | ✗ | ✗ | T03 | FRA-04, FRA-05, FRA-06, FRA-19, DBA-10, XDA-05 |
| FR-05.3 | 3 | △ | ✗ | ✗ | △ | △ | △ | ✓ | ✓ | ✓ | ✗ | T03 | FRA-05, FRA-06, FRA-20, DBA-10, XDA-01, XDA-05 |
| FR-05.4 | 1 | △ | ✗ | ✗ | ✓ | ✓ | ✗ | △ | ✓ | ✓ | ✗ | — | SRC-05, XDA-03 |
| FR-06.1 | 2 | ✓ | ✗ | ✓ | △ | ✓ | △ | △ | ✓ | ✓ | ✗ | T04 | FRA-21 |
| FR-06.2 | 1 | ✓ | ✗ | △ | △ | ✓ | ✗ | △ | ✓ | ✗ | ✗ | — | FRA-04, FRA-06, FRA-22, XDA-03 |
| FR-06.3 | 2 | ✓ | ✗ | △ | △ | △ | △ | ✓ | ✓ | ✓ | ✗ | T10 | SRC-10, FRA-06, FRA-23, NFRA-06, XDA-02, XDA-05 |
| FR-07.1 | 2 | ✓ | ✗ | △ | △ | ✓ | △ | ✓ | ✓ | ✓ | ✗ | T04 | SRC-10, FRA-06, FRA-24 |
| FR-07.2 | 2 | ✓ | ✗ | △ | ✓ | ✓ | △ | △ | ✓ | ✓ | ✗ | T04 | FRA-05, FRA-25, XDA-04 |
| FR-08.1 | 1 | △ | ✗ | ✗ | ✗ | △ | △ | ✓ | ✓ | ✗ | ✗ | T05, T07 | FRA-04, FRA-05, FRA-06, FRA-26, FRA-34, NFRA-10, BRA-02, BRA-15, XDA-01 |
| FR-08.2 | 3 | △ | ✗ | ✗ | △ | △ | ✗ | ✗ | ✓ | ✓ | ✗ | — | FRA-05, FRA-27, XDA-01, XDA-03 |
| FR-08.3 | 1 | ✓ | ✗ | △ | ✗ | ✓ | △ | ✓ | ✓ | ✗ | ✗ | T05 | FRA-04, FRA-05, FRA-06, FRA-28, NFRA-10, DBA-27, BRA-15 |
| FR-08.4 | 3 | △ | ✗ | ✗ | △ | △ | △ | △ | ✓ | ✓ | ✗ | T05 | FRA-05, FRA-29, NFRA-10, DBA-08, XDA-01, XDA-05 |
| FR-09.1 | 2 | ✓ | ✗ | △ | ✓ | ✓ | ✗ | △ | ✓ | ✓ | ✗ | — | FRA-30, XDA-03, XDA-08 |
| FR-09.2 | 3 | ✓ | ✗ | △ | △ | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ | — | FRA-06, FRA-31, RBA-13, XDA-03, XDA-04 |
| FR-09.3 | 1 | ✓ | ✗ | ✓ | ✓ | ✓ | ✗ | △ | △ | ✗ | ✗ | — | FRA-04, FRA-32, XDA-03 |
| FR-10.1 | 3 | △ | ✗ | ✗ | ✓ | △ | ✗ | △ | ✓ | ✗ | ✗ | — | SRC-07, SRC-10, FRA-04, FRA-33, BRA-13, BRA-17, XDA-03, XDA-04, XDA-05, XDA-08 |
| FR-11.1 | 3 | △ | ✗ | ✗ | △ | ✓ | △ | △ | ✓ | ✗ | ✗ | T07 | FRA-04, FRA-05, FRA-34, NFRA-06, XDA-01 |
| FR-11.2 | 3 | △ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✗ | — | FRA-35, RBA-02, DBA-07, XDA-03, XDA-05 |
| FR-12.1 | 1 | △ | ✗ | ✗ | △ | ✓ | ✗ | △ | ✓ | ✗ | ✗ | — | FRA-04, FRA-36, XDA-03, XDA-07 |
| FR-12.2 | 3 | ✓ | ✗ | △ | △ | ✓ | ✗ | △ | ✓ | ✓ | ✗ | — | FRA-05, FRA-37, XDA-03 |

**สรุปรายคุณลักษณะ (จำนวน FR ✓ / △ / ✗):**

| Characteristic | ✓ | △ | ✗ |
|---|---:|---:|---:|
| Correct | 18 | 14 | 0 |
| Complete | 0 | 0 | 32 |
| Consistent | 2 | 16 | 14 |
| Unambiguous | 6 | 19 | 7 |
| Feasible | 22 | 9 | 1 |
| Verifiable | 1 | 13 | 18 |
| Traceable | 8 | 20 | 4 |
| Necessary | 31 | 1 | 0 |
| Atomic | 17 | 0 | 15 |
| Prioritized | 0 | 0 | 32 |

> [!NOTE]
> 'Complete' และ 'Prioritized' เป็น ✗ ทั้ง 32 ข้อ เพราะไม่มีคอลัมน์ Flow/AC/Priority ในไฟล์ (เป็นปัญหาเชิงโครงสร้าง ไม่ใช่ปัญหาเฉพาะข้อ) ส่วน 'Verifiable' จะเป็น △ เมื่อมี Test Case อ้างถึงแต่ไม่มีเกณฑ์ผ่านเชิงปริมาณ

### 3.1 คำคลุมเครือที่พบ (Vague Terms)

| คำ | ตำแหน่ง | สิ่งที่ต้องระบุเพิ่ม |
|---|---|---|
| อัตโนมัติ | FR-01.3, FR-05.3, FR-06.3, FR-08.1, FR-08.3 | เหตุการณ์ที่กระตุ้น, เงื่อนไข, ผลเมื่อทำงานล้มเหลว |
| ทันที | FR-05.2 ('แจ้งเตือนทันที'), FR-07.1, FR-09.2, Overview!B9 | เวลาตอบสนองสูงสุด (เช่น NFR-02 ≤1s) และช่องทาง |
| รองรับ … | FR-03.2, FR-05.2 ('รองรับ 5 สถานะ'), FR-06.2 | รายการค่าที่รองรับทั้งหมด และพฤติกรรมต่อแต่ละค่า |
| หรือมากกว่า | FR-04.1 ('4–6 ทีมหรือมากกว่า') | ขีดจำกัดบน |
| จัดการ | FR-04.1, FR-05.1, RBAC!E7/F4 | CRUD ที่อนุญาตจริง และกฎการลบ |
| ป้องกันการสวมสิทธิ์ | FR-06.1 | กลไกที่วัดผลได้ (ตรวจรูปถ่าย/Token หมุนเวียน) |
| ฉบับทางการ | FR-12.2 | Template, ผู้ลงนาม, เงื่อนไขผลรับรองครบ |

## 4. Functional Coverage รายโมดูล

| Module | FR | Phase | ประเมิน Coverage | ช่องว่างหลัก (อ้าง GAP/Finding) |
|---|---|---|---|---|
| FR-01 Multi-Tenant & Theme Studio | 01.1–01.3 | 1 | △ | Onboarding/Approval, Event lifecycle (GAP-04, GAP-05) |
| FR-02 CMS News | 02.1–02.3 | 1,2 | ✓/△ | Scheduler, หมวดหมู่, Media policy (FRA-10, FRA-11) |
| FR-03 Sports & Rules | 03.1–03.2 | 1 | △ | พารามิเตอร์ Format, score_type, กีฬาบุคคล (FRA-14, GAP-19) |
| FR-04 Teams/Athletes/E-ID | 04.1–04.3 | 1,2 | △ | Entry management, Athlete approval, Registration window, Eligibility (GAP-06..09, GAP-29) |
| FR-05 Venues/Schedule | 05.1–05.4 | 1,3 | △ | Match status, Cancel/Postpone, Duration (GAP-10, GAP-14) |
| FR-06 Check-in & Scorekeeper | 06.1–06.3 | 1,2 | △ | Result approval, Walkover, Conflict policy (GAP-11, GAP-12) |
| FR-07 Real-time & OBS | 07.1–07.2 | 2 | ✓/△ | Provisional vs official (BRA-17) |
| FR-08 Bracket/Rank/Medal/E-Cert | 08.1–08.4 | 1,3 | △ | Draw in KO, 3rd-place match, Cascade, Points, Cert revocation (GAP-15..24) |
| FR-09 Fan/PR/Developer | 09.1–09.3 | 1–3 | ✓ | Role PR ไม่ถูกนิยาม (FRA-31) |
| FR-10 Notifications | 10.1 | 3 | △ | Subscription lifecycle (GAP-25) |
| FR-11 Audit & Dispute | 11.1–11.2 | 3 | ✗/△ | Dispute resolution, Audit scope (GAP-23, GAP-30) |
| FR-12 Auth/RBAC/Export | 12.1–12.2 | 1,3 | ✗/△ | Account/Password/Session mgmt, Platform report (GAP-01, 02, 26, 40) |

**ไม่มีโมดูลสำหรับ:** User & Account Administration, Result Approval Workflow, Competition Exception Handling (Walkover/DQ/Cancel), Privacy/Data Retention

### 4.1 Duplicate / Overlap / Conflict

| ประเภท | รายการ | หลักฐาน |
|---|---|---|
| Overlap | FR-06.3 ↔ NFR-04 (Offline Queue ระบุทั้งสองที่) | FR!E21, NFR!C6 |
| Overlap | FR-11.1 ↔ NFR-04 ('Audit Log ทุกการแก้คะแนน') โดยอยู่คนละ Phase | FR!E32, NFR!C6 |
| Overlap | FR-01.3 ↔ NFR-05 (Auto-Contrast) — ยอมรับได้ (FR = ฟังก์ชัน, NFR = เกณฑ์) | FR!E6, NFR!C7 |
| Overlap | FR-05.1 (Venue Map) ↔ FR-09.1 (แผนที่สนามบนหน้าแรก) ↔ Roadmap 'Interactive Campus Map' (P2) | SRC-06 |
| Conflict | FR-08.2 (P3) ↔ FR-03.2 round_robin (P1) | FRA-27 |
| Conflict | FR-11.1 (P3) ↔ RULE-03 / FR-08.1 (P1) | FRA-34 |
| Conflict | FR-04.2 'กันชื่อซ้ำข้ามรุ่น' ↔ การลงหลายรุ่นแบบ M:N | FRA-16 |
| Duplicate | ไม่พบ FR ที่ซ้ำกันทั้งข้อ | — |
| Unnecessary | FR-09.3 (หน้าผู้พัฒนา) ดูเป็นข้อกำหนดของโครงงาน/วิชา มากกว่าความต้องการผู้ใช้ — NEEDS CONFIRMATION | FR!E30 |

### 4.2 Missing Validation / Authorization / Audit Trail / Exception ต่อ FR

| ประเด็น | FR ที่ได้รับผลกระทบ |
|---|---|
| Missing Exception Handling | ทุกข้อ (ไม่มี Exception Flow) — สำคัญมากใน FR-04.2, 05.2, 06.1, 06.2, 06.3, 08.1, 10.1, 12.1 |
| Missing Validation | FR-01.2 (ไฟล์/สี), 02.1 (HTML/ไฟล์), 03.1 (PDF), 04.1 (สี/ชื่อซ้ำ), 04.2 (รูป/รหัส), 06.2 (คะแนน), 05.2 (เวลา) |
| Missing Authorization ใน FR | FR-04.3, 05.3, 07.2, 09.2, 10.1, 12.2 (ไม่ระบุผู้มีสิทธิ์และ RBAC ก็ไม่ระบุชัด) |
| Missing Audit Trail | FR-01.1/01.2 (ตั้งค่างาน), 04.2 (อนุมัตินักกีฬา), 05.2 (แก้ตาราง), 08.3 (บันทึกอันดับ), 08.4 (ออกเกียรติบัตร) — FR-11.1 ครอบคลุมเฉพาะ 'คะแนน/สิทธิ์' |

## 5. Requirement Feasibility

| FR | Input/Output ชัด | DB พร้อม | Permission พร้อม | Dependency | ความซับซ้อน | สรุป |
|---|---|---|---|---|---|---|
| FR-01.1 | △ | △ (ไม่มี approval/clone fields) | ✓ row 4 | — | กลาง | ทำได้หลังนิยาม Clone scope |
| FR-01.2 | △ | ✓ | ✓ row 5 | Storage | ต่ำ | ทำได้ |
| FR-01.3 | ✓ | ✓ | n/a | FR-01.2 | ต่ำ | ทำได้ |
| FR-02.1 | △ | △ (status ไม่มี enum) | ✓ row 6 | Scheduler | ต่ำ | ทำได้ |
| FR-02.2 | △ | ✓ | ✓ row 6 | Storage | ต่ำ | ทำได้ |
| FR-02.3 | ✓ | ✓ | ✓ row 3 | FR-02.1 | ต่ำ | ทำได้ |
| FR-03.1 | △ | ✓ | ✓ row 6 | FR-05.1 | ต่ำ | ทำได้ |
| FR-03.2 | ✗ | △ (score_type/params) | ✓ row 6 | — | สูง | ต้องนิยาม Format ก่อน |
| FR-04.1 | △ | ✓ | ✓ row 7 | — | ต่ำ | ทำได้ |
| FR-04.2 | △ | ✗ (ไม่มี entry_athletes/window) | ✓ row 7 | FR-04.1, FR-03.2 | กลาง | ติดปัญหา DB |
| FR-04.3 | △ | ✓ | △ (ผู้ออกไม่ชัด) | FR-04.2 | ต่ำ | ทำได้ |
| FR-05.1 | △ | ✓ | ✓ row 8 | — | ต่ำ | ทำได้ |
| FR-05.2 | △ | ✗ (ไม่มี end time/status enum) | ✓ row 8 | FR-05.1, FR-04.1 | กลาง | ติดปัญหา DB |
| FR-05.3 | ✗ | △ | ✓ row 8 | FR-05.2, FR-03.2 | สูง | ต้องนิยาม Constraint |
| FR-05.4 | ✓ | ✓ | ✓ row 3 | FR-05.2 | ต่ำ | ทำได้ |
| FR-06.1 | △ | ✓ | ✓ row 9 | FR-04.3, FR-05.2 | กลาง | ทำได้ |
| FR-06.2 | △ | △ (result_status enum) | ✓ row 9 | FR-03.2 | กลาง | ต้องนิยาม Workflow |
| FR-06.3 | △ | ✗ (client_request_id) | ✓ row 9 | FR-06.2 | สูง | ติดปัญหา DB/Policy |
| FR-07.1 | ✓ | ✓ | ✓ row 3 | FR-06.2, Redis | กลาง | ทำได้ |
| FR-07.2 | ✓ | ✓ | △ | FR-07.1 | กลาง | ทำได้ |
| FR-08.1 | △ | ✗ (loser routing/unlock state) | ✓ row 9 | FR-06.2, FR-11.1(P3) | สูง | ติด Dependency + DB |
| FR-08.2 | ✗ | △ | ✓ row 3 | FR-06.2 | สูง | ต้องนิยามกฎแต้ม |
| FR-08.3 | △ | ✓ | ✓ row 10 | FR-08.1/08.2 | กลาง | ต้องนิยาม Ranking rule |
| FR-08.4 | △ | ✗ (recipient/revoke) | ✓ row 10 | FR-08.3, entry_athletes | กลาง | ติดปัญหา DB |
| FR-09.1 | ✓ | n/a | ✓ row 3 | FR-05.4 | ต่ำ | ทำได้ |
| FR-09.2 | △ | ✓ | ✗ (Role PR) | FR-08.3 | ต่ำ | ทำได้หลังนิยาม Role |
| FR-09.3 | ✓ | n/a | ✓ | — | ต่ำ | ทำได้ |
| FR-10.1 | △ | ✗ (Web Push keys) | ✗ | FR-05.2, FR-09.1 | กลาง | ติดปัญหา DB |
| FR-11.1 | △ | △ (reason) | ✓ row 11 | — | กลาง | ทำได้ ต้องย้าย Phase |
| FR-11.2 | ✗ | ✗ (ไม่มี disputes) | ✗ (Guard conflict) | FR-11.1 | กลาง | ยังพัฒนาไม่ได้ |
| FR-12.1 | △ | ✓ | ✓ | — | กลาง | ทำได้ ต้องเพิ่ม Policy |
| FR-12.2 | ✗ | ✓ | ✓ row 10 | FR-08.3 | กลาง | ต้องมี Template |

**สรุป Feasibility (รวม 32 ข้อ):** ทำได้ทันที 15 ข้อ, ทำได้หลังนิยาม/ปรับ Phase 10 ข้อ, ติดปัญหา DB/Dependency 6 ข้อ (FR-04.2, FR-05.2, FR-06.3, FR-08.1, FR-08.4, FR-10.1) และยังพัฒนาไม่ได้ 1 ข้อ (FR-11.2)

## 6. ผลการตรวจรายข้อ (FR-by-FR)

### FR-01.1 · Multi-Tenant & Theme Studio · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 4 · Col E · Source Ref `A-F01` · Stack Fullstack · Status Not Started |
| Original | “Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้” |
| Actor | Super Admin (ระบุในข้อความ) |
| RBAC row | 4 |
| DB entities (ผู้ตรวจแมป) | `events`, `users`, `event_memberships` |
| Related NFR | NFR-03, NFR-06 |
| Test Cases | — (ไม่มี) |
| Findings | SRC-11, FRA-04, FRA-07, RBA-15, XDA-03, XDA-05 |
| Worst severity | HIGH |

### FR-01.2 · Multi-Tenant & Theme Studio · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 5 · Col E · Source Ref `A-F01` · Stack Fullstack · Status Not Started |
| Original | “Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview” |
| Actor | Event Admin (ระบุในข้อความ) |
| RBAC row | 5 |
| DB entities (ผู้ตรวจแมป) | `events` |
| Related NFR | NFR-01, NFR-02, NFR-05 |
| Test Cases | T01 |
| Findings | FRA-04, FRA-08 |
| Worst severity | MEDIUM |

### FR-01.3 · Multi-Tenant & Theme Studio · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 6 · Col E · Source Ref `NFR-05` · Stack Frontend · Status Not Started |
| Original | “คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก” |
| Actor | System (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | — (ไม่มี) |
| DB entities (ผู้ตรวจแมป) | `events` |
| Related NFR | NFR-05 |
| Test Cases | T09 |
| Findings | FRA-06, FRA-09 |
| Worst severity | MEDIUM |

### FR-02.1 · CMS ข่าวสารและสื่อ (News) · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 7 · Col E · Source Ref `A-F02` · Stack Fullstack · Status Not Started |
| Original | “Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ” |
| Actor | Event Admin (inferred from RBAC row 6) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 6 |
| DB entities (ผู้ตรวจแมป) | `news`, `users` |
| Related NFR | NFR-03 |
| Test Cases | — (ไม่มี) |
| Findings | FRA-04, FRA-05, FRA-10, XDA-03 |
| Worst severity | HIGH |

### FR-02.2 · CMS ข่าวสารและสื่อ (News) · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 8 · Col E · Source Ref `CMS` · Stack Fullstack · Status Not Started |
| Original | “แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery)” |
| Actor | Event Admin (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 6 |
| DB entities (ผู้ตรวจแมป) | `news`, `media_assets` |
| Related NFR | NFR-02 |
| Test Cases | — (ไม่มี) |
| Findings | SRC-05, FRA-04, FRA-05, FRA-11, XDA-03 |
| Worst severity | HIGH |

### FR-02.3 · CMS ข่าวสารและสื่อ (News) · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 9 · Col E · Source Ref `A-F02` · Stack Frontend · Status Not Started |
| Original | “ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน” |
| Actor | Public / Fan (ระบุในข้อความ) |
| RBAC row | 3, 6 |
| DB entities (ผู้ตรวจแมป) | `news`, `media_assets` |
| Related NFR | NFR-01, NFR-02 |
| Test Cases | — (ไม่มี) |
| Findings | FRA-12, XDA-03 |
| Worst severity | HIGH |

### FR-03.1 · CMS กีฬาและกติกา (Sports) · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 10 · Col E · Source Ref `A-F03` · Stack Fullstack · Status Not Started |
| Original | “เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน)” |
| Actor | Event Admin (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 6 |
| DB entities (ผู้ตรวจแมป) | `sports`, `venues` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-04, FRA-05, FRA-13, XDA-03 |
| Worst severity | HIGH |

### FR-03.2 · CMS กีฬาและกติกา (Sports) · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 11 · Col E · Source Ref `A-F03, A-F07` · Stack Backend/Frontend · Status Not Started |
| Original | “สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)” |
| Actor | Event Admin (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 6 |
| DB entities (ผู้ตรวจแมป) | `divisions` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-05, FRA-06, FRA-14, FRA-27, DBA-27, BRA-15, XDA-01, XDA-03 |
| Worst severity | HIGH |

### FR-04.1 · ทีม นักกีฬา และ E-ID · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 12 · Col E · Source Ref `A-F04` · Stack Backend/Frontend · Status Not Started |
| Original | “จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N” |
| Actor | Event Admin (inferred from RBAC row 7) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 7 |
| DB entities (ผู้ตรวจแมป) | `teams`, `entries` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-05, FRA-06, FRA-15, XDA-03 |
| Worst severity | HIGH |

### FR-04.2 · ทีม นักกีฬา และ E-ID · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 13 · Col E · Source Ref `B-Scope` · Stack Fullstack · Status Not Started |
| Original | “Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น” |
| Actor | Team Manager (ระบุในข้อความ) |
| RBAC row | 7 |
| DB entities (ผู้ตรวจแมป) | `athletes`, `teams`, `sports` |
| Related NFR | NFR-03 |
| Test Cases | T02 |
| Findings | FRA-04, FRA-16, DBA-08, XDA-05 |
| Worst severity | HIGH |

### FR-04.3 · ทีม นักกีฬา และ E-ID · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 14 · Col E · Source Ref `Differentiator` · Stack Fullstack · Status Not Started |
| Original | “ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม” |
| Actor | ไม่ระบุ (Event Admin/Team Manager?) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 7 |
| DB entities (ผู้ตรวจแมป) | `athletes` |
| Related NFR | — |
| Test Cases | T02 |
| Findings | FRA-05, FRA-17 |
| Worst severity | MEDIUM |

### FR-05.1 · สนาม แผนที่ และตารางแข่ง · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 15 · Col E · Source Ref `A-F05` · Stack Fullstack · Status Not Started |
| Original | “จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม” |
| Actor | Event Admin (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 8 |
| DB entities (ผู้ตรวจแมป) | `venues` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | SRC-06, FRA-04, FRA-05, FRA-06, FRA-18, XDA-03, XDA-04 |
| Worst severity | HIGH |

### FR-05.2 · สนาม แผนที่ และตารางแข่ง · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 16 · Col E · Source Ref `A-F05, B-F04` · Stack Backend/Frontend · Status Not Started |
| Original | “สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)” |
| Actor | Event Admin (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 8 |
| DB entities (ผู้ตรวจแมป) | `matches`, `venues`, `match_entries` |
| Related NFR | — |
| Test Cases | T03 |
| Findings | FRA-04, FRA-05, FRA-06, FRA-19, DBA-10, XDA-05 |
| Worst severity | HIGH |

### FR-05.3 · สนาม แผนที่ และตารางแข่ง · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 17 · Col E · Source Ref `C06` · Stack Backend · Status Not Started |
| Original | “Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม” |
| Actor | Event Admin / System (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 8 |
| DB entities (ผู้ตรวจแมป) | `matches`, `entries`, `venues` |
| Related NFR | — |
| Test Cases | T03 |
| Findings | FRA-05, FRA-06, FRA-20, DBA-10, XDA-01, XDA-05 |
| Worst severity | HIGH |

### FR-05.4 · สนาม แผนที่ และตารางแข่ง · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 18 · Col E · Source Ref `B-F01` · Stack Frontend · Status Not Started |
| Original | “ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ” |
| Actor | Public (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 3, 8 |
| DB entities (ผู้ตรวจแมป) | `matches`, `sports`, `teams`, `venues` |
| Related NFR | NFR-01, NFR-02 |
| Test Cases | — (ไม่มี) |
| Findings | SRC-05, XDA-03 |
| Worst severity | HIGH |

### FR-06.1 · เช็กอินสนามและ Scorekeeper PWA · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 19 · Col E · Source Ref `Differentiator` · Stack Fullstack · Status Not Started |
| Original | “Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์” |
| Actor | Scorekeeper (ระบุในข้อความ) |
| RBAC row | 9 |
| DB entities (ผู้ตรวจแมป) | `match_rosters`, `athletes`, `scorekeeper_assignments` |
| Related NFR | NFR-01 |
| Test Cases | T04 |
| Findings | FRA-21 |
| Worst severity | MEDIUM |

### FR-06.2 · เช็กอินสนามและ Scorekeeper PWA · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 20 · Col E · Source Ref `A-F06` · Stack Fullstack · Status Not Started |
| Original | “Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports” |
| Actor | Scorekeeper (ระบุในข้อความ) |
| RBAC row | 9 |
| DB entities (ผู้ตรวจแมป) | `matches`, `match_entries`, `scorekeeper_assignments` |
| Related NFR | NFR-01 |
| Test Cases | — (ไม่มี) |
| Findings | FRA-04, FRA-06, FRA-22, XDA-03 |
| Worst severity | HIGH |

### FR-06.3 · เช็กอินสนามและ Scorekeeper PWA · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 21 · Col E · Source Ref `NFR-02` · Stack Frontend · Status Not Started |
| Original | “Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต” |
| Actor | Scorekeeper / System (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 9 |
| DB entities (ผู้ตรวจแมป) | `matches`, `match_entries` |
| Related NFR | NFR-04 |
| Test Cases | T10 |
| Findings | SRC-10, FRA-06, FRA-23, NFRA-06, XDA-02, XDA-05 |
| Worst severity | HIGH |

### FR-07.1 · Real-Time Live & OBS Overlay · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 22 · Col E · Source Ref `B-F09` · Stack Fullstack · Status Not Started |
| Original | “Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh” |
| Actor | Public / System (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 3 |
| DB entities (ผู้ตรวจแมป) | `matches`, `match_entries` |
| Related NFR | NFR-02, NFR-06 |
| Test Cases | T04 |
| Findings | SRC-10, FRA-06, FRA-24 |
| Worst severity | MEDIUM |

### FR-07.2 · Real-Time Live & OBS Overlay · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 23 · Col E · Source Ref `Differentiator` · Stack Fullstack · Status Not Started |
| Original | “สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ)” |
| Actor | ทีมไลฟ์สด (ไม่อยู่ใน RBAC) (ระบุในข้อความ) |
| RBAC row | 3 |
| DB entities (ผู้ตรวจแมป) | `matches`, `teams` |
| Related NFR | NFR-02 |
| Test Cases | T04 |
| Findings | FRA-05, FRA-25, XDA-04 |
| Worst severity | MEDIUM |

### FR-08.1 · Bracket อันดับ เหรียญ และ E-Cert · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 24 · Col E · Source Ref `A-F07, B-F05` · Stack Fullstack · Status Not Started |
| Original | “แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)” |
| Actor | System + Event Admin (unlock) (ระบุในข้อความ) |
| RBAC row | 9 |
| DB entities (ผู้ตรวจแมป) | `matches`, `match_entries`, `audit_logs` |
| Related NFR | NFR-04 |
| Test Cases | T05, T07 |
| Findings | FRA-04, FRA-05, FRA-06, FRA-26, FRA-34, NFRA-10, BRA-02, BRA-15, XDA-01 |
| Worst severity | CRITICAL |

### FR-08.2 · Bracket อันดับ เหรียญ และ E-Cert · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 25 · Col E · Source Ref `Tournament` · Stack Backend · Status Not Started |
| Original | “คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต)” |
| Actor | System (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 3 |
| DB entities (ผู้ตรวจแมป) | `match_entries`, `divisions`, `entries` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-05, FRA-27, XDA-01, XDA-03 |
| Worst severity | HIGH |

### FR-08.3 · Bracket อันดับ เหรียญ และ E-Cert · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 26 · Col E · Source Ref `A-F07, B-F06` · Stack Fullstack · Status Not Started |
| Original | “บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ” |
| Actor | Event Admin (inferred row 10) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 10 |
| DB entities (ผู้ตรวจแมป) | `placements` |
| Related NFR | NFR-04 |
| Test Cases | T05 |
| Findings | FRA-04, FRA-05, FRA-06, FRA-28, NFRA-10, DBA-27, BRA-15 |
| Worst severity | HIGH |

### FR-08.4 · Bracket อันดับ เหรียญ และ E-Cert · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 27 · Col E · Source Ref `Differentiator` · Stack Backend/Frontend · Status Not Started |
| Original | “สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ” |
| Actor | Event Admin (inferred row 10) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 10 |
| DB entities (ผู้ตรวจแมป) | `certificates`, `placements`, `athletes` |
| Related NFR | — |
| Test Cases | T05 |
| Findings | FRA-05, FRA-29, NFRA-10, DBA-08, XDA-01, XDA-05 |
| Worst severity | HIGH |

### FR-09.1 · Fan Mode, PR Card และผู้พัฒนา · Phase 2

| Field | Value |
|---|---|
| Evidence | `FR` · Row 28 · Col E · Source Ref `B-F08` · Stack Frontend · Status Not Started |
| Original | “Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก” |
| Actor | Public / Fan (ระบุในข้อความ) |
| RBAC row | 3 |
| DB entities (ผู้ตรวจแมป) | — (ไม่ใช้ DB) |
| Related NFR | NFR-01 |
| Test Cases | — (ไม่มี) |
| Findings | FRA-30, XDA-03, XDA-08 |
| Worst severity | HIGH |

### FR-09.2 · Fan Mode, PR Card และผู้พัฒนา · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 29 · Col E · Source Ref `Differentiator` · Stack Frontend · Status Not Started |
| Original | “Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที” |
| Actor | ฝ่าย PR (ไม่อยู่ใน RBAC) (ระบุในข้อความ) |
| RBAC row | — (ไม่มี) |
| DB entities (ผู้ตรวจแมป) | `matches`, `match_entries`, `placements` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-06, FRA-31, RBA-13, XDA-03, XDA-04 |
| Worst severity | HIGH |

### FR-09.3 · Fan Mode, PR Card และผู้พัฒนา · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 30 · Col E · Source Ref `A-F08, B-F07` · Stack Frontend · Status Not Started |
| Original | “ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ)” |
| Actor | Public (inferred) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 3 |
| DB entities (ผู้ตรวจแมป) | `events`, `matches` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-04, FRA-32, XDA-03 |
| Worst severity | HIGH |

### FR-10.1 · ระบบแจ้งเตือนหลายช่องทาง · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 31 · Col E · Source Ref `B-F09` · Stack Backend · Status Not Started |
| Original | “แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API” |
| Actor | System (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | — (ไม่มี) |
| DB entities (ผู้ตรวจแมป) | `push_subscriptions`, `matches` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | SRC-07, SRC-10, FRA-04, FRA-33, BRA-13, BRA-17, XDA-03, XDA-04, XDA-05, XDA-08 |
| Worst severity | HIGH |

### FR-11.1 · Audit Log และข้อพิพาทผลแข่ง · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 32 · Col E · Source Ref `Integrity` · Stack Backend/Frontend · Status Not Started |
| Original | “บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง” |
| Actor | System + Event Admin/Super Admin (view) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 11, 9 |
| DB entities (ผู้ตรวจแมป) | `audit_logs` |
| Related NFR | NFR-04 |
| Test Cases | T07 |
| Findings | FRA-04, FRA-05, FRA-34, NFRA-06, XDA-01 |
| Worst severity | HIGH |

### FR-11.2 · Audit Log และข้อพิพาทผลแข่ง · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 33 · Col E · Source Ref `Integrity` · Stack Fullstack · Status Not Started |
| Original | “Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล” |
| Actor | Team Manager → Event Admin (ระบุในข้อความ) |
| RBAC row | 9, 11 |
| DB entities (ผู้ตรวจแมป) | `audit_logs` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-35, RBA-02, DBA-07, XDA-03, XDA-05 |
| Worst severity | HIGH |

### FR-12.1 · Auth, Multi-Tenant RBAC & Export · Phase 1

| Field | Value |
|---|---|
| Evidence | `FR` · Row 34 · Col E · Source Ref `B-F03, A-D07` · Stack Backend/Frontend · Status Not Started |
| Original | “เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน” |
| Actor | ผู้ใช้ที่มีบัญชีทุก Role (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | L1-L4 |
| DB entities (ผู้ตรวจแมป) | `users`, `refresh_tokens`, `event_memberships` |
| Related NFR | NFR-03 |
| Test Cases | — (ไม่มี) |
| Findings | FRA-04, FRA-36, XDA-03, XDA-07 |
| Worst severity | HIGH |

### FR-12.2 · Auth, Multi-Tenant RBAC & Export · Phase 3

| Field | Value |
|---|---|
| Evidence | `FR` · Row 35 · Col E · Source Ref `B-F10` · Stack Backend · Status Not Started |
| Original | “Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน” |
| Actor | Event Admin (inferred row 10) (ไม่ได้ระบุ — ผู้ตรวจอนุมาน) |
| RBAC row | 10 |
| DB entities (ผู้ตรวจแมป) | `placements`, `matches`, `match_entries` |
| Related NFR | — |
| Test Cases | — (ไม่มี) |
| Findings | FRA-05, FRA-37, XDA-03 |
| Worst severity | HIGH |

## 7. Findings Register — Functional Requirements

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| FRA-01 | MISSING | HIGH | P1-Must | FR ทั้ง 32 ข้อ | ชีต FR มีเพียง 7 คอลัมน์ (ID, Module, Phase, Source Ref, Description, Stack, Status) จาก 18 คุณลักษณะที่ต้องมี ขาด Name, Actor, Trigger, Pre… |
| FRA-02 | MISSING | HIGH | P1-Must | FR ทั้ง 32 ข้อ | ไม่มี Acceptance Criteria รายข้อ มีเพียง Test Case รวม 10 ข้อ (T01–T10) ที่อ้างถึง FR 14 ข้อ อีก 18 ข้อไม่มีเกณฑ์ตรวจรับใดๆ (ดู XDA-03) |
| FRA-07 | AMBIGUOUS | HIGH | P1-Must | FR-01.1 | 'อนุมัติสร้างงาน' ไม่ระบุว่าใครยื่นคำขอ ใช้ข้อมูลอะไร มีสถานะงานใดบ้าง และ 'โคลนโครงสร้างกติกา' คัดลอกอะไรบ้าง (Sports? Divisions? Venues? T… |
| FRA-14 | CONFLICT | HIGH | P1-Must | FR-03.2 | รูปแบบแข่ง 'esports' จัดหมวดผิด เพราะ E-Sports คือชนิดกีฬาซึ่งแข่งแบบ knockout/round robin ได้เช่นกัน, รูปแบบ 'ranking' (เช่น กรีฑา/ว่ายน้ำ)… |
| FRA-16 | CONFLICT | HIGH | P1-Must | FR-04.2 | 'กันชื่อซ้ำข้ามทีม/รุ่น' ขัดกับการที่นักกีฬา 1 คนลงได้หลายรุ่น/หลายกีฬา (M:N) ถ้าตีความว่าห้ามซ้ำข้ามรุ่น, 'ตรวจโควตา' ทำไม่ได้เพราะไม่มีตาร… |
| FRA-19 | AMBIGUOUS | HIGH | P1-Must | FR-05.2 | 'รองรับ 5 สถานะ' แต่ไม่มีการระบุชื่อสถานะในไฟล์ใดเลย (matches.status ไม่มี enum), Conflict Detection ต้องรู้เวลาสิ้นสุดแต่ matches มีเพียง s… |
| FRA-22 | MISSING | HIGH | P1-Must | FR-06.2 | ไม่มี Workflow การส่งผลแล้วยืนยันผล ทั้งที่ DB มี reported_by/verified_by/result_status และ RBAC!E9 ระบุ 'ยืนยัน', ไม่มีกฎตรวจคะแนนตามประเภท… |
| FRA-23 | MISSING | HIGH | P1-Must | FR-06.3 | 'ซิงค์อัตโนมัติ' ไม่ระบุนโยบายเมื่อข้อมูลชนกัน (Server มีผลใหม่กว่า), ไม่ระบุกรณี Access Token (15–30 นาที) หมดอายุขณะออฟไลน์ และ client_req… |
| FRA-26 | AMBIGUOUS | HIGH | P1-Must | FR-08.1 | ไม่ระบุว่าการเลื่อนผู้ชนะเกิดตอนส่งผลหรือตอนยืนยันผล, ไม่ระบุวิธีจัดการผลเสมอใน Knockout และเมื่อ Event Admin ปลดล็อกแล้วเปลี่ยนผู้ชนะหลังรอ… |
| FRA-27 | CONFLICT | HIGH | P1-Must | FR-08.2 | ตารางคะแนน Round Robin อยู่ Phase 3 แต่รูปแบบ round_robin เปิดใช้ตั้งแต่ Phase 1 (FR-03.2) และ Use Case 1 ต้องใช้ Round Robin, ลำดับ Tie-bre… |
| FRA-28 | AMBIGUOUS | HIGH | P1-Must | FR-08.3 | ไม่ระบุว่าอันดับบันทึกเองหรือคำนวณจาก Bracket/Standings, ไม่ระบุวิธีเรียงตารางเหรียญ (Gold-first หรือคะแนนรวม), ไม่ระบุที่มาของ placements.p… |
| FRA-29 | MISSING | HIGH | P1-Must | FR-08.4 | ระบุผู้รับเกียรติบัตรไม่ได้ว่า 'นักกีฬาที่ได้เหรียญ' คือใคร เพราะไม่มีตารางผูกนักกีฬากับ Entry (มีเพียง match_rosters รายแมตช์), certificate… |
| FRA-34 | CONFLICT | HIGH | P1-Must | FR-11.1 | Audit Log อยู่ Phase 3 แต่ RULE-03 (ใช้กับ FR-08.1 ใน Phase 1) บังคับให้บันทึกลง audit_logs เมื่อปลดล็อก และ NFR-04 กำหนด 'Audit Log ทุกการแ… |
| FRA-35 | MISSING | HIGH | P1-Must | FR-11.2 | ไม่มี Dispute Lifecycle (ยื่น/รับเรื่อง/รับ/ปฏิเสธ), กำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา และไม่มีตาราง disputes (มีเพียง audit_… |
| FRA-36 | MISSING | HIGH | P1-Must | FR-12.1 | ไม่มีนโยบายรหัสผ่าน, ลืม/รีเซ็ตรหัสผ่าน, การล็อกบัญชีเมื่อเดารหัส, อายุ Refresh Token/Rotation และไม่ระบุว่าล็อกอินด้วย username หรือ email … |
| FRA-03 | MISSING | MEDIUM | P2-Should | FR ทั้ง 32 ข้อ | ไม่มีคอลัมน์ Priority (ระยะพัฒนา Phase ไม่ใช่ลำดับความสำคัญทางธุรกิจ) ถ้าเวลาไม่พอจึงตัดสินใจลด Scope ไม่ได้ |
| FRA-04 | ISSUE | MEDIUM | P2-Should | FR-01.1, 01.2, 02.1, 02.2, 03.1, 04.2, 05.1, 05.2,… | FR 15 ข้อไม่เป็น Atomic คือรวมหลายความสามารถไว้ในข้อเดียว เช่น FR-02.2 (Ticker + Gallery), FR-09.3 (Share + หน้าผู้พัฒนา), FR-08.1 (แสดง Bra… |
| FRA-05 | AMBIGUOUS | MEDIUM | P1-Must | FR-02.1, 02.2, 03.1, 03.2, 04.1, 04.3, 05.1, 05.2,… | FR 15 ข้อไม่ระบุ Actor ต้องเดาเอาจากชีต RBAC และบางข้อ RBAC ก็ไม่ระบุผู้ทำ เช่น ใครเป็นผู้ออก E-ID (FR-04.3) ใครสร้าง OBS URL (FR-07.2) |
| FRA-06 | AMBIGUOUS | MEDIUM | P2-Should | Vague terms | พบคำที่ไม่มีเกณฑ์วัด เช่น 'อัตโนมัติ' (FR-01.3, 05.3, 06.3, 08.1, 08.3), 'ทันที' (FR-05.2, 07.1, 09.2), 'หรือมากกว่า' (FR-04.1), 'รองรับ' (F… |
| FRA-10 | MISSING | MEDIUM | P2-Should | FR-02.1 | สถานะ 'scheduled' ต้องมีกลไกเผยแพร่ตามเวลา (Job) แต่ไม่ได้ระบุ, หมวดหมู่เป็นข้อความอิสระ (news.category), ไม่มีสถานะ Unpublish/Archive และไม… |
| FRA-13 | AMBIGUOUS | MEDIUM | P2-Should | FR-03.1 | 'ปิดแสดงผลชนิดกีฬา' ไม่ระบุผลกระทบต่อแมตช์/ตาราง/เหรียญที่มีอยู่ ไม่ระบุข้อจำกัดไฟล์ PDF กติกา และโควตามีเฉพาะ max_athletes_per_team (ไม่มีจ… |
| FRA-15 | AMBIGUOUS | MEDIUM | P2-Should | FR-04.1 | '4–6 ทีมหรือมากกว่า' ไม่มีขอบเขต, ไม่บังคับชื่อทีมไม่ซ้ำ และ 'ผูกทีมลงแข่งหลายกีฬาแบบ M:N' ถูก implement ผ่าน entries ที่ UNIQUE(division_id… |
| FRA-17 | MISSING | MEDIUM | P2-Should | FR-04.3 | ไม่ระบุเงื่อนไขการออก E-ID (ต้อง is_verified ก่อนหรือไม่), การยกเลิก/ออกใหม่เมื่อบัตรรั่วไหล และ QR แบบ Static ที่ถูกแคปหน้าจอส่งต่อได้ ซึ่ง… |
| FRA-20 | MISSING | MEDIUM | P2-Should | FR-05.3 | ไม่ระบุ Input/Constraint ของ Auto-Scheduler (ช่วงเวลาที่ใช้ได้ของสนาม, ระยะพักขั้นต่ำของทีม, ระยะเวลาแมตช์, วิธีวาง Seed/Bye) ทำให้ทดสอบ T03… |
| FRA-21 | MISSING | MEDIUM | P2-Should | FR-06.1 | ไม่ระบุกฎการ Check-in: นักกีฬาต้องอยู่ในทีม/Entry ของแมตช์, ต้องได้รับการยืนยันแล้ว, ช่วงเวลา Check-in, การจัดการเมื่อสแกนไม่ผ่าน, ผู้เล่นขั… |
| FRA-24 | AMBIGUOUS | MEDIUM | P2-Should | FR-07.1 | ไม่ระบุว่า Live Score แสดงผลชั่วคราว (ยังไม่ยืนยัน) หรือเฉพาะผลที่ยืนยันแล้ว และยังเลือกระหว่าง WebSocket กับ SSE ไม่ได้ |
| FRA-31 | AMBIGUOUS | MEDIUM | P2-Should | FR-09.2 | 'สำหรับฝ่าย PR' แต่ไม่มี Role PR ใน RBAC (มี 5 Role) ไม่ระบุว่าใครสร้าง Social Card ได้ และ html2canvas ต้องใช้ CORS กับรูปบน R2/S3 |
| FRA-33 | CONFLICT | MEDIUM | P2-Should | FR-10.1 | Web Push ต้องเก็บ endpoint + keys (p256dh, auth) แต่ push_subscriptions มีเพียง endpoint_or_line_id, ไม่มี Flow สมัคร/ยกเลิก, LINE Messaging… |
| FRA-08 | AMBIGUOUS | LOW | P3-Could | FR-01.2 | ไม่ระบุข้อจำกัดไฟล์ (ชนิด/ขนาด/สัดส่วน), รายการฟอนต์ที่ให้เลือก, 'โหมดสว่าง/มืด' เป็นค่าเริ่มต้นของงานหรือให้ผู้ใช้สลับเอง และการแก้ธีมมีขั้… |
| FRA-09 | RECOMMENDATION | LOW | P3-Could | FR-01.3 | CONFIRMED: วัดผลได้ผ่าน NFR-05 (≥4.5:1) และ T09 ข้อเสนอแนะ: ระบบมีสีทีม (teams.color_hex) ที่ใช้บน Badge/Bracket/OBS ด้วย แต่ FR-01.3 ครอบคล… |
| FRA-11 | ISSUE | LOW | P3-Could | FR-02.2 | รวม 2 ฟีเจอร์ไว้ในข้อเดียว, Ticker ไม่มีเวลาหมดอายุ, Gallery ไม่ระบุผู้อัปโหลด การคัดกรอง และความยินยอมของบุคคลในภาพ (PDPA) |
| FRA-12 | AMBIGUOUS | LOW | P2-Should | FR-02.3 | ไม่ระบุกฎการมองเห็น (แสดงเฉพาะ status=published และงานที่ is_public เท่านั้นหรือไม่) แม้ RBAC!B3 จะระบุ 'เฉพาะงานที่เปิดสาธารณะ' |
| FRA-18 | AMBIGUOUS | LOW | P3-Could | FR-05.1 | ไม่ระบุว่าการสแกน 'QR Code แยกตามสนาม' ทำอะไร (เปิดตารางของสนาม? เช็กอิน Scorekeeper?) และ venues.qr_code_token ไม่มี UNIQUE |
| FRA-25 | MISSING | LOW | P3-Could | FR-07.2 | ไม่ระบุผู้สร้าง OBS URL, อายุและการหมุนเวียน/เพิกถอน obs_overlay_token และ Overlay ผูกระดับแมตช์ ซึ่งทีมไลฟ์ต้องเปลี่ยน URL ทุกแมตช์ |
| FRA-32 | ISSUE | LOW | P3-Could | FR-09.3 | รวม 2 เรื่องที่ไม่เกี่ยวกัน (ปุ่มแชร์ + หน้าผู้พัฒนา) และไม่มีแหล่งข้อมูลของหน้าผู้พัฒนาใน DB |
| FRA-37 | AMBIGUOUS | LOW | P3-Could | FR-12.2 | ไม่ระบุเนื้อหา/รูปแบบรายงาน 'ฉบับทางการ' และเงื่อนไขว่าผลต้องได้รับการรับรองครบก่อน Export |
| FRA-30 | CONFIRMED | INFO | P4-Future | FR-09.1 | ชัดเจนและทำได้จริง (localStorage, ไม่มีข้อมูลฝั่ง Server) ข้อจำกัด: ข้อมูลผูกกับอุปกรณ์/เบราว์เซอร์ และไม่เชื่อมกับ push_subscriptions |

### 7.1 รายละเอียดพร้อมหลักฐาน

#### FRA-01 — FR ทั้ง 32 ข้อ

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 3 · Col A · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“รหัสข้อกำหนด (FR ID)”<br><br>`FR` · Row 3 · Col B · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“หมวดหมู่โมดูล (Module)”<br><br>`FR` · Row 3 · Col C · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“ระยะพัฒนา (Phase)”<br><br>`FR` · Row 3 · Col D · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“รหัสอ้างอิง (Source Ref)”<br><br>`FR` · Row 3 · Col E · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specification)”<br><br>`FR` · Row 3 · Col F · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“ฝั่งการพัฒนา (Stack)”<br><br>`FR` · Row 3 · Col G · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“สถานะ (Status)” |
| Audit Finding / Explanation | ชีต FR มีเพียง 7 คอลัมน์ (ID, Module, Phase, Source Ref, Description, Stack, Status) จาก 18 คุณลักษณะที่ต้องมี ขาด Name, Actor, Trigger, Preconditions, Main/Alternative/Exception Flow, Input, Output, Validation Rules, Expected Result, BR Ref, Related Entities, Priority, Acceptance Criteria ในทุกข้อ (ภาพรวม 5 จาก 18 คุณลักษณะ พร้อมบางส่วนแฝงอยู่ใน Description) |
| Recommendation | ขยายเป็นแม่แบบ Use Case/SRS ต่อข้อ หรือทำ SRS ที่อ้าง FR ID เดิมโดยไม่เปลี่ยนรหัส |

#### FRA-02 — FR ทั้ง 32 ข้อ

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 3 · Col E · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specification)”<br><br>`NFR` · Row 13 · Col A · ID/Entity: รหัสทดสอบ (Test ID)<br>“รหัสทดสอบ (Test ID)” |
| Audit Finding / Explanation | ไม่มี Acceptance Criteria รายข้อ มีเพียง Test Case รวม 10 ข้อ (T01–T10) ที่อ้างถึง FR 14 ข้อ อีก 18 ข้อไม่มีเกณฑ์ตรวจรับใดๆ (ดู XDA-03) |
| Recommendation | เขียน Acceptance Criteria แบบ Given/When/Then ให้ทุก FR |

#### FRA-03 — FR ทั้ง 32 ข้อ

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 3 · Col C · ID/Entity: รหัสข้อกำหนด (FR ID)<br>“ระยะพัฒนา (Phase)” |
| Audit Finding / Explanation | ไม่มีคอลัมน์ Priority (ระยะพัฒนา Phase ไม่ใช่ลำดับความสำคัญทางธุรกิจ) ถ้าเวลาไม่พอจึงตัดสินใจลด Scope ไม่ได้ |
| Recommendation | เพิ่ม Priority แบบ MoSCoW แยกจาก Phase |

#### FRA-04 — FR-01.1, 01.2, 02.1, 02.2, 03.1, 04.2, 05.1, 05.2, 06.2, 08.1, 08.3, 09.3, 10.1, 11.1, 12.1

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 4 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.1<br>“Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้”<br><br>`FR` · Row 5 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.2<br>“Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview”<br><br>`FR` · Row 8 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-02.2<br>“แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery)”<br><br>`FR` · Row 13 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.2<br>“Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น”<br><br>`FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br><br>`FR` · Row 20 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-06.2<br>“Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports”<br><br>`FR` · Row 30 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.3<br>“ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ)” |
| Audit Finding / Explanation | FR 15 ข้อไม่เป็น Atomic คือรวมหลายความสามารถไว้ในข้อเดียว เช่น FR-02.2 (Ticker + Gallery), FR-09.3 (Share + หน้าผู้พัฒนา), FR-08.1 (แสดง Bracket + Auto-advance + Lock/Unlock), FR-06.2 (Scope + UI + Score types) ทำให้ทดสอบ ประเมินงาน และติดตามสถานะรายข้อได้ยาก |
| Recommendation | แตกเป็น Sub-requirement โดยคงรหัสเดิมเป็นรหัสแม่ (เช่น FR-08.1a/b/c) โดยไม่เปลี่ยน ID เดิม |

#### FRA-05 — FR-02.1, 02.2, 03.1, 03.2, 04.1, 04.3, 05.1, 05.2, 05.3, 08.1, 08.2, 08.3, 08.4, 11.1, 12.2

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 7 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-02.1<br>“Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ”<br><br>`FR` · Row 10 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.1<br>“เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน)”<br><br>`FR` · Row 11 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.2<br>“สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br><br>`FR` · Row 12 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.1<br>“จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N”<br><br>`FR` · Row 15 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.1<br>“จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม”<br><br>`FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br><br>`FR` · Row 24 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.1<br>“แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)” |
| Audit Finding / Explanation | FR 15 ข้อไม่ระบุ Actor ต้องเดาเอาจากชีต RBAC และบางข้อ RBAC ก็ไม่ระบุผู้ทำ เช่น ใครเป็นผู้ออก E-ID (FR-04.3) ใครสร้าง OBS URL (FR-07.2) |
| Recommendation | ระบุ Primary Actor และ Supporting Actor ในทุก FR |

#### FRA-06 — Vague terms

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 6 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.3<br>“คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก”<br><br>`FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br><br>`FR` · Row 22 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-07.1<br>“Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh”<br><br>`FR` · Row 12 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.1<br>“จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N”<br><br>`FR` · Row 29 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.2<br>“Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที” |
| Audit Finding / Explanation | พบคำที่ไม่มีเกณฑ์วัด เช่น 'อัตโนมัติ' (FR-01.3, 05.3, 06.3, 08.1, 08.3), 'ทันที' (FR-05.2, 07.1, 09.2), 'หรือมากกว่า' (FR-04.1), 'รองรับ' (FR-03.2, 06.2), 'จัดการ' (FR-04.1, 05.1) |
| Recommendation | ระบุเงื่อนไขกระตุ้น ขอบเขต และเกณฑ์วัด เช่น 'ภายใน ≤1 วินาทีหลังผลได้รับการยืนยัน' หรือ 'สูงสุด N ทีม' |

#### FRA-07 — FR-01.1

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 4 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.1<br>“Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้” |
| Audit Finding / Explanation | 'อนุมัติสร้างงาน' ไม่ระบุว่าใครยื่นคำขอ ใช้ข้อมูลอะไร มีสถานะงานใดบ้าง และ 'โคลนโครงสร้างกติกา' คัดลอกอะไรบ้าง (Sports? Divisions? Venues? Theme? Teams?) อีกทั้ง events ไม่มีฟิลด์ approved_by หรือ cloned_from |
| Recommendation | กำหนด Clone Scope, สถานะงาน, ข้อมูลขั้นต่ำ, กฎของ slug (รูปแบบ/คำสงวน) และการแต่งตั้ง Event Admin คนแรก |

#### FRA-08 — FR-01.2

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 5 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.2<br>“Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview” |
| Audit Finding / Explanation | ไม่ระบุข้อจำกัดไฟล์ (ชนิด/ขนาด/สัดส่วน), รายการฟอนต์ที่ให้เลือก, 'โหมดสว่าง/มืด' เป็นค่าเริ่มต้นของงานหรือให้ผู้ใช้สลับเอง และการแก้ธีมมีขั้น Draft/Publish หรือไม่ |
| Recommendation | ระบุ Validation และพฤติกรรมของ Preview/Publish |

#### FRA-09 — FR-01.3

| Field | Value |
|---|---|
| Status | **RECOMMENDATION** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 6 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.3<br>“คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก”<br><br>`NFR` · Row 7 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-05<br>“Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ”<br><br>`Database` · Row 11 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: teams<br>“id (PK), event_id (FK), name, short_name, color_hex, logo_url, created_at” |
| Audit Finding / Explanation | CONFIRMED: วัดผลได้ผ่าน NFR-05 (≥4.5:1) และ T09 ข้อเสนอแนะ: ระบบมีสีทีม (teams.color_hex) ที่ใช้บน Badge/Bracket/OBS ด้วย แต่ FR-01.3 ครอบคลุมเฉพาะ 'สีธีม' |
| Recommendation | ขยาย Auto-Contrast ให้ครอบคลุม teams.color_hex และ Overlay |

#### FRA-10 — FR-02.1

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 7 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-02.1<br>“Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ”<br><br>`Database` · Row 19 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: news<br>“id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at” |
| Audit Finding / Explanation | สถานะ 'scheduled' ต้องมีกลไกเผยแพร่ตามเวลา (Job) แต่ไม่ได้ระบุ, หมวดหมู่เป็นข้อความอิสระ (news.category), ไม่มีสถานะ Unpublish/Archive และไม่ระบุว่าการลบ (RBAC!E6) เป็น Hard หรือ Soft delete |
| Recommendation | ระบุ State Machine ของข่าว, Scheduler และ Master หมวดหมู่ |

#### FRA-11 — FR-02.2

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 8 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-02.2<br>“แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery)”<br><br>`Database` · Row 20 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: media_assets<br>“id (PK), event_id (FK), match_id (FK nullable), file_url, caption, uploaded_by (FK users), created_at” |
| Audit Finding / Explanation | รวม 2 ฟีเจอร์ไว้ในข้อเดียว, Ticker ไม่มีเวลาหมดอายุ, Gallery ไม่ระบุผู้อัปโหลด การคัดกรอง และความยินยอมของบุคคลในภาพ (PDPA) |
| Recommendation | แยกเป็น 2 FR และเพิ่ม Ticker expiry และนโยบายสื่อ |

#### FRA-12 — FR-02.3

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 9 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-02.3<br>“ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน”<br><br>`RBAC` · Row 3 · Col B — Public / Fan (ผู้ชมทั่วไป) · ID/Entity: ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS<br>“ดูได้ (เฉพาะงานที่เปิดสาธารณะ)” |
| Audit Finding / Explanation | ไม่ระบุกฎการมองเห็น (แสดงเฉพาะ status=published และงานที่ is_public เท่านั้นหรือไม่) แม้ RBAC!B3 จะระบุ 'เฉพาะงานที่เปิดสาธารณะ' |
| Recommendation | เพิ่ม Visibility Rules ใน FR |

#### FRA-13 — FR-03.1

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 10 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.1<br>“เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน)”<br><br>`Database` · Row 9 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: sports<br>“id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active” |
| Audit Finding / Explanation | 'ปิดแสดงผลชนิดกีฬา' ไม่ระบุผลกระทบต่อแมตช์/ตาราง/เหรียญที่มีอยู่ ไม่ระบุข้อจำกัดไฟล์ PDF กติกา และโควตามีเฉพาะ max_athletes_per_team (ไม่มีจำนวนขั้นต่ำ ไม่มีโควตาระดับรุ่น) |
| Recommendation | ระบุผลของการซ่อนกีฬาต่อหน้าสาธารณะและผลรวมเหรียญ และระบุโควตา min/max ระดับที่ถูกต้อง |

#### FRA-14 — FR-03.2

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 11 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.2<br>“สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)”<br><br>`Database` · Row 10 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: divisions<br>“CHECK (format IN ('knockout','round_robin','group_knockout','ranking','esports'))” |
| Audit Finding / Explanation | รูปแบบแข่ง 'esports' จัดหมวดผิด เพราะ E-Sports คือชนิดกีฬาซึ่งแข่งแบบ knockout/round robin ได้เช่นกัน, รูปแบบ 'ranking' (เช่น กรีฑา/ว่ายน้ำ) ไม่มีโครงสร้างข้อมูลรองรับ (ดู DBA-12), score_type ไม่ระบุค่าที่เป็นไปได้ และ group_knockout ไม่ระบุจำนวนกลุ่ม/จำนวนทีมที่เข้ารอบ |
| Recommendation | แยก 'format' ออกจาก 'score_type/sport type', กำหนด enum score_type และพารามิเตอร์ของแต่ละ format |

#### FRA-15 — FR-04.1

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 12 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.1<br>“จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N”<br><br>`Database` · Row 13 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: entries<br>“UNIQUE(division_id, team_id)” |
| Audit Finding / Explanation | '4–6 ทีมหรือมากกว่า' ไม่มีขอบเขต, ไม่บังคับชื่อทีมไม่ซ้ำ และ 'ผูกทีมลงแข่งหลายกีฬาแบบ M:N' ถูก implement ผ่าน entries ที่ UNIQUE(division_id, team_id) ซึ่งห้ามทีมเดียวส่งมากกว่า 1 Entry ต่อรุ่น (เช่น แบดมินตันคู่ 2 คู่ต่อสี) |
| Recommendation | ยืนยันจำนวน Entry สูงสุดต่อทีมต่อรุ่น และกำหนด Unique ชื่อทีม |

#### FRA-16 — FR-04.2

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 13 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.2<br>“Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น”<br><br>`Database` · Row 12 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: athletes<br>“UNIQUE(event_id, student_code), UNIQUE(e_id_qr_token)”<br><br>`RBAC` · Row 7 · Col D — Team Manager (ผู้จัดการทีม) · ID/Entity: ลงทะเบียนทีมและนักกีฬา / ออก E-ID<br>“ส่ง/แก้ไขรายชื่อนักกีฬาทีมตนก่อนปิดรับ” |
| Audit Finding / Explanation | 'กันชื่อซ้ำข้ามทีม/รุ่น' ขัดกับการที่นักกีฬา 1 คนลงได้หลายรุ่น/หลายกีฬา (M:N) ถ้าตีความว่าห้ามซ้ำข้ามรุ่น, 'ตรวจโควตา' ทำไม่ได้เพราะไม่มีตารางผูกนักกีฬากับกีฬา/รุ่น (DBA-08), ไม่มีช่วงเวลาเปิด/ปิดรับสมัครทั้งที่ RBAC!D7 ระบุ 'ก่อนปิดรับ' และไม่ได้นิยามเกณฑ์คุณสมบัติ (Eligibility) |
| Recommendation | นิยามกฎซ้ำให้ชัด (ซ้ำข้ามทีม = ห้าม, ข้ามรุ่น = อนุญาตตามโควตา), เพิ่ม Registration Window และ Eligibility Rules |

#### FRA-17 — FR-04.3

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 14 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.3<br>“ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม”<br><br>`Database` · Row 12 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: athletes<br>“id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN)” |
| Audit Finding / Explanation | ไม่ระบุเงื่อนไขการออก E-ID (ต้อง is_verified ก่อนหรือไม่), การยกเลิก/ออกใหม่เมื่อบัตรรั่วไหล และ QR แบบ Static ที่ถูกแคปหน้าจอส่งต่อได้ ซึ่งขัดกับเป้าหมาย 'ป้องกันการสวมสิทธิ์' |
| Recommendation | กำหนด E-ID Lifecycle, การตรวจรูปถ่ายคู่กับการสแกน และการ Regenerate token |

#### FRA-18 — FR-05.1

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 15 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.1<br>“จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม”<br><br>`Database` · Row 8 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: venues<br>“id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR)” |
| Audit Finding / Explanation | ไม่ระบุว่าการสแกน 'QR Code แยกตามสนาม' ทำอะไร (เปิดตารางของสนาม? เช็กอิน Scorekeeper?) และ venues.qr_code_token ไม่มี UNIQUE |
| Recommendation | ระบุ Use Case ของ Venue QR |

#### FRA-19 — FR-05.2

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…” |
| Audit Finding / Explanation | 'รองรับ 5 สถานะ' แต่ไม่มีการระบุชื่อสถานะในไฟล์ใดเลย (matches.status ไม่มี enum), Conflict Detection ต้องรู้เวลาสิ้นสุดแต่ matches มีเพียง start_at และไม่ระบุว่าเมื่อชนกันจะเตือนอย่างเดียวหรือบล็อก |
| Recommendation | ระบุ 5 สถานะพร้อม Transition, เพิ่มระยะเวลาแมตช์/เวลาพัก และนโยบาย Warn vs Block |

#### FRA-20 — FR-05.3

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 17 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.3<br>“Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม”<br><br>`Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)” |
| Audit Finding / Explanation | ไม่ระบุ Input/Constraint ของ Auto-Scheduler (ช่วงเวลาที่ใช้ได้ของสนาม, ระยะพักขั้นต่ำของทีม, ระยะเวลาแมตช์, วิธีวาง Seed/Bye) ทำให้ทดสอบ T03 ได้เพียงเชิงคุณภาพ |
| Recommendation | กำหนด Scheduling Constraints และอัลกอริทึมวาง Seed/Bye |

#### FRA-21 — FR-06.1

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 19 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-06.1<br>“Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์”<br><br>`Database` · Row 16 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_rosters<br>“id (PK), match_id (FK), athlete_id (FK), entry_id (FK), checked_in_at (TIMESTAMP), checked_in_by (FK users)” |
| Audit Finding / Explanation | ไม่ระบุกฎการ Check-in: นักกีฬาต้องอยู่ในทีม/Entry ของแมตช์, ต้องได้รับการยืนยันแล้ว, ช่วงเวลา Check-in, การจัดการเมื่อสแกนไม่ผ่าน, ผู้เล่นขั้นต่ำ และกรณีไม่มาแข่ง (No-show) |
| Recommendation | เพิ่ม Validation Rules และ Exception Flow ของ Check-in |

#### FRA-22 — FR-06.2

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 20 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-06.2<br>“Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…”<br><br>`RBAC` · Row 9 · Col E — Event Admin (แอดมินสถาบัน) · ID/Entity: สแกนเช็กอิน E-ID และรายงานผลสด (PWA)<br>“กรอก/ยืนยัน/ปลดล็อกผลย้อนหลัง” |
| Audit Finding / Explanation | ไม่มี Workflow การส่งผลแล้วยืนยันผล ทั้งที่ DB มี reported_by/verified_by/result_status และ RBAC!E9 ระบุ 'ยืนยัน', ไม่มีกฎตรวจคะแนนตามประเภท (เลข/เซต/เวลา/เกม) และ 'ดูเฉพาะกีฬาที่รับผิดชอบ' ขัดกับ RBAC!C3 'ดูได้ทั้งหมดในงาน' |
| Recommendation | กำหนด Result State Machine (draft→submitted→verified→official), Score Validation ตาม score_type และขอบเขตการมองเห็น |

#### FRA-23 — FR-06.3

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 21 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-06.3<br>“Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต”<br><br>`Database` · Row 30 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-04<br>“การส่งผลคะแนนจาก PWA Offline Queue ต้องแนบ client_request_id และ updated_at เพื่อป้องกันการบันทึกซ้ำซ้อน (Duplicate Entry) หรือการเขียนทับผลที่มีสถานะใหม่กว่าบนเซิร์ฟเวอร์” |
| Audit Finding / Explanation | 'ซิงค์อัตโนมัติ' ไม่ระบุนโยบายเมื่อข้อมูลชนกัน (Server มีผลใหม่กว่า), ไม่ระบุกรณี Access Token (15–30 นาที) หมดอายุขณะออฟไลน์ และ client_request_id ตาม RULE-04 ไม่มีคอลัมน์ใน DB (DBA-09) |
| Recommendation | กำหนด Conflict Resolution Policy, การ Re-auth ตอนซิงค์ และ Idempotency storage |

#### FRA-24 — FR-07.1

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 22 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-07.1<br>“Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh”<br><br>`Overview & Architecture` · Row 27 · Col D — ไลบรารีและเฟรมเวิร์กสำคัญ (Key Libraries) · ID/Entity: Backend API & Real-Time Engine<br>“Socket.io / WebSocket, SSE, JWT (Argon2), Prisma / TypeORM” |
| Audit Finding / Explanation | ไม่ระบุว่า Live Score แสดงผลชั่วคราว (ยังไม่ยืนยัน) หรือเฉพาะผลที่ยืนยันแล้ว และยังเลือกระหว่าง WebSocket กับ SSE ไม่ได้ |
| Recommendation | ระบุว่าผลแบบใดเผยแพร่ได้ (Provisional/Official) และเลือก Transport |

#### FRA-25 — FR-07.2

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 23 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-07.2<br>“สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ)”<br><br>`Database` · Row 14 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: matches<br>“INDEX(division_id, start_at), INDEX(venue_id, start_at), UNIQUE(obs_overlay_token)” |
| Audit Finding / Explanation | ไม่ระบุผู้สร้าง OBS URL, อายุและการหมุนเวียน/เพิกถอน obs_overlay_token และ Overlay ผูกระดับแมตช์ ซึ่งทีมไลฟ์ต้องเปลี่ยน URL ทุกแมตช์ |
| Recommendation | กำหนดผู้มีสิทธิ์, Token lifecycle และพิจารณา Overlay ระดับสนาม (Court-level) |

#### FRA-26 — FR-08.1

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 24 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.1<br>“แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)”<br><br>`Database` · Row 29 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-03<br>“ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ)” |
| Audit Finding / Explanation | ไม่ระบุว่าการเลื่อนผู้ชนะเกิดตอนส่งผลหรือตอนยืนยันผล, ไม่ระบุวิธีจัดการผลเสมอใน Knockout และเมื่อ Event Admin ปลดล็อกแล้วเปลี่ยนผู้ชนะหลังรอบถัดไปแข่งไปแล้ว ไม่ได้ระบุผลกระทบต่อแมตช์/อันดับ/เกียรติบัตรที่ตามมา (BRA-02) |
| Recommendation | กำหนด Advancement trigger, Draw resolution และ Cascade policy |

#### FRA-27 — FR-08.2

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 25 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-08.2<br>“Phase 3”<br><br>`FR` · Row 25 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.2<br>“คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต)”<br><br>`FR` · Row 11 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.2<br>“สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br><br>`Overview & Architecture` · Row 6 · Col B · ID/Entity: 1) กีฬาภายในสถาบัน:<br>“มรน. เฟื่องฟ้าเกมส์ (5 คณะ) - รองรับนักศึกษา นักกีฬา คณะ/สี และการแข่งขันแบบ Knockout, Round Robin พร้อมสรุปเหรียญรางวัล”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)” |
| Audit Finding / Explanation | ตารางคะแนน Round Robin อยู่ Phase 3 แต่รูปแบบ round_robin เปิดใช้ตั้งแต่ Phase 1 (FR-03.2) และ Use Case 1 ต้องใช้ Round Robin, ลำดับ Tie-breaker ถูกกำหนดตายตัวใน FR แต่ DB เก็บเป็น tie_breaker_rules (JSONB) ที่ตั้งค่าได้, ไม่ระบุแต้มของ ชนะ/เสมอ/แพ้ และไม่ระบุวิธีตัดสินเมื่อเสมอกัน 3 ทีมขึ้นไป หรือเมื่อเกณฑ์ทั้งหมดยังเท่ากัน |
| Recommendation | ย้าย FR-08.2 มา Phase 1 หรือปิด round_robin ใน Phase 1, ระบุ Points system และ Tie-breaker ต่อชนิดกีฬา |

#### FRA-28 — FR-08.3

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 26 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.3<br>“บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ”<br><br>`Database` · Row 17 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: placements<br>“id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT)” |
| Audit Finding / Explanation | ไม่ระบุว่าอันดับบันทึกเองหรือคำนวณจาก Bracket/Standings, ไม่ระบุวิธีเรียงตารางเหรียญ (Gold-first หรือคะแนนรวม), ไม่ระบุที่มาของ placements.points และไม่ระบุกรณีเสมอในอันดับอื่นนอกจากอันดับ 3 |
| Recommendation | ระบุแหล่งข้อมูลอันดับ, Medal Ranking Rule และ Points Table |

#### FRA-29 — FR-08.4

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 27 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.4<br>“สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ”<br><br>`Database` · Row 18 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: certificates<br>“id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP)” |
| Audit Finding / Explanation | ระบุผู้รับเกียรติบัตรไม่ได้ว่า 'นักกีฬาที่ได้เหรียญ' คือใคร เพราะไม่มีตารางผูกนักกีฬากับ Entry (มีเพียง match_rosters รายแมตช์), certificates ไม่มีสถานะ/การเพิกถอนเมื่อผลถูกเปลี่ยนหลังข้อพิพาท และไม่ระบุข้อมูลที่แสดงในหน้า Verify |
| Recommendation | กำหนด Recipient Rule, Revocation/Reissue และข้อมูลที่แสดงสาธารณะ |

#### FRA-30 — FR-09.1

| Field | Value |
|---|---|
| Status | **CONFIRMED** |
| Severity | **INFO** |
| Fix Priority | P4-Future |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 28 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.1<br>“Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก” |
| Audit Finding / Explanation | ชัดเจนและทำได้จริง (localStorage, ไม่มีข้อมูลฝั่ง Server) ข้อจำกัด: ข้อมูลผูกกับอุปกรณ์/เบราว์เซอร์ และไม่เชื่อมกับ push_subscriptions |
| Recommendation | ระบุว่าการติดตามทีมจะเชื่อมกับการสมัครรับแจ้งเตือน (FR-10.1) อย่างไร |

#### FRA-31 — FR-09.2

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 29 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.2<br>“Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที”<br><br>`Overview & Architecture` · Row 35 · Col E — กลุ่มผู้ใช้งานหลัก (Target Roles) · ID/Entity: Phase 3<br>“ผู้บริหารสถาบัน, ฝ่ายประชาสัมพันธ์ (PR), Team Manager, Event Admin”<br><br>`RBAC` · Row 2 · Col A · ID/Entity: ฟังก์ชันและขอบเขตงาน (Feature / Scope)<br>“ฟังก์ชันและขอบเขตงาน (Feature / Scope)” |
| Audit Finding / Explanation | 'สำหรับฝ่าย PR' แต่ไม่มี Role PR ใน RBAC (มี 5 Role) ไม่ระบุว่าใครสร้าง Social Card ได้ และ html2canvas ต้องใช้ CORS กับรูปบน R2/S3 |
| Recommendation | ระบุผู้ใช้/Role และข้อกำหนด CORS ของ Storage |

#### FRA-32 — FR-09.3

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 30 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.3<br>“ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ)” |
| Audit Finding / Explanation | รวม 2 เรื่องที่ไม่เกี่ยวกัน (ปุ่มแชร์ + หน้าผู้พัฒนา) และไม่มีแหล่งข้อมูลของหน้าผู้พัฒนาใน DB |
| Recommendation | แยก FR และระบุว่าหน้าผู้พัฒนาเป็น Static content |

#### FRA-33 — FR-10.1

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 31 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-10.1<br>“แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API”<br><br>`Database` · Row 23 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: push_subscriptions<br>“id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at” |
| Audit Finding / Explanation | Web Push ต้องเก็บ endpoint + keys (p256dh, auth) แต่ push_subscriptions มีเพียง endpoint_or_line_id, ไม่มี Flow สมัคร/ยกเลิก, LINE Messaging API ต้องให้ผู้ใช้เป็นเพื่อนกับ OA ก่อน, ไม่มีการกันส่งซ้ำ และไม่ระบุว่า '15 นาที' ตั้งค่าได้หรือไม่ (Web Push บน iOS ต้องติดตั้งเป็น PWA ก่อน — ข้อคิดเห็นผู้ตรวจ) |
| Recommendation | เพิ่ม Subscription lifecycle, Notification Outbox/Log และฟิลด์ keys |

#### FRA-34 — FR-11.1

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 32 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-11.1<br>“Phase 3”<br><br>`FR` · Row 32 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-11.1<br>“บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง”<br><br>`Database` · Row 29 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-03<br>“ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ)”<br><br>`NFR` · Row 6 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-04<br>“Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน” |
| Audit Finding / Explanation | Audit Log อยู่ Phase 3 แต่ RULE-03 (ใช้กับ FR-08.1 ใน Phase 1) บังคับให้บันทึกลง audit_logs เมื่อปลดล็อก และ NFR-04 กำหนด 'Audit Log ทุกการแก้คะแนน' อีกทั้งขอบเขตครอบคลุมเพียงคะแนน/สิทธิ์ ไม่รวมการอนุมัตินักกีฬา การแก้ตาราง การตั้งค่างาน และการเข้าสู่ระบบ และไม่ระบุว่า Log ห้ามแก้ไข (Immutable) |
| Recommendation | ย้ายการบันทึก Audit Log ขั้นพื้นฐานมา Phase 1 (หน้าดูประวัติอยู่ Phase 3 ได้) และขยายรายการ Action ที่ต้อง Audit |

#### FRA-35 — FR-11.2

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 33 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-11.2<br>“Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล”<br><br>`Database` · Row 22 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: audit_logs<br>“id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at” |
| Audit Finding / Explanation | ไม่มี Dispute Lifecycle (ยื่น/รับเรื่อง/รับ/ปฏิเสธ), กำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา และไม่มีตาราง disputes (มีเพียง audit_logs.dispute_note) 'ปิดรับรองผล' ไม่มีนิยามสถานะ |
| Recommendation | เพิ่ม FR ฝั่งการตัดสินของ Event Admin, ตาราง disputes และสถานะ Result Certified |

#### FRA-36 — FR-12.1

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 34 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-12.1<br>“เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน”<br><br>`RBAC` · Row 11 · Col C — Scorekeeper (ผู้บันทึกคะแนน) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“แก้รหัสผ่านตนเอง”<br><br>`RBAC` · Row 11 · Col E — Event Admin (แอดมินสถาบัน) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“สร้างบัญชี Scorekeeper/Manager + ดู Audit Log งานตน”<br><br>`RBAC` · Row 11 · Col F — Super Admin (แอดมินกลาง) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“สร้าง Event Admin + ดู Audit Log ทั้งระบบ” |
| Audit Finding / Explanation | ไม่มีนโยบายรหัสผ่าน, ลืม/รีเซ็ตรหัสผ่าน, การล็อกบัญชีเมื่อเดารหัส, อายุ Refresh Token/Rotation และไม่ระบุว่าล็อกอินด้วย username หรือ email ทั้งที่ RBAC ระบุการสร้างบัญชี (E11/F11) และการแก้รหัสผ่าน (C11) แต่ไม่มี FR รองรับ |
| Recommendation | เพิ่ม FR การจัดการบัญชีและรหัสผ่าน (GAP-01, GAP-02, GAP-40) |

#### FRA-37 — FR-12.2

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 35 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-12.2<br>“Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน” |
| Audit Finding / Explanation | ไม่ระบุเนื้อหา/รูปแบบรายงาน 'ฉบับทางการ' และเงื่อนไขว่าผลต้องได้รับการรับรองครบก่อน Export |
| Recommendation | แนบ Template รายงานและเงื่อนไข Finalization |
