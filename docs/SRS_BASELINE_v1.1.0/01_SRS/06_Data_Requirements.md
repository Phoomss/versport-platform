# 06 — ข้อกำหนดข้อมูลและโครงสร้างฐานข้อมูล (25 ตาราง · เวอร์ชัน 1.1.0)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

> โครงสร้างเพิ่มเติมใช้ `sports.competition_track` ค่า `sport | academic` ค่าเริ่มต้น `sport` ดู [CR-002 การแข่งขันทักษะวิชาการ](../00_Change_Control/CR-002_Academic_Competitions.md)

## 6.1 มาตรฐานสถาปัตยกรรมฐานข้อมูล (`PostgreSQL 16` + `Prisma ORM` บน `NestJS` Modular Monolith)
- **ระบบจัดการฐานข้อมูล:** `PostgreSQL 16` ร่วมกับ `Redis 7+` (ตัวเดียวทำ 4 หน้าที่: Cache / Socket.IO Pub-Sub / Rate Limit / `BullMQ`) และจัดการ Schema/Migration ผ่าน **Prisma ORM** ภายใน `apps/api` และ `apps/worker`
- **มาตรฐานคีย์หลัก (`DEC-DB-002`):** ใช้ **`UUID v7`** (`uuidv7`) ทุกตารางทั้ง 25 ตาราง
- **การแยกข้อมูลข้ามสถาบัน (`DEC-DB-001 Option A`):** เพิ่ม `event_id NOT NULL` ใน 7 ตารางลูก + Composite Tenant FK `(ref_id, event_id)` + **PostgreSQL RLS** โดยออกแบบ **`TenantPrismaService`** ตั้งแต่ระยะที่ 1 เพื่อหุ้ม Interactive `$transaction` และรัน `SET LOCAL app.current_event_id` อัตโนมัติทุกคำขอหลังผ่าน NestJS Guard ชั้นที่ 2 คู่กับชั้นที่ 4.5 (`resource.event_id === req.event.id`)
- **นโยบายการลบและคงความสมบูรณ์ (`DEC-DB-003`):** ใช้ `ON DELETE RESTRICT` สำหรับข้อมูลแข่งขัน คะแนน เหรียญ เกียรติบัตร และ Audit; ใช้ Soft Delete (`deleted_at`) สำหรับ `news`, `sports`, `media_assets`; ใช้ `archived` สำหรับ `events`
- **รหัสนักศึกษาหลายสถาบัน (`DEC-DB-004`):** บังคับ **`UNIQUE(event_id, team_id, student_code)`**
- **PDPA และ Audit (`DEC-BIZ-014`):** ทำ Anonymize ข้อมูลส่วนบุคคลหลังปิดงาน `365 วัน` ผ่าน `@nestjs/schedule` ใน `apps/worker` และจำกัดสิทธิ์ Application DB Role ให้เพิ่มแถวได้อย่างเดียวบน `audit_logs`

## 6.2 แผนภาพความสัมพันธ์ข้อมูล (25 ตาราง)

