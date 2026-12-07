# 03 — Functional Requirements (SRS Baseline v1.0.0 — 43 Approved FRs)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---


## 3.1 Multi-Tenant & Theme Studio *(Original Module)*

### FR-01.1: Event Creation & Structure Cloning

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-01.1` *(Original ID Preserved · `CHG-001`)* |
| **Requirement Name** | Event Creation & Structure Cloning |
| **Description** | **Original (`FR!E4`):** Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้ · **Baseline Reconciliation:** Approved (`DEC-BIZ-010`): Super Admin อนุมัติสร้างงาน `/e/:slug`; วงจรชีวิต `draft → active → archived` |
| **Actor** | Super Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Super Admin ผ่าน Layer 1 (`authenticateJWT` + `requireActiveUser`) และมี `is_super_admin=true` |
| **Trigger** | Super Admin สั่งสร้างงานใหม่หรือโคลนโครงสร้างจากงานเดิม |
| **Main Flow** | 1) กรอกข้อมูลงาน (`slug`, `institution_name`, `name`, `team_label`) หรือเลือกงานต้นแบบ 2) ระบบตรวจ `slug` ไม่ซ้ำ 3) สร้างระเบียน `events` (และคัดลอกโครงสร้างตาม Clone Scope ที่อนุมัติ) 4) แต่งตั้ง Event Admin เริ่มต้น |
| **Alternative Flow** | โคลนโครงสร้างกติกา/กีฬา/รุ่น/สนามจากงานปีก่อนโดยไม่คัดลอกรายชื่อนักกีฬาและผลแข่ง |
| **Exception Flow** | `slug` ซ้ำหรือเป็นคำสงวน → คืน `409/422`; ผู้เรียกไม่ใช่ Super Admin → `403` |
| **Postconditions** | สร้างงานใหม่ `/e/:slug` สำเร็จพร้อม Audit Log และ Event Admin เริ่มต้น |
| **Related Entities / Rules / RBAC** | NFR-03, NFR-06, PERM-EVT-01, BR-001, events, event_memberships, T11 |
| **Approved Decisions** | `DEC-BIZ-010`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-01`:** Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-01.2: Event Branding, Theme Studio & Live Mobile Preview

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-01.2` *(Original ID Preserved · `CHG-002`)* |
| **Requirement Name** | Event Branding, Theme Studio & Live Mobile Preview |
| **Description** | **Original (`FR!E5`):** Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview · **Baseline Reconciliation:** Approved (`DEC-BIZ-013`): Team Manager ดูตัวอย่างธีมแบบ Read-Only; รูปแสดงผลแปลงเป็น WebP `<= 300KB` (อัปโหลด `<= 2MB`, Magic Bytes Check) |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ใน `event_id` ของตนเอง |
| **Trigger** | Event Admin แก้ไขข้อมูลงาน, อัปโหลดโลโก้/Banner/Favicon หรือปรับธีมสี/ฟอนต์/`team_label` |
| **Main Flow** | 1) เลือกค่าธีมและอัปโหลดสื่อ 2) ระบบตรวจไฟล์อัปโหลดและแสดง Live Mobile Preview 3) กดบันทึก 4) อัปเดต `events` และ `theme_config` JSONB |
| **Alternative Flow** | ดู Preview โหมดสว่าง/มืดก่อนบันทึก (Draft preview) |
| **Exception Flow** | ไฟล์เกินขนาด/ชนิดต้องห้าม (เช่น SVG ที่ไม่อนุญาต) → `422`; `color_hex` ผิดรูปแบบ → `422` |
| **Postconditions** | หน้า `/e/:slug` แสดงอัตลักษณ์และคำเรียกทีมใหม่ทันทีโดยไม่กระทบ Tenant อื่น |
| **Related Entities / Rules / RBAC** | NFR-01, NFR-02, NFR-05, PERM-EVT-02, events, T01 |
| **Approved Decisions** | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` |
| **Acceptance Criteria** | **`AC-FR-02`:** Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-01.3: Automatic Theme Contrast Calculation (Auto-Contrast)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-01.3` *(Original ID Preserved · `CHG-003`)* |
| **Requirement Name** | Automatic Theme Contrast Calculation (Auto-Contrast) |
| **Description** | **Original (`FR!E6`):** คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก · **Baseline Reconciliation:** Approved (`DEC-BIZ-018`): ผ่าน **WCAG 2.1 Level AA**, Contrast `>= 4.5:1` พร้อม Keyboard Nav & Screen Reader |
| **Actor** | System |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | มีการเลือกสีธีมใน `events.theme_config` (และ `teams.color_hex` ตามข้อเสนอ `FRA-09`) |
| **Trigger** | Event Admin เปลี่ยนค่าสีธีมหรือระบบเรนเดอร์องค์ประกอบ UI |
| **Main Flow** | 1) ระบบแปลงค่าสีเป็น Relative Luminance ตามสูตร WCAG 2) คำนวณ Contrast เทียบขาว/ดำ 3) เลือกสีตัวอักษรที่มี Contrast `>= 4.5:1` อัตโนมัติ |
| **Alternative Flow** | แสดงคำเตือนหากผู้ใช้เลือกสีที่คู่สีรองไม่ผ่าน Contrast |
| **Exception Flow** | ค่าสี Hex ไม่ถูกต้อง → ใช้ค่า Fallback และแจ้งเตือน Validation Error |
| **Postconditions** | ทุกปุ่มและแถบหัวข้อมี Contrast `>= 4.5:1` |
| **Related Entities / Rules / RBAC** | NFR-05, T09, events, teams |
| **Approved Decisions** | `DEC-BIZ-018` |
| **Acceptance Criteria** | **`AC-FR-03`:** Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.2 CMS ข่าวสารและสื่อ (News) *(Original Module)*

### FR-02.1: News & Announcement CMS (Rich-Text & Scheduled Publishing)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-02.1` *(Original ID Preserved · `CHG-004`)* |
| **Requirement Name** | News & Announcement CMS (Rich-Text & Scheduled Publishing) |
| **Description** | **Original (`FR!E7`):** Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ · **Baseline Reconciliation:** Approved (`DEC-DB-003`, `DEC-BIZ-013`): ลบข่าวแบบ Soft Delete (`deleted_at`); Sanitize ป้องกัน XSS |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข่าวสารหรือตั้งเวลาเผยแพร่ |
| **Main Flow** | 1) กรอกหัวข้อ, หมวดหมู่, Rich-Text, รูปปก, สถานะ (`draft\|scheduled\|published`) และปักหมุด 2) ระบบ Sanitize HTML กัน XSS (`NFR-03`) 3) บันทึก `news` 4) หากเป็น `scheduled` ตัวตั้งเวลาจะเปลี่ยนเป็น `published` เมื่อถึง `published_at` |
| **Alternative Flow** | บันทึกเป็น `draft` หรือยกเลิกปักหมุด/เก็บถาวรข่าวเก่า |
| **Exception Flow** | พบ Script/XSS payload → Sanitize ออก; `slug` ซ้ำในงานเดียวกัน → `409`; รูปปกไม่ผ่านเกณฑ์ → `422` |
| **Postconditions** | ข่าวถูกจัดเก็บอย่างปลอดภัยและแสดงตามสถานะที่กำหนด |
| **Related Entities / Rules / RBAC** | NFR-03, PERM-CMS-01, news, T12 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` |
| **Acceptance Criteria** | **`AC-FR-04`:** Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-02.2: Live Urgent Ticker & Event/Match Photo Gallery

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-02.2` *(Original ID Preserved · `CHG-005`)* |
| **Requirement Name** | Live Urgent Ticker & Event/Match Photo Gallery |
| **Description** | **Original (`FR!E8`):** แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery) · **Baseline Reconciliation:** Approved (`DEC-BIZ-013`, `NFR-02`): ลบสื่อแบบ Soft Delete (`deleted_at`); บีบอัดภาพ WebP `<= 300KB` |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin เปิดประกาศด่วน (Live Ticker) หรืออัปโหลดภาพเข้า Match/Event Gallery |
| **Main Flow** | 1) สำหรับ Ticker: กรอกข้อความประกาศด่วนและเวลาหมดอายุ (PROPOSED) แล้วเปิด `is_ticker=true` 2) สำหรับ Gallery: อัปโหลดภาพ, ระบบบีบอัด WebP (`<= 2MB`) และบันทึก `media_assets` |
| **Alternative Flow** | ผูกภาพเข้ากับ `match_id` เฉพาะแมตช์ หรือเป็นภาพรวมของงาน (`match_id = NULL`) |
| **Exception Flow** | ไฟล์ภาพไม่ถูกต้องหรือ Storage ล้มเหลว → `422/502` และไม่สร้าง Orphan record |
| **Postconditions** | แถบ Ticker และแกลเลอรีพร้อมแสดงผลบนหน้าสาธารณะ |
| **Related Entities / Rules / RBAC** | NFR-02, PERM-CMS-01, news, media_assets, T13 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-05`:** Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | UI Ticker Display/Expiry Test + Image Compression Verification (T13) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-02.3: Public News Reading, Category Filtering & Gallery Viewing

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-02.3` *(Original ID Preserved · `CHG-006`)* |
| **Requirement Name** | Public News Reading, Category Filtering & Gallery Viewing |
| **Description** | **Original (`FR!E9`):** ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน · **Baseline Reconciliation:** Approved per `VERSPORT-BASELINE-V1.0.0` |
| **Actor** | Public / Fan |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | งานมี `events.is_public = true` และสถานะอ่านสาธารณะได้ (`active\|archived`) |
| **Trigger** | ผู้ชมทั่วไปเปิดหน้าข่าวสารหรือแกลเลอรีของ `/e/:slug` โดยไม่ล็อกอิน |
| **Main Flow** | 1) Middleware `resolveEventFromSlug` ยืนยันงานเปิดสาธารณะ 2) Query เฉพาะ `news.status = 'published'` ของ `event_id` นั้น 3) เรียงข่าวปักหมุดขึ้นก่อนและรองรับกรองหมวดหมู่ 4) แสดงแกลเลอรีภาพ |
| **Alternative Flow** | เข้าถึงจากลิงก์แชร์ข่าวโดยตรงผ่าน `news.slug` |
| **Exception Flow** | งานถูกระงับ (`suspended`) หรือ `is_public=false` → `404/403`; ข่าวเป็น `draft`/`scheduled` → `404` |
| **Postconditions** | ผู้ชมอ่านข่าวและดูภาพได้โดยไม่มีข้อมูล Draft หรือข้อมูลข้ามงานรั่วไหล |
| **Related Entities / Rules / RBAC** | NFR-01, NFR-02, PERM-PUB-01, news, media_assets, T14 |
| **Approved Decisions** | None |
| **Acceptance Criteria** | **`AC-FR-06`:** Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Public Access Positive + Draft Leakage Negative Test (T14) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.3 CMS กีฬาและกติกา (Sports) *(Original Module)*

