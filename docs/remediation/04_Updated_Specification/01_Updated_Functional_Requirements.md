# 01 — Updated Functional Requirements (Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (32 Original FRs Preserved + 11 Proposed New FRs)
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. สรุปโครงสร้างและสถานะของ Working Copy

- **Original FRs (Preserved 100% — ห้ามเปลี่ยน ID):** `FR-01.1` ถึง `FR-12.2` (**32 ข้อ**) — ขยายครบทั้ง 11 ฟิลด์บังคับตาม §5 Phase 4 (`Requirement ID`, `Requirement Name`, `Description`, `Rationale`, `Priority`, `Source`, `Related Requirements`, `Acceptance Criteria`, `Verification Method`, `Status`, `Change Reference`)
- **Proposed New FRs (ปิด Orphan Permissions & Core Gaps):** `FR-13.1` ถึง `FR-16.1` (**11 ข้อ**) — บันทึกใน ID Change Log (`CHANGELOG.md`) และติดสถานะ `PROPOSED` / `PENDING BUSINESS DECISION` อย่างชัดเจน
- **Sub-FR Decomposition (`FRA-04`):** เสนอแตก 15 FR ที่ไม่ Atomic เป็น Sub-FR โดยรักษา Parent ID เดิมเป็นหัวข้อหลัก

### 1.1 ตารางสรุป 32 Original FRs + 11 Proposed New FRs

| FR ID | Type | Requirement Name | Proposed Priority | Status | Change Ref |
|---|---|---|---|---|---|
| `FR-01.1` | Original (Phase 1) | Event Creation & Structure Cloning | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-001` |
| `FR-01.2` | Original (Phase 1) | Event Branding, Theme Studio & Live Mobile Preview | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-002` |
| `FR-01.3` | Original (Phase 1) | Automatic Theme Contrast Calculation (Auto-Contrast) | TBD (PROPOSED: Must Have) | **PROPOSED** | `CHG-003` |
| `FR-02.1` | Original (Phase 1) | News & Announcement CMS (Rich-Text & Scheduled Publishing) | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-004` |
| `FR-02.2` | Original (Phase 2) | Live Urgent Ticker & Event/Match Photo Gallery | TBD (PROPOSED: Could Have) | **PENDING BUSINESS DECISION** | `CHG-005` |
| `FR-02.3` | Original (Phase 1) | Public News Reading, Category Filtering & Gallery Viewing | TBD (PROPOSED: Must Have) | **PROPOSED** | `CHG-006` |
| `FR-03.1` | Original (Phase 1) | Dynamic Sport & Rulebook CMS | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-007` |
| `FR-03.2` | Original (Phase 1) | Division Setup, Tournament Format & Third-Place Rule | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-008` |
| `FR-04.1` | Original (Phase 1) | Team Management & Multi-Sport Division Enrollment | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-009` |
| `FR-04.2` | Original (Phase 2) | Athlete Registration, Quota & Duplicate Validation | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-010` |
| `FR-04.3` | Original (Phase 2) | Digital Athlete E-ID & QR Code Issuance | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-011` |
| `FR-05.1` | Original (Phase 1) | Venue Management, Interactive Venue Map & Venue QR | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-012` |
| `FR-05.2` | Original (Phase 1) | Match Scheduling, 5-Status Lifecycle & Conflict Detection | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-013` |
| `FR-05.3` | Original (Phase 3) | Automated Tournament Scheduler (Knockout & Round Robin) | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-014` |
| `FR-05.4` | Original (Phase 1) | Public Match Schedule Search & Mobile Filtering | TBD (PROPOSED: Must Have) | **PROPOSED** | `CHG-015` |
| `FR-06.1` | Original (Phase 2) | Field QR Check-in for Match Roster | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-016` |
| `FR-06.2` | Original (Phase 1) | Mobile Scorekeeper Score Entry (Multi-Score Types) | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-017` |
| `FR-06.3` | Original (Phase 2) | Offline-First PWA Score Queue & Idempotent Sync | TBD (PROPOSED: Should Have) | **PENDING TECHNICAL DECISION** | `CHG-018` |
| `FR-07.1` | Original (Phase 2) | Real-Time Live Scoreboard for Spectators | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-019` |
| `FR-07.2` | Original (Phase 2) | OBS Live Broadcast Transparent Overlay URL | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-020` |
| `FR-08.1` | Original (Phase 1) | Tournament Bracket Display, Auto-Advance & Lock/Unlock | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-021` |
| `FR-08.2` | Original (Phase 3) | Round Robin / Group Stage Standings & Tie-Breaker Calculation | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-022` |
| `FR-08.3` | Original (Phase 1) | Placement Recording (Shared 3rd) & Medal Tally Aggregation | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-023` |
| `FR-08.4` | Original (Phase 3) | Verified Online E-Certificate PDF & QR Verification | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-024` |
| `FR-09.1` | Original (Phase 2) | Zero-Login Fan Mode (Favorite Team Pinning) | TBD (PROPOSED: Should Have) | **CONFIRMED** | `CHG-025` |
| `FR-09.2` | Original (Phase 3) | Match Result & Medal Tally Social Card Generator (PNG) | TBD (PROPOSED: Could Have) | **PENDING BUSINESS DECISION** | `CHG-026` |
| `FR-09.3` | Original (Phase 1) | Event/Match Share Links, QR & Developer Information Page | TBD (PROPOSED: Could Have) | **PENDING BUSINESS DECISION** | `CHG-027` |
| `FR-10.1` | Original (Phase 3) | Multi-Channel Event Notifications (Web Push & LINE Messaging API) | TBD (PROPOSED: Could Have) | **PENDING TECHNICAL DECISION** | `CHG-028` |
| `FR-11.1` | Original (Phase 3) | Immutable Audit Logging & Historical Inspection | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-029` |
| `FR-11.2` | Original (Phase 3) | Match Result Dispute Submission by Team Manager | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-030` |
| `FR-12.1` | Original (Phase 1) | JWT Authentication, Refresh Revocation & Multi-Tenant RBAC | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-031` |
| `FR-12.2` | Original (Phase 3) | Official Competition Results & Medal Tally Export (PDF/Excel) | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-032` |
| `FR-13.1` | **NEW (Proposed)** | User Provisioning & Event Membership Management | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-033` |
| `FR-13.2` | **NEW (Proposed)** | Self-Service Password Management & Password Reset | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-034` |
| `FR-13.3` | **NEW (Proposed)** | Scorekeeper Sport Scope Assignment | TBD (PROPOSED: Must Have) | **PROPOSED** | `CHG-035` |
| `FR-13.4` | **NEW (Proposed)** | Event Lifecycle Management (Pending / Active / Suspended / Archived) | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-036` |
| `FR-14.1` | **NEW (Proposed)** | Registration Window Control & Athlete Verification Workflow | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-037` |
| `FR-14.2` | **NEW (Proposed)** | Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-038` |
| `FR-15.1` | **NEW (Proposed)** | Match Result Submission, Verification & Official Certification Workflow | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-039` |
| `FR-15.2` | **NEW (Proposed)** | Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) | TBD (PROPOSED: Must Have) | **PENDING BUSINESS DECISION** | `CHG-040` |
| `FR-15.3` | **NEW (Proposed)** | Dispute Review & Resolution by Event Admin | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-041` |
| `FR-15.4` | **NEW (Proposed)** | Public E-Certificate Verification & Revocation Management | TBD (PROPOSED: Should Have) | **PENDING BUSINESS DECISION** | `CHG-042` |
| `FR-16.1` | **NEW (Proposed)** | Platform-Wide Analytics & Summary Report for Super Admin | TBD (PROPOSED: Could Have) | **PENDING BUSINESS DECISION** | `CHG-043` |

