# 03 — System Features & Functional Requirements

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 3: 32 Original FRs + 11 Proposed FRs = 43 FRs · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 3.1 Functional Requirement Catalog (43 FRs)

> **กฎการรักษา ID (§3 & §5):** คงครบทั้ง **32 Original FRs (`FR-01.1`..`FR-12.2`)** และแยก **11 Proposed New FRs (`FR-13.1`..`FR-16.1`)** ไว้ชัดเจนใน §3.3 — ทุกรายการระบุครบทั้ง 10 ฟิลด์ตาม §5 Requirement Status Model และครบทุกองค์ประกอบ Flow ของ IEEE SRS §4.03

| FR ID | Origin | Requirement Title | Priority | Status | Related Decisions | Related Findings |
|---|---|---|---|---|---|---|
| `FR-01.1` | Original (Phase 1) | Event Creation & Structure Cloning | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-010`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` |
| `FR-01.2` | Original (Phase 1) | Event Branding, Theme Studio & Live Mobile Preview | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` | `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` |
| `FR-01.3` | Original (Phase 1) | Automatic Theme Contrast Calculation (Auto-Contrast) | `TBD` *(PROPOSED: Must Have)* | **PROPOSED** | `DEC-BIZ-018` | `FRA-06`, `FRA-09`, `NFRA-07` |
| `FR-02.1` | Original (Phase 1) | News & Announcement CMS (Rich-Text & Scheduled Publishing) | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` |
| `FR-02.2` | Original (Phase 2) | Live Urgent Ticker & Event/Match Photo Gallery | `TBD` *(PROPOSED: Could Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` |
| `FR-02.3` | Original (Phase 1) | Public News Reading, Category Filtering & Gallery Viewing | `TBD` *(PROPOSED: Must Have)* | **PROPOSED** | — | `FRA-12` |
| `FR-03.1` | Original (Phase 1) | Dynamic Sport & Rulebook CMS | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` |
| `FR-03.2` | Original (Phase 1) | Division Setup, Tournament Format & Third-Place Rule | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` |
| `FR-04.1` | Original (Phase 1) | Team Management & Multi-Sport Division Enrollment | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` | `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` |
| `FR-04.2` | Original (Phase 2) | Athlete Registration, Quota & Duplicate Validation | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-04`, `FRA-16`, `XDA-05` |
| `FR-04.3` | Original (Phase 2) | Digital Athlete E-ID & QR Code Issuance | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-SEC-005` | `FRA-05`, `FRA-17` |
| `FR-05.1` | Original (Phase 1) | Venue Management, Interactive Venue Map & Venue QR | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` | `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` |
| `FR-05.2` | Original (Phase 1) | Match Scheduling, 5-Status Lifecycle & Conflict Detection | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-006`, `DEC-BIZ-012` | `BRA-13`, `DBA-10`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` |
| `FR-05.3` | Original (Phase 3) | Automated Tournament Scheduler (Knockout & Round Robin) | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` |
| `FR-05.4` | Original (Phase 1) | Public Match Schedule Search & Mobile Filtering | `TBD` *(PROPOSED: Must Have)* | **PROPOSED** | `DEC-BIZ-015` | `SRC-05`, `XDA-03` |
| `FR-06.1` | Original (Phase 2) | Field QR Check-in for Match Roster | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-005` | `BRA-03`, `FRA-21` |
| `FR-06.2` | Original (Phase 1) | Mobile Scorekeeper Score Entry (Multi-Score Types) | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` |
| `FR-06.3` | Original (Phase 2) | Offline-First PWA Score Queue & Idempotent Sync | `TBD` *(PROPOSED: Should Have)* | **PENDING TECHNICAL DECISION** | `DEC-BIZ-019`, `DEC-TECH-003` | `DBA-09`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` |
| `FR-07.1` | Original (Phase 2) | Real-Time Live Scoreboard for Spectators | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` | `BRA-17`, `FRA-06`, `FRA-24`, `SRC-10` |
| `FR-07.2` | Original (Phase 2) | OBS Live Broadcast Transparent Overlay URL | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` | `FRA-25`, `RBA-13`, `XDA-04` |
| `FR-08.1` | Original (Phase 1) | Tournament Bracket Display, Auto-Advance & Lock/Unlock | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` |
| `FR-08.2` | Original (Phase 3) | Round Robin / Group Stage Standings & Tie-Breaker Calculation | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-04`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` |
| `FR-08.3` | Original (Phase 1) | Placement Recording (Shared 3rd) & Medal Tally Aggregation | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-012` | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` |
| `FR-08.4` | Original (Phase 3) | Verified Online E-Certificate PDF & QR Verification | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` | `DBA-08`, `DBA-16`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` |
| `FR-09.1` | Original (Phase 2) | Zero-Login Fan Mode (Favorite Team Pinning) | `TBD` *(PROPOSED: Should Have)* | **CONFIRMED** | `DEC-BIZ-013`, `DEC-BIZ-015` | `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` |
| `FR-09.2` | Original (Phase 3) | Match Result & Medal Tally Social Card Generator (PNG) | `TBD` *(PROPOSED: Could Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-013` | `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` |
| `FR-09.3` | Original (Phase 1) | Event/Match Share Links, QR & Developer Information Page | `TBD` *(PROPOSED: Could Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | `FRA-04`, `FRA-32` |
| `FR-10.1` | Original (Phase 3) | Multi-Channel Event Notifications (Web Push & LINE Messaging API) | `TBD` *(PROPOSED: Could Have)* | **PENDING TECHNICAL DECISION** | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` |
| `FR-11.1` | Original (Phase 3) | Immutable Audit Logging & Historical Inspection | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-012`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` |
| `FR-11.2` | Original (Phase 3) | Match Result Dispute Submission by Team Manager | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` |
| `FR-12.1` | Original (Phase 1) | JWT Authentication, Refresh Revocation & Multi-Tenant RBAC | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` | `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` |
| `FR-12.2` | Original (Phase 3) | Official Competition Results & Medal Tally Export (PDF/Excel) | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` |
| `FR-13.1` | **Proposed New** | User Provisioning & Event Membership Management | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-SEC-001` | `RBA-08` |
| `FR-13.2` | **Proposed New** | Self-Service Password Management & Password Reset | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-SEC-004` | `FRA-36`, `RBA-04` |
| `FR-13.3` | **Proposed New** | Scorekeeper Sport Scope Assignment | `TBD` *(PROPOSED: Must Have)* | **PROPOSED** | — | `RBA-14` |
| `FR-13.4` | **Proposed New** | Event Lifecycle Management (Pending / Active / Suspended / Archived) | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | `BRA-18`, `RBA-15` |
| `FR-14.1` | **Proposed New** | Registration Window Control & Athlete Verification Workflow | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-005` | `FRA-16` |
| `FR-14.2` | **Proposed New** | Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-015` | `XDA-01` |
| `FR-15.1` | **Proposed New** | Match Result Submission, Verification & Official Certification Workflow | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-007`, `DEC-BIZ-008` | `BRA-02` |
| `FR-15.2` | **Proposed New** | Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) | `TBD` *(PROPOSED: Must Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-006` | `BRA-03` |
| `FR-15.3` | **Proposed New** | Dispute Review & Resolution by Event Admin | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | `DBA-07`, `FRA-35` |
| `FR-15.4` | **Proposed New** | Public E-Certificate Verification & Revocation Management | `TBD` *(PROPOSED: Should Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-014`, `DEC-SEC-005` | `DBA-16`, `FRA-29` |
| `FR-16.1` | **Proposed New** | Platform-Wide Analytics & Summary Report for Super Admin | `TBD` *(PROPOSED: Could Have)* | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | `XDA-04` |

---

## 3.2 Detailed Original Functional Requirements (`FR-01.1` – `FR-12.2`)

### FR-01.1: Event Creation & Structure Cloning

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-01.1` *(Original ID Preserved · Module: Multi-Tenant & Theme Studio · Baseline Phase: Phase 1)* |
| **Requirement Title** | Event Creation & Structure Cloning |
| **Description** | **Original (`FR!E4`):** “Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้”<br>**SRS Elaboration:** Actor = Super Admin. Sub-FR Proposed: `FR-01.1a` (สร้าง/อนุมัติงาน), `FR-01.1b` (โคลนโครงสร้าง) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A4:G4` · Original Ref `A-F01` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-001`) |
| **Related Decision ID** | `DEC-BIZ-010`, `DEC-BIZ-015` |
| **Related Finding ID** | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` |
| **Preconditions** | Super Admin ผ่าน Layer 1 (`authenticateJWT` + `requireActiveUser`) และมี `is_super_admin=true` |
| **Trigger** | Super Admin สั่งสร้างงานใหม่หรือโคลนโครงสร้างจากงานเดิม |
| **Main Flow** | 1) กรอกข้อมูลงาน (`slug`, `institution_name`, `name`, `team_label`) หรือเลือกงานต้นแบบ 2) ระบบตรวจ `slug` ไม่ซ้ำ 3) สร้างระเบียน `events` (และคัดลอกโครงสร้างตาม Clone Scope ที่อนุมัติ) 4) แต่งตั้ง Event Admin เริ่มต้น |
| **Alternative Flow** | โคลนโครงสร้างกติกา/กีฬา/รุ่น/สนามจากงานปีก่อนโดยไม่คัดลอกรายชื่อนักกีฬาและผลแข่ง [PENDING DEC-BIZ-010] |
| **Exception Flow** | `slug` ซ้ำหรือเป็นคำสงวน → คืน `409/422`; ผู้เรียกไม่ใช่ Super Admin → `403` |
| **Postconditions** | สร้างงานใหม่ `/e/:slug` สำเร็จพร้อม Audit Log และ Event Admin เริ่มต้น |
| **Acceptance Criteria** | Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น [PENDING DEC-BIZ-010: โมเดล Onboarding, Clone Scope และกฎ `slug`] |
| **Verification Method** | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope |
| **Source Traceability** | NFR-03, NFR-06, PERM-EVT-01, BR-001, events, event_memberships, T11 |

### FR-01.2: Event Branding, Theme Studio & Live Mobile Preview

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-01.2` *(Original ID Preserved · Module: Multi-Tenant & Theme Studio · Baseline Phase: Phase 1)* |
| **Requirement Title** | Event Branding, Theme Studio & Live Mobile Preview |
| **Description** | **Original (`FR!E5`):** “Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview”<br>**SRS Elaboration:** Actor = Event Admin. Sub-FR Proposed: `FR-01.2a` (ตั้งค่าแบรนด์/ธีม), `FR-01.2b` (Live Mobile Preview) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A5:G5` · Original Ref `A-F01` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-002`) |
| **Related Decision ID** | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ใน `event_id` ของตนเอง |
| **Trigger** | Event Admin แก้ไขข้อมูลงาน, อัปโหลดโลโก้/Banner/Favicon หรือปรับธีมสี/ฟอนต์/`team_label` |
| **Main Flow** | 1) เลือกค่าธีมและอัปโหลดสื่อ 2) ระบบตรวจไฟล์อัปโหลดและแสดง Live Mobile Preview 3) กดบันทึก 4) อัปเดต `events` และ `theme_config` JSONB |
| **Alternative Flow** | ดู Preview โหมดสว่าง/มืดก่อนบันทึก (Draft preview) |
| **Exception Flow** | ไฟล์เกินขนาด/ชนิดต้องห้าม (เช่น SVG ที่ไม่อนุญาต) → `422`; `color_hex` ผิดรูปแบบ → `422` |
| **Postconditions** | หน้า `/e/:slug` แสดงอัตลักษณ์และคำเรียกทีมใหม่ทันทีโดยไม่กระทบ Tenant อื่น |
| **Acceptance Criteria** | Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) [PENDING DEC-BIZ-013, DEC-SEC-004: ข้อจำกัดไฟล์อัปโหลดและพฤติกรรม Light/Dark mode] |
| **Verification Method** | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test |
| **Source Traceability** | NFR-01, NFR-02, NFR-05, PERM-EVT-02, events, T01 |

### FR-01.3: Automatic Theme Contrast Calculation (Auto-Contrast)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-01.3` *(Original ID Preserved · Module: Multi-Tenant & Theme Studio · Baseline Phase: Phase 1)* |
| **Requirement Title** | Automatic Theme Contrast Calculation (Auto-Contrast) |
| **Description** | **Original (`FR!E6`):** “คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก”<br>**SRS Elaboration:** Actor = System. Baseline Core `CONFIRMED`; ข้อเสนอขยายครอบคลุม `teams.color_hex` สถานะ `PROPOSED` |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PROPOSED** |
| **Source Reference** | `FR!A6:G6` · Original Ref `NFR-05` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-003`) |
| **Related Decision ID** | `DEC-BIZ-018` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-06`, `FRA-09`, `NFRA-07` |
| **Preconditions** | มีการเลือกสีธีมใน `events.theme_config` (และ `teams.color_hex` ตามข้อเสนอ `FRA-09`) |
| **Trigger** | Event Admin เปลี่ยนค่าสีธีมหรือระบบเรนเดอร์องค์ประกอบ UI |
| **Main Flow** | 1) ระบบแปลงค่าสีเป็น Relative Luminance ตามสูตร WCAG 2) คำนวณ Contrast เทียบขาว/ดำ 3) เลือกสีตัวอักษรที่มี Contrast `>= 4.5:1` อัตโนมัติ |
| **Alternative Flow** | แสดงคำเตือนหากผู้ใช้เลือกสีที่คู่สีรองไม่ผ่าน Contrast |
| **Exception Flow** | ค่าสี Hex ไม่ถูกต้อง → ใช้ค่า Fallback และแจ้งเตือน Validation Error |
| **Postconditions** | ทุกปุ่มและแถบหัวข้อมี Contrast `>= 4.5:1` |
| **Acceptance Criteria** | Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) |
| **Verification Method** | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) |
| **Source Traceability** | NFR-05, T09, events, teams |