### FR-03.1: Dynamic Sport & Rulebook CMS

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-03.1` *(Original ID Preserved · `CHG-007`)* |
| **Requirement Name** | Dynamic Sport & Rulebook CMS |
| **Description** | **Original (`FR!E10`):** เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน) · **Baseline Reconciliation:** Approved (`DEC-DB-003`, `DEC-SEC-004`): ลบชนิดกีฬาแบบ Soft Delete (`deleted_at`); ตรวจ Magic Bytes ไฟล์ PDF |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin เพิ่ม แก้ไข หรือปรับสถานะการแสดงผลชนิดกีฬา |
| **Main Flow** | 1) กรอกชื่อกีฬา, `slug`, รูปปก, รายละเอียด, ระเบียบการ PDF, `default_venue_id`, ผู้ประสานงาน, `max_athletes_per_team` 2) ตรวจ PDF Validation 3) บันทึก `sports` |
| **Alternative Flow** | ปิดการแสดงผล (`is_active=false`) กีฬาที่ยังไม่เปิดแข่ง [ผลเมื่อมีแมตช์แล้วรอ `DEC-BIZ-013`] |
| **Exception Flow** | `slug` ซ้ำในงาน → `409`; `default_venue_id` อยู่ต่างงาน → `403/422`; PDF ผิดประเภท → `422` |
| **Postconditions** | ชนิดกีฬาถูกจัดเก็บและปรับแสดงผลได้โดยไม่ต้องแก้โค้ด |
| **Related Entities / Rules / RBAC** | PERM-CMS-01, sports, venues, T15 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` |
| **Acceptance Criteria** | **`AC-FR-07`:** Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Sport CRUD + PDF Validation + Visibility Impact Test (T15) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-03.2: Division Setup, Tournament Format & Third-Place Rule

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-03.2` *(Original ID Preserved · `CHG-008`)* |
| **Requirement Name** | Division Setup, Tournament Format & Third-Place Rule |
| **Description** | **Original (`FR!E11`):** สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared) · **Baseline Reconciliation:** Approved (`DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`): Phase 1 กีฬาทีม / Phase 2 กีฬาบุคคล & `ranking`; Score Types: `points`, `sets`, `time`, `esports` (BO3/BO5); JSONB `schema_version` (`DEC-TECH-005`) |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Backend/Frontend`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 และมีชนิดกีฬา (`sports`) ในงานแล้ว |
| **Trigger** | Event Admin สร้างหรือแก้ไขรุ่น/ประเภทการแข่งขัน (`divisions`) |
| **Main Flow** | 1) ระบุชื่อรุ่น, รูปแบบแข่ง, `third_place_rule` (`single\|shared`), `score_type`, `tie_breaker_rules` 2) ระบบตรวจสอบพารามิเตอร์ตาม Format 3) บันทึก `divisions` |
| **Alternative Flow** | ตั้งค่า `qualification_config` เพิ่มเติมสำหรับ `group_knockout` |
| **Exception Flow** | ชื่อรุ่นซ้ำในกีฬาเดียวกัน → `409`; พารามิเตอร์ Format/JSONB ผิด Schema → `422` |
| **Postconditions** | รุ่นกีฬาพร้อมรับการส่งทีมเข้าแข่งขัน (`entries`) |
| **Related Entities / Rules / RBAC** | PERM-CMS-01, BR-002, BR-003, divisions, T16 |
| **Approved Decisions** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-08`:** Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Division Validation & Format Config Test (T16) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.4 ทีม นักกีฬา และ E-ID *(Original Module)*

### FR-04.1: Team Management & Multi-Sport Division Enrollment

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-04.1` *(Original ID Preserved · `CHG-009`)* |
| **Requirement Name** | Team Management & Multi-Sport Division Enrollment |
| **Description** | **Original (`FR!E12`):** จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N · **Baseline Reconciliation:** Approved (`DEC-BIZ-001`, `DEC-BIZ-016`): สูงสุด `32` ทีมต่อรุ่น (ค่าเริ่มต้น `4–6` ทีม); Phase 2 รองรับ Multi-Entry ต่อทีมสำหรับกีฬาบุคคล |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Backend/Frontend`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข้อมูลทีมและส่งทีมลงแข่งในรุ่นกีฬา |
| **Main Flow** | 1) กรอกชื่อทีม, ชื่อย่อ, `color_hex`, โลโก้ 2) ตรวจชื่อทีมไม่ซ้ำในงานและรูปแบบ Hex 3) บันทึก `teams` 4) สร้างความสัมพันธ์ M:N ใน `entries` |
| **Alternative Flow** | ส่งทีมเดิมลงหลายชนิดกีฬา/หลายรุ่นพร้อมกัน |
| **Exception Flow** | ชื่อทีมซ้ำ → `409`; ทีมเดียวส่งซ้ำในรุ่นเดียวกัน → ตรวจตามกฎ `DEC-BIZ-001` |
| **Postconditions** | ข้อมูลทีมและรายการลงแข่งพร้อมสำหรับลงทะเบียนนักกีฬาและจัดตาราง |
| **Related Entities / Rules / RBAC** | PERM-TEAM-01, teams, entries, T17 |
| **Approved Decisions** | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` |
| **Acceptance Criteria** | **`AC-FR-09`:** Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-04.2: Athlete Registration, Quota & Duplicate Validation

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-04.2` *(Original ID Preserved · `CHG-010`)* |
| **Requirement Name** | Athlete Registration, Quota & Duplicate Validation |
| **Description** | **Original (`FR!E13`):** Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น · **Baseline Reconciliation:** Approved (`DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014`): กำหนดวันปิดรับใน `events`; ห้ามซ้ำข้ามทีมในงานเดียวกัน; `UNIQUE(event_id, team_id, student_code)`; บังคับ PDPA Consent |
| **Actor** | Team Manager |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Team Manager ผ่าน Layer 1–4 (`checkTeamScope`) และอยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) |
| **Trigger** | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย และรหัสนักศึกษาเข้าทีมและรุ่น |
| **Main Flow** | 1) กรอกข้อมูลนักกีฬา + อัปโหลดรูป + บันทึก PDPA Consent (`DEC-BIZ-014`) 2) ผูกนักกีฬาเข้า `entry_athletes` (PROPOSED) 3) ระบบตรวจโควตา `max_athletes_per_team`, Eligibility และกันซ้ำข้ามทีม 4) บันทึก `athletes` (`is_verified=false` รออนุมัติ) |
| **Alternative Flow** | แก้ไขรายชื่อนักกีฬาทีมตนเองก่อนเวลาปิดรับสมัคร |
| **Exception Flow** | เกินโควตา/รหัสซ้ำข้ามทีม/เลยเวลาปิดรับ → `409/422/403`; แก้ข้อมูลทีมอื่น → `403` |
| **Postconditions** | รายชื่อนักกีฬาถูกบันทึกพร้อมเข้าสู่ขั้นตอนตรวจสอบอนุมัติ (`FR-14.1`) |
| **Related Entities / Rules / RBAC** | NFR-03, NFR-10, PERM-ATH-01, BR-005, athletes, entry_athletes(PROPOSED), T02 |
| **Approved Decisions** | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` |
| **Acceptance Criteria** | **`AC-FR-10`:** Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-04.3: Digital Athlete E-ID & QR Code Issuance

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-04.3` *(Original ID Preserved · `CHG-011`)* |
| **Requirement Name** | Digital Athlete E-ID & QR Code Issuance |
| **Description** | **Original (`FR!E14`):** ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม · **Baseline Reconciliation:** Approved (`DEC-SEC-005`): `e_id_qr_token` ใช้ **Signed JWT**; แสดงรูปถ่ายนักกีฬาเมื่อสแกนเพื่อกันแคปหน้าจอ (`RISK-18`) |
| **Actor** | Event Admin (PROPOSED — DEC-BIZ-012) |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | นักกีฬาอยู่ในระบบและผ่านเงื่อนไขออกบัตร (`is_verified=true` รอ `DEC-BIZ-012`) |
| **Trigger** | Event Admin (หรือระบบหลังอนุมัติ) สั่งออกหรือออกใหม่บัตร Digital Athlete E-ID |
| **Main Flow** | 1) สร้าง `e_id_qr_token` แบบ CSPRNG ≥128-bit ไม่ซ้ำ 2) แสดงบัตรออนไลน์พร้อมรูป ชื่อ สังกัด และ QR Code 3) รองรับการเพิกถอนและสร้าง Token ใหม่เมื่อบัตรรั่วไหล |
| **Alternative Flow** | ดาวน์โหลด/พิมพ์บัตร E-ID สำหรับใช้งานหน้าสนาม |
| **Exception Flow** | นักกีฬายังไม่ผ่านอนุมัติ → ปฏิเสธการออกบัตร (`409`) |
| **Postconditions** | นักกีฬามีบัตร E-ID QR ประจำตัวพร้อมใช้เช็กอินหน้าสนาม |
| **Related Entities / Rules / RBAC** | PERM-EID-01, athletes, T02 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-SEC-005` |
| **Acceptance Criteria** | **`AC-FR-11`:** Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` — รอยืนยัน) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.5 สนาม แผนที่ และตารางแข่ง *(Original Module)*

### FR-05.1: Venue Management, Interactive Venue Map & Venue QR

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-05.1` *(Original ID Preserved · `CHG-012`)* |
| **Requirement Name** | Venue Management, Interactive Venue Map & Venue QR |
| **Description** | **Original (`FR!E15`):** จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม · **Baseline Reconciliation:** Approved (`DEC-BIZ-013`, `DEC-SEC-005`): เปิดใช้ Venue QR ด้วย `qr_code_token` แบบ **256-bit Random Base64URL** |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข้อมูลสนามแข่งและสร้าง Venue QR |
| **Main Flow** | 1) กรอกชื่อสนาม, หมายเหตุ, `map_lat`/`map_lng` (หรืออัปโหลดภาพแผนที่) 2) ตรวจช่วงพิกัด Lat(-90..90)/Lng(-180..180) 3) สร้าง `qr_code_token` ไม่ซ้ำ 4) บันทึก `venues` |
| **Alternative Flow** | ใช้งานภาพแผนที่สถาบันแทนพิกัด GPS สำหรับอาคารในร่ม |
| **Exception Flow** | พิกัดนอกช่วงหรือ Token ซ้ำ → `422/409` |
| **Postconditions** | สนามและแผนที่พร้อมใช้งานในตารางแข่งและหน้าสาธารณะ |
| **Related Entities / Rules / RBAC** | PERM-SCH-01, venues, T18 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **Acceptance Criteria** | **`AC-FR-12`:** Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-05.2: Match Scheduling, 5-Status Lifecycle & Conflict Detection

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-05.2` *(Original ID Preserved · `CHG-013`)* |
| **Requirement Name** | Match Scheduling, 5-Status Lifecycle & Conflict Detection |
| **Description** | **Original (`FR!E16`):** สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection) · **Baseline Reconciliation:** Approved (`DEC-BIZ-006`): 5 สถานะแมตช์ **`scheduled \| live \| finished \| postponed \| cancelled`**; ใช้ `duration_minutes` เตือนตารางชน |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Backend/Frontend`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 และมี `divisions`, `entries`, `venues` พร้อมแล้ว |
| **Trigger** | Event Admin สร้างหรือแก้ไขตารางการแข่งขัน |
| **Main Flow** | 1) เลือกรุ่น คู่แข่ง สนาม `start_at` และ `duration_minutes` (หรือคำนวณจาก duration) และสถานะ (5 สถานะตาม `DEC-BIZ-006`) 2) ระบบตรวจช่วงเวลาทับซ้อนของสนามและทีม 3) แจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ 4) บันทึก `matches` และ `match_entries` |
| **Alternative Flow** | Event Admin กด Override คำเตือนชนเวลาพร้อมบันทึก Audit Log (หากเลือก Soft Warning ใน `DEC-BIZ-006`) |
| **Exception Flow** | สนามหรือทีมเวลาชนกัน → แจ้งรายการคู่ชน; `venue_id` อยู่ต่างงาน → `403` |
| **Postconditions** | ตารางแข่งถูกบันทึกพร้อมสถานะที่ถูกต้องและตรวจสอบการชนเวลาแล้ว |
| **Related Entities / Rules / RBAC** | PERM-SCH-01, BR-006, matches, venues, T03a |
| **Approved Decisions** | `DEC-BIZ-006`, `DEC-BIZ-012` |
| **Acceptance Criteria** | **`AC-FR-13`:** Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `duration_minutes` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Schedule Overlap Positive/Negative + Status Transition Test (T03a) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-05.3: Automated Tournament Scheduler (Knockout & Round Robin)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-05.3` *(Original ID Preserved · `CHG-014`)* |
| **Requirement Name** | Automated Tournament Scheduler (Knockout & Round Robin) |
| **Description** | **Original (`FR!E17`):** Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม · **Baseline Reconciliation:** Approved (`DEC-BIZ-004`, `DEC-BIZ-015`): Phase 3 Auto-Scheduler; Bye วางให้ Seed ต้น |
| **Actor** | Event Admin / System |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Backend`) |
| **Preconditions** | Event Admin ผ่าน Layer 1–3, มี `entries` และสนามพร้อมกำหนด Constraints |
| **Trigger** | Event Admin สั่ง Auto-Schedule สำหรับ 1 `division` |
| **Main Flow** | 1) ระบุช่วงเวลาสนาม, ระยะเวลาแมตช์, เวลาพักทีม และวิธีวาง Seed/Bye (`DEC-BIZ-004/006`) 2) ระบบสร้างสาย Knockout (วาง Bye อัตโนมัติ) หรือ Round Robin/Group Stage 3) ตรวจไม่มีเวลาชน 4) แสดง Preview ให้ยืนยันแล้วบันทึกใน Transaction เดียว |
| **Alternative Flow** | ปรับแต่งเวลาบางคู่ด้วยมือหลัง Auto-Schedule (`FR-05.2`) |
| **Exception Flow** | ช่วงเวลา/สนามไม่เพียงพอต่อจำนวนแมตช์ → คืนรายการคู่ที่จัดไม่ได้ (`422`) และไม่บันทึกบางส่วน |
| **Postconditions** | ได้ตารางแข่งครบทั้งรุ่นโดยไม่มีการชนเวลา/สนาม |
| **Related Entities / Rules / RBAC** | PERM-SCH-01, BR-004, matches, entries, venues, T03b |
| **Approved Decisions** | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-14`:** Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-05.4: Public Match Schedule Search & Mobile Filtering

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-05.4` *(Original ID Preserved · `CHG-015`)* |
| **Requirement Name** | Public Match Schedule Search & Mobile Filtering |
| **Description** | **Original (`FR!E18`):** ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ · **Baseline Reconciliation:** Approved per `VERSPORT-BASELINE-V1.0.0` |
| **Actor** | Public / Fan |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | งานเปิดสาธารณะ (`is_public=true`) |
| **Trigger** | ผู้ชมเปิดหน้าตารางแข่งและเลือกตัวกรองบนมือถือ |
| **Main Flow** | 1) เลือกตัวกรองอย่างน้อย 1 อย่าง (กีฬา, ทีม, วันที่, สนาม, สถานะ) 2) ระบบ Query เฉพาะ `event_id` ของ `/e/:slug` 3) แสดงรายการแมตช์แบบ Mobile-first พร้อมสถานะที่มีข้อความและไอคอนคู่สี (`NFR-05`) |
| **Alternative Flow** | ค้นหาหลายเงื่อนไขร่วมกันหรือเคลียร์ตัวกรองทั้งหมด |
| **Exception Flow** | ไม่พบแมตช์ตามเงื่อนไข → แสดง Empty State ชัดเจน |
| **Postconditions** | ผู้ชมค้นหาตารางแข่งที่ต้องการได้ภายในเกณฑ์เวลาของ `NFR-02` |
| **Related Entities / Rules / RBAC** | NFR-01, NFR-02, PERM-PUB-01, matches, sports, teams, venues, T19 |
| **Approved Decisions** | `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-15`:** Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Mobile Filter Combination & Query Performance Test (T19) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.6 เช็กอินสนามและ Scorekeeper PWA *(Original Module)*

