# 01 — Source Inventory

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ข้อมูลไฟล์ (File Identification)

| รายการ | ค่า |
|---|---|
| Path | `/Users/mac/Desktop/versport-platform/` (ไฟล์เดียวใน Workspace ไม่มีไฟล์ Excel อื่นหรือ Source code) |
| ขนาด | 91,507 bytes |
| SHA-256 | `b024f240079204623bc247c97acc39dd776fda1d728a09797f7e59e6ced178d3` |
| แก้ไขล่าสุด (Filesystem) | 2026-12-07 15:10 |
| รูปแบบ | OOXML (.xlsx) — มีร่องรอยว่าส่งออกจาก Google Sheets (มี drawing1–5.xml ว่างเปล่า, persons/person.xml ว่าง, ไม่มี docProps/core.xml) |
| การป้องกัน | ไม่มี Workbook/Sheet protection |
| เครื่องมือตรวจ | Python openpyxl 3.1.5 (อ่านทั้งโหมดสูตรและค่า cached), unzip ตรวจ XML ดิบ |

## 2. ผลการตรวจโครงสร้างตาม Checklist (Requirement §1)

| # | รายการตรวจ | ผล | หลักฐาน |
|---|---|---|---|
| 1 | อ่านทุก Worksheet | ✅ 5/5 sheets | workbook.xml: 5 `<sheet>` ทั้งหมด `state="visible"` |
| 2 | ทุก Row/Column ที่มีข้อมูล | ✅ อ่านครบทุกเซลล์ที่ไม่ว่าง | ดู §3 (Used range จริง) |
| 3 | Hidden sheets / rows / columns | ✅ ไม่พบ | ไม่มี veryHidden/hidden sheet, ไม่มี row/col `hidden` |
| 4 | Merged cells | ✅ ตรวจแล้ว 24 ช่วง | ดู §4 — เป็นหัวเรื่อง/คำอธิบาย ไม่ซ่อนข้อมูล |
| 5 | Formulas | ✅ 19 สูตร | ดู §5 — ค่า cached ตรงกับการนับจริง แต่มีปัญหาตรรกะ 2 จุด (SRC-02, SRC-03) |
| 6 | Data Validation / Dropdown | ✅ ไม่พบ | ไม่มี `<dataValidations>` ทุกชีต → คอลัมน์ Phase/Stack/Status เป็นข้อความอิสระ |
| 7 | Comments / Notes | ✅ ไม่พบ | ไม่มี comments part; persons list ว่าง (ไม่มี threaded comments) |
| 8 | Named Ranges | ✅ ไม่พบ | `<definedNames/>` ว่าง |
| 9 | ความสัมพันธ์ระหว่าง Sheets | ✅ ตรวจแล้ว | สูตรข้ามชีต 9 สูตร (Overview→FR/NFR/Database) + การอ้างรหัสแบบข้อความ (ดู 07) |
| 10 | ข้อมูลซ่อน/ตัดทอน/จัดรูปแบบชวนเข้าใจผิด | ⚠️ พบประเด็น | ไม่มีตัวอักษรสีเดียวกับพื้นหลัง, ไม่มี strikethrough, ไม่มีแถวสูงผิดปกติ; Conditional Formatting เป็นแถบสลับสี (ISODD(ROW())) เท่านั้น; ชีต Overview มี Dimension A1:Z1000 (เซลล์ว่างที่จัดรูปแบบ, sheet1.xml 514 KB) แต่ไม่มีข้อมูลเกิน F35; **ข้อความสรุปเชิงรับรองชวนเข้าใจผิด** (SRC-01) |

## 3. Sheet Inventory

| # | Sheet | State | Dimension (declared) | Used data range | Merged | Formulas | CF rules | DV | Comments | Freeze |
|---|---|---|---|---|---:|---:|---|---|---|---|
| 1 | Overview & Architecture | visible | A1:Z1000 | A1:F35 (105 non-empty cells) | 11 | 9 | B13:E21 B26:F29 B33:F35: ISODD(ROW()) | none | none | - |
| 2 | FR | visible | A1:G38 | A1:G37 (245 non-empty cells) | 2 | 8 | A4:G35: ISODD(ROW()) | none | none | A4 |
| 3 | NFR | visible | A1:E25 | A1:E24 (96 non-empty cells) | 2 | 2 | A3:E9 A14:E23: ISODD(ROW()) | none | none | A3 |
| 4 | RBAC | visible | A1:G21 | A1:G20 (103 non-empty cells) | 8 | 0 | A3:G11 A16:G19: ISODD(ROW()) | none | none | A3 |
| 5 | Database | visible | A1:F31 | A1:F30 (159 non-empty cells) | 3 | 0 | A4:F23 A27:F30: ISODD(ROW()) | none | none | A4 |