### FR-02.1: News & Announcement CMS (Rich-Text & Scheduled Publishing)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-02.1` *(Original ID Preserved · Module: CMS ข่าวสารและสื่อ (News) · Baseline Phase: Phase 1)* |
| **Requirement Title** | News & Announcement CMS (Rich-Text & Scheduled Publishing) |
| **Description** | **Original (`FR!E7`):** “Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ”<br>**SRS Elaboration:** Actor = Event Admin. Sub-FR Proposed: `FR-02.1a` (Rich-Text & Pin), `FR-02.1b` (Scheduled Publish) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A7:G7` · Original Ref `A-F02` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-004`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข่าวสารหรือตั้งเวลาเผยแพร่ |
| **Main Flow** | 1) กรอกหัวข้อ, หมวดหมู่, Rich-Text, รูปปก, สถานะ (`draft\|scheduled\|published`) และปักหมุด 2) ระบบ Sanitize HTML กัน XSS (`NFR-03`) 3) บันทึก `news` 4) หากเป็น `scheduled` ตัวตั้งเวลาจะเปลี่ยนเป็น `published` เมื่อถึง `published_at` |
| **Alternative Flow** | บันทึกเป็น `draft` หรือยกเลิกปักหมุด/เก็บถาวรข่าวเก่า |
| **Exception Flow** | พบ Script/XSS payload → Sanitize ออก; `slug` ซ้ำในงานเดียวกัน → `409`; รูปปกไม่ผ่านเกณฑ์ → `422` |
| **Postconditions** | ข่าวถูกจัดเก็บอย่างปลอดภัยและแสดงตามสถานะที่กำหนด |
| **Acceptance Criteria** | Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา [PENDING DEC-BIZ-013, DEC-DB-003: Master หมวดหมู่และนโยบาย Soft/Hard Delete] |
| **Verification Method** | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) |
| **Source Traceability** | NFR-03, PERM-CMS-01, news, T12 |

### FR-02.2: Live Urgent Ticker & Event/Match Photo Gallery

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-02.2` *(Original ID Preserved · Module: CMS ข่าวสารและสื่อ (News) · Baseline Phase: Phase 2)* |
| **Requirement Title** | Live Urgent Ticker & Event/Match Photo Gallery |
| **Description** | **Original (`FR!E8`):** “แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery)”<br>**SRS Elaboration:** Actor = Event Admin. Sub-FR Proposed: `FR-02.2a` (Live Ticker), `FR-02.2b` (Match/Event Gallery); คง Phase 2 และตัดซ้ำออกจาก Roadmap Phase 1 (`SRC-05`) |
| **Priority** | `TBD` *(PROPOSED: Could Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A8:G8` · Original Ref `CMS` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-005`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin เปิดประกาศด่วน (Live Ticker) หรืออัปโหลดภาพเข้า Match/Event Gallery |
| **Main Flow** | 1) สำหรับ Ticker: กรอกข้อความประกาศด่วนและเวลาหมดอายุ (PROPOSED) แล้วเปิด `is_ticker=true` 2) สำหรับ Gallery: อัปโหลดภาพ, ระบบบีบอัด WebP (`<= 2MB`) และบันทึก `media_assets` |
| **Alternative Flow** | ผูกภาพเข้ากับ `match_id` เฉพาะแมตช์ หรือเป็นภาพรวมของงาน (`match_id = NULL`) |
| **Exception Flow** | ไฟล์ภาพไม่ถูกต้องหรือ Storage ล้มเหลว → `422/502` และไม่สร้าง Orphan record |
| **Postconditions** | แถบ Ticker และแกลเลอรีพร้อมแสดงผลบนหน้าสาธารณะ |
| **Acceptance Criteria** | Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` [PENDING DEC-BIZ-013, DEC-BIZ-014: Ticker Expiry และ PDPA/Media Consent] |
| **Verification Method** | UI Ticker Display/Expiry Test + Image Compression Verification (T13) |
| **Source Traceability** | NFR-02, PERM-CMS-01, news, media_assets, T13 |

### FR-02.3: Public News Reading, Category Filtering & Gallery Viewing

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-02.3` *(Original ID Preserved · Module: CMS ข่าวสารและสื่อ (News) · Baseline Phase: Phase 1)* |
| **Requirement Title** | Public News Reading, Category Filtering & Gallery Viewing |
| **Description** | **Original (`FR!E9`):** “ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน”<br>**SRS Elaboration:** Actor = Public / Fan. เพิ่ม Visibility Preconditions ชัดเจน (`FRA-12`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PROPOSED** |
| **Source Reference** | `FR!A9:G9` · Original Ref `A-F02` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-006`) |
| **Related Decision ID** | None |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-12` |
| **Preconditions** | งานมี `events.is_public = true` และสถานะอ่านสาธารณะได้ (`active\|archived`) |
| **Trigger** | ผู้ชมทั่วไปเปิดหน้าข่าวสารหรือแกลเลอรีของ `/e/:slug` โดยไม่ล็อกอิน |
| **Main Flow** | 1) Middleware `resolveEventFromSlug` ยืนยันงานเปิดสาธารณะ 2) Query เฉพาะ `news.status = 'published'` ของ `event_id` นั้น 3) เรียงข่าวปักหมุดขึ้นก่อนและรองรับกรองหมวดหมู่ 4) แสดงแกลเลอรีภาพ |
| **Alternative Flow** | เข้าถึงจากลิงก์แชร์ข่าวโดยตรงผ่าน `news.slug` |
| **Exception Flow** | งานถูกระงับ (`suspended`) หรือ `is_public=false` → `404/403`; ข่าวเป็น `draft`/`scheduled` → `404` |
| **Postconditions** | ผู้ชมอ่านข่าวและดูภาพได้โดยไม่มีข้อมูล Draft หรือข้อมูลข้ามงานรั่วไหล |
| **Acceptance Criteria** | Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` |
| **Verification Method** | Public Access Positive + Draft Leakage Negative Test (T14) |
| **Source Traceability** | NFR-01, NFR-02, PERM-PUB-01, news, media_assets, T14 |

### FR-03.1: Dynamic Sport & Rulebook CMS

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-03.1` *(Original ID Preserved · Module: CMS กีฬาและกติกา (Sports) · Baseline Phase: Phase 1)* |
| **Requirement Title** | Dynamic Sport & Rulebook CMS |
| **Description** | **Original (`FR!E10`):** “เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน)”<br>**SRS Elaboration:** Actor = Event Admin. Sub-FR Proposed: `FR-03.1a` (CRUD กีฬา/กติกา), `FR-03.1b` (Visibility Toggle) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A10:G10` · Original Ref `A-F03` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-007`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin เพิ่ม แก้ไข หรือปรับสถานะการแสดงผลชนิดกีฬา |
| **Main Flow** | 1) กรอกชื่อกีฬา, `slug`, รูปปก, รายละเอียด, ระเบียบการ PDF, `default_venue_id`, ผู้ประสานงาน, `max_athletes_per_team` 2) ตรวจ PDF Validation 3) บันทึก `sports` |
| **Alternative Flow** | ปิดการแสดงผล (`is_active=false`) กีฬาที่ยังไม่เปิดแข่ง [ผลเมื่อมีแมตช์แล้วรอ `DEC-BIZ-013`] |
| **Exception Flow** | `slug` ซ้ำในงาน → `409`; `default_venue_id` อยู่ต่างงาน → `403/422`; PDF ผิดประเภท → `422` |
| **Postconditions** | ชนิดกีฬาถูกจัดเก็บและปรับแสดงผลได้โดยไม่ต้องแก้โค้ด |
| **Acceptance Criteria** | Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` [PENDING DEC-BIZ-013, DEC-SEC-004: ผลของการปิดกีฬาหลังมีแมตช์แล้ว, โควตาขั้นต่ำ และ PDF File Validation] |
| **Verification Method** | Sport CRUD + PDF Validation + Visibility Impact Test (T15) |
| **Source Traceability** | PERM-CMS-01, sports, venues, T15 |

### FR-03.2: Division Setup, Tournament Format & Third-Place Rule

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-03.2` *(Original ID Preserved · Module: CMS กีฬาและกติกา (Sports) · Baseline Phase: Phase 1)* |
| **Requirement Title** | Division Setup, Tournament Format & Third-Place Rule |
| **Description** | **Original (`FR!E11`):** “สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br>**SRS Elaboration:** Actor = Event Admin. ต้องแก้ไข Conflict การจัดหมวด `esports` (`FRA-14`) และพารามิเตอร์ `group_knockout`/`ranking` |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A11:G11` · Original Ref `A-F03, A-F07` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-008`) |
| **Related Decision ID** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Finding ID** | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 และมีชนิดกีฬา (`sports`) ในงานแล้ว |
| **Trigger** | Event Admin สร้างหรือแก้ไขรุ่น/ประเภทการแข่งขัน (`divisions`) |
| **Main Flow** | 1) ระบุชื่อรุ่น, รูปแบบแข่ง, `third_place_rule` (`single\|shared`), `score_type`, `tie_breaker_rules` 2) ระบบตรวจสอบพารามิเตอร์ตาม Format [PENDING `DEC-BIZ-001/002/003`] 3) บันทึก `divisions` |
| **Alternative Flow** | ตั้งค่า `qualification_config` เพิ่มเติมสำหรับ `group_knockout` |
| **Exception Flow** | ชื่อรุ่นซ้ำในกีฬาเดียวกัน → `409`; พารามิเตอร์ Format/JSONB ผิด Schema → `422` |
| **การแข่งขันวิชาการ** | Event Admin เลือกหมวดการแข่งขัน `competitionTrack=academic` สำหรับรายการวิชาการ เช่น ตอบปัญหาหรือประกวดผลงาน รุ่นแบบจัดอันดับ (`ranking`) รองรับคะแนนทศนิยม (`points`) หรือเวลา (`time`) และบันทึกผลแยกตามรายการสมัครของผู้เข้าแข่งขัน |
| **Postconditions** | รุ่นกีฬาพร้อมรับการส่งทีมเข้าแข่งขัน (`entries`) |
| **Acceptance Criteria** | Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ [PENDING DEC-BIZ-001, DEC-BIZ-002, DEC-BIZ-003: แยก `esports` ออกจาก `format`, ขอบเขต `ranking` และค่า enum `score_type`] |
| **Verification Method** | Division Validation & Format Config Test (T16) |
| **Source Traceability** | PERM-CMS-01, BR-002, BR-003, divisions, T16 |

### FR-04.1: Team Management & Multi-Sport Division Enrollment

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-04.1` *(Original ID Preserved · Module: ทีม นักกีฬา และ E-ID · Baseline Phase: Phase 1)* |
| **Requirement Title** | Team Management & Multi-Sport Division Enrollment |
| **Description** | **Original (`FR!E12`):** “จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N”<br>**SRS Elaboration:** Actor = Event Admin. เพิ่ม `UNIQUE(event_id, name)` และ `color_hex` CHECK (`DBA-17`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A12:G12` · Original Ref `A-F04` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-009`) |
| **Related Decision ID** | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข้อมูลทีมและส่งทีมลงแข่งในรุ่นกีฬา |
| **Main Flow** | 1) กรอกชื่อทีม, ชื่อย่อ, `color_hex`, โลโก้ 2) ตรวจชื่อทีมไม่ซ้ำในงานและรูปแบบ Hex 3) บันทึก `teams` 4) สร้างความสัมพันธ์ M:N ใน `entries` |
| **Alternative Flow** | ส่งทีมเดิมลงหลายชนิดกีฬา/หลายรุ่นพร้อมกัน |
| **Exception Flow** | ชื่อทีมซ้ำ → `409`; ทีมเดียวส่งซ้ำในรุ่นเดียวกัน → ตรวจตามกฎ `DEC-BIZ-001` |
| **Postconditions** | ข้อมูลทีมและรายการลงแข่งพร้อมสำหรับลงทะเบียนนักกีฬาและจัดตาราง |
| **Acceptance Criteria** | Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง [PENDING DEC-BIZ-001, DEC-BIZ-016: จำนวนทีมสูงสุดต่อรุ่น และอนุญาต >1 Entry ต่อทีมในกีฬาบุคคลหรือไม่] |
| **Verification Method** | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) |
| **Source Traceability** | PERM-TEAM-01, teams, entries, T17 |

