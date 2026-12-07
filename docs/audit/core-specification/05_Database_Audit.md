# 05 — Database Design Audit

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ขอบเขตและสถิติสรุป

- ตรวจครบทั้ง **20 ตาราง (`Database!A4:F23`)**, **162 คอลัมน์** และ **4 Data Integrity Rules (`Database!A27:F30`)**
- สถิติระดับคอลัมน์จากข้อความต้นฉบับในคอลัมน์ C:
  - จำนวนคอลัมน์ทั้งหมด: **162**
  - คอลัมน์ที่ระบุ Data Type หรือ Enum ชัดเจน: **40 / 162** (24.7%) — ที่เหลือ 122 คอลัมน์ไม่ระบุ Type เลย (DBA-01)
  - คอลัมน์ที่ระบุ Length / Precision: **0 / 162** (0%) — เช่น `VARCHAR`, `DECIMAL` ไม่มี `(n)` หรือ `(p,s)`
  - คอลัมน์ที่ระบุ Nullability: ระบุ `nullable` เพียง **7** คอลัมน์ (`event_memberships.team_id`, `refresh_tokens.revoked_at`, `entries.group_name`, `entries.seed_number`, `certificates.athlete_id`, `media_assets.match_id`, `push_subscriptions.team_id`); คอลัมน์อื่นไม่ระบุว่า `NOT NULL` หรือ `NULL`
  - คอลัมน์ที่ระบุ `DEFAULT`: **0 / 162** (0%)
  - ตารางระดับ Tenant ที่ **ไม่มี `event_id`**: **7 ตาราง** (`divisions, entries, matches, match_entries, match_rosters, placements, scorekeeper_assignments`) — ขัดกับ `RULE-01` (**CRITICAL: DBA-03**)
  - ตารางที่ **ไม่มี `created_at`**: **12 ตาราง** (`venues, sports, divisions, athletes, entries, matches, match_entries, match_rosters, placements, certificates, news, scorekeeper_assignments`) (DBA-06)
- Findings ในหมวด Database: **29 รายการ** (CRITICAL 1 / HIGH 10 / MEDIUM 12 / LOW 5 / INFO 1)

## 2. Entity Audit (ครบทั้ง 20 ตาราง — §7.1)