### FR-06.1: Field QR Check-in for Match Roster

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-06.1` *(Original ID Preserved · `CHG-016`)* |
| **Requirement Name** | Field QR Check-in for Match Roster |
| **Description** | **Original (`FR!E19`):** Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์ · **Baseline Reconciliation:** Approved (`DEC-BIZ-005`, `RISK-18`): สแกน Signed JWT E-ID แสดงรูปถ่ายตรวจเทียบใบหน้าจริง + ตรวจโควตาและสิทธิ์ใน `entry_athletes` |
| **Actor** | Scorekeeper |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์อยู่ในช่วงเปิดเช็กอิน |
| **Trigger** | Scorekeeper ใช้กล้องมือถือสแกน QR บนบัตร E-ID ของนักกีฬาหน้าสนาม |
| **Main Flow** | 1) อ่าน `e_id_qr_token` 2) Server ตรวจว่านักกีฬาอยู่ `event_id` เดียวกัน, `is_verified=true`, อยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ และยังไม่เคยเช็กอินแมตช์นี้ 3) แสดงรูปถ่ายนักกีฬาขนาดใหญ่ให้กรรมการเทียบตัวจริง 4) ยืนยันบันทึก `match_rosters` |
| **Alternative Flow** | ค้นหาด้วยรหัสนักกีฬาแบบ Manual เมื่อกล้องมีปัญหา (บันทึก `checked_in_by` เหมือนกัน) |
| **Exception Flow** | Token ไม่ถูกต้อง/ยังไม่ Verify/อยู่ทีมอื่น/เช็กอินซ้ำ → แจ้งเตือนสี+ข้อความชัดเจนและปฏิเสธ (`403/409/422`) |
| **Postconditions** | บันทึกการลงสนามจริงของนักกีฬาใน `match_rosters` สำเร็จ |
| **Related Entities / Rules / RBAC** | NFR-01, PERM-MAT-01, match_rosters, athletes, entry_athletes(PROPOSED), T04 |
| **Approved Decisions** | `DEC-BIZ-004`, `DEC-BIZ-005` |
| **Acceptance Criteria** | **`AC-FR-16`:** Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-06.2: Mobile Scorekeeper Score Entry (Multi-Score Types)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-06.2` *(Original ID Preserved · `CHG-017`)* |
| **Requirement Name** | Mobile Scorekeeper Score Entry (Multi-Score Types) |
| **Description** | **Original (`FR!E20`):** Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports · **Baseline Reconciliation:** Approved (`DEC-BIZ-002`, `DEC-BIZ-007`, `NFR-01`): 3 ขั้นตอน (เลือกแมตช์→กด +/-→บันทึก), Task Success `>= 95%`, รองรับ `points`/`sets`/`time`/`esports`, ส่งผลเป็น `submitted` |
| **Actor** | Scorekeeper |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์ไม่ถูกล็อก (`RULE-03`) |
| **Trigger** | Scorekeeper เปิดหน้าบันทึกคะแนนแมตช์ในกีฬาที่รับผิดชอบและกดปุ่ม +/- หรือกรอกสกอร์ |
| **Main Flow** | 1) แสดงรายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย 2) บันทึกคะแนนตาม `score_type` ด้วยปุ่มใหญ่ `>= 44px` ใน `<= 3 ขั้นตอน` (`NFR-01`) 3) ตรวจสอบคะแนนตามกติกาประเภทกีฬา (`DEC-BIZ-002`) 4) อัปเดต `matches`/`match_entries` พร้อม `version` |
| **Alternative Flow** | อัปเดตสกอร์สดระหว่างแข่ง (`live_provisional`) ก่อนกดส่งผลจบแมตช์ (`submitted`) |
| **Exception Flow** | แมตช์ถูกล็อกแล้ว → `403` (ต้องให้ Event Admin ปลดล็อก); คะแนนผิดกติกา → `422`; `version` ชนกัน → `409 Conflict` |
| **Postconditions** | คะแนนถูกบันทึกและพร้อม Broadcast ไปยัง Live Scoreboard |
| **Related Entities / Rules / RBAC** | NFR-01, PERM-MAT-02, RULE-03, BR-002, matches, match_entries, T04, T20 |
| **Approved Decisions** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` |
| **Acceptance Criteria** | **`AC-FR-17`:** Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-06.3: Offline-First PWA Score Queue & Idempotent Sync

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-06.3` *(Original ID Preserved · `CHG-018`)* |
| **Requirement Name** | Offline-First PWA Score Queue & Idempotent Sync |
| **Description** | **Original (`FR!E21`):** Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต · **Baseline Reconciliation:** Approved (`DEC-TECH-003`, `NFR-04`): IndexedDB Queue (TTL `24h`, Max Retry `5` Exponential Backoff) + `version` Optimistic Lock + `client_request_id`; Server-wins default พร้อมแจ้ง Conflict |
| **Actor** | Scorekeeper / System |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | PWA Service Worker และ IndexedDB พร้อมทำงานบนอุปกรณ์ Scorekeeper |
| **Trigger** | อินเทอร์เน็ตหน้าสนามหลุดระหว่าง Scorekeeper บันทึกหรือส่งคะแนน |
| **Main Flow** | 1) PWA เก็บ Payload ลง IndexedDB Queue พร้อม `client_request_id` (UUID) และ `version` 2) แสดงสถานะ 'รอซิงค์' 3) เมื่อเชื่อมต่อเน็ตอีกครั้ง ซิงค์ขึ้น Server ตามลำดับ FIFO 4) Server ตรวจ `idempotency_keys` (`RULE-04`) และ `version` |
| **Alternative Flow** | กดปุ่ม 'ซิงค์ทันที' ด้วยมือเมื่อสัญญาณกลับมา |
| **Exception Flow** | Access Token หมดอายุ (`401`) → คงคิวใน IndexedDB และให้ Re-login แล้วซิงค์ต่อ; Server มีผลใหม่กว่า (`409`) → แจ้ง Conflict ตาม `DEC-TECH-003` |
| **Postconditions** | ไม่มีข้อมูลคะแนนสูญหายหรือบันทึกซ้ำซ้อนหลังกลับมาออนไลน์ |
| **Related Entities / Rules / RBAC** | NFR-04, PERM-MAT-02, RULE-04, matches, match_entries, idempotency_keys(PROPOSED), T10 |
| **Approved Decisions** | `DEC-BIZ-019`, `DEC-TECH-003` |
| **Acceptance Criteria** | **`AC-FR-18`:** Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.7 Real-Time Live & OBS Overlay *(Original Module)*