### FR-04.2: Athlete Registration, Quota & Duplicate Validation

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-04.2` *(Original ID Preserved · Module: ทีม นักกีฬา และ E-ID · Baseline Phase: Phase 2)* |
| **Requirement Title** | Athlete Registration, Quota & Duplicate Validation |
| **Description** | **Original (`FR!E13`):** “Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น”<br>**SRS Elaboration:** Actor = Team Manager. Sub-FR Proposed: `FR-04.2a` (ลงทะเบียนนักกีฬา), `FR-04.2b` (ตรวจโควตา/คุณสมบัติ); พึ่งตาราง `entry_athletes` (`DBA-08`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A13:G13` · Original Ref `B-Scope` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-010`) |
| **Related Decision ID** | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` |
| **Related Finding ID** | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-16`, `XDA-05` |
| **Preconditions** | Team Manager ผ่าน Layer 1–4 (`checkTeamScope`) และอยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) |
| **Trigger** | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย และรหัสนักศึกษาเข้าทีมและรุ่น |
| **Main Flow** | 1) กรอกข้อมูลนักกีฬา + อัปโหลดรูป + บันทึก PDPA Consent (`DEC-BIZ-014`) 2) ผูกนักกีฬาเข้า `entry_athletes` (PROPOSED) 3) ระบบตรวจโควตา `max_athletes_per_team`, Eligibility และกันซ้ำข้ามทีม [PENDING `DEC-BIZ-005`, `DEC-DB-004`] 4) บันทึก `athletes` (`is_verified=false` รออนุมัติ) |
| **Alternative Flow** | แก้ไขรายชื่อนักกีฬาทีมตนเองก่อนเวลาปิดรับสมัคร |
| **Exception Flow** | เกินโควตา/รหัสซ้ำข้ามทีม/เลยเวลาปิดรับ → `409/422/403`; แก้ข้อมูลทีมอื่น → `403` |
| **Postconditions** | รายชื่อนักกีฬาถูกบันทึกพร้อมเข้าสู่ขั้นตอนตรวจสอบอนุมัติ (`FR-14.1`) |
| **Acceptance Criteria** | Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม [PENDING DEC-BIZ-005, DEC-DB-004, DEC-BIZ-014: กฎซ้ำข้ามรุ่น, Eligibility, รหัสข้ามสถาบัน และ PDPA Consent] |
| **Verification Method** | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) |
| **Source Traceability** | NFR-03, NFR-10, PERM-ATH-01, BR-005, athletes, entry_athletes(PROPOSED), T02 |

### FR-04.3: Digital Athlete E-ID & QR Code Issuance

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-04.3` *(Original ID Preserved · Module: ทีม นักกีฬา และ E-ID · Baseline Phase: Phase 2)* |
| **Requirement Title** | Digital Athlete E-ID & QR Code Issuance |
| **Description** | **Original (`FR!E14`):** “ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม”<br>**SRS Elaboration:** Actor = Event Admin (PROPOSED — DEC-BIZ-012). เพิ่ม Lifecycle การเพิกถอน/ออกใหม่ลดความเสี่ยงสวมสิทธิ์ (`FRA-17`, `RBA-18`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A14:G14` · Original Ref `Differentiator` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-011`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-SEC-005` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-05`, `FRA-17` |
| **Preconditions** | นักกีฬาอยู่ในระบบและผ่านเงื่อนไขออกบัตร (`is_verified=true` รอ `DEC-BIZ-012`) |
| **Trigger** | Event Admin (หรือระบบหลังอนุมัติ) สั่งออกหรือออกใหม่บัตร Digital Athlete E-ID |
| **Main Flow** | 1) สร้าง `e_id_qr_token` แบบ CSPRNG ≥128-bit ไม่ซ้ำ 2) แสดงบัตรออนไลน์พร้อมรูป ชื่อ สังกัด และ QR Code 3) รองรับการเพิกถอนและสร้าง Token ใหม่เมื่อบัตรรั่วไหล |
| **Alternative Flow** | ดาวน์โหลด/พิมพ์บัตร E-ID สำหรับใช้งานหน้าสนาม |
| **Exception Flow** | นักกีฬายังไม่ผ่านอนุมัติ → ปฏิเสธการออกบัตร (`409`) |
| **Postconditions** | นักกีฬามีบัตร E-ID QR ประจำตัวพร้อมใช้เช็กอินหน้าสนาม |
| **Acceptance Criteria** | Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` — รอยืนยัน) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ [PENDING DEC-BIZ-012, DEC-SEC-005] |
| **Verification Method** | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) |
| **Source Traceability** | PERM-EID-01, athletes, T02 |

### FR-05.1: Venue Management, Interactive Venue Map & Venue QR

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.1` *(Original ID Preserved · Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 1)* |
| **Requirement Title** | Venue Management, Interactive Venue Map & Venue QR |
| **Description** | **Original (`FR!E15`):** “จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม”<br>**SRS Elaboration:** Actor = Event Admin. Sub-FR Proposed: `FR-05.1a` (จัดการสนาม/พิกัด), `FR-05.1b` (Venue QR) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A15:G15` · Original Ref `A-F05` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-012`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข้อมูลสนามแข่งและสร้าง Venue QR |
| **Main Flow** | 1) กรอกชื่อสนาม, หมายเหตุ, `map_lat`/`map_lng` (หรืออัปโหลดภาพแผนที่) 2) ตรวจช่วงพิกัด Lat(-90..90)/Lng(-180..180) 3) สร้าง `qr_code_token` ไม่ซ้ำ 4) บันทึก `venues` |
| **Alternative Flow** | ใช้งานภาพแผนที่สถาบันแทนพิกัด GPS สำหรับอาคารในร่ม |
| **Exception Flow** | พิกัดนอกช่วงหรือ Token ซ้ำ → `422/409` |
| **Postconditions** | สนามและแผนที่พร้อมใช้งานในตารางแข่งและหน้าสาธารณะ |
| **Acceptance Criteria** | Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ [PENDING DEC-BIZ-013, DEC-BIZ-015: พฤติกรรมเมื่อสแกน Venue QR และ Phase ของ Campus Map] |
| **Verification Method** | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) |
| **Source Traceability** | PERM-SCH-01, venues, T18 |

