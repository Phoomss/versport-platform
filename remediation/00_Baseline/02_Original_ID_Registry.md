# 02 — Original ID Registry (Phase 0 Baseline)

> **วัตถุประสงค์:** บันทึก ID ดั้งเดิมทั้งหมดจากไฟล์ Excel ต้นฉบับและรายงาน Audit เพื่อใช้เป็น Master ID Registry สำหรับการรักษา ID เดิม (ห้ามเปลี่ยนหรือนำ ID เดิมกลับมาใช้ซ้ำตาม Rule §4.3)
> **วันที่ตรวจสอบ:** 2026-12-07

## 1. สรุปจำนวน Original IDs

| ประเภท ID | แหล่งต้นฉบับ | จำนวน | ช่วงรหัส / รูปแบบ | ซ้ำหรือไม่ |
|---|---|---:|---|---|
| Functional Requirements (`FR-*`) | `FR!A4:A35` | 32 | `FR-01.1` … `FR-12.2` | ไม่ซ้ำ (0 duplicate) |
| Non-Functional Requirements (`NFR-*`) | `NFR!A3:A9` | 7 | `NFR-01` … `NFR-07` | ไม่ซ้ำ (0 duplicate) |
| Core Test Cases (`T01..T10`) | `NFR!A14:A23` | 10 | `T01` … `T10` | ไม่ซ้ำ (0 duplicate) |
| Roles (ไม่มี Role ID ในต้นฉบับ) | `RBAC!B2:F2` | 5 | 5 Role Names (ไม่มี Role ID) | ไม่ซ้ำ |
| Middleware Layers | `RBAC!A16:B19` | 4 | ชั้นที่ 1 … ชั้นที่ 4 | ไม่ซ้ำ |
| Database Entities (Tables) | `Database!B4:B23` | 20 | 20 Tables (162 Columns) | ไม่ซ้ำ (0 duplicate) |
| Architectural / Integrity Rules (`RULE-*`) | `Database!A27:A30` | 4 | `RULE-01` … `RULE-04` | ไม่ซ้ำ (0 duplicate) |
| Audit Findings | `audit/core-specification/02..07` | 134 | `SRC-*`, `FRA-*`, `NFRA-*`, `RBA-*`, `DBA-*`, `BRA-*`, `XDA-*` | ไม่ซ้ำ (0 duplicate) |
| Audit Gaps (`GAP-*`) | `08_Gap_Analysis.md` | 40 | `GAP-01` … `GAP-40` | ไม่ซ้ำ (0 duplicate) |
| Audit Risks (`RISK-*`) | `09_Risk_Register.md` | 20 | `RISK-01` … `RISK-20` | ไม่ซ้ำ (0 duplicate) |

## 2. Functional Requirement IDs (`FR!A4:G35` — 32 IDs)