### FR-07.1: Real-Time Live Scoreboard for Spectators

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-07.1` *(Original ID Preserved · `CHG-019`)* |
| **Requirement Name** | Real-Time Live Scoreboard for Spectators |
| **Description** | **Original (`FR!E22`):** Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh · **Baseline Reconciliation:** Approved (`DEC-BIZ-007`, `DEC-TECH-002`, `DEC-BIZ-019`): WebSocket + Redis Pub/Sub + REST Polling Fallback (`<= 1s`); แสดงป้าย 'ผลไม่เป็นทางการ' ก่อน `official`; แยกจาก `B-F09` ชัดเจน |
| **Actor** | Public / System |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | งานเปิดสาธารณะและมีระบบ Real-Time (`WebSocket` หรือ `SSE` ตาม `DEC-TECH-002`) + Redis Pub/Sub |
| **Trigger** | Server Commit การอัปเดตคะแนนของแมตช์สำเร็จ |
| **Main Flow** | 1) Backend Publish Event ผ่าน Redis Pub/Sub เฉพาะ Channel ของ `event_id`/`match_id` 2) Push ข้อมูลไปยังผู้ชมที่เชื่อมต่อ 3) หน้าจอมือถืออัปเดตคะแนนทันที `<= 1 วินาที` (`NFR-02`) โดยไม่ Refresh พร้อมป้าย Provisional/Official (`DEC-BIZ-007`) |
| **Alternative Flow** | Client เน็ตหลุดชั่วคราว → Reconnect อัตโนมัติและดึง Full State Resync |
| **Exception Flow** | ช่อง Real-Time ขัดข้อง → Fallback เป็น Polling ชั่วคราวและแสดงสถานะการเชื่อมต่อ |
| **Postconditions** | ผู้ชมเห็นสกอร์ล่าสุดสอดคล้องกับฐานข้อมูลภายใน `<= 1 วินาที` |
| **Related Entities / Rules / RBAC** | NFR-02, NFR-06, PERM-PUB-01, matches, match_entries, T04 |
| **Approved Decisions** | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` |
| **Acceptance Criteria** | **`AC-FR-19`:** Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | End-to-End Real-Time Latency & Reconnect Test (T04) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-07.2: OBS Live Broadcast Transparent Overlay URL

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-07.2` *(Original ID Preserved · `CHG-020`)* |
| **Requirement Name** | OBS Live Broadcast Transparent Overlay URL |
| **Description** | **Original (`FR!E23`):** สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ) · **Baseline Reconciliation:** Approved (`DEC-BIZ-012`, `DEC-SEC-005`, `DEC-BIZ-007`): OBS Crew ใช้ Read-Only 256-bit Base64URL `obs_overlay_token` ที่ Event Admin รีเซ็ตได้; แสดงป้ายผลไม่เป็นทางการก่อน `official` |
| **Actor** | Event Admin / OBS Crew (DEC-BIZ-012) |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | แมตช์มี `obs_overlay_token` ที่ยังไม่ถูกเพิกถอน |
| **Trigger** | ทีมไลฟ์สดโหลด URL `/obs/overlay/:token` ใน OBS Browser Source |
| **Main Flow** | 1) ตรวจ `obs_overlay_token` (CSPRNG ≥128-bit) 2) เรนเดอร์พื้นหลังโปร่งใสพร้อมชื่อทีม โลโก้ สี เวลา และสกอร์ 3) รับอัปเดตสดผ่าน Real-Time Channel เดียวกับ `FR-07.1` |
| **Alternative Flow** | Event Admin สั่ง Rotate/Revoke `obs_overlay_token` เมื่อลิงก์รั่วไหล |
| **Exception Flow** | Token ไม่ถูกต้องหรือถูกเพิกถอน → `404/403` (ไม่แสดงข้อมูลแมตช์) |
| **Postconditions** | OBS Overlay แสดงผลโปร่งใสและอัปเดตคะแนนสด `<= 1 วินาที` |
| **Related Entities / Rules / RBAC** | NFR-02, PERM-OBS-01, matches, teams, T04 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` |
| **Acceptance Criteria** | **`AC-FR-20`:** Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | OBS Browser Source Render, Latency & Token Rotation Test (T04) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.8 Bracket อันดับ เหรียญ และ E-Cert *(Original Module)*

