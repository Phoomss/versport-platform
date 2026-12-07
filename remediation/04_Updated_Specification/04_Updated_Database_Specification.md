# 04 — Updated Database Specification (Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (20 Original Tables Preserved + 5 Proposed New Tables + 4 Updated Integrity Rules)
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. สถาปัตยกรรมฐานข้อมูลและการควบคุมการเปลี่ยนแปลง

- **Engine:** PostgreSQL 16 (`CONFIRMED`)
- **Primary Key Standard (`DBA-04`):** `TBD (PROPOSED: UUID v7)` — รออนุมัติใน `DEC-DB-002`
- **Multi-Tenant Isolation (`DBA-03` — CRITICAL):** เสนอเพิ่ม `event_id NOT NULL` + Composite Tenant FK `(ref_id, event_id)` + PostgreSQL RLS ใน 7 ตารางลูก (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`) — รออนุมัติใน `DEC-DB-001`
- **No Deletions:** คงครบทั้ง **20 ตารางเดิม (162 คอลัมน์เดิม)** โดยไม่มีการลบตารางหรือคอลัมน์ใด

## 2. สรุป 20 Original Tables (Updated Working Copy) + 5 Proposed New Tables

| # | Table Name | Origin | Tenant-Scoped (`event_id`) | Key Proposed Additions / Constraints | Status | Change Ref |
|---:|---|---|---:|---|---|---|
| 1 | `events` | Original | Yes (Root) | `status` CHECK (DEC-BIZ-010), `start_date`, `end_date`, `timezone`, `registration_open_at/close_at`, `approved_by/at`, `cloned_from_event_id`, `updated_at`, JSONB Schema | **PENDING BUSINESS DECISION** | `CHG-071` |
| 2 | `users` | Original | Platform (No) | `CITEXT` username/email, `failed_login_count`, `locked_until`, `password_changed_at`, `last_login_at`, `must_change_password`, `updated_at` | **PENDING TECHNICAL DECISION** | `CHG-072` |
| 3 | `event_memberships` | Original | Yes | `is_active BOOLEAN DEFAULT true`, `updated_at`, `INDEX(event_id)`, CHECK `role='team_manager' => team_id IS NOT NULL`, Composite FK `(team_id, event_id)` | **PENDING BUSINESS DECISION** | `CHG-073` |
| 4 | `refresh_tokens` | Original | Platform (No) | `UNIQUE(token_hash)` (แทน INDEX เดิม), `token_family_id`, `replaced_by_id` (DEC-SEC-003) | **PENDING TECHNICAL DECISION** | `CHG-074` |
| 5 | `venues` | Original | Yes | `UNIQUE(qr_code_token)`, `DECIMAL(9,6)` lat/lng + CHECK range, `created_at`, `updated_at` | **PROPOSED** | `CHG-075` |
| 6 | `sports` | Original | Yes | `sport_category`, `min_athletes_per_team`, `default_match_duration_min`, `created_at`, `updated_at`, Composite FK `(default_venue_id, event_id)` | **PENDING BUSINESS DECISION** | `CHG-076` |
| 7 | `divisions` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FK `(sport_id, event_id)`, `INDEX(sport_id)`, `UNIQUE(sport_id, name)`, แยก `esports` ออกจาก `format`, `score_type` CHECK, `scoring_config`, `qualification_config`, `created_at`, `updated_at` | **PENDING TECHNICAL DECISION** | `CHG-077` |
| 8 | `teams` | Original | Yes | `UNIQUE(event_id, name)`, CHECK `color_hex ~ '^#[0-9A-Fa-f]{6}$'`, `updated_at` | **PROPOSED** | `CHG-078` |
| 9 | `athletes` | Original | Yes | ปรับ Unique `student_code` สำหรับงานหลายสถาบัน (DEC-DB-004), `identifier_type`, `consent_at`, `anonymized_at`, `created_at`, `updated_at`, Composite FK `(team_id, event_id)` | **PENDING BUSINESS DECISION** | `CHG-079` |
| 10 | `entries` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(team_id)`, `status`, `athlete_id (nullable — DEC-BIZ-001)`, `created_at`, `updated_at` | **PENDING TECHNICAL DECISION** | `CHG-080` |
| 11 | `matches` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FKs, `scheduled_end_at`, `loser_next_match_id/slot`, `stage`, `group_name`, `status`/`result_status` CHECK, `is_unlocked/unlocked_by/unlocked_at`, `version`, `created_at`, CHECK `next_match_id <> id`, `INDEX(next_match_id)` | **PENDING BUSINESS DECISION** | `CHG-081` |
| 12 | `match_entries` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FKs, `UNIQUE(match_id, slot)`, `INDEX(entry_id)`, ขยาย `outcome` (walkover/forfeit/dq/no_contest), `rank_position`, `version`, `created_at`, `updated_at` (แก้ `RULE-04`) | **PENDING BUSINESS DECISION** | `CHG-082` |
| 13 | `match_rosters` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(athlete_id)`, Integrity Constraint `entry_id`↔`athlete.team_id`, `created_at` | **PENDING TECHNICAL DECISION** | `CHG-083` |
| 14 | `placements` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(entry_id)`, CHECK `rank↔medal_type`, `created_at`, `updated_at` *(คงไม่ตั้ง UNIQUE บน `rank` — CONFIRMED `DBA-27`)* | **PENDING TECHNICAL DECISION** | `CHG-084` |
| 15 | `certificates` | Original | Yes | `status (active\|revoked)`, `revoked_at`, `revoked_reason`, Partial `UNIQUE(placement_id, athlete_id) WHERE status='active'`, `INDEX(placement_id)`, Composite FKs | **PENDING BUSINESS DECISION** | `CHG-085` |
| 16 | `news` | Original | Yes | `status` CHECK (`draft\|scheduled\|published\|archived`), `created_at`, `updated_at` | **PENDING BUSINESS DECISION** | `CHG-086` |
| 17 | `media_assets` | Original | Yes | `news_id (FK nullable)`, `mime_type`, `file_size_bytes`, Composite FK `(match_id, event_id)` | **PROPOSED** | `CHG-087` |
| 18 | `scorekeeper_assignments` | Original | Yes (ADDED `DBA-03`) | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(sport_id)`, Domain Check `membership.role='scorekeeper'`, `created_at` | **PENDING TECHNICAL DECISION** | `CHG-088` |
| 19 | `audit_logs` | Original | Nullable (Platform+Tenant) | `event_id NULLABLE`, `ip_address INET`, `reason TEXT`, `user_agent`, Append-only (REVOKE UPDATE/DELETE); คง `dispute_note` เป็น deprecated และย้าย Workflow ไป `disputes` | **PROPOSED** | `CHG-089` |
| 20 | `push_subscriptions` | Original | Yes | แยก `web_push_endpoint (UNIQUE)`, `p256dh`, `auth`, `line_user_id`, `notification_types (JSONB)`, `is_active`, `last_error_at`, `updated_at` | **PENDING TECHNICAL DECISION** | `CHG-090` |
| 21 | `entry_athletes` | **NEW (`DBA-08`)** | Yes | `id`, `event_id`, `entry_id`, `athlete_id`, `status`, `created_at` · `UNIQUE(entry_id, athlete_id)` · Composite FKs | **PROPOSED** | `CHG-091` |
| 22 | `disputes` | **NEW (`DBA-07`)** | Yes | `id`, `event_id`, `match_id`, `team_id`, `submitted_by`, `reason`, `status`, `reviewed_by`, `decision_note`, `submitted_at`, `resolved_at`, `created_at`, `updated_at` | **PENDING BUSINESS DECISION** | `CHG-092` |
| 23 | `dispute_attachments` | **NEW (`DBA-07`)** | Yes | `id`, `event_id`, `dispute_id`, `file_url`, `mime_type`, `file_size_bytes`, `uploaded_by`, `created_at` | **PENDING BUSINESS DECISION** | `CHG-092` |
| 24 | `idempotency_keys` | **NEW (`DBA-09`)** | Nullable | `id`, `event_id`, `user_id`, `client_request_id`, `endpoint`, `request_hash`, `response_status`, `response_body (JSONB)`, `expires_at`, `created_at` · `UNIQUE(user_id, client_request_id)` | **PENDING TECHNICAL DECISION** | `CHG-093` |
| 25 | `notification_logs` | **NEW (`DBA-15`)** | Yes | `id`, `event_id`, `subscription_id`, `match_id`, `event_type`, `dedup_key (UNIQUE)`, `status`, `provider_error`, `sent_at`, `created_at` | **PENDING TECHNICAL DECISION** | `CHG-094` |

## 3. Updated Architectural & Data Integrity Rules (`RULE-01`..`RULE-04` Preserved)

| Rule ID | Rule Name | Updated Specification (Working Copy) | Verification Method | Status | Change Ref |
|---|---|---|---|---|---|
| `RULE-01` | Tenant Isolation | ทุก Query ระดับงานต้องผ่าน `WHERE event_id = :resolved_event_id` + Composite Tenant FK `(ref_id, event_id)` + RLS (ยกเว้น Platform Tables: `users`, `refresh_tokens`, และ Platform rows ใน `audit_logs`/`idempotency_keys`) | Cross-Tenant IDOR Test (`T06`) + DB Constraint Violation Test | `PENDING TECHNICAL DECISION` (`DEC-DB-001`) | `CHG-095` |
| `RULE-02` | Medal Tally & Standings Real-time Computation | คำนวณตารางเหรียญจาก `placements` และตารางคะแนนจาก `match_entries` แบบ Real-time/Cached Query ไม่เก็บยอดรวมซ้ำใน `teams` *(เพิ่ม Cache Invalidation เมื่อผลเปลี่ยน)* | Data Reconciliation Test (`T05a`, `T21`) | `CONFIRMED` | `CHG-096` |
| `RULE-03` | Bracket Lock & Anti-Tampering Rule | ห้าม Scorekeeper แก้ผลเมื่อ `next_match_id` มีสถานะ `in_progress`/`completed`; Event Admin ปลดล็อกผ่าน `matches.is_unlocked` + บันทึก `audit_logs.reason` + ดำเนินการตาม Cascade Policy ที่อนุมัติ | Lock/Unlock & Cascade Transaction Test (`T07`) | `PENDING BUSINESS DECISION` (`DEC-BIZ-009`) | `CHG-097` |
| `RULE-04` | Offline Queue Idempotency & Online Concurrency | ทุกการส่งผลคะแนนแนบ `client_request_id` (เก็บใน `idempotency_keys`) และ `version` (Optimistic Locking ใน `matches` และ `match_entries` พร้อม `updated_at`) ป้องกัน Duplicate และ Lost Update ทั้ง Online และ Offline | Offline Replay + Concurrent Edit 409 Test (`T10`) | `PENDING TECHNICAL DECISION` (`DEC-TECH-003`) | `CHG-098` |

## 4. Standard Data Type, Nullability, Default & Referential Action Policy (Working Copy — `DBA-01`, `DBA-05`)

- **Primary Keys:** `UUID` (UUID v7 — `TBD` รอ `DEC-DB-002`) `NOT NULL PRIMARY KEY`
- **Timestamps:** `TIMESTAMPTZ NOT NULL DEFAULT now()` สำหรับ `created_at`; `TIMESTAMPTZ` สำหรับ `updated_at`/`revoked_at`/`checked_in_at` (เก็บเป็น UTC และแสดงผลตาม `events.timezone`)
- **Booleans:** `BOOLEAN NOT NULL DEFAULT false` (ยกเว้น `is_active`, `is_public` ใช้ `DEFAULT true`)
- **Strings:** `VARCHAR(n)` ที่กำหนดความยาวชัดเจน (`slug VARCHAR(100)`, `color_hex CHAR(7)`, `student_code VARCHAR(64)`, `*_url VARCHAR(512)`), `TEXT` สำหรับเนื้อหา Rich-Text/Rules/Reason
- **Coordinates / Scores:** `map_lat DECIMAL(9,6)`, `map_lng DECIMAL(9,6)`, `score_numeric NUMERIC(12,3)`
- **Referential Actions (`DEC-DB-003`):** เสนอ `ON DELETE RESTRICT` สำหรับข้อมูลแข่งขัน/ผล/เหรียญ/Audit, `ON DELETE CASCADE` สำหรับ `refresh_tokens`/`scorekeeper_assignments`/`dispute_attachments`, `ON DELETE SET NULL` สำหรับ Optional FKs