| Row | FR ID | Module | Phase | Source Ref | Stack | Status (Excel) |
|---:|---|---|---|---|---|---|
| 4 | `FR-01.1` | Multi-Tenant & Theme Studio | Phase 1 | `A-F01` | Fullstack | Not Started |
| 5 | `FR-01.2` | Multi-Tenant & Theme Studio | Phase 1 | `A-F01` | Fullstack | Not Started |
| 6 | `FR-01.3` | Multi-Tenant & Theme Studio | Phase 1 | `NFR-05` | Frontend | Not Started |
| 7 | `FR-02.1` | CMS ข่าวสารและสื่อ (News) | Phase 1 | `A-F02` | Fullstack | Not Started |
| 8 | `FR-02.2` | CMS ข่าวสารและสื่อ (News) | Phase 2 | `CMS` | Fullstack | Not Started |
| 9 | `FR-02.3` | CMS ข่าวสารและสื่อ (News) | Phase 1 | `A-F02` | Frontend | Not Started |
| 10 | `FR-03.1` | CMS กีฬาและกติกา (Sports) | Phase 1 | `A-F03` | Fullstack | Not Started |
| 11 | `FR-03.2` | CMS กีฬาและกติกา (Sports) | Phase 1 | `A-F03, A-F07` | Backend/Frontend | Not Started |
| 12 | `FR-04.1` | ทีม นักกีฬา และ E-ID | Phase 1 | `A-F04` | Backend/Frontend | Not Started |
| 13 | `FR-04.2` | ทีม นักกีฬา และ E-ID | Phase 2 | `B-Scope` | Fullstack | Not Started |
| 14 | `FR-04.3` | ทีม นักกีฬา และ E-ID | Phase 2 | `Differentiator` | Fullstack | Not Started |
| 15 | `FR-05.1` | สนาม แผนที่ และตารางแข่ง | Phase 1 | `A-F05` | Fullstack | Not Started |
| 16 | `FR-05.2` | สนาม แผนที่ และตารางแข่ง | Phase 1 | `A-F05, B-F04` | Backend/Frontend | Not Started |
| 17 | `FR-05.3` | สนาม แผนที่ และตารางแข่ง | Phase 3 | `C06` | Backend | Not Started |
| 18 | `FR-05.4` | สนาม แผนที่ และตารางแข่ง | Phase 1 | `B-F01` | Frontend | Not Started |
| 19 | `FR-06.1` | เช็กอินสนามและ Scorekeeper PWA | Phase 2 | `Differentiator` | Fullstack | Not Started |
| 20 | `FR-06.2` | เช็กอินสนามและ Scorekeeper PWA | Phase 1 | `A-F06` | Fullstack | Not Started |
| 21 | `FR-06.3` | เช็กอินสนามและ Scorekeeper PWA | Phase 2 | `NFR-02` | Frontend | Not Started |
| 22 | `FR-07.1` | Real-Time Live & OBS Overlay | Phase 2 | `B-F09` | Fullstack | Not Started |
| 23 | `FR-07.2` | Real-Time Live & OBS Overlay | Phase 2 | `Differentiator` | Fullstack | Not Started |
| 24 | `FR-08.1` | Bracket อันดับ เหรียญ และ E-Cert | Phase 1 | `A-F07, B-F05` | Fullstack | Not Started |
| 25 | `FR-08.2` | Bracket อันดับ เหรียญ และ E-Cert | Phase 3 | `Tournament` | Backend | Not Started |
| 26 | `FR-08.3` | Bracket อันดับ เหรียญ และ E-Cert | Phase 1 | `A-F07, B-F06` | Fullstack | Not Started |
| 27 | `FR-08.4` | Bracket อันดับ เหรียญ และ E-Cert | Phase 3 | `Differentiator` | Backend/Frontend | Not Started |
| 28 | `FR-09.1` | Fan Mode, PR Card และผู้พัฒนา | Phase 2 | `B-F08` | Frontend | Not Started |
| 29 | `FR-09.2` | Fan Mode, PR Card และผู้พัฒนา | Phase 3 | `Differentiator` | Frontend | Not Started |
| 30 | `FR-09.3` | Fan Mode, PR Card และผู้พัฒนา | Phase 1 | `A-F08, B-F07` | Frontend | Not Started |
| 31 | `FR-10.1` | ระบบแจ้งเตือนหลายช่องทาง | Phase 3 | `B-F09` | Backend | Not Started |
| 32 | `FR-11.1` | Audit Log และข้อพิพาทผลแข่ง | Phase 3 | `Integrity` | Backend/Frontend | Not Started |
| 33 | `FR-11.2` | Audit Log และข้อพิพาทผลแข่ง | Phase 3 | `Integrity` | Fullstack | Not Started |
| 34 | `FR-12.1` | Auth, Multi-Tenant RBAC & Export | Phase 1 | `B-F03, A-D07` | Backend/Frontend | Not Started |
| 35 | `FR-12.2` | Auth, Multi-Tenant RBAC & Export | Phase 3 | `B-F10` | Backend | Not Started |

## 3. Non-Functional Requirement IDs (`NFR!A3:E9` — 7 IDs)

| Row | NFR ID | Category | Traceability Ref |
|---:|---|---|---|
| 3 | `NFR-01` | Usability & PWA | `A-D02, T03, T04` |
| 4 | `NFR-02` | Performance & Real-Time | `T04, WebSocket` |
| 5 | `NFR-03` | Security & Tenant Isolation | `T06, T09, A-D07` |
| 6 | `NFR-04` | Offline Reliability & Integrity | `T05, T07, T10` |
| 7 | `NFR-05` | Accessibility | `FR-01.3, B-F02` |
| 8 | `NFR-06` | Scalability & Multi-Tenancy | `Multi-Tenant` |
| 9 | `NFR-07` | Deployability (A-D04) | `T08, A-D04` |