### FR-08.1: Tournament Bracket Display, Auto-Advance & Lock/Unlock

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-08.1` *(Original ID Preserved · `CHG-021`)* |
| **Requirement Name** | Tournament Bracket Display, Auto-Advance & Lock/Unlock |
| **Description** | **Original (`FR!E24`):** แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้) · **Baseline Reconciliation:** Approved (`DEC-BIZ-007`, `DEC-BIZ-009 Option A`): Auto-Advance เมื่อ `verified`/`official`; ปลดล็อกแก้ผู้ชนะทำ **Controlled Cascade Reset + Revoke E-Cert** ใน ACID Transaction เดียวพร้อม Double Confirmation + Impact Preview + `audit_logs.reason` |
| **Actor** | System / Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | รุ่นแข่งเป็น `knockout` หรือช่วง Knockout ของ `group_knockout` และมี `next_match_id` เชื่อมสายแล้ว |
| **Trigger** | แมตช์จบและเข้าเงื่อนไข Trigger เลื่อนสาย (`DEC-BIZ-007`) หรือ Event Admin สั่งปลดล็อก (`RULE-03`) |
| **Main Flow** | 1) แสดงแผนผังสายการแข่งขัน (Bracket) 2) เมื่อแมตช์ผ่าน Trigger ใน ACID Transaction ระบบนำผู้ชนะใส่ `next_match_id`/`next_slot` (และผู้แพ้ใส่ `loser_next_match_id` หาก `third_place_rule='single'`) 3) ล็อกไม่ให้ Scorekeeper แก้เมื่อแมตช์ถัดไปเริ่ม/จบ 4) Event Admin ปลดล็อกพร้อมระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) |
| **Alternative Flow** | แมตช์ที่เป็น `is_bye=true` เลื่อนทีมที่มีอยู่เข้ารอบถัดไปทันที |
| **Exception Flow** | คะแนนเสมอใน Knockout → ปฏิเสธจนกว่าจะกรอกผลชี้ขาด (`DEC-BIZ-004`); Scorekeeper พยายามแก้แมตช์ล็อก → `403` |
| **Postconditions** | สายการแข่งขันและประวัติการปลดล็อกถูกต้องสอดคล้องใน ACID Transaction |
| **Related Entities / Rules / RBAC** | NFR-04, PERM-MAT-03, RULE-03, BR-007, matches, audit_logs, T05a, T07 |
| **Approved Decisions** | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-21`:** Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-08.2: Round Robin / Group Stage Standings & Tie-Breaker Calculation

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-08.2` *(Original ID Preserved · `CHG-022`)* |
| **Requirement Name** | Round Robin / Group Stage Standings & Tie-Breaker Calculation |
| **Description** | **Original (`FR!E25`):** คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต) · **Baseline Reconciliation:** Approved (`DEC-BIZ-003`): Phase 3 Auto-Standings; ชนะ `3` / เสมอ `1` / แพ้ `0` (ตั้งค่าใน JSONB); Tie-Breaker: `คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก` |
| **Actor** | System |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Backend`) |
| **Preconditions** | รุ่นแข่งเป็น `round_robin` หรือรอบแบ่งกลุ่มของ `group_knockout` |
| **Trigger** | ผู้ชมเปิดตารางคะแนน หรือมีผลแมตช์ในกลุ่มได้รับการยืนยัน |
| **Main Flow** | 1) คำนวณตารางคะแนนสด/แคชจาก `match_entries` ตาม `RULE-02` 2) ใช้ตารางแต้มและลำดับ Tie-breaker ที่ตั้งค่าใน `divisions.scoring_config` / `tie_breaker_rules` (`DEC-BIZ-003`) 3) แสดงคะแนน ผลต่าง และอันดับกลุ่ม |
| **Alternative Flow** | Invalidate Redis Cache อัตโนมัติเมื่อมีการแก้ผลหรือปลดล็อกย้อนหลัง |
| **Exception Flow** | เสมอกันทุกเกณฑ์ → แสดงสถานะรอตัดสินตาม Final Tie-breaker ที่อนุมัติ (`DEC-BIZ-003`) |
| **Postconditions** | ตารางคะแนนตรงกับ `match_entries` 100% |
| **Related Entities / Rules / RBAC** | RULE-02, BR-003, match_entries, divisions, entries, T21 |
| **Approved Decisions** | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-22`:** Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-08.3: Placement Recording (Shared 3rd) & Medal Tally Aggregation

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-08.3` *(Original ID Preserved · `CHG-023`)* |
| **Requirement Name** | Placement Recording (Shared 3rd) & Medal Tally Aggregation |
| **Description** | **Original (`FR!E26`):** บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ · **Baseline Reconciliation:** Approved (`DEC-BIZ-004`, `RULE-02`): คำนวณสดจาก `placements`; เรียงตารางเหรียญแบบ **Olympic (ทอง→เงิน→ทองแดง)**; รองรับอันดับ 3 ร่วม (`shared`) |
| **Actor** | Event Admin / System |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | รุ่นแข่งขันสิ้นสุดและผลเป็นทางการ (`official`) |
| **Trigger** | Event Admin บันทึก/ยืนยันอันดับ 1–3 หรือผู้ชมเปิดตารางสรุปเหรียญรวม |
| **Main Flow** | 1) บันทึก `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) 2) ตรวจความสอดคล้อง `rank`↔`medal_type` 3) คำนวณตารางสรุปเหรียญรวมสด/แคชจาก `placements` โดยไม่เก็บยอดใน `teams` (`RULE-02`) เรียงตาม Medal Ordering Rule (`DEC-BIZ-004`) |
| **Alternative Flow** | คำนวณคะแนนถ้วยรวมจาก `SUM(placements.points)` หากงานเปิดใช้งาน |
| **Exception Flow** | บันทึกทีมเดิมซ้ำในรุ่นเดียวกัน → `409` (`UNIQUE(division_id, entry_id)`) |
| **Postconditions** | อันดับรางวัลและตารางสรุปเหรียญรวมอัปเดตถูกต้องสอดคล้องทุกกีฬา |
| **Related Entities / Rules / RBAC** | NFR-04, PERM-PLC-01, RULE-02, BR-004, placements, teams, T05a |
| **Approved Decisions** | `DEC-BIZ-004`, `DEC-BIZ-012` |
| **Acceptance Criteria** | **`AC-FR-23`:** Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-08.4: Verified Online E-Certificate PDF & QR Verification

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-08.4` *(Original ID Preserved · `CHG-024`)* |
| **Requirement Name** | Verified Online E-Certificate PDF & QR Verification |
| **Description** | **Original (`FR!E27`):** สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ · **Baseline Reconciliation:** Approved (`DEC-BIZ-014`, `DEC-SEC-005`): `verify_code` แบบ **12-char Random**; หน้าตรวจ E-Cert แสดงเฉพาะ Whitelist (`ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`) ห้ามแสดงรหัสนักศึกษาเต็ม |
| **Actor** | Event Admin / Team Manager / Public (DEC) |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Backend/Frontend`) |
| **Preconditions** | มี `placements` ที่ได้รับการรับรอง (`official`) และมีรายชื่อนักกีฬาใน `entry_athletes` |
| **Trigger** | Event Admin สั่งออกเกียรติบัตรออนไลน์ หรือ Team Manager/ผู้มีสิทธิ์ดาวน์โหลด |
| **Main Flow** | 1) สร้างระเบียน `certificates` พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำด้วย Partial Unique) 2) สร้างไฟล์ PDF (PDFKit/Puppeteer) พร้อม QR Code ชี้ไปยังหน้าตรวจสอบ (`FR-15.4`) และเก็บใน Object Storage 3) อนุญาตดาวน์โหลดตามสิทธิ์ `PERM-CRT-01/02` (`DEC-BIZ-014`) |
| **Alternative Flow** | เพิกถอน (`status='revoked'`) และออกใหม่เมื่อผลแข่งถูกเปลี่ยนจาก Cascade (`DEC-BIZ-009`) |
| **Exception Flow** | ยังไม่มีรายชื่อนักกีฬาใน `entry_athletes` หรือผลยังไม่ `official` → ปฏิเสธ (`409`) |
| **Postconditions** | ออก E-Certificate PDF พร้อม QR ตรวจสอบได้ครบถ้วนและเพิกถอนได้เมื่อผลเปลี่ยน |
| **Related Entities / Rules / RBAC** | PERM-PLC-01, PERM-CRT-01, PERM-CRT-02, certificates, placements, entry_athletes(PROPOSED), T05b |
| **Approved Decisions** | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **Acceptance Criteria** | **`AC-FR-24`:** Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.9 Fan Mode, PR Card และผู้พัฒนา *(Original Module)*

### FR-09.1: Zero-Login Fan Mode (Favorite Team Pinning)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-09.1` *(Original ID Preserved · `CHG-025`)* |
| **Requirement Name** | Zero-Login Fan Mode (Favorite Team Pinning) |
| **Description** | **Original (`FR!E28`):** Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก · **Baseline Reconciliation:** Approved per `VERSPORT-BASELINE-V1.0.0` |
| **Actor** | Public / Fan |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | เบราว์เซอร์ผู้ชมรองรับ `localStorage` และงานเปิดสาธารณะ |
| **Trigger** | ผู้ชมกดปุ่ม 'ติดตามทีมโปรด' บนหน้าเว็บ `/e/:slug` |
| **Main Flow** | 1) บันทึก `team_id` โปรดลง `localStorage` ผูกกับ `slug` งาน 2) เมื่อเปิดหน้าแรก ระบบปักหมุดส่วน 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามของทีมนั้นโดยไม่ต้องล็อกอิน |
| **Alternative Flow** | กดยกเลิกติดตามหรือเปลี่ยนทีมโปรดได้ตลอดเวลา *(การเชื่อม Push รอ `DEC-BIZ-013`)* |
| **Exception Flow** | `localStorage` ถูกปิดใช้งาน → แสดงคำแนะนำและยังคงใช้งานหน้าเว็บปกติได้ |
| **Postconditions** | ผู้ชมติดตามแมตช์ถัดไปของทีมโปรดได้ทันทีแบบ Zero-Login |
| **Related Entities / Rules / RBAC** | NFR-01, PERM-PUB-01, T22 |
| **Approved Decisions** | `DEC-BIZ-013`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-25`:** Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การเชื่อมกับ Push Notification รอ `DEC-BIZ-013`)* *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-09.2: Match Result & Medal Tally Social Card Generator (PNG)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-09.2` *(Original ID Preserved · `CHG-026`)* |
| **Requirement Name** | Match Result & Medal Tally Social Card Generator (PNG) |
| **Description** | **Original (`FR!E29`):** Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที · **Baseline Reconciliation:** Approved (`DEC-BIZ-012`): ฝ่าย PR และผู้บริหารใช้หน้าสาธารณะและดาวน์โหลด Social Card PNG ได้ |
| **Actor** | Event Admin / Public (DEC-BIZ-012) |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | ผู้ใช้งานมีสิทธิ์ตาม Role ที่อนุมัติ (`DEC-BIZ-012`) และ Object Storage ตั้งค่า CORS ถูกต้อง |
| **Trigger** | ผู้ใช้เลือกแมตช์ที่จบแล้วหรือตารางเหรียญแล้วกดสร้าง Social Card |
| **Main Flow** | 1) โหลดชื่อทีม โลโก้ สีทีม และคะแนน/เหรียญ 2) เรนเดอร์ด้วย HTML5 Canvas (`html2canvas`) ตามธีมงาน 3) ดาวน์โหลดเป็นไฟล์ PNG สำหรับแชร์ Facebook/LINE |
| **Alternative Flow** | เลือก Template แนวตั้ง (Story) หรือสี่เหลี่ยมจัตุรัส (Post) หากกำหนดใน UI |
| **Exception Flow** | รูปโลโก้ติดปัญหา CORS → แสดง Fallback Badge สีทีม+ชื่อย่อแทนไม่ให้ Export ค้าง |
| **Postconditions** | ได้ไฟล์ภาพ PNG ครบถ้วนพร้อมใช้งานประชาสัมพันธ์ |
| **Related Entities / Rules / RBAC** | PERM-PUB-01 or PERM-CMS-01 (DEC), matches, placements, T23 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013` |
| **Acceptance Criteria** | **`AC-FR-26`:** Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-09.3: Event/Match Share Links, QR & Developer Information Page

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-09.3` *(Original ID Preserved · `CHG-027`)* |
| **Requirement Name** | Event/Match Share Links, QR & Developer Information Page |
| **Description** | **Original (`FR!E30`):** ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ) · **Baseline Reconciliation:** Approved (`DEC-BIZ-013`): เปิดใช้ลิงก์/QR แชร์งานและหน้าเกี่ยวกับผู้พัฒนา (ระบุทีมพัฒนา 2 ท่าน) |
| **Actor** | Public / Fan |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Frontend`) |
| **Preconditions** | งานเปิดสาธารณะ |
| **Trigger** | ผู้ชมกดปุ่มแชร์ลิงก์/QR ของงานหรือแมตช์ หรือเปิดหน้าเกี่ยวกับผู้พัฒนา |
| **Main Flow** | 1) สร้าง Deep Link URL และ QR Code ของงาน/แมตช์ปัจจุบันให้คัดลอกหรือดาวน์โหลด 2) หน้าเกี่ยวกับผู้พัฒนาแสดงข้อมูล Static (ชื่อ บทบาท หน้าที่) *[ความจำเป็นของ Sub-FR `FR-09.3b` รอ `DEC-BIZ-013`]* |
| **Alternative Flow** | ใช้ Web Share API บนมือถือเมื่อเบราว์เซอร์รองรับ |
| **Exception Flow** | เบราว์เซอร์ไม่รองรับ Clipboard API → แสดงกล่องข้อความ URL ให้คัดลอกเอง |
| **Postconditions** | ผู้ชมแชร์ลิงก์/QR ได้ถูกต้องแม่นยำ |
| **Related Entities / Rules / RBAC** | PERM-PUB-01, events, matches, T24 |
| **Approved Decisions** | `DEC-BIZ-013` |
| **Acceptance Criteria** | **`AC-FR-27`:** Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Share Link/QR Validity + Static Page Render Test (T24) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.10 ระบบแจ้งเตือนหลายช่องทาง *(Original Module)*

### FR-10.1: Multi-Channel Event Notifications (Web Push & LINE Messaging API)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-10.1` *(Original ID Preserved · `CHG-028`)* |
| **Requirement Name** | Multi-Channel Event Notifications (Web Push & LINE Messaging API) |
| **Description** | **Original (`FR!E31`):** แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API · **Baseline Reconciliation:** Approved (`DEC-TECH-004`, `DEC-BIZ-019`, `NFR-14`): Transactional Outbox ส่งผ่าน **Web Push (VAPID)** และ **LINE Messaging API** (ไม่ใช้ LINE Notify); Timeout `5s` + Retry `3`; แยกจาก `B-F09` ชัดเจน |
| **Actor** | System / Subscriber |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Backend`) |
| **Preconditions** | ผู้ใช้สมัครรับแจ้งเตือนใน `push_subscriptions` (Web Push keys หรือเป็นเพื่อน LINE OA แล้ว) |
| **Trigger** | ถึงเวลา 15 นาทีก่อน `matches.start_at`, มีการเลื่อนสนาม/เวลา หรือผลแมตช์ผ่านเกณฑ์แจ้งเตือน (`DEC-BIZ-007`) |
| **Main Flow** | 1) Scheduler/Event Worker สร้าง `dedup_key` ใน `notification_logs` กันส่งซ้ำ 2) ส่งผ่าน Web Push (RFC 8291) และ/หรือ LINE Messaging API *(ไม่ใช้ LINE Notify)* 3) บันทึกสถานะการส่งและจัดการ Retry |
| **Alternative Flow** | ผู้ใช้ยกเลิกการสมัครรับแจ้งเตือน (`is_active=false`) |
| **Exception Flow** | Endpoint หมดอายุ (`410 Gone`) → ปิด `is_active=false`; LINE โควตาเต็ม/Timeout → บันทึก Error และหยุด Retry ตามขีดจำกัด (`DEC-TECH-004`) |
| **Postconditions** | ผู้ติดตามได้รับแจ้งเตือนตรงเวลาโดยไม่เกิดการส่งซ้ำซ้อน |
| **Related Entities / Rules / RBAC** | NFR-14, push_subscriptions, notification_logs(PROPOSED), matches, T25 |
| **Approved Decisions** | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` |
| **Acceptance Criteria** | **`AC-FR-28`:** Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.11 Audit Log และข้อพิพาทผลแข่ง *(Original Module)*