---

## 2. รายละเอียด 32 Original Functional Requirements (Preserved IDs)

### FR-01.1 — Event Creation & Structure Cloning

| Field | Value |
|---|---|
| **Requirement ID** | `FR-01.1` *(Original ID Preserved — Module: Multi-Tenant & Theme Studio · Baseline Phase: Phase 1)* |
| **Requirement Name** | Event Creation & Structure Cloning |
| **Description** | **Original (`FR!E4`):** “Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้”<br>**Working Copy Clarification:** Actor = Super Admin. Sub-FR Proposed: `FR-01.1a` (สร้าง/อนุมัติงาน), `FR-01.1b` (โคลนโครงสร้าง) |
| **Rationale** | รองรับการขยายหลายสถาบัน (Multi-Tenant Expansion) และลดเวลาตั้งค่างานประจำปีผ่านการโคลนโครงสร้าง |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A4:G4` · Original Source Ref: `A-F01` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-03, NFR-06, PERM-EVT-01, BR-001, events, event_memberships, T11 |
| **Acceptance Criteria** | Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น [PENDING DEC-BIZ-010: โมเดล Onboarding, Clone Scope และกฎ `slug`] |
| **Verification Method** | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-001` (ดู `CHANGELOG.md`) |

### FR-01.2 — Event Branding, Theme Studio & Live Mobile Preview

| Field | Value |
|---|---|
| **Requirement ID** | `FR-01.2` *(Original ID Preserved — Module: Multi-Tenant & Theme Studio · Baseline Phase: Phase 1)* |
| **Requirement Name** | Event Branding, Theme Studio & Live Mobile Preview |
| **Description** | **Original (`FR!E5`):** “Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview”<br>**Working Copy Clarification:** Actor = Event Admin. Sub-FR Proposed: `FR-01.2a` (ตั้งค่าแบรนด์/ธีม), `FR-01.2b` (Live Mobile Preview) |
| **Rationale** | ให้แต่ละสถาบันปรับอัตลักษณ์งานและคำเรียกทีม (`team_label`) ได้เองโดยไม่แก้โค้ด |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A5:G5` · Original Source Ref: `A-F01` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-01, NFR-02, NFR-05, PERM-EVT-02, events, T01 |
| **Acceptance Criteria** | Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) [PENDING DEC-BIZ-013, DEC-SEC-004: ข้อจำกัดไฟล์อัปโหลดและพฤติกรรม Light/Dark mode] |
| **Verification Method** | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-002` (ดู `CHANGELOG.md`) |

### FR-01.3 — Automatic Theme Contrast Calculation (Auto-Contrast)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-01.3` *(Original ID Preserved — Module: Multi-Tenant & Theme Studio · Baseline Phase: Phase 1)* |
| **Requirement Name** | Automatic Theme Contrast Calculation (Auto-Contrast) |
| **Description** | **Original (`FR!E6`):** “คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก”<br>**Working Copy Clarification:** Actor = System. Baseline Core `CONFIRMED`; ข้อเสนอขยายครอบคลุม `teams.color_hex` สถานะ `PROPOSED` |
| **Rationale** | รับประกันความสามารถในการอ่านตัวอักษรบนทุกสีธีมที่ลูกค้ากำหนดเอง |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A6:G6` · Original Source Ref: `NFR-05` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-05, T09, events, teams |
| **Acceptance Criteria** | Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) |
| **Verification Method** | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) |
| **Status** | **PROPOSED** |
| **Change Reference** | `CHG-003` (ดู `CHANGELOG.md`) |

### FR-02.1 — News & Announcement CMS (Rich-Text & Scheduled Publishing)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-02.1` *(Original ID Preserved — Module: CMS ข่าวสารและสื่อ (News) · Baseline Phase: Phase 1)* |
| **Requirement Name** | News & Announcement CMS (Rich-Text & Scheduled Publishing) |
| **Description** | **Original (`FR!E7`):** “Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ”<br>**Working Copy Clarification:** Actor = Event Admin. Sub-FR Proposed: `FR-02.1a` (Rich-Text & Pin), `FR-02.1b` (Scheduled Publish) |
| **Rationale** | สื่อสารข่าวสารประชาสัมพันธ์ของงานกีฬาผ่านเว็บกลางได้โดยไม่พึ่งนักพัฒนา |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A7:G7` · Original Source Ref: `A-F02` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-03, PERM-CMS-01, news, T12 |
| **Acceptance Criteria** | Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา [PENDING DEC-BIZ-013, DEC-DB-003: Master หมวดหมู่และนโยบาย Soft/Hard Delete] |
| **Verification Method** | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-004` (ดู `CHANGELOG.md`) |

### FR-02.2 — Live Urgent Ticker & Event/Match Photo Gallery

| Field | Value |
|---|---|
| **Requirement ID** | `FR-02.2` *(Original ID Preserved — Module: CMS ข่าวสารและสื่อ (News) · Baseline Phase: Phase 2)* |
| **Requirement Name** | Live Urgent Ticker & Event/Match Photo Gallery |
| **Description** | **Original (`FR!E8`):** “แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery)”<br>**Working Copy Clarification:** Actor = Event Admin. Sub-FR Proposed: `FR-02.2a` (Live Ticker), `FR-02.2b` (Match/Event Gallery); คง Phase 2 และตัดซ้ำออกจาก Roadmap Phase 1 (`SRC-05`) |
| **Rationale** | แจ้งประกาศด่วนบนสุดของหน้าเว็บและเผยแพร่ภาพบรรยากาศการแข่งขัน |
| **Priority** | `TBD (PROPOSED: Could Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A8:G8` · Original Source Ref: `CMS` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-02, PERM-CMS-01, news, media_assets, T13 |
| **Acceptance Criteria** | Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` [PENDING DEC-BIZ-013, DEC-BIZ-014: Ticker Expiry และ PDPA/Media Consent] |
| **Verification Method** | UI Ticker Display/Expiry Test + Image Compression Verification (T13) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-005` (ดู `CHANGELOG.md`) |

### FR-02.3 — Public News Reading, Category Filtering & Gallery Viewing

