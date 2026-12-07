# 07 — Data Requirements

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 7: Logical Data Model (20 Original + 5 Proposed Tables) & Data Governance · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 7.1 Logical Data Model Overview

> [!WARNING]
> **ห้ามนำ Proposed Schema ในหมวดนี้ไปอ้างว่าเป็น Approved Database Design (§4.07):**
> โมเดลด้านล่างแยกชัดเจนระหว่าง **20 ตารางต้นฉบับ (`Database!A4:F23`)** กับ **5 ตารางเสนอเพิ่ม (`PROPOSED` / `PENDING DECISION`)** โดยการเพิ่ม `event_id` + Composite Tenant FK ใน 7 ตารางลูกยังรอการอนุมัติ **`DEC-DB-001` (CRITICAL)** และชนิด PK (`UUID v7` vs `BIGSERIAL`) ยังรอ **`DEC-DB-002`**

```mermaid
erDiagram
    events ||--o{ event_memberships : "tenant"
    users ||--o{ event_memberships : "holds"
    users ||--o{ refresh_tokens : "owns"
    events ||--o{ venues : "has"
    events ||--o{ sports : "has"
    sports ||--o{ divisions : "contains"
    events ||--o{ teams : "registers"
    teams ||--o{ athletes : "roster"
    divisions ||--o{ entries : "enrolls"
    teams ||--o{ entries : "enters"
    entries ||--o{ entry_athletes : "PROPOSED"
    athletes ||--o{ entry_athletes : "PROPOSED"
    divisions ||--o{ matches : "schedules"
    venues ||--o{ matches : "hosts"
    matches ||--o{ match_entries : "scores"
    matches ||--o{ match_rosters : "checkins"
    matches ||--o{ disputes : "PROPOSED"
    divisions ||--o{ placements : "awards"
    placements ||--o{ certificates : "issues"
    events ||--o{ news : "publishes"
    events ||--o{ media_assets : "stores"
    event_memberships ||--o{ scorekeeper_assignments : "scopes"
    events ||--o{ audit_logs : "audits"
    events ||--o{ push_subscriptions : "notifies"
```

## 7.2 Entity & Attribute Definitions (20 Original Tables Preserved + 5 Proposed Tables)

### 7.2.1 20 Original Entities (`Database!A4:F23` — 162 Original Columns Preserved)