### FR-11.1: Immutable Audit Logging & Historical Inspection

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-11.1` *(Original ID Preserved · `CHG-029`)* |
| **Requirement Name** | Immutable Audit Logging & Historical Inspection |
| **Description** | **Original (`FR!E32`):** บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง · **Baseline Reconciliation:** Approved (`DEC-SEC-002`, `DEC-BIZ-008`, `DEC-BIZ-009`): Append-Only `audit_logs` บันทึกทุกการแก้คะแนน/สิทธิ์/Admin Self-Verify/Break-Glass/Cascade `reason` |
| **Actor** | System / Event Admin / Super Admin |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Backend/Frontend`) |
| **Preconditions** | เกิด Mutating Action สำคัญ (คะแนน, ปลดล็อก, สิทธิ์, อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน) |
| **Trigger** | Backend ทำ Transaction ของ Action ที่ต้องตรวจสอบเสร็จสิ้น หรือ Admin เปิดหน้าดูประวัติ |
| **Main Flow** | 1) บันทึก `audit_logs` (ผู้ทำ, `event_id` หรือ NULL สำหรับ Platform, `action`, `target_table`, `target_id`, `old_value`/`new_value` JSONB, `reason`, `ip_address` INET, เวลา) แบบ Append-only 2) Event Admin ดูได้เฉพาะงานตน, Super Admin ดูได้ทั้งระบบ |
| **Alternative Flow** | กรองประวัติตามช่วงเวลา ตาราง ผู้ใช้งาน หรือ `target_id` (Phase 3 UI) |
| **Exception Flow** | พยายาม UPDATE/DELETE แถวใน `audit_logs` → DB Engine ปฏิเสธด้วยสิทธิ์ระดับตาราง |
| **Postconditions** | มีหลักฐานตรวจสอบย้อนหลังที่แก้ไขไม่ได้ครบทุกเหตุการณ์สำคัญ |
| **Related Entities / Rules / RBAC** | NFR-04, PERM-AUD-01, RULE-03, audit_logs, T07 |
| **Approved Decisions** | `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-29`:** Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Append-Only DB Privilege Check + Audit Coverage Test (T07) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-11.2: Match Result Dispute Submission by Team Manager

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-11.2` *(Original ID Preserved · `CHG-030`)* |
| **Requirement Name** | Match Result Dispute Submission by Team Manager |
| **Description** | **Original (`FR!E33`):** Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล · **Baseline Reconciliation:** Approved (`DEC-BIZ-011`): Team Manager ยื่น Dispute ภายใน **30 นาทีหลัง `verified`** (Guard `team_manager` + `checkTeamScope`); ระงับออก E-Cert จนกว่าจะตัดสิน |
| **Actor** | Team Manager |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Fullstack`) |
| **Preconditions** | Team Manager ผ่าน `PERM-DSP-01` (`checkTeamScope`), ทีมเป็นคู่แข่งในแมตช์ และอยู่ในช่วง Dispute Window (`DEC-BIZ-011`) |
| **Trigger** | Team Manager กดส่งคำร้องทักท้วงผลพร้อมเหตุผลและไฟล์หลักฐาน |
| **Main Flow** | 1) ตรวจสิทธิ์และช่วงเวลาทักท้วง 2) ตรวจ File Validation ของหลักฐาน 3) บันทึกลงตาราง `disputes` (`status='open'`) และ `dispute_attachments` 4) เปลี่ยน `matches.result_status='disputed'` และระงับ Auto-Advance/E-Cert ตาม `DEC-BIZ-011` |
| **Alternative Flow** | Team Manager ติดตามสถานะคำร้องของทีมตนเอง (`PERM-DSP-01`) |
| **Exception Flow** | ทีมไม่ได้แข่งแมตช์นี้ → `403`; พ้น Dispute Window หรือผล `official` แล้ว → `409`; ไฟล์หลักฐานไม่ผ่าน → `422` |
| **Postconditions** | คำร้องทักท้วงเข้าสู่คิวตรวจสอบของ Event Admin (`FR-15.3`) พร้อมหลักฐานครบ |
| **Related Entities / Rules / RBAC** | PERM-DSP-01, BR-008, disputes(PROPOSED), dispute_attachments(PROPOSED), T26 |
| **Approved Decisions** | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` |
| **Acceptance Criteria** | **`AC-FR-30`:** Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.12 Auth, Multi-Tenant RBAC & Export *(Original Module)*

### FR-12.1: JWT Authentication, Refresh Revocation & Multi-Tenant RBAC

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-12.1` *(Original ID Preserved · `CHG-031`)* |
| **Requirement Name** | JWT Authentication, Refresh Revocation & Multi-Tenant RBAC |
| **Description** | **Original (`FR!E34`):** เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน · **Baseline Reconciliation:** Approved (`DEC-TECH-001`, `DEC-SEC-001..006`): `Argon2id`, Access `15m` + Refresh `7d` Rotation (`HttpOnly; Secure; SameSite=Lax`), Rate Limit `5/15m` + Lockout `15m`, 4.5-Layer + RLS |
| **Actor** | All Authenticated Roles |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015` · Stack: `Backend/Frontend`) |
| **Preconditions** | บัญชีผู้ใช้มี `users.is_active = true` และรหัสผ่านตรงกับ `password_hash` |
| **Trigger** | ผู้ใช้ส่งคำขอ Login, Refresh Token หรือ Logout/Revoke |
| **Main Flow** | 1) ตรวจ Credential + Rate Limit/Lockout (`DEC-SEC-004`) 2) ออก JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) บันทึก Hash ใน `refresh_tokens` 3) ทุก API ผ่าน Middleware 4.5 ชั้นแยกสิทธิ์ข้ามงาน 4) เมื่อ Logout/Revoke ตั้งค่า `revoked_at` ทันที |
| **Alternative Flow** | Refresh Token Rotation ออก Token ใหม่และเพิกถอนตัวเก่า (`DEC-SEC-003`) |
| **Exception Flow** | รหัสผิดเกินเกณฑ์ → ล็อกชั่วคราว (`429/423`); บัญชีถูกระงับ (`is_active=false`) → `403`; Reuse Revoked Refresh Token → Revoke ทั้ง Family |
| **Postconditions** | ยืนยันตัวตนและแยกสิทธิ์ข้ามสถาบันได้ปลอดภัยพร้อมเพิกถอนสิทธิ์ทันที |
| **Related Entities / Rules / RBAC** | NFR-03, PERM-ACC-01, RULE-01, users, refresh_tokens, event_memberships, T06 |
| **Approved Decisions** | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` |
| **Acceptance Criteria** | **`AC-FR-31`:** Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-12.2: Official Competition Results & Medal Tally Export (PDF/Excel)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-12.2` *(Original ID Preserved · `CHG-032`)* |
| **Requirement Name** | Official Competition Results & Medal Tally Export (PDF/Excel) |
| **Description** | **Original (`FR!E35`):** Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน · **Baseline Reconciliation:** Approved (`DEC-BIZ-011`): Export รายงานทางการ PDF และ XLSX จากผลที่ผ่านการรับรอง |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015` · Stack: `Backend`) |
| **Preconditions** | Event Admin ผ่าน `PERM-PLC-01` ในงานตนเอง |
| **Trigger** | Event Admin สั่ง Export รายงานสรุปผลการแข่งขันและตารางเหรียญเป็น PDF หรือ Excel |
| **Main Flow** | 1) ตรวจสถานะการรับรองผล (แสดงป้าย Draft หากยังมีแมตช์ยังไม่ `official` ตาม `DEC-BIZ-011`) 2) ดึงข้อมูลจาก `placements`/`matches`/`match_entries` 3) สร้างไฟล์ตาม Official Template (`FR-12.2` / `FRA-37`) และส่งให้ดาวน์โหลด |
| **Alternative Flow** | เลือก Export เฉพาะบางชนิดกีฬาหรือสรุปรวมทั้งงาน |
| **Exception Flow** | งานขนาดใหญ่ใช้เวลานาน → รันเป็น Async Job และแจ้งลิงก์ดาวน์โหลดเมื่อพร้อม |
| **Postconditions** | ได้ไฟล์ PDF/Excel ฉบับทางการที่มีตัวเลขตรงกับฐานข้อมูล 100% |
| **Related Entities / Rules / RBAC** | PERM-PLC-01, placements, matches, match_entries, T27 |
| **Approved Decisions** | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Acceptance Criteria** | **`AC-FR-32`:** Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | PDF/Excel Data Reconciliation vs DB Query Test (T27) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.13 Account, Membership & Event Lifecycle Administration *(Approved Remediation Module)*