## 4. Merged Cells

| Sheet | Ranges | ข้อสังเกต |
|---|---|---|
| Overview & Architecture | A1:F1, A2:F2, A4:F4, B11:E11, B24:F24, B31:F31, B5:F5, B6:F6, B7:F7, B8:F8, B9:F9 | หัวเรื่อง/หมายเหตุ; ตรวจแล้วไม่มีข้อมูลซ่อนในเซลล์รองของช่วง Merge |
| FR | A1:G1, B37:G37 | หัวเรื่อง/หมายเหตุ; ตรวจแล้วไม่มีข้อมูลซ่อนในเซลล์รองของช่วง Merge |
| NFR | A12:E12, A1:E1 | หัวเรื่อง/หมายเหตุ; ตรวจแล้วไม่มีข้อมูลซ่อนในเซลล์รองของช่วง Merge |
| RBAC | A14:G14, A1:G1, D15:G15, D16:G16, D17:G17, D18:G18, D19:G19, D20:G20 | หัวเรื่อง/หมายเหตุ; ตรวจแล้วไม่มีข้อมูลซ่อนในเซลล์รองของช่วง Merge |
| Database | A1:F1, A25:F25, A2:F2 | หัวเรื่อง/หมายเหตุ; ตรวจแล้วไม่มีข้อมูลซ่อนในเซลล์รองของช่วง Merge |

## 5. Formulas & Calculated Fields (ตรวจค่า cached เทียบการนับจริง)

| Cell | Formula | Cached value | ตรวจซ้ำโดยผู้ตรวจ | ผล |
|---|---|---|---|---|
| `Overview & Architecture!C13` | `=COUNTA(FR!A4:A35)` | 32 | 32 FR (FR!A4:A35) | ✅ |
| `Overview & Architecture!C14` | `=COUNTIF(FR!C4:C35, "*Phase 1*")` | 16 | 16 | ✅ |
| `Overview & Architecture!C15` | `=COUNTIF(FR!C4:C35, "*Phase 2*")` | 8 | 8 | ✅ |
| `Overview & Architecture!C16` | `=COUNTIF(FR!C4:C35, "*Phase 3*")` | 8 | 8 | ✅ |
| `Overview & Architecture!C17` | `=COUNTA(NFR!A3:A9)` | 7 | 7 | ✅ |
| `Overview & Architecture!C18` | `=COUNTA(NFR!A14:A23)` | 10 | 10 | ✅ |
| `Overview & Architecture!C20` | `=COUNTA(Database!A4:A23)` | 20 | 20 | ✅ |
| `Overview & Architecture!C21` | `=COUNTA(Database!A27:A30)` | 4 | 4 | ✅ |
| `Overview & Architecture!C22` | `=C13+C17+C18+C20+C21` | 73 | 73 = ผลรวมต่างหน่วย | ⚠️ SRC-02 |
| `FR!B2` | `=COUNTA(A4:A35)&" ข้อกำหนด"` | 32 ข้อกำหนด | 32 | ✅ |
| `FR!C2` | `="Phase 1: "&COUNTIF(C4:C35,"*Phase 1*")&" \| Phase 2: "&COUNTIF(C4:C35,"*Phase 2*")&" \| Phase 3: "&COUNTIF(C4:C35,"*Phase 3*")` | Phase 1: 16 \| Phase 2: 8 \| Phase 3: 8 | 16/8/8 | ✅ |
| `FR!D2` | `="Fullstack: "&COUNTIF(F4:F35,"*Fullstack*")&" \| Frontend: "&COUNTIF(F4:F35,"*Frontend*")&" \| Backend: "&COUNTIF(F4:F35,"*Backend*")` | Fullstack: 15 \| Frontend: 13 \| Backend: 10 | Fullstack 15, Frontend-only 7, Backend-only 4, Backend/Frontend 6 | ⚠️ SRC-03 นับซ้ำ |
| `FR!E2` | `="สถานะ: ยังไม่เริ่ม "&COUNTIF(G4:G35,"Not Started")&" ข้อ"` | สถานะ: ยังไม่เริ่ม 32 ข้อ | 32 Not Started | ✅ |
| `FR!B36` | `=COUNTA(A4:A35)&" รายการ"` | 32 รายการ | 32 | ✅ |
| `FR!C36` | `="Phase 1: "&COUNTIF(C4:C35,"*Phase 1*")&" \| Phase 2: "&COUNTIF(C4:C35,"*Phase 2*")&" \| Phase 3: "&COUNTIF(C4:C35,"*Phase 3*")` | Phase 1: 16 \| Phase 2: 8 \| Phase 3: 8 | 16/8/8 | ✅ |
| `FR!F36` | `="Fullstack: "&COUNTIF(F4:F35,"*Fullstack*")` | Fullstack: 15 | 15 | ✅ (แสดงไม่ครบหมวด) |
| `FR!G36` | `="ยังไม่เริ่ม: "&COUNTIF(G4:G35,"Not Started")` | ยังไม่เริ่ม: 32 | 32 | ✅ |
| `NFR!B10` | `=COUNTA(A3:A9)&" ข้อกำหนด"` | 7 ข้อกำหนด | 7 | ✅ |
| `NFR!B24` | `=COUNTA(A14:A23)&" Test Cases"` | 10 Test Cases | 10 | ✅ |