| # | Table | Cols | Has `event_id` | PK | FK Count | Unique / Check | Indexes | Audit Fields | Naming | Key Issues |
|---:|---|---:|:---:|---|---:|---|---|---|---|---|
| 1 | `events` | 13 | n/a | `id` (type?) | 0 | UNIQUE(slug) | INDEX(status, is_public) | created_at | ✓ snake_case | ขาด status enum, start/end date, timezone, reg window, approved_by, cloned_from (DBA-02, 21) |
| 2 | `users` | 8 | n/a | `id` (type?) | 0 | UNIQUE(username); UNIQUE(email) | — | created_at | ✓ snake_case | ขาด lockout, password_changed_at, last_login_at, updated_at, citext (DBA-24) |
| 3 | `event_memberships` | 6 | ✓ | `id` (type?) | 3 | UNIQUE(user_id, event_id) | — | created_at | ✓ snake_case | ขาด Index(event_id), CHECK team_id เมื่อ role=team_manager, Composite FK (DBA-03, 17, 18) |
| 4 | `refresh_tokens` | 6 | n/a | `id` (type?) | 1 | — | INDEX(user_id); INDEX(token_hash) | created_at | ✓ snake_case | token_hash เป็น INDEX ไม่ใช่ UNIQUE (DBA-17) |
| 5 | `venues` | 8 | ✓ | `id` (type?) | 1 | — | INDEX(event_id) | ✗ ไม่มี | ✓ snake_case | qr_code_token ไม่มี UNIQUE; map_lat/lng ไม่มี Precision/CHECK; ไม่มี created_at (DBA-01, 06, 17) |
| 6 | `sports` | 13 | ✓ | `id` (type?) | 2 | UNIQUE(event_id, slug) | — | ✗ ไม่มี | △ | naming cover_image vs *_url; ไม่มี min_athletes, sport_type, created_at; default_venue_id ไม่ตรวจ Tenant (DBA-03, 06, 21, 23) |
| 7 | `divisions` | 7 | **✗ MISSING** | `id` (type?) | 1 | CHECK (format IN ('knockout','round_robin','group_knockout','ranking','esports') | — | ✗ ไม่มี | ✓ snake_case | ไม่มี event_id; ไม่มี Index บน sport_id เลย; score_type ไม่มี enum; format 'esports' ผิดหมวด (DBA-02, 03, 18, FRA-14) |
| 8 | `teams` | 7 | ✓ | `id` (type?) | 1 | — | INDEX(event_id) | created_at | ✓ snake_case | ขาด UNIQUE(event_id, name) และ CHECK color_hex (DBA-17) |
| 9 | `athletes` | 8 | ✓ | `id` (type?) | 2 | UNIQUE(event_id, student_code); UNIQUE(e_id_qr_token) | — | ✗ ไม่มี | ✓ snake_case | UNIQUE(event_id, student_code) ชนกันในงานหลายสถาบัน (DBA-14); ไม่มี created_at/retention; E12 อ้าง M:N ที่ไม่มีตาราง (DBA-08, 25) |
| 10 | `entries` | 5 | **✗ MISSING** | `id` (type?) | 2 | UNIQUE(division_id, team_id) | — | ✗ ไม่มี | ✓ snake_case | ไม่มี event_id; ขาด Index(team_id); ไม่มี status (DQ/withdrawn); ห้าม 1 ทีมส่ง >1 Entry/รุ่น (DBA-03, 12, 18, FRA-15) |
| 11 | `matches` | 15 | **✗ MISSING** | `id` (type?) | 5 | UNIQUE(obs_overlay_token) | INDEX(division_id, start_at); INDEX(venue_id, start_at) | updated_at | ✓ snake_case | ไม่มี event_id; ไม่มี end_at/duration; ไม่มี loser_next_match_id; status/result_status ไม่มี enum; ไม่มี unlock fields/idempotency (DBA-02, 03, 09, 10, 11, 13, 29) |
| 12 | `match_entries` | 8 | **✗ MISSING** | `id` (type?) | 2 | UNIQUE(match_id, entry_id) | — | ✗ ไม่มี | ✓ snake_case | ไม่มี event_id; ขาด UNIQUE(match_id, slot), Index(entry_id), updated_at (ขัด RULE-04), outcome ขาด walkover/DQ, ขาด position (DBA-03, 09, 12, 17, 18) |
| 13 | `match_rosters` | 6 | **✗ MISSING** | `id` (type?) | 4 | UNIQUE(match_id, athlete_id) | — | checked_in_at | ✓ snake_case | ไม่มี event_id; ขาด Index(athlete_id); entry_id denormalized ไม่มี constraint ตรวจตรงกับ athlete.team_id (DBA-03, 18, 19) |
| 14 | `placements` | 6 | **✗ MISSING** | `id` (type?) | 2 | UNIQUE(division_id, entry_id) | — | ✗ ไม่มี | ✓ snake_case | ไม่มี event_id; ขาด Index(entry_id), CHECK rank↔medal_type (DBA-03, 18, 27); จุดแข็ง: ไม่ตั้ง UNIQUE บน rank รองรับอันดับ 3 ร่วม |
| 15 | `certificates` | 7 | ✓ | `id` (type?) | 3 | UNIQUE(verify_code) | — | issued_at | ✓ snake_case | ขาด UNIQUE(placement_id, athlete_id), Index(placement_id), status/revoked_at/revoked_reason (DBA-16, 18) |
| 16 | `news` | 12 | ✓ | `id` (type?) | 2 | UNIQUE(event_id, slug) | INDEX(event_id, status, is_pinned) | published_at | △ | status ไม่มี enum; category เป็น free text; ไม่มี created_at/updated_at; cover_image naming (DBA-02, 06, 23, 26) |
| 17 | `media_assets` | 7 | ✓ | `id` (type?) | 3 | — | INDEX(event_id, match_id) | created_at | ✓ snake_case | ระบุใช้เป็นสื่อประกอบข่าวแต่ไม่มี news_id; ไม่มี mime_type/file_size (DBA-26) |
| 18 | `scorekeeper_assignments` | 3 | **✗ MISSING** | `id` (type?) | 2 | UNIQUE(membership_id, sport_id) | — | ✗ ไม่มี | ✓ snake_case | ไม่มี event_id; ขาด Index(sport_id); ไม่ตรวจว่า membership.role='scorekeeper' และ sport อยู่งานเดียวกัน (DBA-03, 18, 29) |
| 19 | `audit_logs` | 11 | ✓ | `id` (type?) | 2 | — | INDEX(event_id, target_table, created_at) | created_at | ✓ snake_case | ไม่ระบุ event_id nullable สำหรับ Super Admin; ผสม dispute_note; ขาด reason/user_agent; ไม่ระบุ append-only (DBA-07, 13, 22) |
| 20 | `push_subscriptions` | 6 | ✓ | `id` (type?) | 2 | — | INDEX(event_id, team_id) | created_at | △ | ขาด p256dh/auth keys สำหรับ Web Push, UNIQUE(endpoint), is_active, notification_types; คอลัมน์หลายความหมาย (DBA-15, 23) |

## 3. Column-Level Audit (ครบทุก 162 คอลัมน์ — §7.2)

> [!NOTE]
> คอลัมน์ที่ไม่ระบุ Type, Length/Precision, Nullable หรือ Default ในชีต `Database` แสดงเป็น `MISSING` ตามหลักการห้ามสมมติ

### 3.1 `events` (Database!Row 4 · 13 columns)

**Related FR:** FR-01.1, FR-01.2, FR-01.3, FR-09.3

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `slug` | VARCHAR | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `institution_name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `description` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `team_label` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `logo_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `hero_banner_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `favicon_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `theme_config` | JSONB | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `status` | MISSING | MISSING | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_public` | MISSING | MISSING | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.2 `users` (Database!Row 5 · 8 columns)

**Related FR:** FR-12.1 (ขาด FR จัดการบัญชี GAP-01/02)

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `username` | VARCHAR | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `email` | VARCHAR | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `password_hash` | VARCHAR | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `full_name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_super_admin` | BOOLEAN | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_active` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.3 `event_memberships` (Database!Row 6 · 6 columns)

**Related FR:** FR-01.1, FR-12.1 (ขาด FR จัดการสมาชิก GAP-01)

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `user_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Tenant FK อ้าง events.id |
| `role` | ENUM? (event_admin \| team_manager \| scorekeeper) | MISSING | MISSING | MISSING | — | — | — | ค่าที่ระบุ: event_admin \| team_manager \| scorekeeper (ไม่ระบุ CHECK/ENUM ยกเว้น divisions.format) |
| `team_id` | MISSING | MISSING | NULL | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK nullable) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.4 `refresh_tokens` (Database!Row 7 · 6 columns)

**Related FR:** FR-12.1

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `user_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Foreign Key (FK) |
| `token_hash` | VARCHAR | MISSING | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `expires_at` | TIMESTAMP | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `revoked_at` | TIMESTAMP | n/a | NULL | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.5 `venues` (Database!Row 8 · 8 columns)

**Related FR:** FR-05.1, FR-05.2, FR-05.4

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Tenant FK อ้าง events.id |
| `name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `location_note` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `map_lat` | DECIMAL | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `map_lng` | DECIMAL | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `map_image_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `qr_code_token` | VARCHAR | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.6 `sports` (Database!Row 9 · 13 columns)

**Related FR:** FR-03.1, FR-04.2 (quota), FR-05.4

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Tenant FK อ้าง events.id |
| `name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `slug` | MISSING | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `icon_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `cover_image` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `description` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `rules_content` | TEXT | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `rulebook_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `default_venue_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `contact_info` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `max_athletes_per_team` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_active` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.7 `divisions` (Database!Row 10 · 7 columns)

**Related FR:** FR-03.2, FR-08.1, FR-08.2, FR-08.3

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `sport_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `format` | ENUM? (knockout \| round_robin \| group_knockout \| ranking \| esports) | MISSING | MISSING | MISSING | — | — | — | ค่าที่ระบุ: knockout \| round_robin \| group_knockout \| ranking \| esports (ไม่ระบุ CHECK/ENUM ยกเว้น divisions.format) |
| `third_place_rule` | ENUM? (single \| shared) | MISSING | MISSING | MISSING | — | — | — | ค่าที่ระบุ: single \| shared (ไม่ระบุ CHECK/ENUM ยกเว้น divisions.format) |
| `score_type` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `tie_breaker_rules` | JSONB | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.8 `teams` (Database!Row 11 · 7 columns)

**Related FR:** FR-04.1, FR-05.4, FR-07.2, FR-08.3

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Tenant FK อ้าง events.id |
| `name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `short_name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `color_hex` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `logo_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.9 `athletes` (Database!Row 12 · 8 columns)

**Related FR:** FR-04.2, FR-04.3, FR-06.1, FR-08.4

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Tenant FK อ้าง events.id |
| `team_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `student_code` | MISSING | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `full_name` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `photo_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `e_id_qr_token` | VARCHAR | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_verified` | BOOLEAN | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.10 `entries` (Database!Row 13 · 5 columns)

**Related FR:** FR-04.1, FR-05.3, FR-08.2 (ขาด FR จัดการ Entry/Seed GAP-08)

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `division_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `team_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `group_name` | VARCHAR | MISSING | NULL | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `seed_number` | INT | n/a | NULL | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.11 `matches` (Database!Row 14 · 15 columns)

**Related FR:** FR-05.2, FR-05.3, FR-05.4, FR-06.2, FR-06.3, FR-07.1, FR-07.2, FR-08.1, FR-10.1

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `division_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Foreign Key (FK) |
| `venue_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Foreign Key (FK) |
| `round_number` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `match_number` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `start_at` | TIMESTAMP | n/a | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `status` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_bye` | BOOLEAN | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `next_match_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK self) |
| `next_slot` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `result_status` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `obs_overlay_token` | MISSING | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `reported_by` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `verified_by` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `updated_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาแก้ไขล่าสุด (ไม่ระบุ Type/Default) |

### 3.12 `match_entries` (Database!Row 15 · 8 columns)

**Related FR:** FR-05.2, FR-06.2, FR-06.3, FR-07.1, FR-08.1, FR-08.2

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `match_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `entry_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `slot` | INT | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `score_numeric` | DECIMAL | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `score_display` | VARCHAR | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `score_detail` | JSONB | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `outcome` | ENUM? (win \| loss \| draw \| bye) | MISSING | MISSING | MISSING | — | — | — | ค่าที่ระบุ: win \| loss \| draw \| bye (ไม่ระบุ CHECK/ENUM ยกเว้น divisions.format) |

### 3.13 `match_rosters` (Database!Row 16 · 6 columns)

**Related FR:** FR-06.1

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `match_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `athlete_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `entry_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `checked_in_at` | TIMESTAMP | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `checked_in_by` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK users) |