## 4. Core Test Case IDs (`NFR!A14:D23` — 10 IDs)

| Row | Test ID | Related FR / NFR |
|---:|---|---|
| 14 | `T01` | `FR-01.2` |
| 15 | `T02` | `FR-04.2, FR-04.3` |
| 16 | `T03` | `FR-05.2, FR-05.3` |
| 17 | `T04` | `FR-06.1, FR-07.1, FR-07.2` |
| 18 | `T05` | `FR-08.1, FR-08.3, FR-08.4` |
| 19 | `T06` | `NFR-03` |
| 20 | `T07` | `FR-08.1, FR-11.1` |
| 21 | `T08` | `NFR-07, A-D04` |
| 22 | `T09` | `FR-01.3, NFR-05` |
| 23 | `T10` | `FR-06.3, NFR-04` |

## 5. RBAC Roles & Middleware Layers (`RBAC` Sheet)

| Col | Role Name (ต้นฉบับ) | Role ID ในต้นฉบับ |
|---|---|---|
| B2 | Public / Fan (ผู้ชมทั่วไป) | *MISSING (ไม่มี Role ID ใน Excel)* |
| C2 | Scorekeeper (ผู้บันทึกคะแนน) | *MISSING (ไม่มี Role ID ใน Excel)* |
| D2 | Team Manager (ผู้จัดการทีม) | *MISSING (ไม่มี Role ID ใน Excel)* |
| E2 | Event Admin (แอดมินสถาบัน) | *MISSING (ไม่มี Role ID ใน Excel)* |
| F2 | Super Admin (แอดมินกลาง) | *MISSING (ไม่มี Role ID ใน Excel)* |

| Row | Layer | Middleware Function |
|---:|---|---|
| 16 | ชั้นที่ 1 | `authenticateJWT` |
| 17 | ชั้นที่ 2 | `resolveEventFromSlug` |
| 18 | ชั้นที่ 3 | `authorizeEventRole` |
| 19 | ชั้นที่ 4 | `checkSportScope / checkTeamScope` |

## 6. Database Entity IDs & Columns (`Database!A4:F23` — 20 Tables / 162 Columns)

| Row | No. | Table Name | Cols | Column Names |
|---:|---:|---|---:|---|
| 4 | 1 | `events` | 13 | `id`, `slug`, `institution_name`, `name`, `description`, `team_label`, `logo_url`, `hero_banner_url`, `favicon_url`, `theme_config`, `status`, `is_public`, `created_at` |
| 5 | 2 | `users` | 8 | `id`, `username`, `email`, `password_hash`, `full_name`, `is_super_admin`, `is_active`, `created_at` |
| 6 | 3 | `event_memberships` | 6 | `id`, `user_id`, `event_id`, `role`, `team_id`, `created_at` |
| 7 | 4 | `refresh_tokens` | 6 | `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`, `created_at` |
| 8 | 5 | `venues` | 8 | `id`, `event_id`, `name`, `location_note`, `map_lat`, `map_lng`, `map_image_url`, `qr_code_token` |
| 9 | 6 | `sports` | 13 | `id`, `event_id`, `name`, `slug`, `icon_url`, `cover_image`, `description`, `rules_content`, `rulebook_url`, `default_venue_id`, `contact_info`, `max_athletes_per_team`, `is_active` |
| 10 | 7 | `divisions` | 7 | `id`, `sport_id`, `name`, `format`, `third_place_rule`, `score_type`, `tie_breaker_rules` |
| 11 | 8 | `teams` | 7 | `id`, `event_id`, `name`, `short_name`, `color_hex`, `logo_url`, `created_at` |
| 12 | 9 | `athletes` | 8 | `id`, `event_id`, `team_id`, `student_code`, `full_name`, `photo_url`, `e_id_qr_token`, `is_verified` |
| 13 | 10 | `entries` | 5 | `id`, `division_id`, `team_id`, `group_name`, `seed_number` |
| 14 | 11 | `matches` | 15 | `id`, `division_id`, `venue_id`, `round_number`, `match_number`, `start_at`, `status`, `is_bye`, `next_match_id`, `next_slot`, `result_status`, `obs_overlay_token`, `reported_by`, `verified_by`, `updated_at` |
| 15 | 12 | `match_entries` | 8 | `id`, `match_id`, `entry_id`, `slot`, `score_numeric`, `score_display`, `score_detail`, `outcome` |
| 16 | 13 | `match_rosters` | 6 | `id`, `match_id`, `athlete_id`, `entry_id`, `checked_in_at`, `checked_in_by` |
| 17 | 14 | `placements` | 6 | `id`, `division_id`, `entry_id`, `rank`, `medal_type`, `points` |
| 18 | 15 | `certificates` | 7 | `id`, `event_id`, `placement_id`, `athlete_id`, `verify_code`, `pdf_url`, `issued_at` |
| 19 | 16 | `news` | 12 | `id`, `event_id`, `author_id`, `title`, `slug`, `category`, `content`, `cover_image`, `is_pinned`, `is_ticker`, `status`, `published_at` |
| 20 | 17 | `media_assets` | 7 | `id`, `event_id`, `match_id`, `file_url`, `caption`, `uploaded_by`, `created_at` |
| 21 | 18 | `scorekeeper_assignments` | 3 | `id`, `membership_id`, `sport_id` |
| 22 | 19 | `audit_logs` | 11 | `id`, `event_id`, `user_id`, `action`, `target_table`, `target_id`, `old_value`, `new_value`, `dispute_note`, `ip_address`, `created_at` |
| 23 | 20 | `push_subscriptions` | 6 | `id`, `event_id`, `team_id`, `channel`, `endpoint_or_line_id`, `created_at` |