ตัวเลขที่พิมพ์เป็นข้อความแบบ Hard-coded (เช่น Overview!D13 '32 ข้อกำหนด', D14 '(16 ข้อ)', FR!A1 '32 Items', NFR!A1 'NFR 7 ข้อ', Database!A1 '20 Tables', RBAC!A1 '5 Roles') **ตรงกับค่าจริงในปัจจุบัน** แต่จะไม่อัปเดตอัตโนมัติ (SRC-04)

## 6. สรุปจำนวนรายการ (Verified Counts)

| หมวด | จำนวน | แหล่ง | หมายเหตุ |
|---|---:|---|---|
| Worksheets | 5 | workbook.xml | Overview & Architecture, FR, NFR, RBAC, Database |
| Functional Requirements | 32 | FR!A4:A35 | 12 โมดูล (FR-01…FR-12); Phase 1 = 16, Phase 2 = 8, Phase 3 = 8; สถานะ Not Started ทั้ง 32 |
| Non-Functional Requirements | 7 | NFR!A3:A9 | NFR-01…NFR-07 |
| Core Test Cases | 10 | NFR!A14:A23 | T01…T10 |
| Roles | 5 | RBAC!B2:F2 | Public/Fan, Scorekeeper, Team Manager, Event Admin, Super Admin |
| RBAC Feature/Permission rows | 9 (+1 สรุป) | RBAC!A3:A11 (+A12) | ไม่มี Permission ID แยก |
| Middleware layers | 4 | RBAC!A16:A19 | authenticateJWT, resolveEventFromSlug, authorizeEventRole, checkSportScope/checkTeamScope |
| Database tables (Entities) | 20 | Database!B4:B23 | PostgreSQL 16 |
| Database columns | 162 | Database!C4:C23 | นับจากการแยกรายการในคอลัมน์ C |
| Data Integrity Rules | 4 | Database!A27:A30 | RULE-01…RULE-04 |
| Tech stack layers | 4 | Overview!B26:B29 | |
| Roadmap phases | 3 | Overview!B33:B35 | |
| Use-case contexts | 4 | Overview!A6:A9 | |

## 7. โครงสร้างแต่ละชีต (Structure & Columns)

### 7.1 Overview & Architecture
| ส่วน | ช่วง | คอลัมน์/เนื้อหา |
|---|---|---|
| Title / Subtitle | A1, A2 | ชื่อระบบ, คุณลักษณะหลัก |
| Architecture & Use cases | A4:B9 | Path-based multi-tenancy + 4 บริบทการใช้งาน |
| Core Metrics | B11:E22 | Category, Total Items (สูตร), Status & Scope, Reference Sheet |
| Recommended Tech Stack | B24:F29 | Layer, Tech, Libraries, Purpose, Relevant Spec |
| Phase Roadmap | B31:F35 | Phase, Title, Deliverables, Target Roles, Included Modules |

### 7.2 FR (A3:G3)
`FR ID | Module | Phase | Source Ref | Functional Requirement Specification | Stack | Status` — แถวข้อมูล 4–35, แถวสรุป 36, หมายเหตุ 37

### 7.3 NFR
- ตาราง NFR (A2:E2): `NFR ID | Category | Specification | Verification Method | Traceability Ref` — แถว 3–9, สรุปแถว 10
- ตาราง Test Cases (A13:D13): `Test ID | Scenario & Steps | Expected Outcome | Related FR/NFR` — แถว 14–23, สรุปแถว 24

### 7.4 RBAC
- Permission Matrix (A2:G2): `Feature/Scope | Public | Scorekeeper | Team Manager | Event Admin | Super Admin | Security/Endpoint Guard` — แถว 3–11, สรุปแถว 12
- Middleware (A15:D15): `Layer | Middleware | Logic | Threat Mitigation` — แถว 16–19, สรุปแถว 20

### 7.5 Database
- Schema (A3:F3): `No. | Table | Columns & Types | Indexes & Unique | Relationships & FK | Purpose` — แถว 4–23
- Integrity Rules (A26:F26): `Rule ID | Name | Enforcement | Target | Affected Tables | Ref` — แถว 27–30