| # | Entity | Original Columns (`Database!C`) | Proposed Additions / Constraints (`04_Updated_Database_Specification.md`) | Status | Decision |
|---:|---|---|---|---|---|
| 1 | `events` | id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at | `status` CHECK, `start_date`, `end_date`, `timezone`, `registration_open/close_at`, `approved_by/at`, `cloned_from_event_id`, `updated_at` | **PENDING BUSINESS DECISION** | DEC-BIZ-010, DEC-BIZ-005, DEC-BIZ-018 |
| 2 | `users` | id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at | `CITEXT` username/email, `failed_login_count`, `locked_until`, `password_changed_at`, `last_login_at`, `must_change_password`, `updated_at` | **PENDING TECHNICAL DECISION** | DEC-SEC-001, DEC-SEC-004 |
| 3 | `event_memberships` | id (PK), user_id (FK), event_id (FK), role (event_admin \| team_manager \| scorekeeper), team_id (FK nullable), created_at | `is_active`, `updated_at`, `INDEX(event_id)`, CHECK `role='team_manager' => team_id IS NOT NULL` | **PENDING BUSINESS DECISION** | DEC-SEC-001, DEC-BIZ-005 |
| 4 | `refresh_tokens` | id (PK), user_id (FK), token_hash (VARCHAR), expires_at (TIMESTAMP), revoked_at (TIMESTAMP nullable), created_at | `UNIQUE(token_hash)`, `token_family_id`, `replaced_by_id` | **PENDING TECHNICAL DECISION** | DEC-SEC-003 |
| 5 | `venues` | id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR) | `UNIQUE(qr_code_token)`, `DECIMAL(9,6)` lat/lng CHECK, `created_at`, `updated_at` | **PROPOSED** | DEC-SEC-005 |
| 6 | `sports` | id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active | `sport_category`, `min_athletes_per_team`, `default_match_duration_min`, `created_at`, `updated_at` | **PENDING BUSINESS DECISION** | DEC-BIZ-001, DEC-BIZ-006 |
| 7 | `divisions` | id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB) | `event_id NOT NULL` + Composite FK, `INDEX(sport_id)`, `UNIQUE(sport_id,name)`, แยก `esports`, `score_type` CHECK, `scoring_config`, `qualification_config` | **PENDING TECHNICAL DECISION** | DEC-DB-001, DEC-BIZ-001..003 |
| 8 | `teams` | id (PK), event_id (FK), name, short_name, color_hex, logo_url, created_at | `UNIQUE(event_id, name)`, CHECK `color_hex`, `updated_at` | **PROPOSED** | DEC-BIZ-001 |
| 9 | `athletes` | id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN) | Multi-institution Unique (`DEC-DB-004`), `identifier_type`, `consent_at`, `anonymized_at`, `created_at`, `updated_at` | **PENDING BUSINESS DECISION** | DEC-DB-004, DEC-BIZ-014 |
| 10 | `entries` | id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable) | `event_id NOT NULL` + Composite FKs, `INDEX(team_id)`, `status`, optional `athlete_id`, `created_at`, `updated_at` | **PENDING TECHNICAL DECISION** | DEC-DB-001, DEC-BIZ-001 |
| 11 | `matches` | id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verified_by (FK), updated_at | `event_id NOT NULL`, `scheduled_end_at`, `loser_next_match_id/slot`, `stage`, `group_name`, enums, `is_unlocked/unlocked_*`, `version`, CHECK `next_match_id <> id` | **PENDING BUSINESS DECISION** | DEC-DB-001, DEC-BIZ-006, DEC-BIZ-007, DEC-BIZ-009 |
| 12 | `match_entries` | id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye) | `event_id NOT NULL`, `updated_at`, `version`, extended `outcome`, `rank_position`, `UNIQUE(match_id, slot)`, `INDEX(entry_id)` | **PENDING BUSINESS DECISION** | DEC-DB-001, DEC-TECH-003, DEC-BIZ-004 |
| 13 | `match_rosters` | id (PK), match_id (FK), athlete_id (FK), entry_id (FK), checked_in_at (TIMESTAMP), checked_in_by (FK users) | `event_id NOT NULL` + Composite FKs, `INDEX(athlete_id)`, team consistency check, `created_at` | **PENDING TECHNICAL DECISION** | DEC-DB-001, DEC-DB-005 |
| 14 | `placements` | id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT) | `event_id NOT NULL` + Composite FKs, `INDEX(entry_id)`, CHECK `rank↔medal_type` *(คงไม่ UNIQUE `rank` — `CONFIRMED`)* | **PENDING TECHNICAL DECISION** | DEC-DB-001, DEC-BIZ-004 |
| 15 | `certificates` | id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP) | `status (active\|revoked)`, `revoked_at`, `revoked_reason`, Partial `UNIQUE(placement_id, athlete_id) WHERE status='active'`, `INDEX(placement_id)` | **PENDING BUSINESS DECISION** | DEC-BIZ-009, DEC-BIZ-014 |
| 16 | `news` | id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at | `status` CHECK, `created_at`, `updated_at` | **PENDING BUSINESS DECISION** | DEC-BIZ-013 |
| 17 | `media_assets` | id (PK), event_id (FK), match_id (FK nullable), file_url, caption, uploaded_by (FK users), created_at | `news_id (FK nullable)`, `mime_type`, `file_size_bytes` | **PROPOSED** | DEC-SEC-004 |
| 18 | `scorekeeper_assignments` | id (PK), membership_id (FK event_memberships), sport_id (FK sports) | `event_id NOT NULL` + Composite FKs, `INDEX(sport_id)`, CHECK `role='scorekeeper'`, `created_at` | **PENDING TECHNICAL DECISION** | DEC-DB-001, DEC-BIZ-010 |
| 19 | `audit_logs` | id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at | `event_id NULLABLE`, `ip_address INET`, `reason`, `user_agent`, Append-only (`dispute_note` deprecated) | **PROPOSED** | DEC-SEC-002 |
| 20 | `push_subscriptions` | id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at | แยก `web_push_endpoint (UNIQUE)`, `p256dh`, `auth`, `line_user_id`, `notification_types`, `is_active`, `last_error_at`, `updated_at` | **PENDING TECHNICAL DECISION** | DEC-TECH-004 |

### 7.2.2 5 Proposed New Entities (Zero Original Entities Deleted)