### FR-05.2: Match Scheduling, 5-Status Lifecycle & Conflict Detection

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.2` *(Original ID Preserved · Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 1)* |
| **Requirement Title** | Match Scheduling, 5-Status Lifecycle & Conflict Detection |
| **Description** | **Original (`FR!E16`):** “สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br>**SRS Elaboration:** Actor = Event Admin. Sub-FR Proposed: `FR-05.2a` (ตารางและ 5 สถานะ), `FR-05.2b` (Conflict Detection); พึ่ง `matches.scheduled_end_at` (`DBA-10`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A16:G16` · Original Ref `A-F05, B-F04` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-013`) |
| **Related Decision ID** | `DEC-BIZ-006`, `DEC-BIZ-012` |
| **Related Finding ID** | `BRA-13`, `DBA-10`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 และมี `divisions`, `entries`, `venues` พร้อมแล้ว |
| **Trigger** | Event Admin สร้างหรือแก้ไขตารางการแข่งขัน |
| **Main Flow** | 1) เลือกรุ่น คู่แข่ง สนาม `start_at` และ `scheduled_end_at` (หรือคำนวณจาก duration) และสถานะ (5 สถานะตาม `DEC-BIZ-006`) 2) ระบบตรวจช่วงเวลาทับซ้อนของสนามและทีม 3) แจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ 4) บันทึก `matches` และ `match_entries` |
| **Alternative Flow** | Event Admin กด Override คำเตือนชนเวลาพร้อมบันทึก Audit Log (หากเลือก Soft Warning ใน `DEC-BIZ-006`) |
| **Exception Flow** | สนามหรือทีมเวลาชนกัน → แจ้งรายการคู่ชน; `venue_id` อยู่ต่างงาน → `403` |
| **Postconditions** | ตารางแข่งถูกบันทึกพร้อมสถานะที่ถูกต้องและตรวจสอบการชนเวลาแล้ว |
| **Acceptance Criteria** | Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `scheduled_end_at` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน [PENDING DEC-BIZ-006: ชื่อ 5 สถานะ, Transition, เวลาพักขั้นต่ำ และนโยบาย Soft Warning vs Hard Block] |
| **Verification Method** | Schedule Overlap Positive/Negative + Status Transition Test (T03a) |
| **Source Traceability** | PERM-SCH-01, BR-006, matches, venues, T03a |

### FR-05.3: Automated Tournament Scheduler (Knockout & Round Robin)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.3` *(Original ID Preserved · Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 3)* |
| **Requirement Title** | Automated Tournament Scheduler (Knockout & Round Robin) |
| **Description** | **Original (`FR!E17`):** “Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม”<br>**SRS Elaboration:** Actor = Event Admin / System. คง Phase 3 และเสริม Manual Bracket `FR-14.2` ใน Phase 1 (`XDA-01`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A17:G17` · Original Ref `C06` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-014`) |
| **Related Decision ID** | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Finding ID** | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` |
| **Preconditions** | Event Admin ผ่าน Layer 1–3, มี `entries` และสนามพร้อมกำหนด Constraints |
| **Trigger** | Event Admin สั่ง Auto-Schedule สำหรับ 1 `division` |
| **Main Flow** | 1) ระบุช่วงเวลาสนาม, ระยะเวลาแมตช์, เวลาพักทีม และวิธีวาง Seed/Bye (`DEC-BIZ-004/006`) 2) ระบบสร้างสาย Knockout (วาง Bye อัตโนมัติ) หรือ Round Robin/Group Stage 3) ตรวจไม่มีเวลาชน 4) แสดง Preview ให้ยืนยันแล้วบันทึกใน Transaction เดียว |
| **Alternative Flow** | ปรับแต่งเวลาบางคู่ด้วยมือหลัง Auto-Schedule (`FR-05.2`) |
| **Exception Flow** | ช่วงเวลา/สนามไม่เพียงพอต่อจำนวนแมตช์ → คืนรายการคู่ที่จัดไม่ได้ (`422`) และไม่บันทึกบางส่วน |
| **Postconditions** | ได้ตารางแข่งครบทั้งรุ่นโดยไม่มีการชนเวลา/สนาม |
| **Acceptance Criteria** | Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา [PENDING DEC-BIZ-004, DEC-BIZ-006: กฎ Seed/Bye และ Scheduling Constraints] |
| **Verification Method** | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) |
| **Source Traceability** | PERM-SCH-01, BR-004, matches, entries, venues, T03b |

### FR-05.4: Public Match Schedule Search & Mobile Filtering

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.4` *(Original ID Preserved · Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 1)* |
| **Requirement Title** | Public Match Schedule Search & Mobile Filtering |
| **Description** | **Original (`FR!E18`):** “ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ”<br>**SRS Elaboration:** Actor = Public / Fan. เพิ่มเข้า Roadmap Phase 1 ที่เคยตกหล่น (`SRC-05`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PROPOSED** |
| **Source Reference** | `FR!A18:G18` · Original Ref `B-F01` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-015`) |
| **Related Decision ID** | `DEC-BIZ-015` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `SRC-05`, `XDA-03` |
| **Preconditions** | งานเปิดสาธารณะ (`is_public=true`) |
| **Trigger** | ผู้ชมเปิดหน้าตารางแข่งและเลือกตัวกรองบนมือถือ |
| **Main Flow** | 1) เลือกตัวกรองอย่างน้อย 1 อย่าง (กีฬา, ทีม, วันที่, สนาม, สถานะ) 2) ระบบ Query เฉพาะ `event_id` ของ `/e/:slug` 3) แสดงรายการแมตช์แบบ Mobile-first พร้อมสถานะที่มีข้อความและไอคอนคู่สี (`NFR-05`) |
| **Alternative Flow** | ค้นหาหลายเงื่อนไขร่วมกันหรือเคลียร์ตัวกรองทั้งหมด |
| **Exception Flow** | ไม่พบแมตช์ตามเงื่อนไข → แสดง Empty State ชัดเจน |
| **Postconditions** | ผู้ชมค้นหาตารางแข่งที่ต้องการได้ภายในเกณฑ์เวลาของ `NFR-02` |
| **Acceptance Criteria** | Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` |
| **Verification Method** | Mobile Filter Combination & Query Performance Test (T19) |
| **Source Traceability** | NFR-01, NFR-02, PERM-PUB-01, matches, sports, teams, venues, T19 |

### FR-06.1: Field QR Check-in for Match Roster

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-06.1` *(Original ID Preserved · Module: เช็กอินสนามและ Scorekeeper PWA · Baseline Phase: Phase 2)* |
| **Requirement Title** | Field QR Check-in for Match Roster |
| **Description** | **Original (`FR!E19`):** “Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์”<br>**SRS Elaboration:** Actor = Scorekeeper. เพิ่ม Validation + Exception Flow (`FRA-21`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A19:G19` · Original Ref `Differentiator` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-016`) |
| **Related Decision ID** | `DEC-BIZ-004`, `DEC-BIZ-005` |
| **Related Finding ID** | `BRA-03`, `FRA-01`, `FRA-02`, `FRA-21` |
| **Preconditions** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์อยู่ในช่วงเปิดเช็กอิน |
| **Trigger** | Scorekeeper ใช้กล้องมือถือสแกน QR บนบัตร E-ID ของนักกีฬาหน้าสนาม |
| **Main Flow** | 1) อ่าน `e_id_qr_token` 2) Server ตรวจว่านักกีฬาอยู่ `event_id` เดียวกัน, `is_verified=true`, อยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ และยังไม่เคยเช็กอินแมตช์นี้ 3) แสดงรูปถ่ายนักกีฬาขนาดใหญ่ให้กรรมการเทียบตัวจริง 4) ยืนยันบันทึก `match_rosters` |
| **Alternative Flow** | ค้นหาด้วยรหัสนักกีฬาแบบ Manual เมื่อกล้องมีปัญหา (บันทึก `checked_in_by` เหมือนกัน) |
| **Exception Flow** | Token ไม่ถูกต้อง/ยังไม่ Verify/อยู่ทีมอื่น/เช็กอินซ้ำ → แจ้งเตือนสี+ข้อความชัดเจนและปฏิเสธ (`403/409/422`) |
| **Postconditions** | บันทึกการลงสนามจริงของนักกีฬาใน `match_rosters` สำเร็จ |
| **Acceptance Criteria** | Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ [PENDING DEC-BIZ-005: ช่วงเวลา Check-in และผู้เล่นขั้นต่ำ] |
| **Verification Method** | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) |
| **Source Traceability** | NFR-01, PERM-MAT-01, match_rosters, athletes, entry_athletes(PROPOSED), T04 |

### FR-06.2: Mobile Scorekeeper Score Entry (Multi-Score Types)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-06.2` *(Original ID Preserved · Module: เช็กอินสนามและ Scorekeeper PWA · Baseline Phase: Phase 1)* |
| **Requirement Title** | Mobile Scorekeeper Score Entry (Multi-Score Types) |
| **Description** | **Original (`FR!E20`):** “Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports”<br>**SRS Elaboration:** Actor = Scorekeeper. Sub-FR Proposed: `FR-06.2a` (My Assigned Matches), `FR-06.2b` (Score Entry & Validation) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A20:G20` · Original Ref `A-F06` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-017`) |
| **Related Decision ID** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` |
| **Related Finding ID** | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` |
| **Preconditions** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์ไม่ถูกล็อก (`RULE-03`) |
| **Trigger** | Scorekeeper เปิดหน้าบันทึกคะแนนแมตช์ในกีฬาที่รับผิดชอบและกดปุ่ม +/- หรือกรอกสกอร์ |
| **Main Flow** | 1) แสดงรายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย 2) บันทึกคะแนนตาม `score_type` ด้วยปุ่มใหญ่ `>= 44px` ใน `<= 3 ขั้นตอน` (`NFR-01`) 3) ตรวจสอบคะแนนตามกติกาประเภทกีฬา (`DEC-BIZ-002`) 4) อัปเดต `matches`/`match_entries` พร้อม `version` |
| **Alternative Flow** | อัปเดตสกอร์สดระหว่างแข่ง (`live_provisional`) ก่อนกดส่งผลจบแมตช์ (`submitted`) |
| **รอบจัดอันดับ** | แสดงผู้เข้าแข่งขันตามช่องที่กำหนดในรอบ เจ้าหน้าที่บันทึกชั่วคราวได้เมื่อกรอกอย่างน้อย 2 รายการ และตรวจทานผลครบทุกคนก่อนส่ง ระบบจัดอันดับจากคะแนนสูงสุดหรือทิศทางเวลาของรุ่น ให้ลำดับเดียวกันเมื่อค่าเท่ากัน และส่งผลเข้าคิวตรวจสอบของผู้ดูแลงาน |
| **Exception Flow** | แมตช์ถูกล็อกแล้ว → `403` (ต้องให้ Event Admin ปลดล็อก); คะแนนผิดกติกา → `422`; `version` ชนกัน → `409 Conflict` |
| **Postconditions** | คะแนนถูกบันทึกและพร้อม Broadcast ไปยัง Live Scoreboard |
| **Acceptance Criteria** | Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล [PENDING DEC-BIZ-002, DEC-BIZ-007, DEC-BIZ-018] |
| **Verification Method** | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) |
| **Source Traceability** | NFR-01, PERM-MAT-02, RULE-03, BR-002, matches, match_entries, T04, T20 |

### FR-06.3: Offline-First PWA Score Queue & Idempotent Sync

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-06.3` *(Original ID Preserved · Module: เช็กอินสนามและ Scorekeeper PWA · Baseline Phase: Phase 2)* |
| **Requirement Title** | Offline-First PWA Score Queue & Idempotent Sync |
| **Description** | **Original (`FR!E21`):** “Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต”<br>**SRS Elaboration:** Actor = Scorekeeper / System. แก้ Traceability จาก `NFR-02` เป็น `NFR-04` (`SRC-10`, `XDA-02`) และพึ่ง `idempotency_keys` (`DBA-09`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | `FR!A21:G21` · Original Ref `NFR-02` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-018`) |
| **Related Decision ID** | `DEC-BIZ-019`, `DEC-TECH-003` |
| **Related Finding ID** | `DBA-09`, `FRA-01`, `FRA-02`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` |
| **Preconditions** | PWA Service Worker และ IndexedDB พร้อมทำงานบนอุปกรณ์ Scorekeeper |
| **Trigger** | อินเทอร์เน็ตหน้าสนามหลุดระหว่าง Scorekeeper บันทึกหรือส่งคะแนน |
| **Main Flow** | 1) PWA เก็บ Payload ลง IndexedDB Queue พร้อม `client_request_id` (UUID) และ `version` 2) แสดงสถานะ 'รอซิงค์' 3) เมื่อเชื่อมต่อเน็ตอีกครั้ง ซิงค์ขึ้น Server ตามลำดับ FIFO 4) Server ตรวจ `idempotency_keys` (`RULE-04`) และ `version` |
| **Alternative Flow** | กดปุ่ม 'ซิงค์ทันที' ด้วยมือเมื่อสัญญาณกลับมา |
| **Exception Flow** | Access Token หมดอายุ (`401`) → คงคิวใน IndexedDB และให้ Re-login แล้วซิงค์ต่อ; Server มีผลใหม่กว่า (`409`) → แจ้ง Conflict ตาม `DEC-TECH-003` |
| **Postconditions** | ไม่มีข้อมูลคะแนนสูญหายหรือบันทึกซ้ำซ้อนหลังกลับมาออนไลน์ |
| **Acceptance Criteria** | Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ [PENDING DEC-TECH-003: นโยบาย 409 Conflict และ 401 Token Expiry ขณะออฟไลน์] |
| **Verification Method** | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) |
| **Source Traceability** | NFR-04, PERM-MAT-02, RULE-04, matches, match_entries, idempotency_keys(PROPOSED), T10 |

### FR-07.1: Real-Time Live Scoreboard for Spectators

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-07.1` *(Original ID Preserved · Module: Real-Time Live & OBS Overlay · Baseline Phase: Phase 2)* |
| **Requirement Title** | Real-Time Live Scoreboard for Spectators |
| **Description** | **Original (`FR!E22`):** “Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh”<br>**SRS Elaboration:** Actor = Public / System. หมายเหตุ `SRC-10`: Source Ref `B-F09` ซ้ำกับ `FR-10.1` (`NEEDS EVIDENCE` — `DEC-BIZ-019`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A22:G22` · Original Ref `B-F09` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-019`) |
| **Related Decision ID** | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` |
| **Related Finding ID** | `BRA-17`, `FRA-01`, `FRA-02`, `FRA-06`, `FRA-24`, `SRC-10` |
| **Preconditions** | งานเปิดสาธารณะและมีระบบ Real-Time (`WebSocket` หรือ `SSE` ตาม `DEC-TECH-002`) + Redis Pub/Sub |
| **Trigger** | Server Commit การอัปเดตคะแนนของแมตช์สำเร็จ |
| **Main Flow** | 1) Backend Publish Event ผ่าน Redis Pub/Sub เฉพาะ Channel ของ `event_id`/`match_id` 2) Push ข้อมูลไปยังผู้ชมที่เชื่อมต่อ 3) หน้าจอมือถืออัปเดตคะแนนทันที `<= 1 วินาที` (`NFR-02`) โดยไม่ Refresh พร้อมป้าย Provisional/Official (`DEC-BIZ-007`) |
| **Alternative Flow** | Client เน็ตหลุดชั่วคราว → Reconnect อัตโนมัติและดึง Full State Resync |
| **Exception Flow** | ช่อง Real-Time ขัดข้อง → Fallback เป็น Polling ชั่วคราวและแสดงสถานะการเชื่อมต่อ |
| **Postconditions** | ผู้ชมเห็นสกอร์ล่าสุดสอดคล้องกับฐานข้อมูลภายใน `<= 1 วินาที` |
| **Acceptance Criteria** | Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด [PENDING DEC-BIZ-007, DEC-TECH-002: แสดงป้าย Provisional/Official และเลือก WebSocket vs SSE] |
| **Verification Method** | End-to-End Real-Time Latency & Reconnect Test (T04) |
| **Source Traceability** | NFR-02, NFR-06, PERM-PUB-01, matches, match_entries, T04 |

### FR-07.2: OBS Live Broadcast Transparent Overlay URL

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-07.2` *(Original ID Preserved · Module: Real-Time Live & OBS Overlay · Baseline Phase: Phase 2)* |
| **Requirement Title** | OBS Live Broadcast Transparent Overlay URL |
| **Description** | **Original (`FR!E23`):** “สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ)”<br>**SRS Elaboration:** Actor = Event Admin / OBS Crew (DEC-BIZ-012). เพิ่มการหมุนเวียน/เพิกถอน Token (`FRA-25`, `RBA-18`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A23:G23` · Original Ref `Differentiator` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-020`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-25`, `RBA-13`, `XDA-04` |
| **Preconditions** | แมตช์มี `obs_overlay_token` ที่ยังไม่ถูกเพิกถอน |
| **Trigger** | ทีมไลฟ์สดโหลด URL `/obs/overlay/:token` ใน OBS Browser Source |
| **Main Flow** | 1) ตรวจ `obs_overlay_token` (CSPRNG ≥128-bit) 2) เรนเดอร์พื้นหลังโปร่งใสพร้อมชื่อทีม โลโก้ สี เวลา และสกอร์ 3) รับอัปเดตสดผ่าน Real-Time Channel เดียวกับ `FR-07.1` |
| **Alternative Flow** | Event Admin สั่ง Rotate/Revoke `obs_overlay_token` เมื่อลิงก์รั่วไหล |
| **Exception Flow** | Token ไม่ถูกต้องหรือถูกเพิกถอน → `404/403` (ไม่แสดงข้อมูลแมตช์) |
| **Postconditions** | OBS Overlay แสดงผลโปร่งใสและอัปเดตคะแนนสด `<= 1 วินาที` |
| **Acceptance Criteria** | Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ [PENDING DEC-BIZ-012, DEC-SEC-005: สิทธิ์สร้าง/หมุน Token และ Court-level URL] |
| **Verification Method** | OBS Browser Source Render, Latency & Token Rotation Test (T04) |
| **Source Traceability** | NFR-02, PERM-OBS-01, matches, teams, T04 |

### FR-08.1: Tournament Bracket Display, Auto-Advance & Lock/Unlock

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.1` *(Original ID Preserved · Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 1)* |
| **Requirement Title** | Tournament Bracket Display, Auto-Advance & Lock/Unlock |
| **Description** | **Original (`FR!E24`):** “แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)”<br>**SRS Elaboration:** Actor = System / Event Admin. Sub-FR Proposed: `FR-08.1a` (Bracket UI), `FR-08.1b` (Auto-Advance), `FR-08.1c` (Lock/Unlock) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A24:G24` · Original Ref `A-F07, B-F05` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-021`) |
| **Related Decision ID** | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Finding ID** | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` |
| **Preconditions** | รุ่นแข่งเป็น `knockout` หรือช่วง Knockout ของ `group_knockout` และมี `next_match_id` เชื่อมสายแล้ว |
| **Trigger** | แมตช์จบและเข้าเงื่อนไข Trigger เลื่อนสาย (`DEC-BIZ-007`) หรือ Event Admin สั่งปลดล็อก (`RULE-03`) |
| **Main Flow** | 1) แสดงแผนผังสายการแข่งขัน (Bracket) 2) เมื่อแมตช์ผ่าน Trigger ใน ACID Transaction ระบบนำผู้ชนะใส่ `next_match_id`/`next_slot` (และผู้แพ้ใส่ `loser_next_match_id` หาก `third_place_rule='single'`) 3) ล็อกไม่ให้ Scorekeeper แก้เมื่อแมตช์ถัดไปเริ่ม/จบ 4) Event Admin ปลดล็อกพร้อมระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) |
| **Alternative Flow** | แมตช์ที่เป็น `is_bye=true` เลื่อนทีมที่มีอยู่เข้ารอบถัดไปทันที |
| **Exception Flow** | คะแนนเสมอใน Knockout → ปฏิเสธจนกว่าจะกรอกผลชี้ขาด (`DEC-BIZ-004`); Scorekeeper พยายามแก้แมตช์ล็อก → `403` |
| **Postconditions** | สายการแข่งขันและประวัติการปลดล็อกถูกต้องสอดคล้องใน ACID Transaction |
| **Acceptance Criteria** | Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` [PENDING DEC-BIZ-004, DEC-BIZ-007, DEC-BIZ-009] |
| **Verification Method** | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) |
| **Source Traceability** | NFR-04, PERM-MAT-03, RULE-03, BR-007, matches, audit_logs, T05a, T07 |