## 8. รายการข้อมูลทั้งหมดที่ Extract (Source References)

### 8.1 Functional Requirements (32)
| Row | FR ID | Module | Phase | Source Ref | Stack | Status | Description (ต้นฉบับ) |
|---|---|---|---|---|---|---|---|
| 4 | FR-01.1 | Multi-Tenant & Theme Studio | Phase 1 | A-F01 | Fullstack | Not Started | Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้ |
| 5 | FR-01.2 | Multi-Tenant & Theme Studio | Phase 1 | A-F01 | Fullstack | Not Started | Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview |
| 6 | FR-01.3 | Multi-Tenant & Theme Studio | Phase 1 | NFR-05 | Frontend | Not Started | คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก |
| 7 | FR-02.1 | CMS ข่าวสารและสื่อ (News) | Phase 1 | A-F02 | Fullstack | Not Started | Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ |
| 8 | FR-02.2 | CMS ข่าวสารและสื่อ (News) | Phase 2 | CMS | Fullstack | Not Started | แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery) |
| 9 | FR-02.3 | CMS ข่าวสารและสื่อ (News) | Phase 1 | A-F02 | Frontend | Not Started | ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน |
| 10 | FR-03.1 | CMS กีฬาและกติกา (Sports) | Phase 1 | A-F03 | Fullstack | Not Started | เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน) |
| 11 | FR-03.2 | CMS กีฬาและกติกา (Sports) | Phase 1 | A-F03, A-F07 | Backend/Frontend | Not Started | สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared) |
| 12 | FR-04.1 | ทีม นักกีฬา และ E-ID | Phase 1 | A-F04 | Backend/Frontend | Not Started | จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N |
| 13 | FR-04.2 | ทีม นักกีฬา และ E-ID | Phase 2 | B-Scope | Fullstack | Not Started | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น |
| 14 | FR-04.3 | ทีม นักกีฬา และ E-ID | Phase 2 | Differentiator | Fullstack | Not Started | ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม |
| 15 | FR-05.1 | สนาม แผนที่ และตารางแข่ง | Phase 1 | A-F05 | Fullstack | Not Started | จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม |
| 16 | FR-05.2 | สนาม แผนที่ และตารางแข่ง | Phase 1 | A-F05, B-F04 | Backend/Frontend | Not Started | สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection) |
| 17 | FR-05.3 | สนาม แผนที่ และตารางแข่ง | Phase 3 | C06 | Backend | Not Started | Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม |
| 18 | FR-05.4 | สนาม แผนที่ และตารางแข่ง | Phase 1 | B-F01 | Frontend | Not Started | ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ |
| 19 | FR-06.1 | เช็กอินสนามและ Scorekeeper PWA | Phase 2 | Differentiator | Fullstack | Not Started | Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์ |
| 20 | FR-06.2 | เช็กอินสนามและ Scorekeeper PWA | Phase 1 | A-F06 | Fullstack | Not Started | Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports |
| 21 | FR-06.3 | เช็กอินสนามและ Scorekeeper PWA | Phase 2 | NFR-02 | Frontend | Not Started | Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต |
| 22 | FR-07.1 | Real-Time Live & OBS Overlay | Phase 2 | B-F09 | Fullstack | Not Started | Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh |
| 23 | FR-07.2 | Real-Time Live & OBS Overlay | Phase 2 | Differentiator | Fullstack | Not Started | สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ) |
| 24 | FR-08.1 | Bracket อันดับ เหรียญ และ E-Cert | Phase 1 | A-F07, B-F05 | Fullstack | Not Started | แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้) |
| 25 | FR-08.2 | Bracket อันดับ เหรียญ และ E-Cert | Phase 3 | Tournament | Backend | Not Started | คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต) |
| 26 | FR-08.3 | Bracket อันดับ เหรียญ และ E-Cert | Phase 1 | A-F07, B-F06 | Fullstack | Not Started | บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ |
| 27 | FR-08.4 | Bracket อันดับ เหรียญ และ E-Cert | Phase 3 | Differentiator | Backend/Frontend | Not Started | สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ |
| 28 | FR-09.1 | Fan Mode, PR Card และผู้พัฒนา | Phase 2 | B-F08 | Frontend | Not Started | Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก |
| 29 | FR-09.2 | Fan Mode, PR Card และผู้พัฒนา | Phase 3 | Differentiator | Frontend | Not Started | Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที |
| 30 | FR-09.3 | Fan Mode, PR Card และผู้พัฒนา | Phase 1 | A-F08, B-F07 | Frontend | Not Started | ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ) |
| 31 | FR-10.1 | ระบบแจ้งเตือนหลายช่องทาง | Phase 3 | B-F09 | Backend | Not Started | แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API |
| 32 | FR-11.1 | Audit Log และข้อพิพาทผลแข่ง | Phase 3 | Integrity | Backend/Frontend | Not Started | บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง |
| 33 | FR-11.2 | Audit Log และข้อพิพาทผลแข่ง | Phase 3 | Integrity | Fullstack | Not Started | Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล |
| 34 | FR-12.1 | Auth, Multi-Tenant RBAC & Export | Phase 1 | B-F03, A-D07 | Backend/Frontend | Not Started | เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน |
| 35 | FR-12.2 | Auth, Multi-Tenant RBAC & Export | Phase 3 | B-F10 | Backend | Not Started | Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน |

### 8.2 Non-Functional Requirements (7)
| Row | NFR ID | Category | Specification | Verification | Trace |
|---|---|---|---|---|---|
| 3 | NFR-01 | Usability & PWA | Mobile-first (360px–430px), ปุ่มกด >= 44px, Scorekeeper กรอกผลใน <= 3 ขั้นตอน, ติดตั้งเป็น PWA บนหน้าจอมือถือได้ | ทดสอบบนมือถือ iOS/Android กลางแจ้งจริง | A-D02, T03, T04 |
| 4 | NFR-02 | Performance & Real-Time | โหลดหน้าหลักผ่าน 4G <= 2 วินาที, REST API <= 500ms, WebSocket Latency <= 1 วินาที, บีบอัดรูป WebP <= 2MB | Chrome DevTools (4G Throttling) + Load Test | T04, WebSocket |
| 5 | NFR-03 | Security & Tenant Isolation | HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS | ยิง API ข้าม Tenant / ข้ามกีฬา / ไม่มี Token | T06, T09, A-D07 |
| 6 | NFR-04 | Offline Reliability & Integrity | Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน | จำลองปิดเน็ตขณะส่งผล + จำลอง DB Error | T05, T07, T10 |
| 7 | NFR-05 | Accessibility | Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ | ตรวจด้วย Lighthouse / WAVE | FR-01.3, B-F02 |
| 8 | NFR-06 | Scalability & Multi-Tenancy | รองรับหลายสถาบันพร้อมกันบนฐานข้อมูลเดียว (Scoped by event_id) และรองรับ 100+ concurrent WebSocket connections ต่อแมตช์ | Stress Test WebSocket & DB Query Plan | Multi-Tenant |
| 9 | NFR-07 | Deployability (A-D04) | แยก Config ใน .env, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน <= 15 นาที | ทดลองติดตั้งบนเครื่องเปล่าตามคู่มือ | T08, A-D04 |

### 8.3 Test Cases (10)
| Row | Test ID | Scenario | Expected | Related |
|---|---|---|---|---|
| 14 | T01 | เปลี่ยนธีมสี โลโก้ และคำเรียกทีม พร้อมสลับดู 2 สถาบัน (/e/npru vs /e/pcnk) | แสดงผลแยกสีและข้อมูลถูกต้องทันทีโดยไม่แก้โค้ด | FR-01.2 |
| 15 | T02 | Team Manager ลงทะเบียนนักกีฬาและส่งทีมลงหลายกีฬา | กันชื่อซ้ำข้ามทีม/เกินโควตา และออกบัตร E-ID QR สำเร็จ | FR-04.2, FR-04.3 |
| 16 | T03 | จัดตารางอัตโนมัติ (4–6 ทีม) และตรวจชนตารางเวลา/สนาม | ไม่มีคู่ชนเวลาและวาง Bye ถูกต้อง | FR-05.2, FR-05.3 |
| 17 | T04 | Scorekeeper สแกน QR เช็กอินนักกีฬาและกรอกผลผ่านมือถือ | อัปเดตหน้าเว็บผู้ชมและ OBS Overlay แบบ Real-Time <= 1 วินาที | FR-06.1, FR-07.1, FR-07.2 |
| 18 | T05 | ยืนยันผล Knockout และบันทึกอันดับ 3 ร่วม | เลื่อนผู้ชนะอัตโนมัติและคำนวณตารางเหรียญ + E-Certificate ถูกต้อง | FR-08.1, FR-08.3, FR-08.4 |
| 19 | T06 | ทดสอบความปลอดภัยข้ามบทบาทและข้ามสถาบัน (Cross-Tenant IDOR) | Event Admin งาน A แก้งาน B ไม่ได้, Scorekeeper แก้ข้ามกีฬาไม่ได้ | NFR-03 |
| 20 | T07 | แก้ผลย้อนหลังหลังรอบถัดไปเริ่มแข่งแล้ว + ตรวจ Audit Log | บล็อก Scorekeeper และบันทึกประวัติการแก้เมื่อ Event Admin ปลดล็อก | FR-08.1, FR-11.1 |
| 21 | T08 | ทดลองติดตั้งระบบบนเครื่องเปล่าตามคู่มือติดตั้ง (Docker/Manual) | ใช้งานได้ครบใน <= 15 นาที | NFR-07, A-D04 |
| 22 | T09 | สมัครเปิดงานสถาบันใหม่และทดสอบ Auto-Contrast สีธีม | ตัวอักษรอ่านออกชัดเจนทุกปุ่มผ่าน Contrast >= 4.5:1 | FR-01.3, NFR-05 |
| 23 | T10 | จำลองปิดอินเทอร์เน็ตขณะ Scorekeeper กดส่งผล แล้วเปิดเน็ตใหม่ | ข้อมูลเก็บใน Offline Queue และซิงค์อัปเดตสำเร็จเมื่อต่อเน็ต | FR-06.3, NFR-04 |