## 7. Data Integrity Rule IDs (`Database!A27:F30` — 4 IDs)

| Row | Rule ID | Rule Name | Ref |
|---:|---|---|---|
| 27 | `RULE-01` | Tenant Isolation | `NFR-03, T06` |
| 28 | `RULE-02` | Medal Tally & Standings Real-time Computation | `FR-08.3, NFR-04` |
| 29 | `RULE-03` | Bracket Lock & Anti-Tampering Rule | `FR-08.1, FR-11.1, T07` |
| 30 | `RULE-04` | Offline Queue Idempotency | `FR-06.3, NFR-04, T10` |

## 8. Gap IDs (`08_Gap_Analysis.md` — 40 IDs)

| Gap ID | Area | Audit Status | Description |
|---|---|---|---|
| `GAP-01` | Account | MISSING | การจัดการบัญชีผู้ใช้ (สร้าง/แก้ไข/ระงับ/ลบ, กำหนด Membership/Role, Super Admin สร้าง Event Admin) |
| `GAP-02` | Account | MISSING | จัดการรหัสผ่าน (เปลี่ยน, ลืม/รีเซ็ต, นโยบาย) |
| `GAP-03` | RBAC | MISSING | มอบหมาย/ถอน Scorekeeper กับกีฬา |
| `GAP-04` | Event | NEEDS CONFIRMATION | ยื่นคำขอเปิดงาน + อนุมัติ/ปฏิเสธ (Onboarding) |
| `GAP-05` | Event | MISSING | Event lifecycle: เปิด/ระงับ/เก็บถาวร และผลต่อการเข้าถึง |
| `GAP-06` | Registration | MISSING | อนุมัติ/ปฏิเสธนักกีฬา (Verification) พร้อมเหตุผล |
| `GAP-07` | Registration | MISSING | ช่วงเวลาเปิด-ปิดรับสมัคร |
| `GAP-08` | Registration | MISSING | จัดการ Entry (ส่งทีมลงรุ่น), Seed, Group |
| `GAP-09` | Registration | MISSING | ลงทะเบียนนักกีฬาเข้ากีฬา/รุ่น (Sport roster) เพื่อใช้ตรวจโควตา |
| `GAP-10` | Match | MISSING | Match status lifecycle (5 สถานะ) และ Transition |
| `GAP-11` | Result | MISSING | Workflow ส่งผล → ยืนยัน → รับรองเป็นทางการ |
| `GAP-12` | Result | MISSING | Walkover / Forfeit / No-show |
| `GAP-13` | Result | MISSING | Disqualification / Withdrawal |
| `GAP-14` | Schedule | MISSING | ยกเลิก/เลื่อน/ยุติกลางคัน และจัดตารางใหม่ |
| `GAP-15` | Bracket | MISSING | การตัดสินเมื่อผลเสมอใน Knockout |
| `GAP-16` | Bracket | MISSING | สร้างแมตช์ชิงอันดับ 3 (third_place_rule = single) |
| `GAP-17` | Bracket | MISSING | สร้าง/วาง Seed Bracket แบบ Manual ใน Phase 1 |
| `GAP-18` | Standings | MISSING | ตั้งค่าแต้ม ชนะ/เสมอ/แพ้ ต่อรุ่น |
| `GAP-19` | Ranking | NEEDS CONFIRMATION | บันทึกผลและจัดอันดับแบบ ranking (เวลา/ระยะ/บุคคล) |
| `GAP-20` | Qualification | MISSING | เลื่อนชั้นจากรอบแบ่งกลุ่มสู่ Knockout |
| `GAP-21` | Medal | MISSING | กฎเรียงตารางเหรียญและคะแนนถ้วยรวม |
| `GAP-22` | Integrity | MISSING | ย้อนผลต่อเนื่อง (Cascade) และคำนวณใหม่หลังปลดล็อก |
| `GAP-23` | Dispute | MISSING | การพิจารณาข้อพิพาทโดย Event Admin (สถานะ, กำหนดเวลา, ผลการตัดสิน) |
| `GAP-24` | Certificate | MISSING | หน้าตรวจสอบเกียรติบัตรสาธารณะ และการเพิกถอน/ออกใหม่ |
| `GAP-25` | Notification | MISSING | สมัคร/ยกเลิก/ตั้งค่าการแจ้งเตือน และ Log การส่ง |
| `GAP-26` | Reporting | MISSING | รายงานรวมระดับแพลตฟอร์มสำหรับ Super Admin |
| `GAP-27` | Privacy | MISSING | PDPA: Consent, Data minimization, Retention, สิทธิ์ของเจ้าของข้อมูล |
| `GAP-28` | Security | MISSING | การตรวจไฟล์อัปโหลด (ชนิด/ขนาด/SVG/PDF/มัลแวร์) |
| `GAP-29` | Eligibility | MISSING | กฎคุณสมบัตินักกีฬาต่อรุ่น |
| `GAP-30` | Audit | MISSING | ขยายขอบเขต Audit (อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน, Login, Super Admin) |
| `GAP-31` | NFR | MISSING | Availability target และ Maintenance window ช่วงวันแข่ง |
| `GAP-32` | NFR | MISSING | RPO/RTO, Retention, Off-site และ Restore test ของ Backup |
| `GAP-33` | NFR | MISSING | Monitoring, Alerting, Application/Error logging |
| `GAP-34` | NFR | MISSING | Compatibility (Browser/OS ขั้นต่ำ, iOS Web Push) |
| `GAP-35` | NFR | MISSING | Maintainability (Test coverage, Coding standard, API docs) |
| `GAP-36` | NFR | MISSING | Rate limiting / Brute-force protection |
| `GAP-37` | NFR | MISSING | Interoperability: LINE Messaging API, Web Push, OBS (โควตา/ข้อจำกัด) |
| `GAP-38` | NFR | NEEDS CONFIRMATION | Localization/Timezone (Asia/Bangkok, ภาษา, รูปแบบวันที่บนเกียรติบัตร) |
| `GAP-39` | NFR | MISSING | Capacity: จำนวนงาน/แมตช์/ผู้ชมพร้อมกันทั้งระบบ |
| `GAP-40` | Security | MISSING | Session management: อายุ/การหมุน Refresh Token, Logout all, Concurrent sessions |