### 3.14 `placements` (Database!Row 17 · 6 columns)

**Related FR:** FR-08.3, FR-08.4, FR-09.2, FR-12.2

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `division_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `entry_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK) |
| `rank` | INT | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `medal_type` | ENUM? (gold \| silver \| bronze \| none) | MISSING | MISSING | MISSING | — | — | — | ค่าที่ระบุ: gold \| silver \| bronze \| none (ไม่ระบุ CHECK/ENUM ยกเว้น divisions.format) |
| `points` | INT | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.15 `certificates` (Database!Row 18 · 7 columns)

**Related FR:** FR-08.4

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Tenant FK อ้าง events.id |
| `placement_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK) |
| `athlete_id` | MISSING | MISSING | NULL | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK nullable) |
| `verify_code` | VARCHAR | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `pdf_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `issued_at` | TIMESTAMP | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.16 `news` (Database!Row 19 · 12 columns)

**Related FR:** FR-02.1, FR-02.2, FR-02.3

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | ✓ | Tenant FK อ้าง events.id |
| `author_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK users) |
| `title` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `slug` | MISSING | MISSING | MISSING | MISSING | — | ✓ | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `category` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `content` | TEXT | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `cover_image` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_pinned` | BOOLEAN | n/a | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `is_ticker` | BOOLEAN | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `status` | MISSING | MISSING | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `published_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |

### 3.17 `media_assets` (Database!Row 20 · 7 columns)

**Related FR:** FR-02.2, FR-02.3

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Tenant FK อ้าง events.id |
| `match_id` | MISSING | MISSING | NULL | MISSING | FK | — | ✓ | Foreign Key (FK nullable) |
| `file_url` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `caption` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `uploaded_by` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK users) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.18 `scorekeeper_assignments` (Database!Row 21 · 3 columns)

**Related FR:** FR-06.1, FR-06.2 (ขาด FR มอบหมายกีฬา GAP-03)

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `membership_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK event_memberships) |
| `sport_id` | MISSING | MISSING | MISSING | MISSING | FK | ✓ | — | Foreign Key (FK sports) |

### 3.19 `audit_logs` (Database!Row 22 · 11 columns)