### FR-13.1: User Provisioning & Event Membership Management

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-13.1` *(Approved Addition · `CHG-033`)* |
| **Requirement Name** | User Provisioning & Event Membership Management |
| **Description** | Super Admin สร้าง/ระงับบัญชีระดับแพลตฟอร์มและแต่งตั้ง Event Admin; Event Admin เชิญ/สร้าง/ปิดใช้งาน `event_memberships` เฉพาะในงานตนเองโดยห้ามแก้ Credential บัญชีที่มี Membership ในงานอื่น · **Baseline Reconciliation:** Approved (`DEC-SEC-001 Option A`): Event Admin จัดการเฉพาะ `event_memberships` งานตน; ลิงก์ Activation/Reset เป็น One-Time Token อายุ `<= 24h` |
| **Actor** | Super Admin, Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | Super Admin (`PERM-ACC-03`) หรือ Event Admin (`PERM-ACC-02` ในงานตนเอง) |
| **Trigger** | สร้าง/เชิญ/แก้ไข/ปิดใช้งานสิทธิ์ผู้ใช้ในงาน |
| **Main Flow** | 1) Super Admin สร้างบัญชี/แต่งตั้ง `event_admin` หรือระงับ `users.is_active` 2) Event Admin เชิญหรือสร้าง Membership (`scorekeeper`/`team_manager`) ในงานตนและปิดสิทธิ์ผ่าน `event_memberships.is_active=false` โดยห้ามแก้ Credential บัญชีที่มี Membership งานอื่น (`DEC-SEC-001`) |
| **Alternative Flow** | ส่ง One-Time Activation Link ให้ผู้ใช้ใหม่ตั้งรหัสผ่านเอง |
| **Exception Flow** | Event Admin พยายามแก้รหัส/ระงับบัญชีที่มี Membership งานอื่นหรือ Super Admin → ปฏิเสธ `403` + บันทึก Audit |
| **Postconditions** | จัดการสิทธิ์ในงานได้โดยไม่เกิด Cross-Tenant Account Takeover |
| **Related Entities / Rules / RBAC** | PERM-ACC-02, PERM-ACC-03, users, event_memberships, T06 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-33`:** Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Cross-Tenant Account Escalation Negative Test (T06) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-13.2: Self-Service Password Management & Password Reset

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-13.2` *(Approved Addition · `CHG-034`)* |
| **Requirement Name** | Self-Service Password Management & Password Reset |
| **Description** | ผู้ใช้ที่มีบัญชีทุก Role เปลี่ยนรหัสผ่านตนเองได้เมื่อยืนยันรหัสเดิม และรีเซ็ตรหัสผ่านผ่าน One-Time Token ที่มีอายุจำกัด พร้อมบังคับ Password Policy และ Revoke Refresh Token เดิมทั้งหมด · **Baseline Reconciliation:** Approved (`DEC-SEC-003`, `DEC-SEC-004`): รหัสผ่าน `>= 10` ตัวอักษร; เปลี่ยนรหัสแล้ว Revoke Refresh Tokens เดิมทันที |
| **Actor** | All Authenticated Users |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | ผู้ใช้ที่มีบัญชีล็อกอิน (`PERM-ACC-01`) หรือร้องขอลืมรหัสผ่าน |
| **Trigger** | ผู้ใช้เปลี่ยนรหัสผ่านตนเองหรือกดลืมรหัสผ่าน |
| **Main Flow** | 1) เปลี่ยนรหัส: ยืนยันรหัสเดิม + ตรวจ Password Policy (`DEC-SEC-004`) + อัปเดต `password_hash` + Revoke `refresh_tokens` เดิมทั้งหมด 2) ลืมรหัส: ส่ง One-Time Token อายุจำกัดให้ตั้งรหัสใหม่ |
| **Alternative Flow** | บังคับเปลี่ยนรหัสครั้งแรกเมื่อ `must_change_password=true` |
| **Exception Flow** | รหัสเดิมไม่ถูกต้อง → `401`; รหัสใหม่ไม่ผ่านเกณฑ์ → `422`; Reset Token หมดอายุ → `410/400` |
| **Postconditions** | รหัสผ่านได้รับการอัปเดตอย่างปลอดภัยและ Session เดิมถูกเพิกถอน |
| **Related Entities / Rules / RBAC** | PERM-ACC-01, NFR-03, users, refresh_tokens, T06 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-34`:** Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Password Policy + Token Expiry + Session Revocation Test (T06) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-13.3: Scorekeeper Sport Scope Assignment

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-13.3` *(Approved Addition · `CHG-035`)* |
| **Requirement Name** | Scorekeeper Sport Scope Assignment |
| **Description** | Event Admin มอบหมายหรือถอน `sport_id` ให้กับ `membership_id` ที่มี `role='scorekeeper'` ภายใน `event_id` เดียวกันเท่านั้น (ระบบป้องกันการมอบหมายให้ Role อื่นหรือกีฬาข้ามงาน) · **Baseline Reconciliation:** Approved (`DEC-BIZ-010`): มอบหมาย Scorekeeper ระดับ `sport_id` ใน `scorekeeper_assignments` |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | Event Admin ผ่าน `PERM-ACC-02`, มี Membership ที่ `role='scorekeeper'` และ `sport_id` ในงานเดียวกัน |
| **Trigger** | Event Admin มอบหมายหรือถอนชนิดกีฬาให้ Scorekeeper |
| **Main Flow** | 1) ตรวจว่า `membership_id` มี `role='scorekeeper'` และ `sport_id` อยู่ `event_id` เดียวกัน 2) บันทึก/ลบใน `scorekeeper_assignments` 3) บันทึก Audit Log |
| **Alternative Flow** | มอบหมายหลายชนิดกีฬาให้ Scorekeeper คนเดียว |
| **Exception Flow** | ผูกให้ Role อื่นที่ไม่ใช่ Scorekeeper หรือกีฬาข้ามงาน → `422/403` |
| **Postconditions** | Layer 4 `checkSportScope` บังคับสิทธิ์ได้ทันทีตามตารางมอบหมาย |
| **Related Entities / Rules / RBAC** | PERM-ACC-02, scorekeeper_assignments, sports, T06 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-35`:** Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Sport Scope Assignment & Cross-Sport Rejection Test (T06) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-13.4: Event Lifecycle Management (Pending / Active / Suspended / Archived)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-13.4` *(Approved Addition · `CHG-036`)* |
| **Requirement Name** | Event Lifecycle Management (Pending / Active / Suspended / Archived) |
| **Description** | Super Admin เปลี่ยนสถานะงานตาม State Machine (`draft/pending/active/suspended/archived`) โดย Layer 2 บังคับสิทธิ์อ่าน/เขียนตามสถานะและ `is_public` · **Baseline Reconciliation:** Approved (`DEC-BIZ-010`, `DEC-DB-003`): วงจรชีวิตงาน `draft → active → archived` (Archive แทน Hard Delete) |
| **Actor** | Super Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | Super Admin ผ่าน `PERM-EVT-01` |
| **Trigger** | Super Admin เปลี่ยนสถานะงาน (`draft\|pending\|active\|suspended\|archived`) |
| **Main Flow** | 1) ตรวจความถูกต้องของ State Transition (`DEC-BIZ-010`) 2) อัปเดต `events.status` และบันทึก Audit Log 3) Layer 2 บังคับ Read-only (`archived`) หรือปิดการเข้าถึง (`suspended`) ทันที |
| **Alternative Flow** | ปลดระงับงานกลับเป็น `active` พร้อมบันทึกเหตุผล |
| **Exception Flow** | Transition ผิดลำดับ → `409`; Event Admin พยายามเปลี่ยนสถานะเอง → `403` |
| **Postconditions** | วงจรชีวิตงานถูกควบคุมอย่างเป็นระบบทุก Endpoint |
| **Related Entities / Rules / RBAC** | PERM-EVT-01, events, T11 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-36`:** Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Event State Transition & Layer 2 Access Enforcement Test (T11) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.14 Registration Governance & Manual Bracket Setup *(Approved Remediation Module)*

### FR-14.1: Registration Window Control & Athlete Verification Workflow

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-14.1` *(Approved Addition · `CHG-037`)* |
| **Requirement Name** | Registration Window Control & Athlete Verification Workflow |
| **Description** | Event Admin กำหนดวันเวลาเปิด-ปิดรับสมัคร และตรวจสอบอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลให้นักกีฬาที่ Team Manager ส่งเข้ามา · **Baseline Reconciliation:** Approved (`DEC-BIZ-005`, `DEC-BIZ-014`): ตรวจช่วงรับสมัคร, อนุมัติ `is_verified=true` และบันทึก PDPA Consent |
| **Actor** | Event Admin, Team Manager |
| **Priority & Phase** | **`Should Have`** (`Phase 2` — `DEC-BIZ-015`) |
| **Preconditions** | Event Admin ผ่าน `PERM-ATH-02` ในงานตนเอง |
| **Trigger** | Event Admin ตั้งช่วงเวลาเปิด-ปิดรับสมัคร หรือตรวจสอบอนุมัติ/ปฏิเสธรายชื่อนักกีฬา |
| **Main Flow** | 1) กำหนด `registration_open_at`/`registration_close_at` 2) ตรวจเอกสาร/รูปถ่ายนักกีฬา 3) กดอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลและแจ้ง Team Manager (`DEC-BIZ-005`) |
| **Alternative Flow** | อนุมัติแบบกลุ่ม (Bulk Verify) สำหรับนักกีฬาที่ผ่านเกณฑ์ครบ |
| **Exception Flow** | ปฏิเสธโดยไม่ระบุเหตุผล → `422` |
| **Postconditions** | เฉพาะนักกีฬาที่ผ่านอนุมัติเท่านั้นที่ออก E-ID และลงสนามได้ |
| **Related Entities / Rules / RBAC** | PERM-ATH-01, PERM-ATH-02, events, athletes, T02 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-37`:** Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Registration Window Boundary & Approval/Rejection Flow Test (T02) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-14.2: Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-14.2` *(Approved Addition · `CHG-038`)* |
| **Requirement Name** | Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) |
| **Description** | Event Admin จัดการ `entries` (`group_name`, `seed_number`, `status`) และสร้าง/เชื่อมโยงสายแข่ง (`matches.next_match_id`, `loser_next_match_id`, `is_bye`) แบบ Manual พร้อมตรวจป้องกัน Cycle · **Baseline Reconciliation:** Approved (`DEC-BIZ-004`, `DEC-BIZ-015`): สร้างสายแข่ง Manual พร้อมวาง Bye ให้ Seed ต้นใน Phase 1 เพื่อไม่พึ่ง Auto-Scheduler Phase 3 |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | Event Admin ผ่าน `PERM-TEAM-01` และมี `divisions`/`teams` ในงานแล้ว |
| **Trigger** | Event Admin จัดกลุ่ม, วาง Seed หรือสร้างสายแข่ง Knockout + Bye แบบ Manual (Phase 1) |
| **Main Flow** | 1) กำหนด `entries.group_name` และ `seed_number` 2) สร้าง `matches` พร้อมผูก `next_match_id`, `loser_next_match_id` และ `is_bye` 3) ระบบตรวจป้องกัน Cycle และการเชื่อมข้าม Division (`DBA-29`) |
| **Alternative Flow** | แก้ไขสายแข่งก่อนแมตช์แรกเริ่มแข่ง |
| **Exception Flow** | พบ Loop/Cycle ใน `next_match_id` หรือเชื่อมข้ามรุ่น → ปฏิเสธ `422` |
| **Postconditions** | Phase 1 สามารถสร้างสายแข่งและวาง Bye ใช้งานได้จริงโดยไม่ต้องรอ Phase 3 |
| **Related Entities / Rules / RBAC** | PERM-TEAM-01, entries, matches, T03a, T05a |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-38`:** Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.15 Result Approval, Competition Exceptions, Dispute Resolution & Certificate Revocation *(Approved Remediation Module)*