| Field | Value |
|---|---|
| **Requirement ID** | `FR-02.3` *(Original ID Preserved — Module: CMS ข่าวสารและสื่อ (News) · Baseline Phase: Phase 1)* |
| **Requirement Name** | Public News Reading, Category Filtering & Gallery Viewing |
| **Description** | **Original (`FR!E9`):** “ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน”<br>**Working Copy Clarification:** Actor = Public / Fan. เพิ่ม Visibility Preconditions ชัดเจน (`FRA-12`) |
| **Rationale** | ให้ผู้ชมติดตามข่าวสารและภาพบรรยากาศได้ทันทีโดยไม่ต้องสร้างบัญชี |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A9:G9` · Original Source Ref: `A-F02` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-01, NFR-02, PERM-PUB-01, news, media_assets, T14 |
| **Acceptance Criteria** | Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` |
| **Verification Method** | Public Access Positive + Draft Leakage Negative Test (T14) |
| **Status** | **PROPOSED** |
| **Change Reference** | `CHG-006` (ดู `CHANGELOG.md`) |

### FR-03.1 — Dynamic Sport & Rulebook CMS

| Field | Value |
|---|---|
| **Requirement ID** | `FR-03.1` *(Original ID Preserved — Module: CMS กีฬาและกติกา (Sports) · Baseline Phase: Phase 1)* |
| **Requirement Name** | Dynamic Sport & Rulebook CMS |
| **Description** | **Original (`FR!E10`):** “เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน)”<br>**Working Copy Clarification:** Actor = Event Admin. Sub-FR Proposed: `FR-03.1a` (CRUD กีฬา/กติกา), `FR-03.1b` (Visibility Toggle) |
| **Rationale** | เพิ่มและปรับแต่งชนิดกีฬา ระเบียบการ PDF และสนามหลักได้เองในแต่ละงานโดยไม่แก้โค้ด |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A10:G10` · Original Source Ref: `A-F03` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-CMS-01, sports, venues, T15 |
| **Acceptance Criteria** | Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` [PENDING DEC-BIZ-013, DEC-SEC-004: ผลของการปิดกีฬาหลังมีแมตช์แล้ว, โควตาขั้นต่ำ และ PDF File Validation] |
| **Verification Method** | Sport CRUD + PDF Validation + Visibility Impact Test (T15) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-007` (ดู `CHANGELOG.md`) |

### FR-03.2 — Division Setup, Tournament Format & Third-Place Rule

| Field | Value |
|---|---|
| **Requirement ID** | `FR-03.2` *(Original ID Preserved — Module: CMS กีฬาและกติกา (Sports) · Baseline Phase: Phase 1)* |
| **Requirement Name** | Division Setup, Tournament Format & Third-Place Rule |
| **Description** | **Original (`FR!E11`):** “สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br>**Working Copy Clarification:** Actor = Event Admin. ต้องแก้ไข Conflict การจัดหมวด `esports` (`FRA-14`) และพารามิเตอร์ `group_knockout`/`ranking` |
| **Rationale** | กำหนดรุ่นกีฬาและกติการูปแบบการแข่งขันให้สอดคล้องกับลักษณะของแต่ละชนิดกีฬา |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A11:G11` · Original Source Ref: `A-F03, A-F07` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-CMS-01, BR-002, BR-003, divisions, T16 |
| **Acceptance Criteria** | Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ [PENDING DEC-BIZ-001, DEC-BIZ-002, DEC-BIZ-003: แยก `esports` ออกจาก `format`, ขอบเขต `ranking` และค่า enum `score_type`] |
| **Verification Method** | Division Validation & Format Config Test (T16) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-008` (ดู `CHANGELOG.md`) |

### FR-04.1 — Team Management & Multi-Sport Division Enrollment

| Field | Value |
|---|---|
| **Requirement ID** | `FR-04.1` *(Original ID Preserved — Module: ทีม นักกีฬา และ E-ID · Baseline Phase: Phase 1)* |
| **Requirement Name** | Team Management & Multi-Sport Division Enrollment |
| **Description** | **Original (`FR!E12`):** “จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N”<br>**Working Copy Clarification:** Actor = Event Admin. เพิ่ม `UNIQUE(event_id, name)` และ `color_hex` CHECK (`DBA-17`) |
| **Rationale** | บริหารข้อมูลคณะ/สี/สถาบันและส่งทีมเข้าร่วมแข่งขันได้หลายชนิดกีฬา |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A12:G12` · Original Source Ref: `A-F04` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-TEAM-01, teams, entries, T17 |
| **Acceptance Criteria** | Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง [PENDING DEC-BIZ-001, DEC-BIZ-016: จำนวนทีมสูงสุดต่อรุ่น และอนุญาต >1 Entry ต่อทีมในกีฬาบุคคลหรือไม่] |
| **Verification Method** | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-009` (ดู `CHANGELOG.md`) |

### FR-04.2 — Athlete Registration, Quota & Duplicate Validation

| Field | Value |
|---|---|
| **Requirement ID** | `FR-04.2` *(Original ID Preserved — Module: ทีม นักกีฬา และ E-ID · Baseline Phase: Phase 2)* |
| **Requirement Name** | Athlete Registration, Quota & Duplicate Validation |
| **Description** | **Original (`FR!E13`):** “Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น”<br>**Working Copy Clarification:** Actor = Team Manager. Sub-FR Proposed: `FR-04.2a` (ลงทะเบียนนักกีฬา), `FR-04.2b` (ตรวจโควตา/คุณสมบัติ); พึ่งตาราง `entry_athletes` (`DBA-08`) |
| **Rationale** | ให้ผู้จัดการทีมส่งรายชื่อนักกีฬาได้เองอย่างถูกต้องตามโควตาและคุณสมบัติก่อนปิดรับสมัคร |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A13:G13` · Original Source Ref: `B-Scope` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-03, NFR-10, PERM-ATH-01, BR-005, athletes, entry_athletes(PROPOSED), T02 |
| **Acceptance Criteria** | Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม [PENDING DEC-BIZ-005, DEC-DB-004, DEC-BIZ-014: กฎซ้ำข้ามรุ่น, Eligibility, รหัสข้ามสถาบัน และ PDPA Consent] |
| **Verification Method** | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-010` (ดู `CHANGELOG.md`) |

### FR-04.3 — Digital Athlete E-ID & QR Code Issuance

| Field | Value |
|---|---|
| **Requirement ID** | `FR-04.3` *(Original ID Preserved — Module: ทีม นักกีฬา และ E-ID · Baseline Phase: Phase 2)* |
| **Requirement Name** | Digital Athlete E-ID & QR Code Issuance |
| **Description** | **Original (`FR!E14`):** “ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม”<br>**Working Copy Clarification:** Actor = Event Admin (PROPOSED — DEC-BIZ-012). เพิ่ม Lifecycle การเพิกถอน/ออกใหม่ลดความเสี่ยงสวมสิทธิ์ (`FRA-17`, `RBA-18`) |
| **Rationale** | สร้างบัตรนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code สำหรับยืนยันตัวตนหน้าสนาม |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A14:G14` · Original Source Ref: `Differentiator` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-EID-01, athletes, T02 |
| **Acceptance Criteria** | Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` — รอยืนยัน) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ [PENDING DEC-BIZ-012, DEC-SEC-005] |
| **Verification Method** | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-011` (ดู `CHANGELOG.md`) |

### FR-05.1 — Venue Management, Interactive Venue Map & Venue QR