**Related FR:** FR-08.1 (RULE-03), FR-11.1, FR-11.2 (ใช้แทน disputes ชั่วคราว)

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Tenant FK อ้าง events.id |
| `user_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✗ (FK ไม่มี Index) | Foreign Key (FK users) |
| `action` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `target_table` | MISSING | MISSING | MISSING | MISSING | — | — | ✓ | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `target_id` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `old_value` | JSONB | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `new_value` | JSONB | n/a | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `dispute_note` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `ip_address` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | ✓ | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

### 3.20 `push_subscriptions` (Database!Row 23 · 6 columns)

**Related FR:** FR-10.1

| Column Name | Data Type | Length / Precision | Nullable | Default | PK / FK | Unique | Index | Description / Audit Note |
|---|---|---|---|---|---|---|---|---|
| `id` | MISSING | MISSING | NOT NULL (implied PK) | MISSING | PK | — | — | Primary Key (ไม่ระบุชนิด UUID/INT) |
| `event_id` | MISSING | MISSING | MISSING | MISSING | FK | — | ✓ | Tenant FK อ้าง events.id |
| `team_id` | MISSING | MISSING | NULL | MISSING | FK | — | ✓ | Foreign Key (FK nullable) |
| `channel` | ENUM? (web_push \| line) | MISSING | MISSING | MISSING | — | — | — | ค่าที่ระบุ: web_push \| line (ไม่ระบุ CHECK/ENUM ยกเว้น divisions.format) |
| `endpoint_or_line_id` | MISSING | MISSING | MISSING | MISSING | — | — | — | ไม่ระบุคำอธิบายรายคอลัมน์ในไฟล์ (อนุมานจากชื่อคอลัมน์) |
| `created_at` | MISSING | MISSING | MISSING | MISSING | — | — | — | เวลาสร้างระเบียน (ไม่ระบุ Type/Default) |

## 4. Relationship Audit (§7.3)

| ประเภทความสัมพันธ์ | รายการที่มีในสเปก | การตรวจสอบ / ปัญหา |
|---|---|---|
| **One-to-One (1:1)** | ไม่มีที่ประกาศชัดเจน | — |
| **One-to-Many (1:N)** | `events`→10 ตารางลูกโดยตรง; `users`→`event_memberships`/`refresh_tokens`/`news`/`media_assets`/`audit_logs`/`matches`×2/`match_rosters`; `sports`→`divisions`; `divisions`→`entries`/`matches`/`placements`; `teams`→`athletes`/`entries`/`event_memberships`/`push_subscriptions`; `venues`→`matches`/`sports`; `matches`→self (`next_match_id`) | (1) `Database!E4` อ้าง `events` 1:N กับ 'ทุกตารางระดับงาน' แต่ 7 ตารางไม่มี `event_id` (DBA-03); (2) `Database!E5` ระบุ 1:N ของ `users` ไม่ครบ (ขาด 5 ตาราง — DBA-28); (3) ไม่มี `ON DELETE`/`ON UPDATE` (DBA-05) |
| **Many-to-Many (M:N) & Junction Tables** | (1) `users`↔`events` ผ่าน `event_memberships`; (2) `divisions`↔`teams` ผ่าน `entries`; (3) `matches`↔`entries` ผ่าน `match_entries`; (4) `matches`↔`athletes` ผ่าน `match_rosters`; (5) `memberships`↔`sports` ผ่าน `scorekeeper_assignments` | **Missing Junction Table (DBA-08):** `Database!E12` ระบุ `athletes` M:N กับ `entries/matches` แต่มีเพียง `match_rosters` (ระดับแมตช์) **ไม่มี `entry_athletes`** สำหรับลงทะเบียนนักกีฬาเข้ากีฬา/รุ่น |
| **Self-Referential / Circular Risk** | `matches.next_match_id` → `matches.id` | ไม่มี `CHECK (next_match_id <> id)` และไม่มีการป้องกัน Cycle หรือการชี้ข้าม `division_id` (DBA-17, DBA-29) |
| **Missing Relationships** | (1) `entries`↔`athletes` (`entry_athletes` — DBA-08); (2) `matches`→`loser_next_match_id` สำหรับชิงอันดับ 3 (DBA-11); (3) `disputes`→`matches`/`teams`/`users` (DBA-07); (4) `media_assets`→`news` (DBA-26); (5) `events`→`cloned_from_event_id` / `approved_by` (FRA-07); (6) `events`→`institutions` (DBA-19) | กระทบ FR-04.2, FR-08.1, FR-08.4, FR-11.2, FR-01.1 |
| **Cross-Tenant FK Integrity Risk** | `entries(division_id, team_id)`, `event_memberships(event_id, team_id)`, `sports(event_id, default_venue_id)`, `matches(division_id, venue_id)`, `match_rosters(match_id, athlete_id, entry_id)`, `certificates(event_id, placement_id, athlete_id)`, `scorekeeper_assignments(membership_id, sport_id)` | **CRITICAL (DBA-03):** FK เดี่ยวไม่รับประกันว่า 2 ฝั่งอยู่ `event_id` เดียวกัน — ข้อมูลข้าม Tenant เชื่อมกันได้ในระดับ DB |
| **Orphan Records Risk** | ไม่กำหนด `ON DELETE` ในทุก FK | หากลบ `venue`, `team`, `athlete`, `user` ไม่มีข้อกำหนดว่าจะ `RESTRICT`, `SET NULL` หรือ Soft Delete (DBA-05) |
| **Incorrect Cardinality** | (1) `entries`: `UNIQUE(division_id, team_id)` ทำให้ 1 ทีมส่งได้ไม่เกิน 1 Entry ต่อรุ่น — รองรับกีฬาบุคคล/คู่หลายตัวแทนต่อทีมไม่ได้ (BRA-08, FRA-15); (2) `event_memberships`: `UNIQUE(user_id, event_id)` ทำให้ 1 คนถือได้ 1 Role และ 1 ทีมต่องาน (RBA-11) | ต้องยืนยันกับเจ้าของระบบ |

## 5. Data Integrity & Architectural Rules Audit (§7.4)

### 5.1 การตรวจสอบ 4 กฎต้นฉบับ (`Database!A27:F30`)

| Rule | ชื่อ | การตรวจสอบกับ Schema จริง | สถานะ |
|---|---|---|---|
| **RULE-01** | Tenant Isolation (`WHERE event_id = :resolved_event_id` กับ 'ทุกตารางระดับ Tenant ยกเว้น users') | **CONFLICT (DBA-03 — CRITICAL):** 7 ตารางระดับ Tenant ไม่มีคอลัมน์ `event_id` และ `refresh_tokens` ก็ไม่มี `event_id` เช่นเดียวกับ `users` จึงเขียน `WHERE event_id` ตามกฎตรงๆ ไม่ได้ | **CONFLICT** |
| **RULE-02** | Medal Tally & Standings Real-time Computation (ไม่เก็บยอดรวมใน `teams`) | **CONFIRMED (DBA-27):** ตาราง `teams` ไม่มีคอลัมน์ยอดเหรียญ/คะแนน สอดคล้องกับกฎอย่างสมบูรณ์ | **CONFIRMED** |
| **RULE-03** | Bracket Lock & Anti-Tampering (ห้าม Scorekeeper แก้เมื่อ `next_match_id` เริ่ม/จบแล้ว; Event Admin ปลดล็อก + บันทึก `audit_logs` พร้อมเหตุผล) | **ISSUE (DBA-13, BRA-02):** `matches` ไม่มีฟิลด์สถานะปลดล็อก, `audit_logs` ไม่มีคอลัมน์ `reason` (มีเพียง `dispute_note`), และไม่นิยามวิธีตรวจว่า 'เริ่ม/จบแล้ว' เพราะ `matches.status` ไม่มี enum | **ISSUE** |
| **RULE-04** | Offline Queue Idempotency (แนบ `client_request_id` และ `updated_at` กับ `matches`, `match_entries`) | **CONFLICT (DBA-09):** ไม่มีคอลัมน์ `client_request_id` หรือตาราง Idempotency ใน Schema และ `match_entries` ไม่มีคอลัมน์ `updated_at` | **CONFLICT** |

### 5.2 Data Integrity Checklist
- **Duplicate Data Prevention:** มี UNIQUE ที่ดีหลายจุด (`events.slug`, `users.username/email`, `sports(event_id,slug)`, `entries(division_id,team_id)`, `match_entries(match_id,entry_id)`, `match_rosters(match_id,athlete_id)`, `placements(division_id,entry_id)`, `certificates.verify_code`, `scorekeeper_assignments(membership_id,sport_id)`) แต่ยังขาดอีก 7 จุด (DBA-17) และ `athletes(event_id,student_code)` เสี่ยงชนข้ามสถาบัน (DBA-14)
- **Invalid State Transitions:** ไม่มี Enum/CHECK และไม่มี Transition Matrix สำหรับ `events.status`, `matches.status`, `matches.result_status`, `news.status` (DBA-02)
- **Soft Delete Strategy:** ไม่มี (DBA-05)
- **Audit Fields:** ไม่สม่ำเสมอ — 11 ตารางไม่มี `created_at`, 19 ตารางไม่มี `updated_at`, ไม่มี `created_by`/`updated_by` (DBA-06)
- **Transaction Consistency:** `NFR-04` ระบุใช้ ACID Transaction เมื่อยืนยันผลและเลื่อนสาย (ดี) แต่ยังขาด Optimistic Locking สำหรับ Concurrent Updates (BRA-16)

## 6. Normalization Assessment (§7.5)

| Normal Form | ผลการประเมิน | รายละเอียด |
|---|---|---|
| **1NF** | △ บางส่วน | ตารางส่วนใหญ่เป็น Atomic ยกเว้นการใช้ `JSONB` 4 คอลัมน์ (`theme_config`, `tie_breaker_rules`, `score_detail`, `old_value/new_value`) ซึ่งยอมรับได้ใน PostgreSQL สำหรับข้อมูลกึ่งโครงสร้าง **แต่ต้องมี JSON Schema Validation (DBA-20)**; ส่วน `push_subscriptions.endpoint_or_line_id` ผสม 2 ประเภทข้อมูลในคอลัมน์เดียว (DBA-23) |
| **2NF** | ✓ ผ่าน | ทุกตารางใช้ Surrogate PK (`id`) จึงไม่มี Partial Dependency บน Composite PK |
| **3NF** | △ พบ Transitive / Denormalization 3 จุด | (1) `match_rosters.entry_id`: สามารถหาได้จาก `match_id` + `athlete_id`→`team_id`→`entry_id` — หากคงไว้เพื่อ Query เร็วต้องมี Constraint ยืนยันว่า `entry_id` ตรงกับ `athlete.team_id` และอยู่ใน `match_entries` ของแมตช์นั้น; (2) `match_entries.score_display`: ค่าที่จัดรูปแล้วอาจขัดกับ `score_numeric`/`score_detail` หากไม่อัปเดตพร้อมกัน; (3) `events.institution_name`: ค่าชื่อสถาบันซ้ำในทุกงานของสถาบันเดียวกัน (ไม่มีตาราง `institutions`) (DBA-19) |

**Denormalization ที่มีเหตุผลรองรับ:**
- `events.theme_config (JSONB)` และ `match_entries.score_detail (JSONB)` — มีเหตุผลรองรับ (ความยืดหยุ่นต่อธีมและรูปแบบกีฬา)
- `RULE-02` หลีกเลี่ยง Denormalization ของยอดเหรียญใน `teams` — **ถูกต้อง (CONFIRMED)**

## 7. Database Security (§7.6)

| ด้าน | สถานะใน Schema | ช่องว่าง / ข้อเสนอ |
|---|---|---|
| Sensitive Fields & Password Storage | `users.password_hash`, `refresh_tokens.token_hash` (เก็บเป็น Hash — ดี) | ยังไม่ระบุ Hash Algorithm เดียว (Argon2 vs bcrypt); Token อื่น (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`) เก็บแบบ Plaintext เพื่อแสดงผล/QR ต้องระบุ Entropy ≥128-bit และหมุนเวียนได้ (RBA-18) |
| Personal Information (PII) | `users(email, full_name)`, `athletes(student_code, full_name, photo_url)`, `audit_logs(ip_address)`, `push_subscriptions(endpoint_or_line_id)` | ไม่มีการจำแนก PII, ไม่มี Consent tracking, ไม่มี Field-level access policy (DBA-25, RBA-16) |
| Data Access Boundaries | `event_id` + Middleware 4 ชั้น | ขาด `event_id` ใน 7 ตารางลูก และขาด RLS/Composite FK (DBA-03) |
| Data Retention & Deletion | ✗ ไม่มี | ต้องกำหนดระยะเก็บข้อมูลนักกีฬาหลังจบงาน และวิธีลบ/Anonymize โดยไม่กระทบประวัติเหรียญรางวัล (DBA-25, GAP-27) |
| Backup Strategy | `NFR-04`: 'Backup รายวัน' | ไม่มี RPO/RTO, Encryption of backups, Off-site, Restore drill (NFRA-06) |
| Audit History | `audit_logs` | ขาดการกำหนด Append-only (ห้าม UPDATE/DELETE), ขาด `reason`, ผสม `dispute_note` (DBA-22) |