### FR-15.1: Match Result Submission, Verification & Official Certification Workflow

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-15.1` *(Approved Addition · `CHG-039`)* |
| **Requirement Name** | Match Result Submission, Verification & Official Certification Workflow |
| **Description** | ควบคุมการเปลี่ยนสถานะผล `pending → live_provisional → submitted → verified → official` พร้อมระบุผู้ส่ง ผู้ยืนยัน และกฎ Segregation of Duties · **Baseline Reconciliation:** Approved (`DEC-BIZ-007 Option A`, `DEC-BIZ-008`): 6-State Result Approval (`pending→live_provisional→submitted→verified→official` + `disputed`); Event Admin กรอกและยืนยันเองได้พร้อมบันทึก `audit_logs` |
| **Actor** | Scorekeeper, Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | Scorekeeper (`PERM-MAT-02`) ส่งผลแล้ว และ Event Admin (`PERM-MAT-03`) ตรวจสอบ |
| **Trigger** | Scorekeeper กดส่งผล (`submitted`) และ Event Admin กดยืนยัน (`verified`) / รับรอง (`official`) |
| **Main Flow** | 1) บันทึก `reported_by` ตอนส่งผล 2) ตรวจกฎ Maker-Checker (`DEC-BIZ-008`) 3) บันทึก `verified_by` และเปลี่ยน `result_status` ตาม State Machine (`DEC-BIZ-007`) 4) Trigger Auto-Advance และ Notification ตามสถานะที่อนุมัติ |
| **Alternative Flow** | โหมด Fast-Track ต่อ Event หากอนุมัติ Option C ใน `DEC-BIZ-007` |
| **Exception Flow** | Scorekeeper พยายามเรียก Endpoint ยืนยันผล → `403`; ข้ามลำดับสถานะ → `409` |
| **Postconditions** | ผลการแข่งขันผ่านการรับรองอย่างโปร่งใสพร้อมหลักฐานผู้ส่งและผู้ยืนยัน |
| **Related Entities / Rules / RBAC** | PERM-MAT-02, PERM-MAT-03, BR-007, matches, match_entries, T04, T07 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-39`:** Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Result State Machine + Unauthorized Verify Negative Test (T04, T07) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-15.2: Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule)

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-15.2` *(Approved Addition · `CHG-040`)* |
| **Requirement Name** | Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) |
| **Description** | Event Admin บันทึกผล `walkover`, `forfeit`, `disqualified`, ยกเลิก (`cancelled`) หรือเลื่อนแข่ง/ย้ายสนาม (`postponed` → ตรวจชนเวลาใหม่ + แจ้งเตือน) พร้อมบันทึกเหตุผลใน Audit Log · **Baseline Reconciliation:** Approved (`DEC-BIZ-004`, `DEC-BIZ-006`): รองรับ `walkover`, `dq`, `cancelled`, `postponed` และคำนวณชนเวลาใหม่ด้วย `duration_minutes` |
| **Actor** | Event Admin |
| **Priority & Phase** | **`Must Have`** (`Phase 1` — `DEC-BIZ-015`) |
| **Preconditions** | Event Admin ผ่าน `PERM-SCH-01` / `PERM-MAT-03` |
| **Trigger** | เกิดเหตุไม่ปกติหน้าสนาม (ทีมไม่มาแข่ง, ถูกตัดสิทธิ์, ยกเลิก, ฝนตกเลื่อนสนาม) |
| **Main Flow** | 1) เลือกประเภทข้อยกเว้น (`walkover\|forfeit\|disqualified\|cancelled\|postponed`) พร้อมระบุเหตุผล 2) หาก Walkover/DQ ใช้ Default Score/ผลต่อ Standings ตามกติการุ่น (`DEC-BIZ-004`) 3) หากเลื่อนแข่งให้ตรวจเวลาชนใหม่และส่งแจ้งเตือน (`FR-10.1`) 4) บันทึก Audit Log |
| **Alternative Flow** | ย้ายสนามโดยคงเวลาเดิม |
| **Exception Flow** | เวลาใหม่ชนกับแมตช์อื่น → แจ้งเตือน Conflict (`FR-05.2`); ไม่มีเหตุผล → `422` |
| **Postconditions** | เหตุการณ์พิเศษหน้าสนามถูกบันทึกและคำนวณผลต่อเนื่องอย่างถูกต้อง |
| **Related Entities / Rules / RBAC** | PERM-SCH-01, PERM-MAT-03, BR-004, matches, match_entries, entries, T28 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-40`:** Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-15.3: Dispute Review & Resolution by Event Admin

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-15.3` *(Approved Addition · `CHG-041`)* |
| **Requirement Name** | Dispute Review & Resolution by Event Admin |
| **Description** | Event Admin ตรวจสอบคำร้อง `disputes` พร้อมไฟล์หลักฐาน และตัดสินรับคำร้อง (`uphold` → เปิดปลดล็อกแก้ผล) หรือปฏิเสธ (`dismiss`) พร้อมเหตุผลและแจ้งผลกลับไปยัง Team Manager · **Baseline Reconciliation:** Approved (`DEC-BIZ-011`): พิจารณา Dispute ที่ยื่นภายใน 30 นาทีหลัง `verified` และปลดระงับ E-Cert เมื่อตัดสินแล้ว |
| **Actor** | Event Admin, Team Manager |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015`) |
| **Preconditions** | Event Admin ผ่าน `PERM-DSP-02` และมีคำร้อง `disputes.status='open'` |
| **Trigger** | Event Admin ตรวจสอบคำร้องทักท้วงผลและบันทึกคำตัดสิน |
| **Main Flow** | 1) ตรวจเหตุผลและ `dispute_attachments` 2) เลือกตัดสิน `upheld` (รับคำร้อง → เปิดทางปลดล็อกแก้ผล) หรือ `dismissed` (ยกคำร้อง → ปลดระงับเดินหน้าต่อ) พร้อม `decision_note` 3) บันทึก `reviewed_by`/`resolved_at` และแจ้ง Team Manager |
| **Alternative Flow** | เปลี่ยนสถานะเป็น `under_review` ระหว่างเรียกสอบพยาน |
| **Exception Flow** | ตัดสินโดยไม่ระบุ `decision_note` → `422`; ตัดสินคำร้องที่ปิดไปแล้ว → `409` |
| **Postconditions** | คำร้องทักท้วงปิดกระบวนการพร้อมบันทึกหลักฐานครบถ้วน |
| **Related Entities / Rules / RBAC** | PERM-DSP-02, BR-008, disputes, audit_logs, T26 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-41`:** Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Dispute End-to-End Resolution & Freeze Release Test (T26) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |

### FR-15.4: Public E-Certificate Verification & Revocation Management

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-15.4` *(Approved Addition · `CHG-042`)* |
| **Requirement Name** | Public E-Certificate Verification & Revocation Management |
| **Description** | หน้าสาธารณะตรวจสอบ `verify_code` แสดงสถานะ `Valid` หรือ `Revoked` (พร้อมเหตุผล/วันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist และมี Rate Limiting · **Baseline Reconciliation:** Approved (`DEC-BIZ-009 Option A`): เพิกถอน E-Cert อัตโนมัติใน ACID Transaction เมื่อ Cascade Reset; สแกน QR เดิมแสดง `REVOKED` ทันที |
| **Actor** | Event Admin, Public / Fan |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015`) |
| **Preconditions** | มี `certificates.verify_code` ที่ออกโดยระบบ |
| **Trigger** | บุคคลทั่วไปสแกน QR บน E-Certificate หรือ Event Admin สั่งเพิกถอนเกียรติบัตร |
| **Main Flow** | 1) หน้าสาธารณะตรวจ `verify_code` ภายใต้ Rate Limit แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อมวันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist (`DEC-BIZ-014`) 2) Event Admin เพิกถอนได้เมื่อผลเปลี่ยน (`DEC-BIZ-009`) |
| **Alternative Flow** | ออกเกียรติบัตรฉบับใหม่พร้อม `verify_code` ใหม่หลังแก้ผลเสร็จ |
| **Exception Flow** | รหัสไม่พบ → `404` (ข้อความทั่วไปกัน Enumeration); เรียกถี่เกินเกณฑ์ → `429` |
| **Postconditions** | ตรวจสอบความถูกต้องและสถานะการเพิกถอนเกียรติบัตรได้แบบ Real-Time |
| **Related Entities / Rules / RBAC** | PERM-PLC-01, PERM-CRT-02, certificates, T05b |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-42`:** Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |


## 3.16 Platform-Level Cross-Tenant Reporting *(Approved Remediation Module)*

### FR-16.1: Platform-Wide Analytics & Summary Report for Super Admin

| Field | Approved Baseline Specification (`v1.0.0`) |
|---|---|
| **Requirement ID** | `FR-16.1` *(Approved Addition · `CHG-043`)* |
| **Requirement Name** | Platform-Wide Analytics & Summary Report for Super Admin |
| **Description** | Super Admin ดูภาพรวมและ Export สถิติระดับแพลตฟอร์ม (จำนวนงาน, จำนวนนักกีฬา, จำนวนแมตช์, สถานะงานทุกสถาบัน) ผ่าน Platform Endpoint ที่ไม่ผูก `event_id` เดียว · **Baseline Reconciliation:** Approved (`DEC-BIZ-013`): รายงานรวมระดับแพลตฟอร์มข้ามสถาบันเฉพาะ Super Admin |
| **Actor** | Super Admin |
| **Priority & Phase** | **`Could Have`** (`Phase 3` — `DEC-BIZ-015`) |
| **Preconditions** | Super Admin ผ่าน `PERM-PLT-01` (Platform Endpoint ไม่ผูก `event_id` เดียว) |
| **Trigger** | Super Admin เปิดหน้าแดชบอร์ดสรุประดับแพลตฟอร์มหรือสั่ง Export |
| **Main Flow** | 1) รวบรวมสถิติทุกสถาบัน (จำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์) 2) แสดงผลและรองรับ Export ตามข้อกำหนด (`DEC-BIZ-013`) |
| **Alternative Flow** | กรองตามปีการศึกษาหรือสถานะงาน |
| **Exception Flow** | Event Admin หรือ Role อื่นพยายามเข้าถึง → `403` |
| **Postconditions** | Super Admin เห็นภาพรวมทั้งแพลตฟอร์มโดยไม่เปิดเผย PII เกินจำเป็น |
| **Related Entities / Rules / RBAC** | PERM-PLT-01, events, matches, athletes, T29 |
| **Approved Decisions** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **Acceptance Criteria** | **`AC-FR-43`:** Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 *(Full Steps in `09_Acceptance_Criteria.md`)* |
| **Verification Method** | Platform Report Aggregation & Role Isolation Test (T29) |
| **Requirement Status** | **`APPROVED`** *(BASELINED `v1.0.0`)* |