| # | Proposed Entity | Purpose & Traceability | Key Attributes (Proposed) | Status | Decision |
|---:|---|---|---|---|---|
| 21 | `entry_athletes` | ปิด `DBA-08` (M:N `athletes`↔`entries` ตาม `Database!E12`) เพื่อตรวจโควตาและระบุผู้รับเกียรติบัตร | `id`, `event_id`, `entry_id`, `athlete_id`, `status`, `created_at` · `UNIQUE(entry_id, athlete_id)` | **PROPOSED** | — *(Sign-off)* |
| 22 | `disputes` | ปิด `DBA-07` (`FR-11.2`, `FR-15.3` Dispute Lifecycle 2 ฝั่ง) | `id`, `event_id`, `match_id`, `team_id`, `submitted_by`, `reason`, `status`, `reviewed_by`, `decision_note`, `submitted_at`, `resolved_at` | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` |
| 23 | `dispute_attachments` | ปิด `DBA-07` (ไฟล์หลักฐานประกอบคำร้องทักท้วงผล) | `id`, `event_id`, `dispute_id`, `file_url`, `mime_type`, `file_size_bytes`, `uploaded_by`, `created_at` | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` |
| 24 | `idempotency_keys` | ปิด `DBA-09` (`RULE-04` เก็บ `client_request_id` กันส่งผลซ้ำ) | `id`, `event_id`, `user_id`, `client_request_id`, `endpoint`, `request_hash`, `response_status`, `response_body`, `expires_at` | **PENDING TECHNICAL DECISION** | `DEC-TECH-003` |
| 25 | `notification_logs` | ปิด `DBA-15` (`FR-10.1` กันส่งแจ้งเตือน LINE/Push ซ้ำ) | `id`, `event_id`, `subscription_id`, `match_id`, `event_type`, `dedup_key (UNIQUE)`, `status`, `provider_error`, `sent_at` | **PENDING TECHNICAL DECISION** | `DEC-TECH-004` |

## 7.3 Relationships, Constraints, Validation, Retention & Migration Requirements (`SRS-DATA-01` – `SRS-DATA-06`)