## 8. Database-to-Requirement Mapping (§7.7)

- **Entity ที่ไม่มี FR รองรับ (หรือรองรับไม่ครบ):**
  - `scorekeeper_assignments` → ไม่มี FR มอบหมายกีฬา (GAP-03)
  - `entries` → มีเฉพาะ FR-04.1 'ผูกทีมลงแข่ง' แต่ไม่มี FR จัดการ Seed/Group (GAP-08)
  - `users` / `event_memberships` → มีเฉพาะ Login (FR-12.1) ไม่มี FR สร้าง/แก้/ระงับบัญชี (GAP-01)
- **FR ที่ไม่มี Entity / Field รองรับเพียงพอ (XDA-05):**
  - `FR-11.2` (Dispute) → ไม่มีตาราง `disputes` (DBA-07)
  - `FR-04.2` (ตรวจโควตานักกีฬาต่อกีฬา) & `FR-08.4` (ออกเกียรติบัตรให้นักกีฬาที่ได้เหรียญ) → ไม่มี `entry_athletes` (DBA-08)
  - `FR-06.3` (Offline Queue Idempotency ตาม RULE-04) → ไม่มี `idempotency_keys` / `client_request_id` และ `match_entries.updated_at` (DBA-09)
  - `FR-05.2` / `FR-05.3` (ตรวจชนเวลา / Auto-Schedule) → `matches` ไม่มีเวลาสิ้นสุด/ระยะเวลา (DBA-10)
  - `FR-03.2` / `FR-08.1` (`third_place_rule = single`) → `matches` ไม่มี `loser_next_match_id` (DBA-11)
  - `FR-10.1` (Web Push) → `push_subscriptions` ไม่มี `p256dh`/`auth` และไม่มี Notification Outbox/Log (DBA-15)
- **Entity ที่ไม่สามารถระบุความเกี่ยวข้องกับระบบได้ (Orphan Entity):** ไม่พบ — ทั้ง 20 ตารางมีบทบาทชัดเจนในระบบ

## 9. Findings Register — Database Design

{summary_table(fs)}

### 9.1 รายละเอียดพร้อมหลักฐาน