| Field | Value |
|---|---|
| **Requirement ID** | `FR-05.1` *(Original ID Preserved — Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 1)* |
| **Requirement Name** | Venue Management, Interactive Venue Map & Venue QR |
| **Description** | **Original (`FR!E15`):** “จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม”<br>**Working Copy Clarification:** Actor = Event Admin. Sub-FR Proposed: `FR-05.1a` (จัดการสนาม/พิกัด), `FR-05.1b` (Venue QR) |
| **Rationale** | ระบุตำแหน่งสนามแข่งภายในสถาบันและอำนวยความสะดวกให้ผู้ชมนำทางด้วย QR |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A15:G15` · Original Source Ref: `A-F05` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-SCH-01, venues, T18 |
| **Acceptance Criteria** | Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ [PENDING DEC-BIZ-013, DEC-BIZ-015: พฤติกรรมเมื่อสแกน Venue QR และ Phase ของ Campus Map] |
| **Verification Method** | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-012` (ดู `CHANGELOG.md`) |

### FR-05.2 — Match Scheduling, 5-Status Lifecycle & Conflict Detection

| Field | Value |
|---|---|
| **Requirement ID** | `FR-05.2` *(Original ID Preserved — Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 1)* |
| **Requirement Name** | Match Scheduling, 5-Status Lifecycle & Conflict Detection |
| **Description** | **Original (`FR!E16`):** “สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br>**Working Copy Clarification:** Actor = Event Admin. Sub-FR Proposed: `FR-05.2a` (ตารางและ 5 สถานะ), `FR-05.2b` (Conflict Detection); พึ่ง `matches.scheduled_end_at` (`DBA-10`) |
| **Rationale** | จัดตารางแข่งและตรวจจับการชนกันของสนามหรือทีมแข่งขันก่อนประกาศใช้ |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A16:G16` · Original Source Ref: `A-F05, B-F04` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-SCH-01, BR-006, matches, venues, T03a |
| **Acceptance Criteria** | Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `scheduled_end_at` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน [PENDING DEC-BIZ-006: ชื่อ 5 สถานะ, Transition, เวลาพักขั้นต่ำ และนโยบาย Soft Warning vs Hard Block] |
| **Verification Method** | Schedule Overlap Positive/Negative + Status Transition Test (T03a) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-013` (ดู `CHANGELOG.md`) |

### FR-05.3 — Automated Tournament Scheduler (Knockout & Round Robin)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-05.3` *(Original ID Preserved — Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 3)* |
| **Requirement Name** | Automated Tournament Scheduler (Knockout & Round Robin) |
| **Description** | **Original (`FR!E17`):** “Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม”<br>**Working Copy Clarification:** Actor = Event Admin / System. คง Phase 3 และเสริม Manual Bracket `FR-14.2` ใน Phase 1 (`XDA-01`) |
| **Rationale** | ลดภาระการจัดตารางและวาง Bye อัตโนมัติสำหรับรุ่นที่มีหลายทีม |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A17:G17` · Original Source Ref: `C06` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-SCH-01, BR-004, matches, entries, venues, T03b |
| **Acceptance Criteria** | Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา [PENDING DEC-BIZ-004, DEC-BIZ-006: กฎ Seed/Bye และ Scheduling Constraints] |
| **Verification Method** | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-014` (ดู `CHANGELOG.md`) |

### FR-05.4 — Public Match Schedule Search & Mobile Filtering

| Field | Value |
|---|---|
| **Requirement ID** | `FR-05.4` *(Original ID Preserved — Module: สนาม แผนที่ และตารางแข่ง · Baseline Phase: Phase 1)* |
| **Requirement Name** | Public Match Schedule Search & Mobile Filtering |
| **Description** | **Original (`FR!E18`):** “ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ”<br>**Working Copy Clarification:** Actor = Public / Fan. เพิ่มเข้า Roadmap Phase 1 ที่เคยตกหล่น (`SRC-05`) |
| **Rationale** | ให้ผู้ชมและนักกีฬาค้นหาตารางแข่งที่สนใจจากมือถือได้อย่างรวดเร็ว |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A18:G18` · Original Source Ref: `B-F01` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-01, NFR-02, PERM-PUB-01, matches, sports, teams, venues, T19 |
| **Acceptance Criteria** | Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` |
| **Verification Method** | Mobile Filter Combination & Query Performance Test (T19) |
| **Status** | **PROPOSED** |
| **Change Reference** | `CHG-015` (ดู `CHANGELOG.md`) |

### FR-06.1 — Field QR Check-in for Match Roster

| Field | Value |
|---|---|
| **Requirement ID** | `FR-06.1` *(Original ID Preserved — Module: เช็กอินสนามและ Scorekeeper PWA · Baseline Phase: Phase 2)* |
| **Requirement Name** | Field QR Check-in for Match Roster |
| **Description** | **Original (`FR!E19`):** “Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์”<br>**Working Copy Clarification:** Actor = Scorekeeper. เพิ่ม Validation + Exception Flow (`FRA-21`) |
| **Rationale** | ตรวจสอบสิทธิ์นักกีฬาที่ลงสนามจริงในแต่ละแมตช์เพื่อป้องกันการสวมสิทธิ์ |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A19:G19` · Original Source Ref: `Differentiator` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-01, PERM-MAT-01, match_rosters, athletes, entry_athletes(PROPOSED), T04 |
| **Acceptance Criteria** | Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ [PENDING DEC-BIZ-005: ช่วงเวลา Check-in และผู้เล่นขั้นต่ำ] |
| **Verification Method** | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-016` (ดู `CHANGELOG.md`) |

### FR-06.2 — Mobile Scorekeeper Score Entry (Multi-Score Types)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-06.2` *(Original ID Preserved — Module: เช็กอินสนามและ Scorekeeper PWA · Baseline Phase: Phase 1)* |
| **Requirement Name** | Mobile Scorekeeper Score Entry (Multi-Score Types) |
| **Description** | **Original (`FR!E20`):** “Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports”<br>**Working Copy Clarification:** Actor = Scorekeeper. Sub-FR Proposed: `FR-06.2a` (My Assigned Matches), `FR-06.2b` (Score Entry & Validation) |
| **Rationale** | ให้เจ้าหน้าที่สนามบันทึกคะแนนได้รวดเร็วกลางแจ้งด้วยมือเดียวและรองรับหลายประเภทกีฬา |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A20:G20` · Original Source Ref: `A-F06` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-01, PERM-MAT-02, RULE-03, BR-002, matches, match_entries, T04, T20 |
| **Acceptance Criteria** | Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล [PENDING DEC-BIZ-002, DEC-BIZ-007, DEC-BIZ-018] |
| **Verification Method** | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-017` (ดู `CHANGELOG.md`) |

### FR-06.3 — Offline-First PWA Score Queue & Idempotent Sync