```mermaid
erDiagram
    events ||--o{ event_memberships : "ขอบเขตงาน"
    users ||--o{ event_memberships : "ถือสิทธิ์"
    users ||--o{ refresh_tokens : "เซสชัน"
    events ||--o{ venues : "มีสนาม"
    events ||--o{ sports : "มีกีฬา"
    sports ||--o{ divisions : "มีรุ่นแข่ง"
    events ||--o{ teams : "มีทีม"
    teams ||--o{ athletes : "มีนักกีฬา"
    divisions ||--o{ entries : "รับสมัคร"
    teams ||--o{ entries : "ส่งทีมเข้าแข่ง"
    entries ||--o{ entry_athletes : "ผูกนักกีฬา"
    athletes ||--o{ entry_athletes : "ลงรุ่นแข่ง"
    divisions ||--o{ matches : "จัดแมตช์"
    venues ||--o{ matches : "ใช้สนาม"
    matches ||--o{ match_entries : "บันทึกคะแนน"
    matches ||--o{ match_rosters : "เช็กอินสนาม"
    matches ||--o{ disputes : "คำร้องทักท้วง"
    disputes ||--o{ dispute_attachments : "หลักฐานแนบ"
    divisions ||--o{ placements : "สรุปอันดับ"
    placements ||--o{ certificates : "ออกเกียรติบัตร"
    events ||--o{ news : "ประกาศข่าว"
    events ||--o{ media_assets : "คลังสื่อ"
    event_memberships ||--o{ scorekeeper_assignments : "มอบหมายกีฬา"
    events ||--o{ audit_logs : "บันทึกประวัติ"
    events ||--o{ push_subscriptions : "ผู้ติดตาม"
    push_subscriptions ||--o{ notification_logs : "คิวแจ้งเตือน"
    users ||--o{ idempotency_keys : "กันส่งซ้ำ"
```

## 6.3 ตารางต้นฉบับ 20 ตาราง (รักษาครบ 162 คอลัมน์เดิม + ส่วนเพิ่มเติมที่อนุมัติ)