### SRS-DATA-01: CRITICAL: Database-Level Multi-Tenant Isolation & Composite FK Integrity (`DEC-DB-001`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-DATA-01` |
| **Requirement Title** | CRITICAL: Database-Level Multi-Tenant Isolation & Composite FK Integrity (`DEC-DB-001`) |
| **Description** | บังคับการแยกข้อมูลข้ามสถาบันในระดับ Database Engine สำหรับ 7 ตารางลูก (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`) และสอดคล้องกับ `RULE-01` ตาม Option ที่ได้รับอนุมัติใน `DEC-DB-001` (Option A เสนอ `event_id NOT NULL` + Composite FK `(ref_id, event_id)` + RLS) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RULE-01, Database!C10..C21, DBA-03 (`CHG-077..095`) |
| **Related Decision ID** | DEC-DB-001 (CRITICAL), DEC-DB-002 |
| **Related Finding ID** | DBA-03 (CRITICAL), DBA-04, DBA-29 |
| **Acceptance Criteria** | การพยายาม INSERT/UPDATE แถวที่ FK ชี้ข้าม `event_id` ต้องถูก PostgreSQL ปฏิเสธด้วย Foreign Key / RLS Violation 100% |
| **Verification Method** | Database Constraint & Cross-Tenant SQL Violation Test (`T06`) |

### SRS-DATA-02: Column Data Types, Primary Key Standard, Constraints & FK Indexing

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-DATA-02` |
| **Requirement Title** | Column Data Types, Primary Key Standard, Constraints & FK Indexing |
| **Description** | ทุกคอลัมน์ต้องกำหนด Data Type, Length/Precision, Nullability (`NOT NULL`/`NULL`) และ Default ใน DDL ฉบับอ้างอิงตามมาตรฐาน `04_Updated_Database_Specification.md` §4, ใช้ PK มาตรฐานเดียว (`DEC-DB-002`), เพิ่ม 6 UNIQUE/CHECK (`DBA-17`) และเพิ่ม B-Tree Index บน FK ที่ขาดทั้งหมด 9+ จุด (`DBA-18`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Database!A4:F23, DBA-01, DBA-04, DBA-17, DBA-18 (`CHG-071..090`) |
| **Related Decision ID** | DEC-DB-002 |
| **Related Finding ID** | DBA-01, DBA-04, DBA-17, DBA-18 |
| **Acceptance Criteria** | DDL ผ่าน `EXPLAIN ANALYZE` ไม่มี Sequential Scan บน Join หลัก และปฏิเสธข้อมูลซ้ำ/ผิดรูปแบบ (`color_hex`, `lat/lng`, `next_match_id=id`) |
| **Verification Method** | Schema DDL Lint + Constraint Negative Test + Query Plan Audit (`T30`) |

### SRS-DATA-03: Referential Actions (`ON DELETE`) & Soft Delete / Archive Lifecycle

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-DATA-03` |
| **Requirement Title** | Referential Actions (`ON DELETE`) & Soft Delete / Archive Lifecycle |
| **Description** | กำหนด `ON DELETE` ชัดเจนทุก Foreign Key (`DEC-DB-003`: เสนอ `RESTRICT` สำหรับข้อมูลแข่งขัน/ผล/เหรียญ/Audit, `CASCADE` เฉพาะตารางเทคนิค, `SET NULL` เฉพาะ Optional FK) และใช้ Soft Delete/Archive แทน Hard Delete สำหรับ Master Data ที่มีประวัติแมตช์แล้ว |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Database!E4:E23, DBA-05 (`CHG-071..090`) |
| **Related Decision ID** | DEC-DB-003 |
| **Related Finding ID** | DBA-05 |
| **Acceptance Criteria** | การพยายามลบ Team/Sport/Venue ที่มีประวัติแมตช์ถูกปฏิเสธ (`RESTRICT`) ไม่ทำให้ประวัติผลแข่งหรือ Audit Log หาย |
| **Verification Method** | Referential Integrity Delete Negative Test |

### SRS-DATA-04: Data Validation (JSONB Schemas, Multi-Institution Athlete ID & File Uploads)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-DATA-04` |
| **Requirement Title** | Data Validation (JSONB Schemas, Multi-Institution Athlete ID & File Uploads) |
| **Description** | กำหนด Versioned JSON Schema สำหรับ 4 คอลัมน์ JSONB (`theme_config`, `tie_breaker_rules`, `score_detail`, `old_value/new_value` — `DEC-TECH-005`), ปรับ Unique ของ `athletes.student_code` รองรับงานหลายสถาบัน (`DEC-DB-004`), และตรวจ MIME + Magic Bytes + ปฏิเสธ SVG สำหรับไฟล์อัปโหลด (`DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Database!C4,C10,C12,C15,C22 (`CHG-079`, `CHG-087`) |
| **Related Decision ID** | DEC-TECH-005, DEC-DB-004, DEC-SEC-004 |
| **Related Finding ID** | DBA-14, DBA-20, DBA-26, RBA-17 |
| **Acceptance Criteria** | JSONB ผิด Schema ถูกปฏิเสธ `422`; นักศึกษา 2 สถาบันที่มีรหัสตรงกันลงทะเบียนในงานกีฬาสัมพันธ์ได้โดยไม่ชนกัน (`T02`) |
| **Verification Method** | Schema Validation Fuzz Test & Multi-Institution Registration Test (`T02`) |

### SRS-DATA-05: Personal Data Retention, Anonymization & Audit Log Immutability

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-DATA-05` |
| **Requirement Title** | Personal Data Retention, Anonymization & Audit Log Immutability |
| **Description** | กำหนดระยะเวลาจัดเก็บและกลไก Anonymize PII ในตาราง `athletes` (`student_code`, `photo_url`) หลังจบงานตาม `DEC-BIZ-014` โดยไม่กระทบยอดเหรียญใน `placements`, และบังคับตาราง `audit_logs` เป็น Append-Only (`REVOKE UPDATE, DELETE`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | athletes, audit_logs, DBA-22, DBA-25 (`CHG-079`, `CHG-089`) |
| **Related Decision ID** | DEC-BIZ-014 |
| **Related Finding ID** | DBA-22, DBA-25, RBA-16 |
| **Acceptance Criteria** | Job Anonymize ล้าง PII ตามกำหนด (`TBD`) โดยตารางเหรียญยังตรง 100% และ DB Role แอปพลิเคชันไม่สามารถ UPDATE/DELETE `audit_logs` ได้ (`T07`, `T30`) |
| **Verification Method** | PDPA Anonymization Job Test & DB Privilege Verification (`T07`, `T30`) |

### SRS-DATA-06: Database Migration, Seed Script & Zero-Deletion Compatibility

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-DATA-06` |
| **Requirement Title** | Database Migration, Seed Script & Zero-Deletion Compatibility |
| **Description** | จัดเตรียม Versioned SQL Migration Scripts และ Seed Scripts สำหรับติดตั้งบนเครื่องเปล่าภายใน `<= 15 นาที` (`NFR-07`) โดยไม่ลบตาราง/คอลัมน์ดั้งเดิมทั้ง 20 ตาราง และรองรับการ Rollback Migration อย่างปลอดภัย *(หมายเหตุ: ห้ามรัน Migration จริงในขั้นตอน SRS Draft)* |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PROPOSED** |
| **Source Reference** | NFR!C9, `04_Database_Remediation.md` §4 (`CHG-050`) |
| **Related Decision ID** | DEC-TECH-001, DEC-DB-001, DEC-DB-002 |
| **Related Finding ID** | NFRA-09, DBA-01 |
| **Acceptance Criteria** | รัน Migration Up/Down และ Seed บน PostgreSQL 16 ว่างสำเร็จภายในเกณฑ์ `NFR-07` (`T08`) |
| **Verification Method** | Clean-Machine Migration & Seed Verification (`T08`) |