### FR-08.2: Round Robin / Group Stage Standings & Tie-Breaker Calculation

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.2` *(Original ID Preserved · Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 3)* |
| **Requirement Title** | Round Robin / Group Stage Standings & Tie-Breaker Calculation |
| **Description** | **Original (`FR!E25`):** “คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต)”<br>**SRS Elaboration:** Actor = System. เสนอปรับ Phase จาก Phase 3 มา Phase 1 (`XDA-01`, `DEC-BIZ-015`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A25:G25` · Original Ref `Tournament` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-022`) |
| **Related Decision ID** | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Finding ID** | `BRA-04`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` |
| **Preconditions** | รุ่นแข่งเป็น `round_robin` หรือรอบแบ่งกลุ่มของ `group_knockout` |
| **Trigger** | ผู้ชมเปิดตารางคะแนน หรือมีผลแมตช์ในกลุ่มได้รับการยืนยัน |
| **Main Flow** | 1) คำนวณตารางคะแนนสด/แคชจาก `match_entries` ตาม `RULE-02` 2) ใช้ตารางแต้มและลำดับ Tie-breaker ที่ตั้งค่าใน `divisions.scoring_config` / `tie_breaker_rules` (`DEC-BIZ-003`) 3) แสดงคะแนน ผลต่าง และอันดับกลุ่ม |
| **Alternative Flow** | Invalidate Redis Cache อัตโนมัติเมื่อมีการแก้ผลหรือปลดล็อกย้อนหลัง |
| **Exception Flow** | เสมอกันทุกเกณฑ์ → แสดงสถานะรอตัดสินตาม Final Tie-breaker ที่อนุมัติ (`DEC-BIZ-003`) |
| **Postconditions** | ตารางคะแนนตรงกับ `match_entries` 100% |
| **Acceptance Criteria** | Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003, DEC-BIZ-015: กฎแต้ม/H2H 3+ ทีม และย้ายมา Phase 1] |
| **Verification Method** | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) |
| **Source Traceability** | RULE-02, BR-003, match_entries, divisions, entries, T21 |

### FR-08.3: Placement Recording (Shared 3rd) & Medal Tally Aggregation

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.3` *(Original ID Preserved · Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 1)* |
| **Requirement Title** | Placement Recording (Shared 3rd) & Medal Tally Aggregation |
| **Description** | **Original (`FR!E26`):** “บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ”<br>**SRS Elaboration:** Actor = Event Admin / System. Sub-FR Proposed: `FR-08.3a` (Placement Recording), `FR-08.3b` (Medal Tally) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A26:G26` · Original Ref `A-F07, B-F06` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-023`) |
| **Related Decision ID** | `DEC-BIZ-004`, `DEC-BIZ-012` |
| **Related Finding ID** | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` |
| **Preconditions** | รุ่นแข่งขันสิ้นสุดและผลเป็นทางการ (`official`) |
| **Trigger** | Event Admin บันทึก/ยืนยันอันดับ 1–3 หรือผู้ชมเปิดตารางสรุปเหรียญรวม |
| **Main Flow** | 1) บันทึก `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) 2) ตรวจความสอดคล้อง `rank`↔`medal_type` 3) คำนวณตารางสรุปเหรียญรวมสด/แคชจาก `placements` โดยไม่เก็บยอดใน `teams` (`RULE-02`) เรียงตาม Medal Ordering Rule (`DEC-BIZ-004`) |
| **Alternative Flow** | คำนวณคะแนนถ้วยรวมจาก `SUM(placements.points)` หากงานเปิดใช้งาน |
| **Exception Flow** | บันทึกทีมเดิมซ้ำในรุ่นเดียวกัน → `409` (`UNIQUE(division_id, entry_id)`) |
| **Postconditions** | อันดับรางวัลและตารางสรุปเหรียญรวมอัปเดตถูกต้องสอดคล้องทุกกีฬา |
| **Acceptance Criteria** | Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` [PENDING DEC-BIZ-004: แหล่งข้อมูลอันดับ, เกณฑ์เรียงตารางเหรียญ และ `placements.points`] |
| **Verification Method** | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) |
| **Source Traceability** | NFR-04, PERM-PLC-01, RULE-02, BR-004, placements, teams, T05a |

### FR-08.4: Verified Online E-Certificate PDF & QR Verification

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.4` *(Original ID Preserved · Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 3)* |
| **Requirement Title** | Verified Online E-Certificate PDF & QR Verification |
| **Description** | **Original (`FR!E27`):** “สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ”<br>**SRS Elaboration:** Actor = Event Admin / Team Manager / Public (DEC). แยกออกจาก T05 Phase 1 เป็น `T05b` (Phase 3) และเพิ่ม Revocation (`DBA-16`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A27:G27` · Original Ref `Differentiator` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-024`) |
| **Related Decision ID** | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **Related Finding ID** | `DBA-08`, `DBA-16`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` |
| **Preconditions** | มี `placements` ที่ได้รับการรับรอง (`official`) และมีรายชื่อนักกีฬาใน `entry_athletes` |
| **Trigger** | Event Admin สั่งออกเกียรติบัตรออนไลน์ หรือ Team Manager/ผู้มีสิทธิ์ดาวน์โหลด |
| **Main Flow** | 1) สร้างระเบียน `certificates` พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำด้วย Partial Unique) 2) สร้างไฟล์ PDF (PDFKit/Puppeteer) พร้อม QR Code ชี้ไปยังหน้าตรวจสอบ (`FR-15.4`) และเก็บใน Object Storage 3) อนุญาตดาวน์โหลดตามสิทธิ์ `PERM-CRT-01/02` (`DEC-BIZ-014`) |
| **Alternative Flow** | เพิกถอน (`status='revoked'`) และออกใหม่เมื่อผลแข่งถูกเปลี่ยนจาก Cascade (`DEC-BIZ-009`) |
| **Exception Flow** | ยังไม่มีรายชื่อนักกีฬาใน `entry_athletes` หรือผลยังไม่ `official` → ปฏิเสธ (`409`) |
| **Postconditions** | ออก E-Certificate PDF พร้อม QR ตรวจสอบได้ครบถ้วนและเพิกถอนได้เมื่อผลเปลี่ยน |
| **Acceptance Criteria** | Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` [PENDING DEC-BIZ-014, DEC-SEC-005: สิทธิ์ดาวน์โหลดสาธารณะและข้อมูล PII บนหน้า Verify] |
| **Verification Method** | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) |
| **Source Traceability** | PERM-PLC-01, PERM-CRT-01, PERM-CRT-02, certificates, placements, entry_athletes(PROPOSED), T05b |

### FR-09.1: Zero-Login Fan Mode (Favorite Team Pinning)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-09.1` *(Original ID Preserved · Module: Fan Mode, PR Card และผู้พัฒนา · Baseline Phase: Phase 2)* |
| **Requirement Title** | Zero-Login Fan Mode (Favorite Team Pinning) |
| **Description** | **Original (`FR!E28`):** “Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก”<br>**SRS Elaboration:** Actor = Public / Fan. Core `FR-09.1` สถานะ `CONFIRMED` (`FRA-30`); เชื่อม Push แยกติดตามใน `XDA-08` |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | `FR!A28:G28` · Original Ref `B-F08` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-025`) |
| **Related Decision ID** | `DEC-BIZ-013`, `DEC-BIZ-015` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` |
| **Preconditions** | เบราว์เซอร์ผู้ชมรองรับ `localStorage` และงานเปิดสาธารณะ |
| **Trigger** | ผู้ชมกดปุ่ม 'ติดตามทีมโปรด' บนหน้าเว็บ `/e/:slug` |
| **Main Flow** | 1) บันทึก `team_id` โปรดลง `localStorage` ผูกกับ `slug` งาน 2) เมื่อเปิดหน้าแรก ระบบปักหมุดส่วน 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามของทีมนั้นโดยไม่ต้องล็อกอิน |
| **Alternative Flow** | กดยกเลิกติดตามหรือเปลี่ยนทีมโปรดได้ตลอดเวลา *(การเชื่อม Push รอ `DEC-BIZ-013`)* |
| **Exception Flow** | `localStorage` ถูกปิดใช้งาน → แสดงคำแนะนำและยังคงใช้งานหน้าเว็บปกติได้ |
| **Postconditions** | ผู้ชมติดตามแมตช์ถัดไปของทีมโปรดได้ทันทีแบบ Zero-Login |
| **Acceptance Criteria** | Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การเชื่อมกับ Push Notification รอ `DEC-BIZ-013`)* |
| **Verification Method** | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) |
| **Source Traceability** | NFR-01, PERM-PUB-01, T22 |