| ลำดับ | ชื่อตาราง | คอลัมน์เดิม | แยกตามงาน (`event_id`) | คอลัมน์ต้นฉบับทั้งหมด (`Database!C4:C23`) | คอลัมน์และข้อจำกัดที่เพิ่มเติมใน Baseline |
|---:|---|---:|---|---|---|
| 1 | `events` | 13 | ใช่ (ตารางแม่) | id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at | `status` (`draft\|active\|archived`), `registration_open_at/close_at`, `start_date`, `end_date`, `timezone`, `cloned_from_event_id`, `updated_at`, `theme_config.schema_version` |
| 2 | `users` | 8 | ระดับแพลตฟอร์ม | id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at | `CITEXT` username/email, รหัสผ่าน `Argon2id`, `failed_login_count`, `locked_until`, `password_changed_at`, `last_login_at`, `updated_at` |
| 3 | `event_memberships` | 6 | ใช่ | id (PK), user_id (FK), event_id (FK), role (event_admin \| team_manager \| scorekeeper), team_id (FK nullable), created_at | `is_active BOOLEAN DEFAULT true`, `updated_at`, `INDEX(event_id)`, ตรวจ `role='team_manager' => team_id IS NOT NULL`, Composite FK `(team_id, event_id)` |
| 4 | `refresh_tokens` | 6 | ระดับแพลตฟอร์ม | id (PK), user_id (FK), token_hash (VARCHAR), expires_at (TIMESTAMP), revoked_at (TIMESTAMP nullable), created_at | `UNIQUE(token_hash)`, `token_family_id`, `replaced_by_id` (หมุนเวียน 7 วัน) |
| 5 | `venues` | 8 | ใช่ | id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR) | `UNIQUE(qr_code_token)` (256-bit Base64URL), พิกัด `DECIMAL(9,6)` พร้อมช่วงตรวจสอบ, `created_at`, `updated_at` |
| 6 | `sports` | 13 | ใช่ | id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active | `sport_category`, `min_athletes_per_team`, `default_match_duration_min`, `deleted_at` (Soft Delete), `created_at`, `updated_at`, Composite FK `(default_venue_id, event_id)` |
| 7 | `divisions` | 7 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB) | `event_id NOT NULL` + Composite FK `(sport_id, event_id)` + RLS, `INDEX(sport_id)`, `UNIQUE(sport_id, name)`, `score_type` (`points\|sets\|time\|esports`), `tie_breaker_rules.schema_version`, `created_at`, `updated_at` |
| 8 | `teams` | 7 | ใช่ | id (PK), event_id (FK), name, short_name, color_hex, logo_url, created_at | `UNIQUE(event_id, name)`, ตรวจรูปแบบ `color_hex`, `updated_at` |
| 9 | `athletes` | 8 | ใช่ | id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN) | **`UNIQUE(event_id, team_id, student_code)`** (`DEC-DB-004`), Signed JWT `e_id_qr_token`, `consent_at`, `anonymized_at` (365 วัน PDPA), `created_at`, `updated_at`, Composite FK `(team_id, event_id)` |
| 10 | `entries` | 5 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable) | `event_id NOT NULL` + Composite FKs + RLS, `INDEX(team_id)`, `athlete_id NULL` (ระยะที่ 2 กีฬาบุคคล `DEC-BIZ-001`), `status`, `created_at`, `updated_at` |
| 11 | `matches` | 15 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verified_by (FK), updated_at | `event_id NOT NULL` + Composite FKs + RLS, **`duration_minutes`** (`DEC-BIZ-006`), `status` (`scheduled\|live\|finished\|postponed\|cancelled`), `result_status` (`pending\|live_provisional\|submitted\|verified\|official\|disputed`), `loser_next_match_id/slot`, `is_unlocked/unlocked_by/unlocked_at`, `version`, ตรวจ `next_match_id <> id`, `INDEX(next_match_id)`, 256-bit `obs_overlay_token` |
| 12 | `match_entries` | 8 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye) | `event_id NOT NULL` + Composite FKs + RLS, `UNIQUE(match_id, slot)`, `INDEX(entry_id)`, `outcome` (`win\|loss\|draw\|bye\|walkover\|dq\|cancelled`), `rank_position`, `score_detail.schema_version`, `version`, `updated_at` |
| 13 | `match_rosters` | 6 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), match_id (FK), athlete_id (FK), entry_id (FK), checked_in_at (TIMESTAMP), checked_in_by (FK users) | `event_id NOT NULL` + Composite FKs `(entry_id, event_id)` + RLS (`DEC-DB-005`), `INDEX(athlete_id)`, `created_at` |
| 14 | `placements` | 6 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT) | `event_id NOT NULL` + Composite FKs + RLS, `INDEX(entry_id)`, ตรวจ `rank↔medal_type` *(คงไม่ตั้ง UNIQUE บน `rank` เพื่อรองรับอันดับ 3 ร่วม)*, `created_at`, `updated_at` |
| 15 | `certificates` | 7 | ใช่ | id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP) | `status (active\|revoked)`, `revoked_at`, `revoked_reason`, 12 ตัวอักษรสุ่ม `verify_code`, Partial `UNIQUE(placement_id, athlete_id) WHERE status='active'`, `INDEX(placement_id)`, Composite FKs |
| 16 | `news` | 12 | ใช่ | id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at | `status` (`draft\|scheduled\|published\|archived`), `deleted_at` (Soft Delete), `created_at`, `updated_at` |
| 17 | `media_assets` | 7 | ใช่ | id (PK), event_id (FK), match_id (FK nullable), file_url, caption, uploaded_by (FK users), created_at | `news_id NULL`, `mime_type`, `file_size_bytes`, `deleted_at` (Soft Delete), Composite FK `(match_id, event_id)` |
| 18 | `scorekeeper_assignments` | 3 | **ใช่ (เพิ่ม `DEC-DB-001`)** | id (PK), membership_id (FK event_memberships), sport_id (FK sports) | `event_id NOT NULL` + Composite FKs + RLS, `INDEX(sport_id)`, ตรวจ `membership.role='scorekeeper'`, `created_at` |
| 19 | `audit_logs` | 11 | Nullable (แพลตฟอร์ม+งาน) | id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at | `event_id NULLABLE`, `ip_address INET`, `reason TEXT`, `user_agent`, เพิ่มอย่างเดียว (`REVOKE UPDATE, DELETE`); ย้ายข้อพิพาทไป `disputes` |
| 20 | `push_subscriptions` | 6 | ใช่ | id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at | `web_push_endpoint (UNIQUE)`, `p256dh`, `auth`, `line_user_id`, `notification_types`, `is_active`, `updated_at` |