| Field | Value |
|---|---|
| **Requirement ID** | `FR-06.3` *(Original ID Preserved — Module: เช็กอินสนามและ Scorekeeper PWA · Baseline Phase: Phase 2)* |
| **Requirement Name** | Offline-First PWA Score Queue & Idempotent Sync |
| **Description** | **Original (`FR!E21`):** “Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต”<br>**Working Copy Clarification:** Actor = Scorekeeper / System. แก้ Traceability จาก `NFR-02` เป็น `NFR-04` (`SRC-10`, `XDA-02`) และพึ่ง `idempotency_keys` (`DBA-09`) |
| **Rationale** | ให้บันทึกผลหน้าสนามได้ต่อเนื่องแม้สัญญาณอินเทอร์เน็ตขาดหายโดยไม่เสียข้อมูลหรือบันทึกซ้ำ |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A21:G21` · Original Source Ref: `NFR-02` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-04, PERM-MAT-02, RULE-04, matches, match_entries, idempotency_keys(PROPOSED), T10 |
| **Acceptance Criteria** | Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ [PENDING DEC-TECH-003: นโยบาย 409 Conflict และ 401 Token Expiry ขณะออฟไลน์] |
| **Verification Method** | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Change Reference** | `CHG-018` (ดู `CHANGELOG.md`) |

### FR-07.1 — Real-Time Live Scoreboard for Spectators

| Field | Value |
|---|---|
| **Requirement ID** | `FR-07.1` *(Original ID Preserved — Module: Real-Time Live & OBS Overlay · Baseline Phase: Phase 2)* |
| **Requirement Name** | Real-Time Live Scoreboard for Spectators |
| **Description** | **Original (`FR!E22`):** “Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh”<br>**Working Copy Clarification:** Actor = Public / System. หมายเหตุ `SRC-10`: Source Ref `B-F09` ซ้ำกับ `FR-10.1` (`NEEDS EVIDENCE` — `DEC-BIZ-019`) |
| **Rationale** | อัปเดตสกอร์สดบนมือถือผู้ชมทันทีโดยไม่ต้องรีเฟรชหน้าเว็บ |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A22:G22` · Original Source Ref: `B-F09` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-02, NFR-06, PERM-PUB-01, matches, match_entries, T04 |
| **Acceptance Criteria** | Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด [PENDING DEC-BIZ-007, DEC-TECH-002: แสดงป้าย Provisional/Official และเลือก WebSocket vs SSE] |
| **Verification Method** | End-to-End Real-Time Latency & Reconnect Test (T04) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-019` (ดู `CHANGELOG.md`) |

### FR-07.2 — OBS Live Broadcast Transparent Overlay URL

| Field | Value |
|---|---|
| **Requirement ID** | `FR-07.2` *(Original ID Preserved — Module: Real-Time Live & OBS Overlay · Baseline Phase: Phase 2)* |
| **Requirement Name** | OBS Live Broadcast Transparent Overlay URL |
| **Description** | **Original (`FR!E23`):** “สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ)”<br>**Working Copy Clarification:** Actor = Event Admin / OBS Crew (DEC-BIZ-012). เพิ่มการหมุนเวียน/เพิกถอน Token (`FRA-25`, `RBA-18`) |
| **Rationale** | ให้ทีมถ่ายทอดสดนำสกอร์ โลโก้ และสีทีมขึ้นจอไลฟ์สดได้ทันทีด้วย Browser Source |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A23:G23` · Original Source Ref: `Differentiator` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-02, PERM-OBS-01, matches, teams, T04 |
| **Acceptance Criteria** | Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ [PENDING DEC-BIZ-012, DEC-SEC-005: สิทธิ์สร้าง/หมุน Token และ Court-level URL] |
| **Verification Method** | OBS Browser Source Render, Latency & Token Rotation Test (T04) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-020` (ดู `CHANGELOG.md`) |

### FR-08.1 — Tournament Bracket Display, Auto-Advance & Lock/Unlock

| Field | Value |
|---|---|
| **Requirement ID** | `FR-08.1` *(Original ID Preserved — Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 1)* |
| **Requirement Name** | Tournament Bracket Display, Auto-Advance & Lock/Unlock |
| **Description** | **Original (`FR!E24`):** “แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)”<br>**Working Copy Clarification:** Actor = System / Event Admin. Sub-FR Proposed: `FR-08.1a` (Bracket UI), `FR-08.1b` (Auto-Advance), `FR-08.1c` (Lock/Unlock) |
| **Rationale** | แสดงสายแข่งอัปเดตอัตโนมัติและป้องกันการแก้ผลย้อนหลังโดยพลการ |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A24:G24` · Original Source Ref: `A-F07, B-F05` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-04, PERM-MAT-03, RULE-03, BR-007, matches, audit_logs, T05a, T07 |
| **Acceptance Criteria** | Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` [PENDING DEC-BIZ-004, DEC-BIZ-007, DEC-BIZ-009] |
| **Verification Method** | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-021` (ดู `CHANGELOG.md`) |

### FR-08.2 — Round Robin / Group Stage Standings & Tie-Breaker Calculation

| Field | Value |
|---|---|
| **Requirement ID** | `FR-08.2` *(Original ID Preserved — Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 3)* |
| **Requirement Name** | Round Robin / Group Stage Standings & Tie-Breaker Calculation |
| **Description** | **Original (`FR!E25`):** “คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต)”<br>**Working Copy Clarification:** Actor = System. เสนอปรับ Phase จาก Phase 3 มา Phase 1 (`XDA-01`, `DEC-BIZ-015`) |
| **Rationale** | คำนวณอันดับตารางคะแนนรอบพบกันหมดและรอบแบ่งกลุ่มอย่างถูกต้องตามกติกาของแต่ละกีฬา |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A25:G25` · Original Source Ref: `Tournament` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | RULE-02, BR-003, match_entries, divisions, entries, T21 |
| **Acceptance Criteria** | Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003, DEC-BIZ-015: กฎแต้ม/H2H 3+ ทีม และย้ายมา Phase 1] |
| **Verification Method** | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-022` (ดู `CHANGELOG.md`) |

### FR-08.3 — Placement Recording (Shared 3rd) & Medal Tally Aggregation

| Field | Value |
|---|---|
| **Requirement ID** | `FR-08.3` *(Original ID Preserved — Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 1)* |
| **Requirement Name** | Placement Recording (Shared 3rd) & Medal Tally Aggregation |
| **Description** | **Original (`FR!E26`):** “บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ”<br>**Working Copy Clarification:** Actor = Event Admin / System. Sub-FR Proposed: `FR-08.3a` (Placement Recording), `FR-08.3b` (Medal Tally) |
| **Rationale** | สรุปอันดับรางวัล 1–3 (รองรับอันดับ 3 ร่วม) และตารางเหรียญรวมของงานอัตโนมัติ |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A26:G26` · Original Source Ref: `A-F07, B-F06` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-04, PERM-PLC-01, RULE-02, BR-004, placements, teams, T05a |
| **Acceptance Criteria** | Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` [PENDING DEC-BIZ-004: แหล่งข้อมูลอันดับ, เกณฑ์เรียงตารางเหรียญ และ `placements.points`] |
| **Verification Method** | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-023` (ดู `CHANGELOG.md`) |

### FR-08.4 — Verified Online E-Certificate PDF & QR Verification

| Field | Value |
|---|---|
| **Requirement ID** | `FR-08.4` *(Original ID Preserved — Module: Bracket อันดับ เหรียญ และ E-Cert · Baseline Phase: Phase 3)* |
| **Requirement Name** | Verified Online E-Certificate PDF & QR Verification |
| **Description** | **Original (`FR!E27`):** “สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ”<br>**Working Copy Clarification:** Actor = Event Admin / Team Manager / Public (DEC). แยกออกจาก T05 Phase 1 เป็น `T05b` (Phase 3) และเพิ่ม Revocation (`DBA-16`) |
| **Rationale** | ออกเกียรติบัตรออนไลน์ที่ตรวจสอบความถูกต้องได้ด้วย QR Code ลดงานเอกสารหลังจบการแข่งขัน |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A27:G27` · Original Source Ref: `Differentiator` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-PLC-01, PERM-CRT-01, PERM-CRT-02, certificates, placements, entry_athletes(PROPOSED), T05b |
| **Acceptance Criteria** | Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` [PENDING DEC-BIZ-014, DEC-SEC-005: สิทธิ์ดาวน์โหลดสาธารณะและข้อมูล PII บนหน้า Verify] |
| **Verification Method** | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-024` (ดู `CHANGELOG.md`) |