### FR-09.2: Match Result & Medal Tally Social Card Generator (PNG)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-09.2` *(Original ID Preserved · Module: Fan Mode, PR Card และผู้พัฒนา · Baseline Phase: Phase 3)* |
| **Requirement Title** | Match Result & Medal Tally Social Card Generator (PNG) |
| **Description** | **Original (`FR!E29`):** “Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที”<br>**SRS Elaboration:** Actor = Event Admin / Public (DEC-BIZ-012). เพิ่มข้อกำหนด CORS ของ Object Storage (`FRA-31`) |
| **Priority** | `TBD` *(PROPOSED: Could Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A29:G29` · Original Ref `Differentiator` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-026`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-013` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` |
| **Preconditions** | ผู้ใช้งานมีสิทธิ์ตาม Role ที่อนุมัติ (`DEC-BIZ-012`) และ Object Storage ตั้งค่า CORS ถูกต้อง |
| **Trigger** | ผู้ใช้เลือกแมตช์ที่จบแล้วหรือตารางเหรียญแล้วกดสร้าง Social Card |
| **Main Flow** | 1) โหลดชื่อทีม โลโก้ สีทีม และคะแนน/เหรียญ 2) เรนเดอร์ด้วย HTML5 Canvas (`html2canvas`) ตามธีมงาน 3) ดาวน์โหลดเป็นไฟล์ PNG สำหรับแชร์ Facebook/LINE |
| **Alternative Flow** | เลือก Template แนวตั้ง (Story) หรือสี่เหลี่ยมจัตุรัส (Post) หากกำหนดใน UI |
| **Exception Flow** | รูปโลโก้ติดปัญหา CORS → แสดง Fallback Badge สีทีม+ชื่อย่อแทนไม่ให้ Export ค้าง |
| **Postconditions** | ได้ไฟล์ภาพ PNG ครบถ้วนพร้อมใช้งานประชาสัมพันธ์ |
| **Acceptance Criteria** | Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ [PENDING DEC-BIZ-012: ระบุ Role ผู้ใช้งาน 'ฝ่าย PR'] |
| **Verification Method** | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) |
| **Source Traceability** | PERM-PUB-01 or PERM-CMS-01 (DEC), matches, placements, T23 |

### FR-09.3: Event/Match Share Links, QR & Developer Information Page

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-09.3` *(Original ID Preserved · Module: Fan Mode, PR Card และผู้พัฒนา · Baseline Phase: Phase 1)* |
| **Requirement Title** | Event/Match Share Links, QR & Developer Information Page |
| **Description** | **Original (`FR!E30`):** “ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ)”<br>**SRS Elaboration:** Actor = Public / Fan. Sub-FR Proposed: `FR-09.3a` (Share/QR), `FR-09.3b` (Developer Info Page — รอ Confirm) |
| **Priority** | `TBD` *(PROPOSED: Could Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A30:G30` · Original Ref `A-F08, B-F07` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-027`) |
| **Related Decision ID** | `DEC-BIZ-013` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-32` |
| **Preconditions** | งานเปิดสาธารณะ |
| **Trigger** | ผู้ชมกดปุ่มแชร์ลิงก์/QR ของงานหรือแมตช์ หรือเปิดหน้าเกี่ยวกับผู้พัฒนา |
| **Main Flow** | 1) สร้าง Deep Link URL และ QR Code ของงาน/แมตช์ปัจจุบันให้คัดลอกหรือดาวน์โหลด 2) หน้าเกี่ยวกับผู้พัฒนาแสดงข้อมูล Static (ชื่อ บทบาท หน้าที่) *[ความจำเป็นของ Sub-FR `FR-09.3b` รอ `DEC-BIZ-013`]* |
| **Alternative Flow** | ใช้ Web Share API บนมือถือเมื่อเบราว์เซอร์รองรับ |
| **Exception Flow** | เบราว์เซอร์ไม่รองรับ Clipboard API → แสดงกล่องข้อความ URL ให้คัดลอกเอง |
| **Postconditions** | ผู้ชมแชร์ลิงก์/QR ได้ถูกต้องแม่นยำ |
| **Acceptance Criteria** | Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง [PENDING DEC-BIZ-013: ยืนยันความจำเป็นของ Sub-FR `FR-09.3b` หน้าเกี่ยวกับผู้พัฒนา] |
| **Verification Method** | Share Link/QR Validity + Static Page Render Test (T24) |
| **Source Traceability** | PERM-PUB-01, events, matches, T24 |

### FR-10.1: Multi-Channel Event Notifications (Web Push & LINE Messaging API)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-10.1` *(Original ID Preserved · Module: ระบบแจ้งเตือนหลายช่องทาง · Baseline Phase: Phase 3)* |
| **Requirement Title** | Multi-Channel Event Notifications (Web Push & LINE Messaging API) |
| **Description** | **Original (`FR!E31`):** “แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API”<br>**SRS Elaboration:** Actor = System / Subscriber. Sub-FR Proposed: `FR-10.1a` (Subscribe/Unsubscribe), `FR-10.1b` (Event Dispatch); ตัด LINE Notify (`SRC-07`); `B-F09` เป็น `NEEDS EVIDENCE` |
| **Priority** | `TBD` *(PROPOSED: Could Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | `FR!A31:G31` · Original Ref `B-F09` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-028`) |
| **Related Decision ID** | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` |
| **Related Finding ID** | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` |
| **Preconditions** | ผู้ใช้สมัครรับแจ้งเตือนใน `push_subscriptions` (Web Push keys หรือเป็นเพื่อน LINE OA แล้ว) |
| **Trigger** | ถึงเวลา 15 นาทีก่อน `matches.start_at`, มีการเลื่อนสนาม/เวลา หรือผลแมตช์ผ่านเกณฑ์แจ้งเตือน (`DEC-BIZ-007`) |
| **Main Flow** | 1) Scheduler/Event Worker สร้าง `dedup_key` ใน `notification_logs` กันส่งซ้ำ 2) ส่งผ่าน Web Push (RFC 8291) และ/หรือ LINE Messaging API *(ไม่ใช้ LINE Notify)* 3) บันทึกสถานะการส่งและจัดการ Retry |
| **Alternative Flow** | ผู้ใช้ยกเลิกการสมัครรับแจ้งเตือน (`is_active=false`) |
| **Exception Flow** | Endpoint หมดอายุ (`410 Gone`) → ปิด `is_active=false`; LINE โควตาเต็ม/Timeout → บันทึก Error และหยุด Retry ตามขีดจำกัด (`DEC-TECH-004`) |
| **Postconditions** | ผู้ติดตามได้รับแจ้งเตือนตรงเวลาโดยไม่เกิดการส่งซ้ำซ้อน |
| **Acceptance Criteria** | Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ [PENDING DEC-TECH-004, DEC-BIZ-007, DEC-BIZ-019] |
| **Verification Method** | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) |
| **Source Traceability** | NFR-14, push_subscriptions, notification_logs(PROPOSED), matches, T25 |

### FR-11.1: Immutable Audit Logging & Historical Inspection

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-11.1` *(Original ID Preserved · Module: Audit Log และข้อพิพาทผลแข่ง · Baseline Phase: Phase 3)* |
| **Requirement Title** | Immutable Audit Logging & Historical Inspection |
| **Description** | **Original (`FR!E32`):** “บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง”<br>**SRS Elaboration:** Actor = System / Event Admin / Super Admin. Sub-FR Proposed: `FR-11.1a` (Audit Capture — เสนอ Phase 1), `FR-11.1b` (Audit Viewer UI — Phase 3) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A32:G32` · Original Ref `Integrity` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-029`) |
| **Related Decision ID** | `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` |
| **Preconditions** | เกิด Mutating Action สำคัญ (คะแนน, ปลดล็อก, สิทธิ์, อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน) |
| **Trigger** | Backend ทำ Transaction ของ Action ที่ต้องตรวจสอบเสร็จสิ้น หรือ Admin เปิดหน้าดูประวัติ |
| **Main Flow** | 1) บันทึก `audit_logs` (ผู้ทำ, `event_id` หรือ NULL สำหรับ Platform, `action`, `target_table`, `target_id`, `old_value`/`new_value` JSONB, `reason`, `ip_address` INET, เวลา) แบบ Append-only 2) Event Admin ดูได้เฉพาะงานตน, Super Admin ดูได้ทั้งระบบ |
| **Alternative Flow** | กรองประวัติตามช่วงเวลา ตาราง ผู้ใช้งาน หรือ `target_id` (Phase 3 UI) |
| **Exception Flow** | พยายาม UPDATE/DELETE แถวใน `audit_logs` → DB Engine ปฏิเสธด้วยสิทธิ์ระดับตาราง |
| **Postconditions** | มีหลักฐานตรวจสอบย้อนหลังที่แก้ไขไม่ได้ครบทุกเหตุการณ์สำคัญ |
| **Acceptance Criteria** | Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant [PENDING DEC-BIZ-015: ย้าย `FR-11.1a` การบันทึกมา Phase 1] |
| **Verification Method** | Append-Only DB Privilege Check + Audit Coverage Test (T07) |
| **Source Traceability** | NFR-04, PERM-AUD-01, RULE-03, audit_logs, T07 |

### FR-11.2: Match Result Dispute Submission by Team Manager

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-11.2` *(Original ID Preserved · Module: Audit Log และข้อพิพาทผลแข่ง · Baseline Phase: Phase 3)* |
| **Requirement Title** | Match Result Dispute Submission by Team Manager |
| **Description** | **Original (`FR!E33`):** “Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล”<br>**SRS Elaboration:** Actor = Team Manager. แก้ Conflict Guard `RBA-02` และย้ายข้อมูลจาก `audit_logs.dispute_note` ไป `disputes` (`DBA-07`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A33:G33` · Original Ref `Integrity` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-030`) |
| **Related Decision ID** | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` |
| **Related Finding ID** | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-01`, `FRA-02`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` |
| **Preconditions** | Team Manager ผ่าน `PERM-DSP-01` (`checkTeamScope`), ทีมเป็นคู่แข่งในแมตช์ และอยู่ในช่วง Dispute Window (`DEC-BIZ-011`) |
| **Trigger** | Team Manager กดส่งคำร้องทักท้วงผลพร้อมเหตุผลและไฟล์หลักฐาน |
| **Main Flow** | 1) ตรวจสิทธิ์และช่วงเวลาทักท้วง 2) ตรวจ File Validation ของหลักฐาน 3) บันทึกลงตาราง `disputes` (`status='open'`) และ `dispute_attachments` 4) เปลี่ยน `matches.result_status='disputed'` และระงับ Auto-Advance/E-Cert ตาม `DEC-BIZ-011` |
| **Alternative Flow** | Team Manager ติดตามสถานะคำร้องของทีมตนเอง (`PERM-DSP-01`) |
| **Exception Flow** | ทีมไม่ได้แข่งแมตช์นี้ → `403`; พ้น Dispute Window หรือผล `official` แล้ว → `409`; ไฟล์หลักฐานไม่ผ่าน → `422` |
| **Postconditions** | คำร้องทักท้วงเข้าสู่คิวตรวจสอบของ Event Admin (`FR-15.3`) พร้อมหลักฐานครบ |
| **Acceptance Criteria** | Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin [PENDING DEC-BIZ-011: Dispute SLA & Freeze Policy] |
| **Verification Method** | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) |
| **Source Traceability** | PERM-DSP-01, BR-008, disputes(PROPOSED), dispute_attachments(PROPOSED), T26 |