## 9. Risk IDs (`09_Risk_Register.md` — 20 IDs)

| Risk ID | L | I | Score | Severity | Related Findings/Gaps | Description |
|---|---:|---:|---:|---|---|---|
| `RISK-01` | 4 | 5 | 20 | CRITICAL | DBA-03, XDA-06 | ข้อมูลรั่ว/ปนข้าม Tenant เนื่องจากตารางลูกไม่มี event_id และไม่มี Composite FK |
| `RISK-03` | 4 | 5 | 20 | CRITICAL | BRA-02, FRA-26, DBA-16 | ผลแข่ง/เหรียญ/เกียรติบัตรไม่สอดคล้องกันหลังปลดล็อกหรือหลังข้อพิพาท |
| `RISK-04` | 5 | 4 | 20 | CRITICAL | DBA-02, FRA-19 | ทีมพัฒนาตีความสถานะ/Workflow ต่างกันเพราะไม่มี Enum |
| `RISK-05` | 4 | 4 | 16 | CRITICAL | XDA-01 | ฟีเจอร์ Phase 1 ใช้งานไม่ได้ครบเพราะพึ่งพาฟีเจอร์ Phase 3 |
| `RISK-06` | 4 | 4 | 16 | CRITICAL | DBA-09, BRA-16, FRA-23 | บันทึกคะแนนซ้ำหรือเขียนทับผลใหม่ระหว่างซิงค์ออฟไลน์ หรือแก้ไขพร้อมกัน |
| `RISK-14` | 4 | 4 | 16 | CRITICAL | BRA-04, FRA-27 | ตัดสินอันดับ Round Robin ผิดหรือถูกโต้แย้งเพราะไม่มีกฎแต้ม/Tie-breaker |
| `RISK-02` | 3 | 5 | 15 | HIGH | RBA-08 | Event Admin ยึดบัญชีข้าม Tenant ผ่านการจัดการบัญชีกลาง |
| `RISK-16` | 5 | 3 | 15 | HIGH | FRA-01, FRA-02, FRA-04 | Scope creep / ประเมินงานผิด เพราะ FR ไม่ Atomic และไม่มี Acceptance Criteria |
| `RISK-07` | 4 | 3 | 12 | HIGH | DBA-10 | ตรวจเวลาชน/Auto-schedule ผิดเพราะไม่มีระยะเวลาแมตช์ |
| `RISK-08` | 3 | 4 | 12 | HIGH | BRA-08, DBA-12 | ไม่รองรับกีฬาประเภทบุคคล/ranking ทำให้ใช้งานจริงในกีฬาสีไม่ได้ |
| `RISK-09` | 3 | 4 | 12 | HIGH | RBA-16, RBA-07, GAP-27 | ละเมิด PDPA จากการเปิดเผยรูป/รหัสนักศึกษา/เกียรติบัตร |
| `RISK-10` | 3 | 4 | 12 | HIGH | RBA-17 | Brute-force/Credential stuffing เพราะไม่มี Rate limit/Lockout |
| `RISK-11` | 3 | 4 | 12 | HIGH | NFRA-08, GAP-31, GAP-33 | ระบบล่มช่วงแข่งเพราะไม่มีเป้า Capacity/Availability และไม่มีการตรวจ Monitoring |
| `RISK-15` | 4 | 3 | 12 | HIGH | RBA-02 | Team Manager ยื่นข้อพิพาทไม่ได้เพราะ Guard ขัดกับ Matrix |
| `RISK-19` | 3 | 4 | 12 | HIGH | RBA-06 | Super Admin มีสิทธิ์กว้างเกินจำเป็นและไม่มีการควบคุมเพิ่มเติม |
| `RISK-20` | 4 | 3 | 12 | HIGH | SRC-01 | ผู้มีส่วนได้ส่วนเสียเชื่อว่าสเปก 'สมบูรณ์' จากข้อความใน Overview จึงเริ่มพัฒนาก่อนแก้ช่องว่าง |
| `RISK-12` | 2 | 5 | 10 | MEDIUM | NFRA-06 | สูญเสียข้อมูลผลแข่งเพราะ Backup ไม่มี RPO/RTO และไม่ทดสอบ Restore |
| `RISK-17` | 3 | 3 | 9 | MEDIUM | DBA-14 | นักกีฬาซ้ำผิดพลาดในงานหลายสถาบัน (student_code ชนกัน) |
| `RISK-18` | 3 | 3 | 9 | MEDIUM | FRA-17, RBA-18 | E-ID QR ถูกแคปหน้าจอไปสวมสิทธิ์ |
| `RISK-13` | 4 | 2 | 8 | MEDIUM | SRC-07, FRA-33 | การแจ้งเตือน LINE ใช้งานไม่ได้ (LINE Notify ยุติแล้ว) / ค่าใช้จ่าย Messaging API |

## 10. ID Change Log (เริ่มต้นว่าง — บันทึกเฉพาะเมื่อมีการเพิ่ม ID ใหม่ตาม Rule §4.3)

| Change Date | New ID | Action | Parent / Related ID | Reason | Approval Status |
|---|---|---|---|---|---|
| — | — | ยังไม่มีการเปลี่ยนแปลง ID ใน Phase 0 | — | — | — |
