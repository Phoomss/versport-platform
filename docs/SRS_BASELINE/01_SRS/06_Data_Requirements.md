# 06 — Data Requirements & Approved Database Specification (SRS Baseline v1.0.0)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---

## 6.1 Approved Database Architecture Standards (`DEC-DB-001` – `DEC-DB-005`)
- **Database Engine:** `PostgreSQL 16` + `Redis 7+`
- **Primary Key Standard (`DEC-DB-002`):** **`UUID v7`** (Time-Ordered UUID) ทุกตารางทั้ง 25 ตาราง
- **Multi-Tenant Isolation (`DEC-DB-001 Option A`):** เพิ่ม `event_id NOT NULL` ใน 7 ตารางลูก + Composite Tenant FK `(ref_id, event_id)` + **PostgreSQL Row-Level Security (RLS)** โดย Middleware Layer 2 ตั้งค่า `SET LOCAL app.current_event_id = :resolved_event_id` ทุก Request คู่กับ Layer 4.5 `resource.event_id === req.event.id`
- **Referential Integrity (`DEC-DB-003`):** `ON DELETE RESTRICT` สำหรับข้อมูลแข่งขัน/คะแนน/เหรียญ/เกียรติบัตร/Audit; Soft Delete (`deleted_at`) สำหรับ `news`, `sports`, `media_assets`; `archived` สำหรับ `events`; `ON DELETE CASCADE` เฉพาะ `refresh_tokens`, `scorekeeper_assignments`, `dispute_attachments`
- **Multi-Institution Athlete Uniqueness (`DEC-DB-004`):** **`UNIQUE(event_id, team_id, student_code)`** (ปิด `RISK-17`)
- **JSONB Versioning (`DEC-TECH-005`):** คอลัมน์ JSONB ทุกตัวต้องมี `schema_version` และผ่าน Zod/DTO Validation
- **PDPA Retention & Audit Immutability (`DEC-BIZ-014`, `SRS-DATA-05`):** Anonymize PII หลังปิดงาน **365 วัน** (ไม่กระทบ `placements`); Application DB Role มีสิทธิ์ Append-Only บน `audit_logs` (`REVOKE UPDATE, DELETE`)

## 6.2 Entity Relationship Diagram (25 Approved Tables)

```mermaid
erDiagram
    events ||--o{ event_memberships : "scopes"
    users ||--o{ event_memberships : "holds"
    users ||--o{ refresh_tokens : "owns"
    events ||--o{ venues : "has"
    events ||--o{ sports : "defines"
    sports ||--o{ divisions : "contains"
    events ||--o{ teams : "registers"
    teams ||--o{ athletes : "includes"
    divisions ||--o{ entries : "enrolls"
    teams ||--o{ entries : "enters"
    entries ||--o{ entry_athletes : "maps_M_N"
    athletes ||--o{ entry_athletes : "maps_M_N"
    divisions ||--o{ matches : "schedules"
    venues ||--o{ matches : "hosts"
    matches ||--o{ match_entries : "scores"
    matches ||--o{ match_rosters : "checkins"
    matches ||--o{ disputes : "disputed_in"
    disputes ||--o{ dispute_attachments : "attaches"
    divisions ||--o{ placements : "awards"
    placements ||--o{ certificates : "issues"
    events ||--o{ news : "publishes"
    events ||--o{ media_assets : "stores"
    event_memberships ||--o{ scorekeeper_assignments : "assigns"
    events ||--o{ audit_logs : "audits"
    events ||--o{ push_subscriptions : "subscribes"
    push_subscriptions ||--o{ notification_logs : "outbox_dedup"
    users ||--o{ idempotency_keys : "tracks"
```

## 6.3 20 Original Tables (162 Original Columns Preserved + Approved Baseline Additions)