#### DBA-01 — All 20 tables

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 3 · Col C · ID/Entity: ลำดับ (No.)<br>“คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types)”<br><br>`Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at”<br><br>`Database` · Row 11 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: teams<br>“id (PK), event_id (FK), name, short_name, color_hex, logo_url, created_at” |
| Audit Finding / Explanation | จาก 162 คอลัมน์ มีเพียง 40 คอลัมน์ (24.7%) ที่ระบุ Data Type/Enum (ดูสถิติใน 05_Database_Audit) และไม่มีการระบุ Length/Precision, Nullability (ยกเว้น 7 คอลัมน์ที่ระบุ nullable), Default ในทุกตาราง ชนิดของ PK/FK ก็ไม่ระบุ |
| Recommendation | จัดทำ Data Dictionary ระดับคอลัมน์ หรือ DDL ฉบับอ้างอิง |

#### DBA-02 — Status/enum columns

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…”<br><br>`Database` · Row 19 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: news<br>“id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)” |
| Audit Finding / Explanation | ไม่ระบุค่าที่เป็นไปได้ของ events.status, matches.status ('5 สถานะ'), matches.result_status, matches.next_slot, news.status, divisions.score_type และ audit_logs.action มีเพียง divisions.format ที่มี CHECK |
| Recommendation | กำหนด Enum/CHECK และ State Transition ของทุกสถานะ |

#### DBA-03 — Tenant isolation (RULE-01)

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **CRITICAL** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 27 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-01<br>“ทุก Query ในระดับงานต้องมี WHERE event_id = :resolved_event_id เสมอ (ห้ามรับ event_id ตรงจาก Request Body โดยไม่ผ่าน Middleware ตรวจสอบสิทธิ์)”<br><br>`Database` · Row 27 · Col E — ตารางที่เกี่ยวข้อง (Affected Tables) · ID/Entity: RULE-01<br>“ทุกตารางระดับ Tenant ยกเว้น users”<br><br>`Database` · Row 4 · Col E — ความสัมพันธ์ระหว่างตาราง (Relationships & FK) · ID/Entity: events<br>“1:N กับทุกตารางระดับงาน (Tenants)”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…” |
| Audit Finding / Explanation | RULE-01 บังคับ 'ทุก Query ระดับงานต้องมี WHERE event_id' กับ 'ทุกตารางระดับ Tenant' แต่ 7 ตาราง (divisions, entries, matches, match_entries, match_rosters, placements, scorekeeper_assignments) ไม่มีคอลัมน์ event_id และ E4 'events 1:N กับทุกตารางระดับงาน' ไม่เป็นจริง อีกทั้งไม่มี Composite FK บังคับว่า FK ที่อ้างข้ามตารางต้องอยู่ในงานเดียวกัน (เช่น entries.team_id กับ division, event_memberships.team_id, sports.default_venue_id, match_rosters.athlete_id, certificates.athlete_id) ข้อมูลข้าม Tenant จึงอ้างถึงกันได้ |
| Recommendation | เพิ่ม event_id ในตารางลูกพร้อม Composite FK (id, event_id) หรือกำหนด RULE-01 ให้ใช้ Join-path ที่บังคับใช้ได้จริง และพิจารณา PostgreSQL Row-Level Security |

#### DBA-04 — Primary keys

| Field | Value |
|---|---|
| Status | **NEEDS CONFIRMATION** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at” |
| Audit Finding / Explanation | ไม่ระบุชนิด PK (UUID หรือ Serial) ถ้าใช้ Serial และนำ ID ไปใส่ใน URL จะถูกไล่เดา ID (Enumeration) ได้ง่ายขึ้น |
| Recommendation | ตัดสินใจชนิด PK (ข้อเสนอ: UUID v7 / ULID) |

#### DBA-05 — Referential actions / soft delete

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 3 · Col E · ID/Entity: ลำดับ (No.)<br>“ความสัมพันธ์ระหว่างตาราง (Relationships & FK)”<br><br>`Database` · Row 2 · Col A · ID/Entity: PostgreSQL 16 Engine \| Strict Foreign Key Constrai…<br>“PostgreSQL 16 Engine \| Strict Foreign Key Constraints \| Multi-Tenant Data Isolation (event_id) \| JSONB Config Fields” |
| Audit Finding / Explanation | ไม่กำหนด ON DELETE/ON UPDATE ของ FK และไม่มีกลยุทธ์ Soft delete (ไม่มี deleted_at ในตารางใด) ถ้าลบทีม/กีฬา/งาน อาจลบผลแข่งตามไปด้วย (CASCADE) หรือลบไม่ได้ (RESTRICT) ไม่มีนิยาม |
| Recommendation | กำหนด Referential action ต่อ FK และนโยบาย Soft delete/Archive |

#### DBA-06 — Audit columns

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 8 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: venues<br>“id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR)”<br><br>`Database` · Row 9 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: sports<br>“id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active”<br><br>`Database` · Row 19 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: news<br>“id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…” |
| Audit Finding / Explanation | created_at ไม่มีใน 11 ตาราง (venues, sports, divisions, athletes, entries, matches, match_entries, match_rosters*, placements, news, scorekeeper_assignments; *มี checked_in_at แทน) updated_at มีเฉพาะ matches และไม่มี created_by/updated_by |
| Recommendation | ใช้ชุด Audit columns มาตรฐานในทุกตาราง |

#### DBA-07 — disputes

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 33 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-11.2<br>“Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล”<br><br>`Database` · Row 22 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: audit_logs<br>“id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at” |
| Audit Finding / Explanation | ไม่มีตาราง disputes รองรับ FR-11.2 (หลักฐาน, สถานะ, ผู้ตัดสิน, ผลการตัดสิน, เวลา) มีเพียง audit_logs.dispute_note ซึ่งเป็น Log ไม่ใช่ Workflow entity |
| Recommendation | เพิ่มตาราง disputes (+ dispute_attachments) |

#### DBA-08 — entry_athletes

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 12 · Col E — ความสัมพันธ์ระหว่างตาราง (Relationships & FK) · ID/Entity: athletes<br>“N:1 กับ events, teams; M:N กับ entries/matches”<br><br>`Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)”<br><br>`FR` · Row 13 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.2<br>“Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น” |
| Audit Finding / Explanation | E12 ระบุ athletes 'M:N กับ entries/matches' แต่ไม่มีตารางเชื่อม athlete-entry มีเพียง match_rosters ระดับแมตช์ จึงตรวจโควตาต่อกีฬา/รุ่น (FR-04.2) ไม่ได้ และระบุผู้รับเกียรติบัตร (FR-08.4) ไม่ได้ |
| Recommendation | เพิ่ม entry_athletes(entry_id, athlete_id, status) พร้อม UNIQUE |

#### DBA-09 — RULE-04 idempotency

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 30 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-04<br>“การส่งผลคะแนนจาก PWA Offline Queue ต้องแนบ client_request_id และ updated_at เพื่อป้องกันการบันทึกซ้ำซ้อน (Duplicate Entry) หรือการเขียนทับผลที่มีสถานะใหม่กว่าบนเซิร์ฟเวอร์”<br><br>`Database` · Row 30 · Col E — ตารางที่เกี่ยวข้อง (Affected Tables) · ID/Entity: RULE-04<br>“matches, match_entries”<br><br>`Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)” |
| Audit Finding / Explanation | RULE-04 กำหนดให้แนบ client_request_id และ updated_at กับ matches และ match_entries แต่ไม่มีคอลัมน์ client_request_id หรือตาราง Idempotency และ match_entries ไม่มี updated_at |
| Recommendation | เพิ่ม idempotency_keys(user_id, client_request_id UNIQUE, ...) และคอลัมน์ version/updated_at สำหรับ Optimistic locking |

#### DBA-10 — matches timing

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…”<br><br>`FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)” |
| Audit Finding / Explanation | matches มีเพียง start_at ไม่มี end_at/estimated_duration การตรวจเวลาชน (FR-05.2) และ Auto-Scheduler (FR-05.3) จึงคำนวณช่วงเวลาที่ซ้อนทับกันไม่ได้ |
| Recommendation | เพิ่ม scheduled_end_at หรือ duration (ระดับ division/sport) และ buffer |