## 6.4 ตารางเพิ่มเติม 5 ตาราง (รวมทั้งหมด 25 ตาราง)

| ลำดับ | ชื่อตาราง | วัตถุประสงค์ | คอลัมน์และข้อจำกัดมาตรฐาน (`UUID v7`) |
|---:|---|---|---|
| 21 | `entry_athletes` | เชื่อมความสัมพันธ์ M:N ระหว่าง `entries` กับ `athletes` ตรวจโควตาและระบุผู้รับเกียรติบัตร | `id`, `event_id NOT NULL`, `entry_id`, `athlete_id`, `status`, `created_at` · `UNIQUE(entry_id, athlete_id)` + Composite FKs + RLS |
| 22 | `disputes` | จัดเก็บคำร้องทักท้วงผลแข่ง (ยื่นใน 30 นาทีหลัง `verified`) | `id`, `event_id NOT NULL`, `match_id`, `team_id`, `submitted_by`, `reason`, `status (open\|under_review\|upheld\|dismissed)`, `reviewed_by`, `decision_note`, `submitted_at`, `resolved_at`, `created_at`, `updated_at` + Composite FKs + RLS |
| 23 | `dispute_attachments` | จัดเก็บไฟล์หลักฐานประกอบคำร้องทักท้วง | `id`, `event_id NOT NULL`, `dispute_id`, `file_url`, `mime_type`, `file_size_bytes`, `uploaded_by`, `created_at` + Composite FK `ON DELETE CASCADE` + RLS |
| 24 | `idempotency_keys` | รองรับการป้องกันส่งผลซ้ำจากคิวออฟไลน์ (`RULE-04`) | `id`, `event_id NULL`, `user_id`, `client_request_id`, `endpoint`, `request_hash`, `response_status`, `response_body`, `expires_at` (24 ชม.), `created_at` · `UNIQUE(user_id, client_request_id)` |
| 25 | `notification_logs` | ตาราง Transactional Outbox และกันส่งแจ้งเตือนซ้ำ (`DEC-TECH-004`) | `id`, `event_id NOT NULL`, `subscription_id`, `match_id NULL`, `event_type`, `dedup_key (UNIQUE)`, `status (queued\|sent\|failed)`, `provider_error`, `sent_at`, `created_at` + Composite FK + RLS |

## 6.5 ข้อกำหนดด้านข้อมูล 6 รายการ (`SRS-DATA-01` – `SRS-DATA-06`)
- **`SRS-DATA-01`:** บังคับแยกข้อมูลข้ามสถาบันระดับ Database (`event_id NOT NULL` + Composite FK + PostgreSQL RLS `app.current_event_id`)
- **`SRS-DATA-02`:** คีย์หลัก `UUID v7`, ระบุชนิดข้อมูล/Nullability/Default, 6+ CHECK/UNIQUE และ 9+ FK B-Tree Indexes
- **`SRS-DATA-03`:** นโยบาย `ON DELETE RESTRICT` + Soft Delete (`deleted_at`) + Archive สำหรับงานกีฬา
- **`SRS-DATA-04`:** ตรวจสอบ `schema_version` ใน JSONB ด้วย Zod/DTO, `UNIQUE(event_id, team_id, student_code)` และตรวจ Magic Bytes ไฟล์อัปโหลด
- **`SRS-DATA-05`:** ทำ Anonymize ข้อมูลส่วนบุคคลหลังปิดงาน `365 วัน` และบังคับ `audit_logs` เพิ่มได้อย่างเดียว
- **`SRS-DATA-06`:** ควบคุม Schema ผ่าน Prisma Migration และ Seed Script ที่รันซ้ำได้ปลอดภัย (`<= 15 นาที` ตาม `NFRA-09`)