| # | Table | Orig Cols | Tenant-Scoped (`event_id`) | Original Columns Preserved (`Database!C4:C23`) | Approved Baseline Additions & Constraints (`v1.0.0`) |
|---:|---|---:|---|---|---|
| 1 | `events` | 13 | Yes (Root) | id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at | `status` CHECK (`draft\|active\|archived`), `registration_open_at/close_at`, `start_date`, `end_date`, `timezone`, `cloned_from_event_id`, `updated_at`, `theme_config.schema_version` |
| 2 | `users` | 8 | Platform | id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at | `CITEXT` username/email, `Argon2id` hash, `failed_login_count`, `locked_until`, `password_changed_at`, `last_login_at`, `updated_at` |
| 3 | `event_memberships` | 6 | Yes | id (PK), user_id (FK), event_id (FK), role (event_admin \| team_manager \| scorekeeper), team_id (FK nullable), created_at | `is_active BOOLEAN DEFAULT true`, `updated_at`, `INDEX(event_id)`, CHECK `role='team_manager' => team_id IS NOT NULL`, Composite FK `(team_id, event_id)` |
| 4 | `refresh_tokens` | 6 | Platform | id (PK), user_id (FK), token_hash (VARCHAR), expires_at (TIMESTAMP), revoked_at (TIMESTAMP nullable), created_at | `UNIQUE(token_hash)`, `token_family_id`, `replaced_by_id` (7-day Rotation) |
| 5 | `venues` | 8 | Yes | id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR) | `UNIQUE(qr_code_token)` (256-bit Base64URL), `DECIMAL(9,6)` lat/lng + range CHECK, `created_at`, `updated_at` |
| 6 | `sports` | 13 | Yes | id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active | `sport_category`, `min_athletes_per_team`, `default_match_duration_min`, `deleted_at` (Soft Delete), `created_at`, `updated_at`, Composite FK `(default_venue_id, event_id)` |
| 7 | `divisions` | 7 | **Yes (ADDED `DEC-DB-001`)** | id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB) | `event_id NOT NULL` + Composite FK `(sport_id, event_id)` + RLS, `INDEX(sport_id)`, `UNIQUE(sport_id, name)`, `score_type` (`points\|sets\|time\|esports`), `tie_breaker_rules.schema_version`, `created_at`, `updated_at` |
| 8 | `teams` | 7 | Yes | id (PK), event_id (FK), name, short_name, color_hex, logo_url, created_at | `UNIQUE(event_id, name)`, CHECK `color_hex ~ '^#[0-9A-Fa-f]{6}$'`, `updated_at` |
| 9 | `athletes` | 8 | Yes | id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN) | **`UNIQUE(event_id, team_id, student_code)`** (`DEC-DB-004`), Signed JWT `e_id_qr_token`, `consent_at`, `anonymized_at` (365d PDPA), `created_at`, `updated_at`, Composite FK `(team_id, event_id)` |
| 10 | `entries` | 5 | **Yes (ADDED `DEC-DB-001`)** | id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable) | `event_id NOT NULL` + Composite FKs + RLS, `INDEX(team_id)`, `athlete_id NULL` (Phase 2 Multi-Entry `DEC-BIZ-001`), `status`, `created_at`, `updated_at` |
| 11 | `matches` | 15 | **Yes (ADDED `DEC-DB-001`)** | id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verified_by (FK), updated_at | `event_id NOT NULL` + Composite FKs + RLS, **`duration_minutes`** (`DEC-BIZ-006`), `status` CHECK (`scheduled\|live\|finished\|postponed\|cancelled`), `result_status` CHECK (`pending\|live_provisional\|submitted\|verified\|official\|disputed`), `loser_next_match_id/slot`, `is_unlocked/unlocked_by/unlocked_at`, `version`, CHECK `next_match_id <> id`, `INDEX(next_match_id)`, 256-bit `obs_overlay_token` |
| 12 | `match_entries` | 8 | **Yes (ADDED `DEC-DB-001`)** | id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye) | `event_id NOT NULL` + Composite FKs + RLS, `UNIQUE(match_id, slot)`, `INDEX(entry_id)`, `outcome` (`win\|loss\|draw\|bye\|walkover\|dq\|cancelled`), `rank_position`, `score_detail.schema_version`, `version`, `updated_at` |
| 13 | `match_rosters` | 6 | **Yes (ADDED `DEC-DB-001`)** | id (PK), match_id (FK), athlete_id (FK), entry_id (FK), checked_in_at (TIMESTAMP), checked_in_by (FK users) | `event_id NOT NULL` + Composite FKs `(entry_id, event_id)` + RLS (`DEC-DB-005`), `INDEX(athlete_id)`, `created_at` |
| 14 | `placements` | 6 | **Yes (ADDED `DEC-DB-001`)** | id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT) | `event_id NOT NULL` + Composite FKs + RLS, `INDEX(entry_id)`, CHECK `rank↔medal_type` *(คงไม่ตั้ง UNIQUE บน `rank` — `CONFIRMED` `DBA-27`)*, `created_at`, `updated_at` |
| 15 | `certificates` | 7 | Yes | id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP) | `status (active\|revoked)`, `revoked_at`, `revoked_reason`, 12-char `verify_code`, Partial `UNIQUE(placement_id, athlete_id) WHERE status='active'`, `INDEX(placement_id)`, Composite FKs |
| 16 | `news` | 12 | Yes | id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at | `status` CHECK (`draft\|scheduled\|published\|archived`), `deleted_at` (Soft Delete), `created_at`, `updated_at` |
| 17 | `media_assets` | 7 | Yes | id (PK), event_id (FK), match_id (FK nullable), file_url, caption, uploaded_by (FK users), created_at | `news_id NULL`, `mime_type`, `file_size_bytes`, `deleted_at` (Soft Delete), Composite FK `(match_id, event_id)` |
| 18 | `scorekeeper_assignments` | 3 | **Yes (ADDED `DEC-DB-001`)** | id (PK), membership_id (FK event_memberships), sport_id (FK sports) | `event_id NOT NULL` + Composite FKs + RLS, `INDEX(sport_id)`, CHECK `membership.role='scorekeeper'`, `created_at` |
| 19 | `audit_logs` | 11 | Nullable (Platform+Tenant) | id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at | `event_id NULLABLE`, `ip_address INET`, `reason TEXT`, `user_agent`, Append-Only (`REVOKE UPDATE, DELETE`); `dispute_note` deprecated → `disputes` |
| 20 | `push_subscriptions` | 6 | Yes | id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at | `web_push_endpoint (UNIQUE)`, `p256dh`, `auth`, `line_user_id`, `notification_types`, `is_active`, `updated_at` |