### FR-12.1: JWT Authentication, Refresh Revocation & Multi-Tenant RBAC

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-12.1` *(Original ID Preserved · Module: Auth, Multi-Tenant RBAC & Export · Baseline Phase: Phase 1)* |
| **Requirement Title** | JWT Authentication, Refresh Revocation & Multi-Tenant RBAC |
| **Description** | **Original (`FR!E34`):** “เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน”<br>**SRS Elaboration:** Actor = All Authenticated Roles. Sub-FR Proposed: `FR-12.1a` (Auth/Session), `FR-12.1b` (Tenant RBAC Enforcement); ระบุ Platform Scope Exception (`XDA-07`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A34:G34` · Original Ref `B-F03, A-D07` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-031`) |
| **Related Decision ID** | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` |
| **Related Finding ID** | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` |
| **Preconditions** | บัญชีผู้ใช้มี `users.is_active = true` และรหัสผ่านตรงกับ `password_hash` |
| **Trigger** | ผู้ใช้ส่งคำขอ Login, Refresh Token หรือ Logout/Revoke |
| **Main Flow** | 1) ตรวจ Credential + Rate Limit/Lockout (`DEC-SEC-004`) 2) ออก JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) บันทึก Hash ใน `refresh_tokens` 3) ทุก API ผ่าน Middleware 4.5 ชั้นแยกสิทธิ์ข้ามงาน 4) เมื่อ Logout/Revoke ตั้งค่า `revoked_at` ทันที |
| **Alternative Flow** | Refresh Token Rotation ออก Token ใหม่และเพิกถอนตัวเก่า (`DEC-SEC-003`) |
| **Exception Flow** | รหัสผิดเกินเกณฑ์ → ล็อกชั่วคราว (`429/423`); บัญชีถูกระงับ (`is_active=false`) → `403`; Reuse Revoked Refresh Token → Revoke ทั้ง Family |
| **Postconditions** | ยืนยันตัวตนและแยกสิทธิ์ข้ามสถาบันได้ปลอดภัยพร้อมเพิกถอนสิทธิ์ทันที |
| **Acceptance Criteria** | Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที [PENDING DEC-SEC-001, DEC-SEC-003, DEC-SEC-004] |
| **Verification Method** | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) |
| **Source Traceability** | NFR-03, PERM-ACC-01, RULE-01, users, refresh_tokens, event_memberships, T06 |

### FR-12.2: Official Competition Results & Medal Tally Export (PDF/Excel)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-12.2` *(Original ID Preserved · Module: Auth, Multi-Tenant RBAC & Export · Baseline Phase: Phase 3)* |
| **Requirement Title** | Official Competition Results & Medal Tally Export (PDF/Excel) |
| **Description** | **Original (`FR!E35`):** “Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน”<br>**SRS Elaboration:** Actor = Event Admin. ต้องแนบ Official Report Template ก่อนพัฒนา (`FRA-37`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — รอ `DEC-BIZ-015`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | `FR!A35:G35` · Original Ref `B-F10` *(External doc `NEEDS EVIDENCE` per `SRC-09`)* · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-032`) |
| **Related Decision ID** | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Finding ID** | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` |
| **Preconditions** | Event Admin ผ่าน `PERM-PLC-01` ในงานตนเอง |
| **Trigger** | Event Admin สั่ง Export รายงานสรุปผลการแข่งขันและตารางเหรียญเป็น PDF หรือ Excel |
| **Main Flow** | 1) ตรวจสถานะการรับรองผล (แสดงป้าย Draft หากยังมีแมตช์ยังไม่ `official` ตาม `DEC-BIZ-011`) 2) ดึงข้อมูลจาก `placements`/`matches`/`match_entries` 3) สร้างไฟล์ตาม Official Template (`FR-12.2` / `FRA-37`) และส่งให้ดาวน์โหลด |
| **Alternative Flow** | เลือก Export เฉพาะบางชนิดกีฬาหรือสรุปรวมทั้งงาน |
| **Exception Flow** | งานขนาดใหญ่ใช้เวลานาน → รันเป็น Async Job และแจ้งลิงก์ดาวน์โหลดเมื่อพร้อม |
| **Postconditions** | ได้ไฟล์ PDF/Excel ฉบับทางการที่มีตัวเลขตรงกับฐานข้อมูล 100% |
| **Acceptance Criteria** | Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` [PENDING DEC-BIZ-011: Template ทางการและเงื่อนไขการรับรองผลครบ] |
| **Verification Method** | PDF/Excel Data Reconciliation vs DB Query Test (T27) |
| **Source Traceability** | PERM-PLC-01, placements, matches, match_entries, T27 |

---

## 3.3 Detailed Proposed New Functional Requirements (`FR-13.1` – `FR-16.1`)

> **Governance Notice:** ข้อกำหนดทั้งหมดใน §3.3 เป็นข้อเสนอใหม่เพื่อปิด Orphan Permissions และ Core Workflows ที่ขาดหายไปจากต้นฉบับ — **ยังไม่ได้รับอนุมัติ**

### FR-13.1: User Provisioning & Event Membership Management *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.1` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | User Provisioning & Event Membership Management |
| **Description** | Super Admin สร้าง/ระงับบัญชีระดับแพลตฟอร์มและแต่งตั้ง Event Admin; Event Admin เชิญ/สร้าง/ปิดใช้งาน `event_memberships` เฉพาะในงานตนเองโดยห้ามแก้ Credential บัญชีที่มี Membership ในงานอื่น [PENDING DEC-SEC-001] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-033`) |
| **Related Decision ID** | `DEC-SEC-001` |
| **Related Finding ID** | `GAP-01`, `RBA-08` |
| **Preconditions** | Super Admin (`PERM-ACC-03`) หรือ Event Admin (`PERM-ACC-02` ในงานตนเอง) |
| **Trigger** | สร้าง/เชิญ/แก้ไข/ปิดใช้งานสิทธิ์ผู้ใช้ในงาน |
| **Main Flow** | 1) Super Admin สร้างบัญชี/แต่งตั้ง `event_admin` หรือระงับ `users.is_active` 2) Event Admin เชิญหรือสร้าง Membership (`scorekeeper`/`team_manager`) ในงานตนและปิดสิทธิ์ผ่าน `event_memberships.is_active=false` โดยห้ามแก้ Credential บัญชีที่มี Membership งานอื่น (`DEC-SEC-001`) |
| **Alternative Flow** | ส่ง One-Time Activation Link ให้ผู้ใช้ใหม่ตั้งรหัสผ่านเอง |
| **Exception Flow** | Event Admin พยายามแก้รหัส/ระงับบัญชีที่มี Membership งานอื่นหรือ Super Admin → ปฏิเสธ `403` + บันทึก Audit |
| **Postconditions** | จัดการสิทธิ์ในงานได้โดยไม่เกิด Cross-Tenant Account Takeover |
| **Acceptance Criteria** | Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A |
| **Verification Method** | Cross-Tenant Account Escalation Negative Test (T06) |
| **Source Traceability** | PERM-ACC-02, PERM-ACC-03, users, event_memberships, T06 |

### FR-13.2: Self-Service Password Management & Password Reset *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.2` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Self-Service Password Management & Password Reset |
| **Description** | ผู้ใช้ที่มีบัญชีทุก Role เปลี่ยนรหัสผ่านตนเองได้เมื่อยืนยันรหัสเดิม และรีเซ็ตรหัสผ่านผ่าน One-Time Token ที่มีอายุจำกัด พร้อมบังคับ Password Policy และ Revoke Refresh Token เดิมทั้งหมด [PENDING DEC-SEC-004] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-034`) |
| **Related Decision ID** | `DEC-SEC-004` |
| **Related Finding ID** | `FRA-36`, `GAP-02`, `RBA-04` |
| **Preconditions** | ผู้ใช้ที่มีบัญชีล็อกอิน (`PERM-ACC-01`) หรือร้องขอลืมรหัสผ่าน |
| **Trigger** | ผู้ใช้เปลี่ยนรหัสผ่านตนเองหรือกดลืมรหัสผ่าน |
| **Main Flow** | 1) เปลี่ยนรหัส: ยืนยันรหัสเดิม + ตรวจ Password Policy (`DEC-SEC-004`) + อัปเดต `password_hash` + Revoke `refresh_tokens` เดิมทั้งหมด 2) ลืมรหัส: ส่ง One-Time Token อายุจำกัดให้ตั้งรหัสใหม่ |
| **Alternative Flow** | บังคับเปลี่ยนรหัสครั้งแรกเมื่อ `must_change_password=true` |
| **Exception Flow** | รหัสเดิมไม่ถูกต้อง → `401`; รหัสใหม่ไม่ผ่านเกณฑ์ → `422`; Reset Token หมดอายุ → `410/400` |
| **Postconditions** | รหัสผ่านได้รับการอัปเดตอย่างปลอดภัยและ Session เดิมถูกเพิกถอน |
| **Acceptance Criteria** | Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ |
| **Verification Method** | Password Policy + Token Expiry + Session Revocation Test (T06) |
| **Source Traceability** | PERM-ACC-01, NFR-03, users, refresh_tokens, T06 |

### FR-13.3: Scorekeeper Sport Scope Assignment *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.3` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Scorekeeper Sport Scope Assignment |
| **Description** | Event Admin มอบหมายหรือถอน `sport_id` ให้กับ `membership_id` ที่มี `role='scorekeeper'` ภายใน `event_id` เดียวกันเท่านั้น (ระบบป้องกันการมอบหมายให้ Role อื่นหรือกีฬาข้ามงาน) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PROPOSED** |
| **Source Reference** | Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-035`) |
| **Related Decision ID** | None |
| **Related Finding ID** | `GAP-03`, `RBA-14` |
| **Preconditions** | Event Admin ผ่าน `PERM-ACC-02`, มี Membership ที่ `role='scorekeeper'` และ `sport_id` ในงานเดียวกัน |
| **Trigger** | Event Admin มอบหมายหรือถอนชนิดกีฬาให้ Scorekeeper |
| **Main Flow** | 1) ตรวจว่า `membership_id` มี `role='scorekeeper'` และ `sport_id` อยู่ `event_id` เดียวกัน 2) บันทึก/ลบใน `scorekeeper_assignments` 3) บันทึก Audit Log |
| **Alternative Flow** | มอบหมายหลายชนิดกีฬาให้ Scorekeeper คนเดียว |
| **Exception Flow** | ผูกให้ Role อื่นที่ไม่ใช่ Scorekeeper หรือกีฬาข้ามงาน → `422/403` |
| **Postconditions** | Layer 4 `checkSportScope` บังคับสิทธิ์ได้ทันทีตามตารางมอบหมาย |
| **Acceptance Criteria** | Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 |
| **Verification Method** | Sport Scope Assignment & Cross-Sport Rejection Test (T06) |
| **Source Traceability** | PERM-ACC-02, scorekeeper_assignments, sports, T06 |

### FR-13.4: Event Lifecycle Management (Pending / Active / Suspended / Archived) *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.4` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Event Lifecycle Management (Pending / Active / Suspended / Archived) |
| **Description** | Super Admin เปลี่ยนสถานะงานตาม State Machine (`draft/pending/active/suspended/archived`) โดย Layer 2 บังคับสิทธิ์อ่าน/เขียนตามสถานะและ `is_public` [PENDING DEC-BIZ-010] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-036`) |
| **Related Decision ID** | `DEC-BIZ-010` |
| **Related Finding ID** | `BRA-18`, `GAP-05`, `RBA-15` |
| **Preconditions** | Super Admin ผ่าน `PERM-EVT-01` |
| **Trigger** | Super Admin เปลี่ยนสถานะงาน (`draft\|pending\|active\|suspended\|archived`) |
| **Main Flow** | 1) ตรวจความถูกต้องของ State Transition (`DEC-BIZ-010`) 2) อัปเดต `events.status` และบันทึก Audit Log 3) Layer 2 บังคับ Read-only (`archived`) หรือปิดการเข้าถึง (`suspended`) ทันที |
| **Alternative Flow** | ปลดระงับงานกลับเป็น `active` พร้อมบันทึกเหตุผล |
| **Exception Flow** | Transition ผิดลำดับ → `409`; Event Admin พยายามเปลี่ยนสถานะเอง → `403` |
| **Postconditions** | วงจรชีวิตงานถูกควบคุมอย่างเป็นระบบทุก Endpoint |
| **Acceptance Criteria** | Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ |
| **Verification Method** | Event State Transition & Layer 2 Access Enforcement Test (T11) |
| **Source Traceability** | PERM-EVT-01, events, T11 |

### FR-14.1: Registration Window Control & Athlete Verification Workflow *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-14.1` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Registration Window Control & Athlete Verification Workflow |
| **Description** | Event Admin กำหนดวันเวลาเปิด-ปิดรับสมัคร และตรวจสอบอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลให้นักกีฬาที่ Team Manager ส่งเข้ามา [PENDING DEC-BIZ-005] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-037`) |
| **Related Decision ID** | `DEC-BIZ-005` |
| **Related Finding ID** | `FRA-16`, `GAP-06`, `GAP-07` |
| **Preconditions** | Event Admin ผ่าน `PERM-ATH-02` ในงานตนเอง |
| **Trigger** | Event Admin ตั้งช่วงเวลาเปิด-ปิดรับสมัคร หรือตรวจสอบอนุมัติ/ปฏิเสธรายชื่อนักกีฬา |
| **Main Flow** | 1) กำหนด `registration_open_at`/`registration_close_at` 2) ตรวจเอกสาร/รูปถ่ายนักกีฬา 3) กดอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลและแจ้ง Team Manager (`DEC-BIZ-005`) |
| **Alternative Flow** | อนุมัติแบบกลุ่ม (Bulk Verify) สำหรับนักกีฬาที่ผ่านเกณฑ์ครบ |
| **Exception Flow** | ปฏิเสธโดยไม่ระบุเหตุผล → `422` |
| **Postconditions** | เฉพาะนักกีฬาที่ผ่านอนุมัติเท่านั้นที่ออก E-ID และลงสนามได้ |
| **Acceptance Criteria** | Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ |
| **Verification Method** | Registration Window Boundary & Approval/Rejection Flow Test (T02) |
| **Source Traceability** | PERM-ATH-01, PERM-ATH-02, events, athletes, T02 |

### FR-14.2: Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-14.2` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) |
| **Description** | Event Admin จัดการ `entries` (`group_name`, `seed_number`, `status`) และสร้าง/เชื่อมโยงสายแข่ง (`matches.next_match_id`, `loser_next_match_id`, `is_bye`) แบบ Manual พร้อมตรวจป้องกัน Cycle [PENDING DEC-BIZ-015, DEC-BIZ-004] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-038`) |
| **Related Decision ID** | `DEC-BIZ-004`, `DEC-BIZ-015` |
| **Related Finding ID** | `GAP-08`, `GAP-17`, `XDA-01` |
| **Preconditions** | Event Admin ผ่าน `PERM-TEAM-01` และมี `divisions`/`teams` ในงานแล้ว |
| **Trigger** | Event Admin จัดกลุ่ม, วาง Seed หรือสร้างสายแข่ง Knockout + Bye แบบ Manual (Phase 1) |
| **Main Flow** | 1) กำหนด `entries.group_name` และ `seed_number` 2) สร้าง `matches` พร้อมผูก `next_match_id`, `loser_next_match_id` และ `is_bye` 3) ระบบตรวจป้องกัน Cycle และการเชื่อมข้าม Division (`DBA-29`) |
| **Alternative Flow** | แก้ไขสายแข่งก่อนแมตช์แรกเริ่มแข่ง |
| **Exception Flow** | พบ Loop/Cycle ใน `next_match_id` หรือเชื่อมข้ามรุ่น → ปฏิเสธ `422` |
| **Postconditions** | Phase 1 สามารถสร้างสายแข่งและวาง Bye ใช้งานได้จริงโดยไม่ต้องรอ Phase 3 |
| **Acceptance Criteria** | Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` |
| **Verification Method** | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) |
| **Source Traceability** | PERM-TEAM-01, entries, matches, T03a, T05a |