#### DBA-11 — Bracket structure

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)” |
| Audit Finding / Explanation | มีเพียง next_match_id/next_slot สำหรับผู้ชนะ ไม่มี loser_next_match_id จึงทำแมตช์ชิงอันดับ 3 (third_place_rule = single) ไม่ได้ และไม่มี stage/group reference สำหรับ group_knockout (มีเพียง entries.group_name) |
| Recommendation | เพิ่ม loser_next_match_id/loser_next_slot, stage และ group_id (หรือตาราง groups) |

#### DBA-12 — Outcome / entry status

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)”<br><br>`Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)” |
| Audit Finding / Explanation | match_entries.outcome มีเพียง win/loss/draw/bye ไม่มี walkover/forfeit/disqualified/no_contest, entries ไม่มี status (withdrawn/disqualified) และไม่มีคอลัมน์ rank/position สำหรับแมตช์ที่มีผู้แข่งหลายราย (format = ranking) |
| Recommendation | ขยาย enum outcome, เพิ่ม entries.status และ match_entries.position |

#### DBA-13 — RULE-03 unlock state

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 29 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-03<br>“ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ)”<br><br>`Database` · Row 22 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: audit_logs<br>“id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at” |
| Audit Finding / Explanation | RULE-03 ต้อง 'ปลดล็อกและบันทึกเหตุผล' แต่ matches ไม่มีฟิลด์สถานะการปลดล็อก (unlocked_by/unlocked_at/unlock_expires) และ audit_logs ไม่มีคอลัมน์ reason |
| Recommendation | เพิ่มฟิลด์ Unlock และ audit_logs.reason (NOT NULL สำหรับ action ประเภท unlock) |

#### DBA-14 — athletes uniqueness

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 12 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: athletes<br>“UNIQUE(event_id, student_code), UNIQUE(e_id_qr_token)”<br><br>`Overview & Architecture` · Row 8 · Col B · ID/Entity: 3) กีฬาสัมพันธ์สถาบัน:<br>“พ.จ.น.ก. สัมพันธ์ (4 มหาวิทยาลัยราชภัฏ) - รองรับหลายชนิดกีฬา อันดับ 3 ร่วม เกียรติบัตรออนไลน์ E-Certificate และ OBS Live Overlay”<br><br>`Overview & Architecture` · Row 7 · Col B · ID/Entity: 2) กีฬาสีโรงเรียน/หน่วยงาน:<br>“การแข่งขันกีฬาสี 4–6 สี พร้อมระบบ Digital E-ID ตรวจสอบสิทธิ์นักกีฬา และ Live Scoreboard รองรับผู้ชมจำนวนมาก” |
| Audit Finding / Explanation | UNIQUE(event_id, student_code) จะชนกันในงานกีฬาสัมพันธ์ 4 มหาวิทยาลัย (Overview B8) ที่รหัสนักศึกษาต่างสถาบันอาจซ้ำกัน และกีฬาสีโรงเรียน/หน่วยงาน (B7) อาจไม่มี 'รหัสนักศึกษา' |
| Recommendation | ใช้ UNIQUE(event_id, institution/team scope, student_code) หรือเพิ่ม identifier_type และกำหนดว่า student_code nullable หรือไม่ |

#### DBA-15 — push_subscriptions

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 23 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: push_subscriptions<br>“id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at” |
| Audit Finding / Explanation | ไม่มีคอลัมน์ keys (p256dh/auth) ที่ Web Push ต้องใช้, ไม่มี UNIQUE endpoint, ไม่มีประเภทการแจ้งเตือนที่สมัคร, สถานะ active และไม่ระบุความหมายของ team_id = NULL |
| Recommendation | เพิ่ม p256dh, auth, preferences, is_active, last_error และ UNIQUE(endpoint) |

#### DBA-16 — certificates

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 18 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: certificates<br>“id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP)”<br><br>`Database` · Row 18 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: certificates<br>“UNIQUE(verify_code)” |
| Audit Finding / Explanation | ไม่มี status/revoked_at/revoked_reason และไม่มี UNIQUE(placement_id, athlete_id) จึงออกเกียรติบัตรซ้ำได้ และยกเลิกไม่ได้เมื่อผลเปลี่ยน |
| Recommendation | เพิ่มสถานะและ Unique |

#### DBA-17 — Missing constraints

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 11 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: teams<br>“INDEX(event_id)”<br><br>`Database` · Row 10 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: divisions<br>“CHECK (format IN ('knockout','round_robin','group_knockout','ranking','esports'))”<br><br>`Database` · Row 15 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: match_entries<br>“UNIQUE(match_id, entry_id)”<br><br>`Database` · Row 7 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: refresh_tokens<br>“INDEX(user_id), INDEX(token_hash)”<br><br>`Database` · Row 6 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: event_memberships<br>“UNIQUE(user_id, event_id)” |
| Audit Finding / Explanation | ขาด UNIQUE: teams(event_id,name), divisions(sport_id,name), match_entries(match_id,slot), refresh_tokens(token_hash) (ปัจจุบันเป็นแค่ INDEX), venues(qr_code_token), push_subscriptions(endpoint) และขาด CHECK: team_id ต้องมีเมื่อ role = team_manager, color_hex format, map_lat/lng range, next_match_id ≠ id |
| Recommendation | เพิ่ม Constraint ตามรายการ |

#### DBA-18 — FK indexes

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 10 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: divisions<br>“CHECK (format IN ('knockout','round_robin','group_knockout','ranking','esports'))”<br><br>`Database` · Row 6 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: event_memberships<br>“UNIQUE(user_id, event_id)”<br><br>`Database` · Row 17 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: placements<br>“UNIQUE(division_id, entry_id), ไม่ตั้ง UNIQUE บน rank” |
| Audit Finding / Explanation | PostgreSQL ไม่สร้าง Index ให้ FK อัตโนมัติ แต่ FK หลายตัวไม่มี Index: divisions.sport_id (ตารางนี้ไม่มี Index เลย), event_memberships.event_id, entries.team_id, match_entries.entry_id, match_rosters.athlete_id, placements.entry_id, certificates.placement_id, scorekeeper_assignments.sport_id, matches.next_match_id |
| Recommendation | เพิ่ม Index ให้ FK ที่ใช้ Join/Lookup |

#### DBA-19 — Normalization

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 16 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_rosters<br>“id (PK), match_id (FK), athlete_id (FK), entry_id (FK), checked_in_at (TIMESTAMP), checked_in_by (FK users)”<br><br>`Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)”<br><br>`Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at” |
| Audit Finding / Explanation | พบ Denormalization ที่ยังไม่ระบุเหตุผลหรือ Constraint ป้องกันความไม่สอดคล้อง: match_rosters.entry_id (หาได้จาก athlete→team→entry), match_entries.score_display (คำนวณจาก score_detail ได้) และ events.institution_name ที่ซ้ำกันหลายงาน (ไม่มีตาราง institutions) ทำให้สรุปรายงานรายสถาบันทำได้ยาก |
| Recommendation | ระบุเหตุผลและเพิ่ม Constraint/Trigger หรือ Normalize |

#### DBA-20 — JSONB

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)”<br><br>`Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)” |
| Audit Finding / Explanation | JSONB 4 ฟิลด์ (theme_config, tie_breaker_rules, score_detail, old/new_value) ไม่มี Schema ทำให้ตรวจข้อมูลไม่ได้และแต่ละ Client อาจเขียนรูปแบบต่างกัน |
| Recommendation | กำหนด JSON Schema และ Validate ฝั่ง API |