## 6.4 5 Approved New Tables (Total = 25 Approved Tables)

| # | Table | Purpose | Approved Columns & Constraints (`UUID v7` PK) |
|---:|---|---|---|
| 21 | `entry_athletes` | ตารางเชื่อม M:N `entries`↔`athletes` ตรวจโควตาและผู้รับ E-Cert (`DBA-08`) | `id`, `event_id NOT NULL`, `entry_id`, `athlete_id`, `status`, `created_at` · `UNIQUE(entry_id, athlete_id)` + Composite FKs + RLS |
| 22 | `disputes` | คำร้องทักท้วงผลแข่ง 2 ฝั่ง SLA 30 นาทีหลัง `verified` (`DEC-BIZ-011`) | `id`, `event_id NOT NULL`, `match_id`, `team_id`, `submitted_by`, `reason`, `status (open\|under_review\|upheld\|dismissed)`, `reviewed_by`, `decision_note`, `submitted_at`, `resolved_at`, `created_at`, `updated_at` + Composite FKs + RLS |
| 23 | `dispute_attachments` | ไฟล์หลักฐานประกอบคำร้อง (`DEC-BIZ-011`, `DEC-SEC-004`) | `id`, `event_id NOT NULL`, `dispute_id`, `file_url`, `mime_type`, `file_size_bytes`, `uploaded_by`, `created_at` + Composite FK `ON DELETE CASCADE` + RLS |
| 24 | `idempotency_keys` | รองรับ `RULE-04` Offline Queue Idempotency (`DEC-TECH-003`) | `id`, `event_id NULL`, `user_id`, `client_request_id`, `endpoint`, `request_hash`, `response_status`, `response_body`, `expires_at` (24h), `created_at` · `UNIQUE(user_id, client_request_id)` |
| 25 | `notification_logs` | Transactional Outbox & Dedup สำหรับ Web Push / LINE (`DEC-TECH-004`) | `id`, `event_id NOT NULL`, `subscription_id`, `match_id NULL`, `event_type`, `dedup_key (UNIQUE)`, `status (queued\|sent\|failed)`, `provider_error`, `sent_at`, `created_at` + Composite FK + RLS |

## 6.5 Approved Data Requirements (`SRS-DATA-01` – `SRS-DATA-06` — All `APPROVED`)
- **`SRS-DATA-01`:** DB-level Tenant Isolation (`event_id NOT NULL` + Composite FK + PostgreSQL RLS `app.current_event_id` — `DEC-DB-001 Option A`)
- **`SRS-DATA-02`:** `UUID v7` PKs (`DEC-DB-002`), Explicit Data Types/Nullability/Defaults, 6+ CHECK/UNIQUE & 9+ FK B-Tree Indexes
- **`SRS-DATA-03`:** `ON DELETE RESTRICT` + Soft Delete (`deleted_at`) + Archive (`DEC-DB-003`)
- **`SRS-DATA-04`:** `schema_version` JSONB Validation (`DEC-TECH-005`), `UNIQUE(event_id, team_id, student_code)` (`DEC-DB-004`), Magic Bytes Upload Check (`DEC-SEC-004`)
- **`SRS-DATA-05`:** 365-Day PDPA Retention → Anonymize (`DEC-BIZ-014`) + Append-Only `audit_logs`
- **`SRS-DATA-06`:** Idempotent Versioned Prisma Migrations + Seed Script (`<= 15 min` on `NFRA-09` Baseline Env)