### FR-09.1 — Zero-Login Fan Mode (Favorite Team Pinning)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-09.1` *(Original ID Preserved — Module: Fan Mode, PR Card และผู้พัฒนา · Baseline Phase: Phase 2)* |
| **Requirement Name** | Zero-Login Fan Mode (Favorite Team Pinning) |
| **Description** | **Original (`FR!E28`):** “Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก”<br>**Working Copy Clarification:** Actor = Public / Fan. Core `FR-09.1` สถานะ `CONFIRMED` (`FRA-30`); เชื่อม Push แยกติดตามใน `XDA-08` |
| **Rationale** | ให้ผู้ชมติดตามทีมโปรดและดูแมตช์ถัดไปพร้อมแผนที่สนามบนหน้าแรกได้โดยไม่ต้องสมัครสมาชิก |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A28:G28` · Original Source Ref: `B-F08` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-01, PERM-PUB-01, T22 |
| **Acceptance Criteria** | Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การเชื่อมกับ Push Notification รอ `DEC-BIZ-013`)* |
| **Verification Method** | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) |
| **Status** | **CONFIRMED** |
| **Change Reference** | `CHG-025` (ดู `CHANGELOG.md`) |

### FR-09.2 — Match Result & Medal Tally Social Card Generator (PNG)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-09.2` *(Original ID Preserved — Module: Fan Mode, PR Card และผู้พัฒนา · Baseline Phase: Phase 3)* |
| **Requirement Name** | Match Result & Medal Tally Social Card Generator (PNG) |
| **Description** | **Original (`FR!E29`):** “Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที”<br>**Working Copy Clarification:** Actor = Event Admin / Public (DEC-BIZ-012). เพิ่มข้อกำหนด CORS ของ Object Storage (`FRA-31`) |
| **Rationale** | อำนวยความสะดวกฝ่ายประชาสัมพันธ์ในการสร้างภาพสรุปผลและเหรียญเพื่อแชร์ลงโซเชียล |
| **Priority** | `TBD (PROPOSED: Could Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A29:G29` · Original Source Ref: `Differentiator` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-PUB-01 or PERM-CMS-01 (DEC), matches, placements, T23 |
| **Acceptance Criteria** | Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ [PENDING DEC-BIZ-012: ระบุ Role ผู้ใช้งาน 'ฝ่าย PR'] |
| **Verification Method** | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-026` (ดู `CHANGELOG.md`) |

### FR-09.3 — Event/Match Share Links, QR & Developer Information Page

| Field | Value |
|---|---|
| **Requirement ID** | `FR-09.3` *(Original ID Preserved — Module: Fan Mode, PR Card และผู้พัฒนา · Baseline Phase: Phase 1)* |
| **Requirement Name** | Event/Match Share Links, QR & Developer Information Page |
| **Description** | **Original (`FR!E30`):** “ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ)”<br>**Working Copy Clarification:** Actor = Public / Fan. Sub-FR Proposed: `FR-09.3a` (Share/QR), `FR-09.3b` (Developer Info Page — รอ Confirm) |
| **Rationale** | ให้ผู้ชมแชร์ลิงก์/QR ของงานหรือแมตช์ได้สะดวก และแสดงข้อมูลทีมผู้พัฒนาหากเป็นข้อกำหนดส่งมอบ |
| **Priority** | `TBD (PROPOSED: Could Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A30:G30` · Original Source Ref: `A-F08, B-F07` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-PUB-01, events, matches, T24 |
| **Acceptance Criteria** | Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง [PENDING DEC-BIZ-013: ยืนยันความจำเป็นของ Sub-FR `FR-09.3b` หน้าเกี่ยวกับผู้พัฒนา] |
| **Verification Method** | Share Link/QR Validity + Static Page Render Test (T24) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-027` (ดู `CHANGELOG.md`) |

### FR-10.1 — Multi-Channel Event Notifications (Web Push & LINE Messaging API)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-10.1` *(Original ID Preserved — Module: ระบบแจ้งเตือนหลายช่องทาง · Baseline Phase: Phase 3)* |
| **Requirement Name** | Multi-Channel Event Notifications (Web Push & LINE Messaging API) |
| **Description** | **Original (`FR!E31`):** “แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API”<br>**Working Copy Clarification:** Actor = System / Subscriber. Sub-FR Proposed: `FR-10.1a` (Subscribe/Unsubscribe), `FR-10.1b` (Event Dispatch); ตัด LINE Notify (`SRC-07`); `B-F09` เป็น `NEEDS EVIDENCE` |
| **Rationale** | แจ้งเตือนผู้ติดตามก่อนแข่ง 15 นาที เมื่อเลื่อนสนาม หรือเมื่อผลแข่งออก |
| **Priority** | `TBD (PROPOSED: Could Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A31:G31` · Original Source Ref: `B-F09` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-14, push_subscriptions, notification_logs(PROPOSED), matches, T25 |
| **Acceptance Criteria** | Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ [PENDING DEC-TECH-004, DEC-BIZ-007, DEC-BIZ-019] |
| **Verification Method** | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Change Reference** | `CHG-028` (ดู `CHANGELOG.md`) |

### FR-11.1 — Immutable Audit Logging & Historical Inspection

| Field | Value |
|---|---|
| **Requirement ID** | `FR-11.1` *(Original ID Preserved — Module: Audit Log และข้อพิพาทผลแข่ง · Baseline Phase: Phase 3)* |
| **Requirement Name** | Immutable Audit Logging & Historical Inspection |
| **Description** | **Original (`FR!E32`):** “บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง”<br>**Working Copy Clarification:** Actor = System / Event Admin / Super Admin. Sub-FR Proposed: `FR-11.1a` (Audit Capture — เสนอ Phase 1), `FR-11.1b` (Audit Viewer UI — Phase 3) |
| **Rationale** | รับประกันความโปร่งใสและตรวจสอบย้อนหลังได้ทุกการเปลี่ยนแปลงสำคัญในระบบ |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A32:G32` · Original Source Ref: `Integrity` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-04, PERM-AUD-01, RULE-03, audit_logs, T07 |
| **Acceptance Criteria** | Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant [PENDING DEC-BIZ-015: ย้าย `FR-11.1a` การบันทึกมา Phase 1] |
| **Verification Method** | Append-Only DB Privilege Check + Audit Coverage Test (T07) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-029` (ดู `CHANGELOG.md`) |

### FR-11.2 — Match Result Dispute Submission by Team Manager

| Field | Value |
|---|---|
| **Requirement ID** | `FR-11.2` *(Original ID Preserved — Module: Audit Log และข้อพิพาทผลแข่ง · Baseline Phase: Phase 3)* |
| **Requirement Name** | Match Result Dispute Submission by Team Manager |
| **Description** | **Original (`FR!E33`):** “Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล”<br>**Working Copy Clarification:** Actor = Team Manager. แก้ Conflict Guard `RBA-02` และย้ายข้อมูลจาก `audit_logs.dispute_note` ไป `disputes` (`DBA-07`) |
| **Rationale** | ให้ตัวแทนทีมที่เข้าแข่งขันส่งคำร้องทักท้วงผลพร้อมหลักฐานก่อนปิดรับรองผลได้อย่างเป็นระบบ |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A33:G33` · Original Source Ref: `Integrity` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-DSP-01, BR-008, disputes(PROPOSED), dispute_attachments(PROPOSED), T26 |
| **Acceptance Criteria** | Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin [PENDING DEC-BIZ-011: Dispute SLA & Freeze Policy] |
| **Verification Method** | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-030` (ดู `CHANGELOG.md`) |

### FR-12.1 — JWT Authentication, Refresh Revocation & Multi-Tenant RBAC

| Field | Value |
|---|---|
| **Requirement ID** | `FR-12.1` *(Original ID Preserved — Module: Auth, Multi-Tenant RBAC & Export · Baseline Phase: Phase 1)* |
| **Requirement Name** | JWT Authentication, Refresh Revocation & Multi-Tenant RBAC |
| **Description** | **Original (`FR!E34`):** “เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน”<br>**Working Copy Clarification:** Actor = All Authenticated Roles. Sub-FR Proposed: `FR-12.1a` (Auth/Session), `FR-12.1b` (Tenant RBAC Enforcement); ระบุ Platform Scope Exception (`XDA-07`) |
| **Rationale** | ควบคุมการยืนยันตัวตนและการแยกสิทธิ์ข้ามสถาบันอย่างปลอดภัยและถอนสิทธิ์ได้ทันที |
| **Priority** | `TBD (PROPOSED: Must Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A34:G34` · Original Source Ref: `B-F03, A-D07` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | NFR-03, PERM-ACC-01, RULE-01, users, refresh_tokens, event_memberships, T06 |
| **Acceptance Criteria** | Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที [PENDING DEC-SEC-001, DEC-SEC-003, DEC-SEC-004] |
| **Verification Method** | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-031` (ดู `CHANGELOG.md`) |

### FR-12.2 — Official Competition Results & Medal Tally Export (PDF/Excel)

| Field | Value |
|---|---|
| **Requirement ID** | `FR-12.2` *(Original ID Preserved — Module: Auth, Multi-Tenant RBAC & Export · Baseline Phase: Phase 3)* |
| **Requirement Name** | Official Competition Results & Medal Tally Export (PDF/Excel) |
| **Description** | **Original (`FR!E35`):** “Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน”<br>**Working Copy Clarification:** Actor = Event Admin. ต้องแนบ Official Report Template ก่อนพัฒนา (`FRA-37`) |
| **Rationale** | จัดทำรายงานสรุปผลฉบับทางการเพื่อนำเสนอผู้บริหารสถาบันหลังจบการแข่งขัน |
| **Priority** | `TBD (PROPOSED: Should Have)` — รออนุมัติ MoSCoW ใน `DEC-BIZ-015` |
| **Source** | `FR!A35:G35` · Original Source Ref: `B-F10` *(หมายเหตุ `SRC-09`: เอกสารภายนอกไม่อยู่ใน Workspace)* |
| **Related Requirements** | PERM-PLC-01, placements, matches, match_entries, T27 |
| **Acceptance Criteria** | Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` [PENDING DEC-BIZ-011: Template ทางการและเงื่อนไขการรับรองผลครบ] |
| **Verification Method** | PDF/Excel Data Reconciliation vs DB Query Test (T27) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-032` (ดู `CHANGELOG.md`) |

---

## 3. รายละเอียด 11 Proposed New Functional Requirements (ปิดช่องว่างและ Orphan Permissions)

> **สำคัญ:** รายการทั้งหมดใน §3 เป็นข้อเสนอใหม่ที่ยังไม่ได้รับอนุมัติจากเจ้าของระบบ (`PROPOSED` / `PENDING BUSINESS DECISION`)

### FR-13.1 — User Provisioning & Event Membership Management *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-13.1` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | User Provisioning & Event Membership Management |
| **Description** | Super Admin สร้าง/ระงับบัญชีระดับแพลตฟอร์มและแต่งตั้ง Event Admin; Event Admin เชิญ/สร้าง/ปิดใช้งาน `event_memberships` เฉพาะในงานตนเองโดยห้ามแก้ Credential บัญชีที่มี Membership ในงานอื่น [PENDING DEC-SEC-001] |
| **Rationale** | ปิดช่องว่าง Orphan Permission ใน RBAC และป้องกัน Cross-Tenant Account Takeover (`RBA-08`) |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`) |
| **Related Requirements** | PERM-ACC-02, PERM-ACC-03, users, event_memberships, T06 |
| **Acceptance Criteria** | Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A |
| **Verification Method** | Cross-Tenant Account Escalation Negative Test (T06) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-033` |

### FR-13.2 — Self-Service Password Management & Password Reset *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-13.2` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Self-Service Password Management & Password Reset |
| **Description** | ผู้ใช้ที่มีบัญชีทุก Role เปลี่ยนรหัสผ่านตนเองได้เมื่อยืนยันรหัสเดิม และรีเซ็ตรหัสผ่านผ่าน One-Time Token ที่มีอายุจำกัด พร้อมบังคับ Password Policy และ Revoke Refresh Token เดิมทั้งหมด [PENDING DEC-SEC-004] |
| **Rationale** | รองรับการเปลี่ยนรหัสผ่านตนเองของทุก Role และกรณีลืมรหัสผ่านอย่างปลอดภัย |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`) |
| **Related Requirements** | PERM-ACC-01, NFR-03, users, refresh_tokens, T06 |
| **Acceptance Criteria** | Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ |
| **Verification Method** | Password Policy + Token Expiry + Session Revocation Test (T06) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-034` |

### FR-13.3 — Scorekeeper Sport Scope Assignment *(NEW — PROPOSED)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-13.3` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Scorekeeper Sport Scope Assignment |
| **Description** | Event Admin มอบหมายหรือถอน `sport_id` ให้กับ `membership_id` ที่มี `role='scorekeeper'` ภายใน `event_id` เดียวกันเท่านั้น (ระบบป้องกันการมอบหมายให้ Role อื่นหรือกีฬาข้ามงาน) |
| **Rationale** | ให้ Event Admin กำหนดและเพิกถอนชนิดกีฬาที่ Scorekeeper แต่ละคนรับผิดชอบ |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`) |
| **Related Requirements** | PERM-ACC-02, scorekeeper_assignments, sports, T06 |
| **Acceptance Criteria** | Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 |
| **Verification Method** | Sport Scope Assignment & Cross-Sport Rejection Test (T06) |
| **Status** | **PROPOSED** |
| **Change Reference** | `CHG-035` |

### FR-13.4 — Event Lifecycle Management (Pending / Active / Suspended / Archived) *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-13.4` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Event Lifecycle Management (Pending / Active / Suspended / Archived) |
| **Description** | Super Admin เปลี่ยนสถานะงานตาม State Machine (`draft/pending/active/suspended/archived`) โดย Layer 2 บังคับสิทธิ์อ่าน/เขียนตามสถานะและ `is_public` [PENDING DEC-BIZ-010] |
| **Rationale** | ควบคุมการเปิด ระงับ และเก็บถาวรงานแข่งขันพร้อมผลต่อการเข้าถึงข้อมูล |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`) |
| **Related Requirements** | PERM-EVT-01, events, T11 |
| **Acceptance Criteria** | Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ |
| **Verification Method** | Event State Transition & Layer 2 Access Enforcement Test (T11) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-036` |

### FR-14.1 — Registration Window Control & Athlete Verification Workflow *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-14.1` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Registration Window Control & Athlete Verification Workflow |
| **Description** | Event Admin กำหนดวันเวลาเปิด-ปิดรับสมัคร และตรวจสอบอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลให้นักกีฬาที่ Team Manager ส่งเข้ามา [PENDING DEC-BIZ-005] |
| **Rationale** | บังคับการลงทะเบียนก่อนปิดรับสมัครและให้ Event Admin อนุมัติหรือปฏิเสธรายชื่อนักกีฬา |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`) |
| **Related Requirements** | PERM-ATH-01, PERM-ATH-02, events, athletes, T02 |
| **Acceptance Criteria** | Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ |
| **Verification Method** | Registration Window Boundary & Approval/Rejection Flow Test (T02) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-037` |

### FR-14.2 — Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-14.2` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) |
| **Description** | Event Admin จัดการ `entries` (`group_name`, `seed_number`, `status`) และสร้าง/เชื่อมโยงสายแข่ง (`matches.next_match_id`, `loser_next_match_id`, `is_bye`) แบบ Manual พร้อมตรวจป้องกัน Cycle [PENDING DEC-BIZ-015, DEC-BIZ-004] |
| **Rationale** | ปลดล็อกให้ Phase 1 สร้างสายแข่ง Knockout + Bye และกำหนดกลุ่ม/Seed ได้โดยไม่ต้องรอ Auto-Scheduler ใน Phase 3 |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`) |
| **Related Requirements** | PERM-TEAM-01, entries, matches, T03a, T05a |
| **Acceptance Criteria** | Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` |
| **Verification Method** | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-038` |

### FR-15.1 — Match Result Submission, Verification & Official Certification Workflow *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-15.1` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Match Result Submission, Verification & Official Certification Workflow |
| **Description** | ควบคุมการเปลี่ยนสถานะผล `pending → live_provisional → submitted → verified → official` พร้อมระบุผู้ส่ง ผู้ยืนยัน และกฎ Segregation of Duties [PENDING DEC-BIZ-007, DEC-BIZ-008] |
| **Rationale** | เชื่อมโยงคอลัมน์ `reported_by`/`verified_by`/`result_status` ให้เป็น Workflow ยืนยันผลที่ปลอดภัยและโปร่งใส |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`) |
| **Related Requirements** | PERM-MAT-02, PERM-MAT-03, BR-007, matches, match_entries, T04, T07 |
| **Acceptance Criteria** | Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log |
| **Verification Method** | Result State Machine + Unauthorized Verify Negative Test (T04, T07) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-039` |

### FR-15.2 — Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-15.2` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) |
| **Description** | Event Admin บันทึกผล `walkover`, `forfeit`, `disqualified`, ยกเลิก (`cancelled`) หรือเลื่อนแข่ง/ย้ายสนาม (`postponed` → ตรวจชนเวลาใหม่ + แจ้งเตือน) พร้อมบันทึกเหตุผลใน Audit Log [PENDING DEC-BIZ-004, DEC-BIZ-006] |
| **Rationale** | รองรับเหตุการณ์จริงหน้าสนามที่ไม่ได้จบด้วยการแข่งปกติ |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`) |
| **Related Requirements** | PERM-SCH-01, PERM-MAT-03, BR-004, matches, match_entries, entries, T28 |
| **Acceptance Criteria** | Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ |
| **Verification Method** | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-040` |

### FR-15.3 — Dispute Review & Resolution by Event Admin *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-15.3` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Dispute Review & Resolution by Event Admin |
| **Description** | Event Admin ตรวจสอบคำร้อง `disputes` พร้อมไฟล์หลักฐาน และตัดสินรับคำร้อง (`uphold` → เปิดปลดล็อกแก้ผล) หรือปฏิเสธ (`dismiss`) พร้อมเหตุผลและแจ้งผลกลับไปยัง Team Manager [PENDING DEC-BIZ-011] |
| **Rationale** | ปิดวงจรคำร้องทักท้วงผลแข่งฝั่ง Event Admin ให้ครบถ้วน |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`) |
| **Related Requirements** | PERM-DSP-02, BR-008, disputes, audit_logs, T26 |
| **Acceptance Criteria** | Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน |
| **Verification Method** | Dispute End-to-End Resolution & Freeze Release Test (T26) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-041` |

### FR-15.4 — Public E-Certificate Verification & Revocation Management *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-15.4` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Public E-Certificate Verification & Revocation Management |
| **Description** | หน้าสาธารณะตรวจสอบ `verify_code` แสดงสถานะ `Valid` หรือ `Revoked` (พร้อมเหตุผล/วันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist และมี Rate Limiting [PENDING DEC-BIZ-014, DEC-SEC-005] |
| **Rationale** | รับประกันความน่าเชื่อถือของ QR เกียรติบัตรทั้งกรณีปกติและกรณีถูกเพิกถอนเมื่อผลเปลี่ยน |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`) |
| **Related Requirements** | PERM-PLC-01, PERM-CRT-02, certificates, T05b |
| **Acceptance Criteria** | Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม |
| **Verification Method** | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-042` |

### FR-16.1 — Platform-Wide Analytics & Summary Report for Super Admin *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `FR-16.1` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Platform-Wide Analytics & Summary Report for Super Admin |
| **Description** | Super Admin ดูภาพรวมและ Export สถิติระดับแพลตฟอร์ม (จำนวนงาน, จำนวนนักกีฬา, จำนวนแมตช์, สถานะงานทุกสถาบัน) ผ่าน Platform Endpoint ที่ไม่ผูก `event_id` เดียว [PENDING DEC-BIZ-013] |
| **Rationale** | รองรับสิทธิ์ของ Super Admin ที่ระบุไว้ใน `RBAC!F10` |
| **Priority** | `TBD (PROPOSED: Could Have)` |
| **Source** | RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`) |
| **Related Requirements** | PERM-PLT-01, events, matches, athletes, T29 |
| **Acceptance Criteria** | Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 |
| **Verification Method** | Platform Report Aggregation & Role Isolation Test (T29) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-043` |