#### DBA-21 — events / sports attributes

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at”<br><br>`Database` · Row 9 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: sports<br>“id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active” |
| Audit Finding / Explanation | events ไม่มีวันเริ่ม-สิ้นสุดงาน, Timezone, ช่วงรับสมัคร, approved_by/cloned_from และ sports ไม่มีประเภทกีฬา (ทีม/บุคคล) และจำนวนนักกีฬาขั้นต่ำ |
| Recommendation | เพิ่มคอลัมน์ตาม Requirement ที่ยืนยัน |

#### DBA-22 — audit_logs

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 22 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: audit_logs<br>“id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at” |
| Audit Finding / Explanation | ไม่ระบุว่า event_id เป็น nullable (การกระทำระดับแพลตฟอร์มของ Super Admin), ชนิดของ ip_address (INET), ไม่มี user_agent/reason, ไม่ระบุ Append-only/Retention และนำ dispute_note มารวมใน Log |
| Recommendation | แยก Dispute ออก และกำหนดให้ Log เป็น Append-only พร้อม Retention |

#### DBA-23 — Naming

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 9 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: sports<br>“id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active”<br><br>`Database` · Row 23 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: push_subscriptions<br>“id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at” |
| Audit Finding / Explanation | ตั้งชื่อไม่สม่ำเสมอ (cover_image กับ *_url, endpoint_or_line_id เป็นคอลัมน์หลายความหมาย) |
| Recommendation | กำหนด Naming Convention |

#### DBA-24 — users

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 5 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: users<br>“id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at” |
| Audit Finding / Explanation | ไม่มี failed_login_count/locked_until, password_changed_at, last_login_at, updated_at, must_change_password ไม่ระบุว่า username/email ไม่แยกตัวพิมพ์เล็ก-ใหญ่ (citext) และไม่ระบุว่า email เป็น nullable สำหรับบัญชี Scorekeeper หรือไม่ |
| Recommendation | เพิ่มคอลัมน์ด้าน Account security |

#### DBA-25 — PII retention

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 12 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: athletes<br>“id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN)”<br><br>`NFR` · Row 6 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-04<br>“Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน” |
| Audit Finding / Explanation | athletes เก็บ full_name, student_code, photo_url แต่ไม่มีนโยบาย Retention/Deletion/Consent และ Backup ระบุเพียง 'Backup รายวัน' |
| Recommendation | กำหนด Retention และ Purge หลังจบงาน (NEEDS CONFIRMATION) |

#### DBA-26 — media_assets / news

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 20 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: media_assets<br>“id (PK), event_id (FK), match_id (FK nullable), file_url, caption, uploaded_by (FK users), created_at”<br><br>`Database` · Row 20 · Col F — วัตถุประสงค์และบทบาทในระบบ (Purpose & Architectural Role) · ID/Entity: media_assets<br>“คลังภาพบรรยากาศการแข่งขันและสื่อประกอบข่าว”<br><br>`Database` · Row 19 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: news<br>“id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at” |
| Audit Finding / Explanation | media_assets ระบุวัตถุประสงค์ว่า 'สื่อประกอบข่าว' แต่ไม่มี news_id, mime_type, size และ news ไม่มี created_at/updated_at และ category เป็นข้อความอิสระ |
| Recommendation | เพิ่มความสัมพันธ์และ Metadata |

#### DBA-27 — placements / RULE-02

| Field | Value |
|---|---|
| Status | **CONFIRMED** |
| Severity | **INFO** |
| Fix Priority | P4-Future |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 17 · Col D — ดัชนีและเงื่อนไข (Indexes & Unique Constraints) · ID/Entity: placements<br>“UNIQUE(division_id, entry_id), ไม่ตั้ง UNIQUE บน rank”<br><br>`Database` · Row 28 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-02<br>“คำนวณตารางเหรียญจาก placements และคำนวณตารางคะแนนจาก match_entries แบบ Real-time/Cached Query ไม่เก็บยอดรวมซ้ำซ้อนในตาราง teams” |
| Audit Finding / Explanation | การไม่ตั้ง UNIQUE บน rank สอดคล้องกับ 'อันดับ 3 ร่วม' (FR-03.2/FR-08.3/divisions.third_place_rule) และ RULE-02 ที่ไม่เก็บยอดรวมซ้ำซ้อนเป็นแนวทางที่ถูกต้อง |
| Recommendation | เพิ่ม CHECK ความสอดคล้อง rank↔medal_type |

#### DBA-28 — Relationship docs

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 5 · Col E — ความสัมพันธ์ระหว่างตาราง (Relationships & FK) · ID/Entity: users<br>“1:N กับ event_memberships, refresh_tokens”<br><br>`Database` · Row 12 · Col E — ความสัมพันธ์ระหว่างตาราง (Relationships & FK) · ID/Entity: athletes<br>“N:1 กับ events, teams; M:N กับ entries/matches” |
| Audit Finding / Explanation | E5 ระบุ users 1:N เพียง event_memberships, refresh_tokens แต่ยังมี FK จาก news.author_id, media_assets.uploaded_by, audit_logs.user_id, matches.reported_by/verified_by, match_rosters.checked_in_by และ E12 ระบุ M:N กับ entries ที่ไม่มีตารางรองรับ |
| Recommendation | ปรับคำอธิบายความสัมพันธ์ให้ตรงกับ Schema และจัดทำ ERD |

#### DBA-29 — Integrity checks

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…”<br><br>`Database` · Row 21 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: scorekeeper_assignments<br>“id (PK), membership_id (FK event_memberships), sport_id (FK sports)” |
| Audit Finding / Explanation | next_match_id ไม่มีการป้องกัน Cycle/ต่าง Division และ scorekeeper_assignments ไม่ตรวจว่า membership.role = scorekeeper และกีฬาอยู่งานเดียวกัน |
| Recommendation | เพิ่ม Constraint/Trigger หรือ Domain validation |