### FR-15.1: Match Result Submission, Verification & Official Certification Workflow *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.1` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Match Result Submission, Verification & Official Certification Workflow |
| **Description** | ควบคุมการเปลี่ยนสถานะผล `pending → live_provisional → submitted → verified → official` พร้อมระบุผู้ส่ง ผู้ยืนยัน และกฎ Segregation of Duties [PENDING DEC-BIZ-007, DEC-BIZ-008] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-039`) |
| **Related Decision ID** | `DEC-BIZ-007`, `DEC-BIZ-008` |
| **Related Finding ID** | `BRA-02`, `GAP-11` |
| **Preconditions** | Scorekeeper (`PERM-MAT-02`) ส่งผลแล้ว และ Event Admin (`PERM-MAT-03`) ตรวจสอบ |
| **Trigger** | Scorekeeper กดส่งผล (`submitted`) และ Event Admin กดยืนยัน (`verified`) / รับรอง (`official`) |
| **Main Flow** | 1) บันทึก `reported_by` ตอนส่งผล 2) ตรวจกฎ Maker-Checker (`DEC-BIZ-008`) 3) บันทึก `verified_by` และเปลี่ยน `result_status` ตาม State Machine (`DEC-BIZ-007`) 4) Trigger Auto-Advance และ Notification ตามสถานะที่อนุมัติ |
| **Alternative Flow** | โหมด Fast-Track ต่อ Event หากอนุมัติ Option C ใน `DEC-BIZ-007` |
| **Exception Flow** | Scorekeeper พยายามเรียก Endpoint ยืนยันผล → `403`; ข้ามลำดับสถานะ → `409` |
| **Postconditions** | ผลการแข่งขันผ่านการรับรองอย่างโปร่งใสพร้อมหลักฐานผู้ส่งและผู้ยืนยัน |
| **Acceptance Criteria** | Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log |
| **Verification Method** | Result State Machine + Unauthorized Verify Negative Test (T04, T07) |
| **Source Traceability** | PERM-MAT-02, PERM-MAT-03, BR-007, matches, match_entries, T04, T07 |

### FR-15.2: Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.2` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) |
| **Description** | Event Admin บันทึกผล `walkover`, `forfeit`, `disqualified`, ยกเลิก (`cancelled`) หรือเลื่อนแข่ง/ย้ายสนาม (`postponed` → ตรวจชนเวลาใหม่ + แจ้งเตือน) พร้อมบันทึกเหตุผลใน Audit Log [PENDING DEC-BIZ-004, DEC-BIZ-006] |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-040`) |
| **Related Decision ID** | `DEC-BIZ-004`, `DEC-BIZ-006` |
| **Related Finding ID** | `BRA-03`, `GAP-12`, `GAP-13`, `GAP-14` |
| **Preconditions** | Event Admin ผ่าน `PERM-SCH-01` / `PERM-MAT-03` |
| **Trigger** | เกิดเหตุไม่ปกติหน้าสนาม (ทีมไม่มาแข่ง, ถูกตัดสิทธิ์, ยกเลิก, ฝนตกเลื่อนสนาม) |
| **Main Flow** | 1) เลือกประเภทข้อยกเว้น (`walkover\|forfeit\|disqualified\|cancelled\|postponed`) พร้อมระบุเหตุผล 2) หาก Walkover/DQ ใช้ Default Score/ผลต่อ Standings ตามกติการุ่น (`DEC-BIZ-004`) 3) หากเลื่อนแข่งให้ตรวจเวลาชนใหม่และส่งแจ้งเตือน (`FR-10.1`) 4) บันทึก Audit Log |
| **Alternative Flow** | ย้ายสนามโดยคงเวลาเดิม |
| **Exception Flow** | เวลาใหม่ชนกับแมตช์อื่น → แจ้งเตือน Conflict (`FR-05.2`); ไม่มีเหตุผล → `422` |
| **Postconditions** | เหตุการณ์พิเศษหน้าสนามถูกบันทึกและคำนวณผลต่อเนื่องอย่างถูกต้อง |
| **Acceptance Criteria** | Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ |
| **Verification Method** | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) |
| **Source Traceability** | PERM-SCH-01, PERM-MAT-03, BR-004, matches, match_entries, entries, T28 |

### FR-15.3: Dispute Review & Resolution by Event Admin *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.3` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Dispute Review & Resolution by Event Admin |
| **Description** | Event Admin ตรวจสอบคำร้อง `disputes` พร้อมไฟล์หลักฐาน และตัดสินรับคำร้อง (`uphold` → เปิดปลดล็อกแก้ผล) หรือปฏิเสธ (`dismiss`) พร้อมเหตุผลและแจ้งผลกลับไปยัง Team Manager [PENDING DEC-BIZ-011] |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-041`) |
| **Related Decision ID** | `DEC-BIZ-011` |
| **Related Finding ID** | `DBA-07`, `FRA-35`, `GAP-23` |
| **Preconditions** | Event Admin ผ่าน `PERM-DSP-02` และมีคำร้อง `disputes.status='open'` |
| **Trigger** | Event Admin ตรวจสอบคำร้องทักท้วงผลและบันทึกคำตัดสิน |
| **Main Flow** | 1) ตรวจเหตุผลและ `dispute_attachments` 2) เลือกตัดสิน `upheld` (รับคำร้อง → เปิดทางปลดล็อกแก้ผล) หรือ `dismissed` (ยกคำร้อง → ปลดระงับเดินหน้าต่อ) พร้อม `decision_note` 3) บันทึก `reviewed_by`/`resolved_at` และแจ้ง Team Manager |
| **Alternative Flow** | เปลี่ยนสถานะเป็น `under_review` ระหว่างเรียกสอบพยาน |
| **Exception Flow** | ตัดสินโดยไม่ระบุ `decision_note` → `422`; ตัดสินคำร้องที่ปิดไปแล้ว → `409` |
| **Postconditions** | คำร้องทักท้วงปิดกระบวนการพร้อมบันทึกหลักฐานครบถ้วน |
| **Acceptance Criteria** | Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน |
| **Verification Method** | Dispute End-to-End Resolution & Freeze Release Test (T26) |
| **Source Traceability** | PERM-DSP-02, BR-008, disputes, audit_logs, T26 |

### FR-15.4: Public E-Certificate Verification & Revocation Management *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.4` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Public E-Certificate Verification & Revocation Management |
| **Description** | หน้าสาธารณะตรวจสอบ `verify_code` แสดงสถานะ `Valid` หรือ `Revoked` (พร้อมเหตุผล/วันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist และมี Rate Limiting [PENDING DEC-BIZ-014, DEC-SEC-005] |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-042`) |
| **Related Decision ID** | `DEC-BIZ-014`, `DEC-SEC-005` |
| **Related Finding ID** | `DBA-16`, `FRA-29`, `GAP-24` |
| **Preconditions** | มี `certificates.verify_code` ที่ออกโดยระบบ |
| **Trigger** | บุคคลทั่วไปสแกน QR บน E-Certificate หรือ Event Admin สั่งเพิกถอนเกียรติบัตร |
| **Main Flow** | 1) หน้าสาธารณะตรวจ `verify_code` ภายใต้ Rate Limit แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อมวันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist (`DEC-BIZ-014`) 2) Event Admin เพิกถอนได้เมื่อผลเปลี่ยน (`DEC-BIZ-009`) |
| **Alternative Flow** | ออกเกียรติบัตรฉบับใหม่พร้อม `verify_code` ใหม่หลังแก้ผลเสร็จ |
| **Exception Flow** | รหัสไม่พบ → `404` (ข้อความทั่วไปกัน Enumeration); เรียกถี่เกินเกณฑ์ → `429` |
| **Postconditions** | ตรวจสอบความถูกต้องและสถานะการเพิกถอนเกียรติบัตรได้แบบ Real-Time |
| **Acceptance Criteria** | Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม |
| **Verification Method** | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) |
| **Source Traceability** | PERM-PLC-01, PERM-CRT-02, certificates, T05b |

### FR-16.1: Platform-Wide Analytics & Summary Report for Super Admin *(Proposed New FR)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-16.1` *(Proposed New ID — ดู `CHANGELOG.md` ID Change Log)* |
| **Requirement Title** | Platform-Wide Analytics & Summary Report for Super Admin |
| **Description** | Super Admin ดูภาพรวมและ Export สถิติระดับแพลตฟอร์ม (จำนวนงาน, จำนวนนักกีฬา, จำนวนแมตช์, สถานะงานทุกสถาบัน) ผ่าน Platform Endpoint ที่ไม่ผูก `event_id` เดียว [PENDING DEC-BIZ-013] |
| **Priority** | `TBD` *(PROPOSED: Could Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`) · Working Copy `01_Updated_Functional_Requirements.md` (`CHG-043`) |
| **Related Decision ID** | `DEC-BIZ-013` |
| **Related Finding ID** | `GAP-26`, `XDA-04` |
| **Preconditions** | Super Admin ผ่าน `PERM-PLT-01` (Platform Endpoint ไม่ผูก `event_id` เดียว) |
| **Trigger** | Super Admin เปิดหน้าแดชบอร์ดสรุประดับแพลตฟอร์มหรือสั่ง Export |
| **Main Flow** | 1) รวบรวมสถิติทุกสถาบัน (จำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์) 2) แสดงผลและรองรับ Export ตามข้อกำหนด (`DEC-BIZ-013`) |
| **Alternative Flow** | กรองตามปีการศึกษาหรือสถานะงาน |
| **Exception Flow** | Event Admin หรือ Role อื่นพยายามเข้าถึง → `403` |
| **Postconditions** | Super Admin เห็นภาพรวมทั้งแพลตฟอร์มโดยไม่เปิดเผย PII เกินจำเป็น |
| **Acceptance Criteria** | Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 |
| **Verification Method** | Platform Report Aggregation & Role Isolation Test (T29) |
| **Source Traceability** | PERM-PLT-01, events, matches, athletes, T29 |