### 8.4 RBAC Matrix (9 rows)
| Row | Feature | Public / Fan (ผู้ชมทั่วไป) | Scorekeeper (ผู้บันทึกคะแนน) | Team Manager (ผู้จัดการทีม) | Event Admin (แอดมินสถาบัน) | Super Admin (แอดมินกลาง) | Guard |
|---|---|---|---|---|---|---|---|
| 3 | ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS | ดูได้ (เฉพาะงานที่เปิดสาธารณะ) | ดูได้ทั้งหมดในงาน | ดูได้ทั้งหมดในงาน | ดูได้ทั้งหมดในงาน | ดูได้ทั้งแพลตฟอร์ม | `Public Endpoint (resolveEventFromSlug)` |
| 4 | จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน) | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | จัดการได้ทั้งแพลตฟอร์ม | `authenticateJWT + requireSuperAdmin` |
| 5 | ตั้งค่างานและ Theme Studio (/e/:slug) | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | ดูตัวอย่างธีม | จัดการได้เฉพาะงานตน | จัดการได้ทุกงาน | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` |
| 6 | CMS ข่าวสาร แกลเลอรี และข้อมูลกีฬา | อ่านได้อย่างเดียว | อ่านได้อย่างเดียว | อ่านได้อย่างเดียว | สร้าง/แก้ไข/เผยแพร่/ลบ | จัดการได้ทุกงาน | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` |
| 7 | ลงทะเบียนทีมและนักกีฬา / ออก E-ID | ดูรายชื่อทีมสาธารณะ | ไม่มีสิทธิ์ | ส่ง/แก้ไขรายชื่อนักกีฬาทีมตนก่อนปิดรับ | อนุมัติ/จัดการทุกทีม | ดู/จัดการได้ทุกงาน | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','team_manager']) + checkTeamScope` |
| 8 | จัดตารางแข่ง สนาม และ Auto-Schedule | ดูตารางและแผนที่ | ดูเฉพาะกีฬาที่รับผิดชอบ | ดูตารางทีมตนเอง | สร้าง/แก้ไข/Auto-Schedule/ตรวจชน | จัดการได้ทุกงาน | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` |
| 9 | สแกนเช็กอิน E-ID และรายงานผลสด (PWA) | ดู Live Score | สแกนเช็กอิน + กรอกผลเฉพาะกีฬาที่ได้รับมอบหมาย | ดูผล + กด Dispute ทักท้วงผล | กรอก/ยืนยัน/ปลดล็อกผลย้อนหลัง | ดู Audit Log ทั้งระบบ | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope` |
| 10 | ประกาศอันดับ เหรียญ E-Cert และ Export PDF | ดูเหรียญ + โหลด E-Cert ตน | ไม่มีสิทธิ์ | โหลด E-Cert ทีมตน | ประกาศอันดับ + ออก E-Cert + Export | ดูรายงานรวมทั้งแพลตฟอร์ม | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` |
| 11 | ดู Audit Log และจัดการบัญชีในงาน | ไม่มีสิทธิ์ | แก้รหัสผ่านตนเอง | ดูประวัติทักท้วงทีมตน | สร้างบัญชี Scorekeeper/Manager + ดู Audit Log งานตน | สร้าง Event Admin + ดู Audit Log ทั้งระบบ | `authenticateJWT + resolveEvent + authorizeEventRole(['event_admin'])` |

### 8.5 Middleware Layers (4)
| Row | Layer | Middleware | Logic | Threat |
|---|---|---|---|---|
| 16 | ชั้นที่ 1 | `authenticateJWT` | ตรวจ JWT Access Token (อายุ 15–30 นาที) ใน Authorization Header และตรวจ Refresh Token (HttpOnly Cookie) เทียบกับ revoked_at ใน DB | ป้องกัน Unauthenticated Access, Token ปลอม และรองรับการ Revoke สิทธิ์ทันที |
| 17 | ชั้นที่ 2 | `resolveEventFromSlug` | แยก :slug จาก URL เพื่อค้นหา event_id จากฐานข้อมูล ตรวจสอบสถานะงานว่า Active หรือ Archived | Multi-Tenant Routing บริบทงานถูกต้อง ป้องกันการเข้าถึงงานที่ถูกปิด |
| 18 | ชั้นที่ 3 | `authorizeEventRole` | ตรวจสอบตาราง event_memberships ว่า user_id มีสิทธิ์ตรงกับบทบาทที่ Route ต้องการใน event_id นี้ หรือเป็น is_super_admin | ป้องกัน Cross-Tenant IDOR (Event Admin สถาบัน A ไม่สามารถแอบเข้าถึงหรือแก้ไขสถาบัน B ได้ 100%) |
| 19 | ชั้นที่ 4 | `checkSportScope / checkTeamScope` | ตรวจสอบ scorekeeper_assignments ว่า Scorekeeper ได้รับมอบหมายกีฬาแมตช์นี้หรือไม่ หรือ Team Manager มี team_id ตรงกับทีมหรือไม่ | ป้องกันการบันทึกคะแนนข้ามกีฬา และการแก้ไขรายชื่อข้ามทีมของตนเอง |

### 8.6 Database Tables (20)
| Row | # | Table | Cols | Indexes/Unique | Relationships | Purpose |
|---|---|---|---:|---|---|---|
| 4 | 1 | `events` | 13 | UNIQUE(slug), INDEX(status, is_public) | 1:N กับทุกตารางระดับงาน (Tenants) | ตัวแทนแต่ละสถาบัน/งาน (Tenant) เก็บค่า Theme Studio ทั้งหมด |
| 5 | 2 | `users` | 8 | UNIQUE(username), UNIQUE(email) | 1:N กับ event_memberships, refresh_tokens | บัญชีผู้ใช้กลาง สามารถถือสิทธิ์ต่างกันในหลายงานได้ |
| 6 | 3 | `event_memberships` | 6 | UNIQUE(user_id, event_id) | N:1 กับ users, events, teams | กำหนดสิทธิ์ผู้ใช้แยกตามสถาบัน/งาน (Multi-Tenant RBAC) |
| 7 | 4 | `refresh_tokens` | 6 | INDEX(user_id), INDEX(token_hash) | N:1 กับ users | รองรับ Logout และการถอนสิทธิ์ Token จริง (A-D07) |
| 8 | 5 | `venues` | 8 | INDEX(event_id) | N:1 กับ events; 1:N กับ matches, sports | สนามแข่ง พิกัดแผนที่สถาบัน และ QR ประจำสนาม |
| 9 | 6 | `sports` | 13 | UNIQUE(event_id, slug) | N:1 กับ events, venues; 1:N กับ divisions | ชนิดกีฬา + CMS ข้อมูลเพิ่มเติม และโควตานักกีฬา |
| 10 | 7 | `divisions` | 7 | CHECK (format IN ('knockout','round_robin','group_knockout','ranking','esports')) | N:1 กับ sports; 1:N กับ entries, matches, placements | รุ่นกีฬา กติการูปแบบแข่ง อันดับ 3 ร่วม และกฎ Tie-breaker |
| 11 | 8 | `teams` | 7 | INDEX(event_id) | N:1 กับ events; 1:N กับ athletes, entries | ข้อมูลทีม (คณะ / สี / สถาบัน) |
| 12 | 9 | `athletes` | 8 | UNIQUE(event_id, student_code), UNIQUE(e_id_qr_token) | N:1 กับ events, teams; M:N กับ entries/matches | ทะเบียนนักกีฬา + Digital E-ID QR (กันลงซ้ำข้ามทีม) |
| 13 | 10 | `entries` | 5 | UNIQUE(division_id, team_id) | N:1 กับ divisions, teams; M:N กับ matches | การส่งทีมลงแข่งในแต่ละรุ่น (รองรับแบ่งสาย A/B) |
| 14 | 11 | `matches` | 15 | INDEX(division_id, start_at), INDEX(venue_id, start_at), UNIQUE(obs_overlay_token) | N:1 กับ divisions, venues; 1:N Self-ref | ตารางแข่ง สาย Bracket/Bye และ Token สำหรับ OBS Live Overlay |
| 15 | 12 | `match_entries` | 8 | UNIQUE(match_id, entry_id) | N:1 กับ matches, entries | คะแนนแต่ละฝั่ง รองรับตัวเลข เซต เวลา และเกม E-Sports |
| 16 | 13 | `match_rosters` | 6 | UNIQUE(match_id, athlete_id) | N:1 กับ matches, athletes, entries | บันทึกการสแกน QR Check-in นักกีฬาหน้าสนามจริง |
| 17 | 14 | `placements` | 6 | UNIQUE(division_id, entry_id), ไม่ตั้ง UNIQUE บน rank | N:1 กับ divisions, entries | อันดับรางวัล 1–3 (รองรับอันดับ 3 ร่วม) ใช้คำนวณตารางเหรียญ |
| 18 | 15 | `certificates` | 7 | UNIQUE(verify_code) | N:1 กับ events, placements, athletes | เกียรติบัตรออนไลน์ (E-Certificate) พร้อมรหัส QR ตรวจสอบจริง |
| 19 | 16 | `news` | 12 | UNIQUE(event_id, slug), INDEX(event_id, status, is_pinned) | N:1 กับ events, users | CMS ข่าวสาร รองรับ Rich-Text ปักหมุด และ Live Ticker |
| 20 | 17 | `media_assets` | 7 | INDEX(event_id, match_id) | N:1 กับ events, matches | คลังภาพบรรยากาศการแข่งขันและสื่อประกอบข่าว |
| 21 | 18 | `scorekeeper_assignments` | 3 | UNIQUE(membership_id, sport_id) | N:1 กับ event_memberships, sports | ผูกสิทธิ์เจ้าหน้าที่เข้ากับชนิดกีฬาเฉพาะภายในงานนั้น |
| 22 | 19 | `audit_logs` | 11 | INDEX(event_id, target_table, created_at) | N:1 กับ events, users | บันทึกประวัติแก้คะแนน/สิทธิ์ และการแจ้งทักท้วง (Dispute) |
| 23 | 20 | `push_subscriptions` | 6 | INDEX(event_id, team_id) | N:1 กับ events, teams | เก็บข้อมูลผู้ติดตามทีมโปรดสำหรับส่งแจ้งเตือนก่อนแข่ง/ผลออก |

### 8.7 Integrity Rules (4)
| Row | Rule | Name | Enforcement | Tables | Ref |
|---|---|---|---|---|---|
| 27 | RULE-01 | Tenant Isolation | ทุก Query ในระดับงานต้องมี WHERE event_id = :resolved_event_id เสมอ (ห้ามรับ event_id ตรงจาก Request Body โดยไม่ผ่าน Middleware ตรวจสอบสิทธิ์) | ทุกตารางระดับ Tenant ยกเว้น users | NFR-03, T06 |
| 28 | RULE-02 | Medal Tally & Standings Real-time Computation | คำนวณตารางเหรียญจาก placements และคำนวณตารางคะแนนจาก match_entries แบบ Real-time/Cached Query ไม่เก็บยอดรวมซ้ำซ้อนในตาราง teams | placements, match_entries, teams | FR-08.3, NFR-04 |
| 29 | RULE-03 | Bracket Lock & Anti-Tampering Rule | ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ) | matches, audit_logs | FR-08.1, FR-11.1, T07 |
| 30 | RULE-04 | Offline Queue Idempotency | การส่งผลคะแนนจาก PWA Offline Queue ต้องแนบ client_request_id และ updated_at เพื่อป้องกันการบันทึกซ้ำซ้อน (Duplicate Entry) หรือการเขียนทับผลที่มีสถานะใหม่กว่าบนเซิร์ฟเวอร์ | matches, match_entries | FR-06.3, NFR-04, T10 |

## 9. ข้อจำกัดของการตรวจ (Limitations)

1. เอกสารต้นทางที่ถูกอ้างใน Source Ref (A-F01…A-F08, B-F01…B-F10, A-D02/A-D04/A-D07, C06, B-Scope) **ไม่อยู่ใน Workspace** จึงตรวจความถูกต้องของการอ้างอิงย้อนกลับไม่ได้ (SRC-09)
2. ไม่มี Source code, DDL, ERD, API spec หรือ SRS ใน Workspace การตรวจจึงทำในระดับ Specification เท่านั้น
3. ไฟล์ไม่มี Data validation/Comments/Named ranges จึงไม่มีข้อมูลเสริมจากส่วนนั้น (ตรวจยืนยันแล้วว่า "ไม่มี" ไม่ใช่ "อ่านไม่ได้")
4. ข้อมูลภายนอก (เช่น สถานะบริการ LINE Notify, ข้อกำหนด Web Push) ระบุไว้เป็น **ข้อคิดเห็นผู้ตรวจ** และต้องยืนยันอีกครั้ง
