# 06 — Sports Business Rules & Edge Cases Audit

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ขอบเขตและแนวทาง

- ตรวจกฎทางธุรกิจและตรรกะการแข่งขันกีฬาที่ปรากฏจริงในไฟล์ (`Database!A27:F30`, `FR!E4:E35`, `Database!C9:C18`, `Overview!B6:B9`)
- **หลักการสำคัญ:** กีฬาแต่ละประเภท (ฟุตบอล, บาสเกตบอล, วอลเลย์บอล, แบดมินตัน, กรีฑา, ว่ายน้ำ, E-Sports) ใช้รูปแบบการแข่ง การคิดคะแนน และ Tie-breaker ต่างกัน **ห้ามสมมติว่าทุกกีฬาใช้กติกาเดียวกัน** กฎใดที่ไม่ได้อยู่ใน Excel จะระบุสถานะเป็น **PROPOSED** หรือ **NEEDS CONFIRMATION** อย่างชัดเจน
- Findings ในหมวด Business Rules: **18 รายการ** (CRITICAL 1 / HIGH 8 / MEDIUM 8 / LOW 0 / INFO 1)

## 2. การตรวจสอบกระบวนการแข่งขันกีฬาทั้ง 20 ด้าน (§8)

| # | กระบวนการ (Process) | สถานะใน Excel | หลักฐานที่มีอยู่ | ช่องว่างสำคัญ / สิ่งที่ต้องยืนยัน | Findings |
|---:|---|---|---|---|---|
| 1 | Sport / Sport Category | △ บางส่วน | `FR-03.1`, `sports` (name, rules, quota, active) | ไม่มีประเภทกีฬา (Team vs Individual), ไม่มีหมวดหมู่กีฬา, ไม่ระบุผลของการปิดกีฬา | FRA-13, DBA-21 |
| 2 | Competition Type | △ บางส่วน | `FR-03.2`, `divisions.format` (`knockout\|round_robin\|group_knockout\|ranking\|esports`) | `esports` ไม่ใช่รูปแบบการแข่ง; ไม่มี Double Elimination/Swiss (NEEDS CONFIRMATION); ไม่มีพารามิเตอร์แต่ละ Format | FRA-14 |
| 3 | Competition Registration | ✗ MISSING | `RBAC!D7` กล่าวถึง 'ก่อนปิดรับ' เท่านั้น | ไม่มีช่วงเวลาเปิด-ปิดรับสมัคร, สถานะการสมัคร, การยืนยันการสมัคร | GAP-07, FRA-16 |
| 4 | Team Registration | △ บางส่วน | `FR-04.1`, `teams`, `entries` (`UNIQUE(division_id, team_id)`) | 1 ทีมส่งได้ไม่เกิน 1 Entry ต่อรุ่น; ไม่รองรับกีฬาบุคคล/หลายคู่ต่อทีม; ไม่มี Entry status | FRA-15, BRA-08 |
| 5 | Athlete Registration | △ บางส่วน | `FR-04.2`, `FR-04.3`, `athletes` (`student_code`, `e_id_qr_token`, `is_verified`) | ไม่มี `entry_athletes` ตรวจโควตาต่อกีฬา; `UNIQUE(event_id, student_code)` ชนข้ามสถาบัน; ความหมาย 'กันซ้ำข้ามรุ่น' ขัดกับ M:N | FRA-16, DBA-08, DBA-14 |
| 6 | Eligibility Validation | ✗ MISSING | `Overview!B7` 'ตรวจสอบสิทธิ์นักกีฬา', `FR-04.2` 'โควตา/ชื่อซ้ำ' | ไม่มีกฎเพศ/อายุ/ชั้นปี/สังกัด/จำนวนกีฬาสูงสุดต่อนักกีฬา/สถานะนักศึกษา | BRA-10, GAP-29 |
| 7 | Competition Schedule | △ บางส่วน | `FR-05.2`, `FR-05.3`, `matches(start_at, venue_id)` | ไม่มีเวลาสิ้นสุด/ระยะเวลาแมตช์, ไม่มีเวลาพักขั้นต่ำของทีม, ไม่มีนโยบาย Warn vs Block เมื่อเวลาชน | FRA-19, DBA-10, BRA-13 |
| 8 | Competition Bracket | △ บางส่วน | `FR-08.1`, `FR-05.3`, `matches(is_bye, next_match_id, next_slot)`, `entries.seed_number` | ไม่มี `loser_next_match_id` (ชิงที่ 3), ไม่มีอัลกอริทึมวาง Seed/Bye, ไม่มีวิธีสร้าง Bracket แบบ Manual ใน Phase 1 | DBA-11, BRA-06, BRA-07, XDA-01 |
| 9 | Match Management | △ บางส่วน | `FR-05.2` ('5 สถานะ'), `FR-06.1` (QR Check-in), `match_rosters` | ไม่นิยาม 5 สถานะและ Transition; ไม่มีผู้เล่นขั้นต่ำในการ Check-in; ไม่มีกฎ No-show | FRA-19, FRA-21 |
| 10 | Match Results | △ บางส่วน | `FR-06.2`, `matches(result_status, reported_by, verified_by)`, `match_entries` | ไม่มี Result Workflow (Provisional vs Official), ไม่ป้องกัน Concurrent online edit | FRA-22, BRA-16, BRA-17 |
| 11 | Score Calculation | △ บางส่วน | `FR-06.2` (เลข/เซต/เวลา/E-Sports), `divisions.score_type`, `match_entries(score_numeric, score_display, score_detail)` | ไม่นิยาม enum `score_type`, ไม่ระบุกฎตัดสินผู้ชนะต่อประเภท (เช่น Best-of-3, เวลาน้อยชนะ, แต้มติดลบไม่ได้) | BRA-12 |
| 12 | Ranking | △ บางส่วน | `FR-08.2` (Tie-breaker RR), `FR-08.3` (อันดับ 1–3 + เหรียญ), `placements` | ไม่มีกฎจัดอันดับของ `format = ranking` (กรีฑา/ว่ายน้ำ), ไม่มีกฎเรียงตารางเหรียญ (Gold-first vs Points), ไม่มีที่มา `placements.points` | BRA-04, BRA-08, BRA-09 |
| 13 | Qualification | ✗ MISSING | `divisions.format = group_knockout`, `entries.group_name` | ไม่ระบุจำนวนทีมเข้ารอบต่อกลุ่ม, กฎไขว้สาย (A1 vs B2), Best runner-up, การเชื่อมกลุ่มเข้า Bracket | BRA-11, GAP-20 |
| 14 | Disqualification | ✗ MISSING | — | ไม่มีสถานะ DQ ใน `entries`/`match_entries`, ไม่มีผลต่อแมตช์ก่อนหน้า/ถัดไป และอันดับ/เหรียญ | BRA-03, DBA-12 |
| 15 | Walkover | ✗ MISSING | — | ไม่มี `walkover`/`forfeit` ใน `outcome`, ไม่ระบุสกอร์มาตรฐานเมื่อชนะบาย (มีผลต่อผลต่างประตู/เซตใน Round Robin) | BRA-03, DBA-12 |
| 16 | Tie / Draw | △ บางส่วน | `match_entries.outcome = draw`, `FR-08.2` (Tie-breaker RR), `FR-08.3` (อันดับ 3 ร่วม) | ไม่มีกฎตัดสินเมื่อเสมอใน Knockout (ต่อเวลา/จุดโทษ); ไม่มีแต้ม ชนะ/เสมอ/แพ้; ไม่มี H2H แบบ 3+ ทีมและ Final tie-breaker | BRA-04, BRA-05 |
| 17 | Cancellation | ✗ MISSING | — | ไม่มีสถานะ Cancelled/Abandoned, ไม่มีผลต่อการคำนวณตารางคะแนนหรือเหรียญ | BRA-03, GAP-14 |
| 18 | Rescheduling | ✗ MISSING | `FR-10.1` กล่าวถึง 'แจ้งเตือนเลื่อนสนาม' เท่านั้น | ไม่มีกฎการเลื่อนเวลา/ย้ายสนาม (ต้องตรวจชนใหม่หรือไม่, ประวัติเวลาเดิม, ผลต่อการ Check-in) | BRA-13, GAP-14 |
| 19 | Competition Status | ✗ MISSING | `events.status`, `RBAC!C17` ('Active หรือ Archived'), `RBAC!A4` ('ระงับงาน') | ไม่มี Event Status Enum และ State Transition, ไม่ระบุผลของสถานะต่อการอ่าน/เขียนข้อมูล | BRA-18, RBA-15 |
| 20 | Result Approval | ✗ MISSING | `matches.verified_by`, `matches.result_status`, `RBAC!E9` ('ยืนยัน'), `FR-11.2` ('ก่อนปิดรับรองผล') | ไม่มี Approval Workflow, ไม่มี Maker-Checker, ไม่มี Dispute SLA, ไม่มี Cascade policy เมื่อปลดล็อกแก้ผล | BRA-02, RBA-12, FRA-35 |

**สรุป Coverage 20 กระบวนการ:** ครอบคลุมเต็ม **0** · ครอบคลุมบางส่วน **13** · ไม่มีเลย **7** (Registration, Eligibility, Qualification, DQ, Walkover, Cancellation, Rescheduling / Status / Approval ขาดเกณฑ์สมบูรณ์)

## 3. Business Rules Catalogue Audit (Existing vs Proposed / Needs Confirmation)

### 3.1 กฎที่มีอยู่ใน Excel (Existing — 4 กฎทางการ + กฎแฝงใน FR)

| BR ID | แหล่ง | Rule Description (ต้นฉบับ/สกัด) | Trigger | Preconditions | Processing Logic / Conditions | Expected Outcome | Exception Cases (ในไฟล์) | Related FR | Related DB | Related Test |
|---|---|---|---|---|---|---|---|---|---|---|
| **RULE-01** | `Database!A27` | Tenant Isolation: ทุก Query ระดับงานต้องมี `WHERE event_id` | ทุก API Request ระดับงาน | ผ่าน Layer 2 `resolveEventFromSlug` | ใช้ `resolved_event_id` จาก Middleware เท่านั้น ห้ามรับจาก Body | แยกข้อมูลข้ามงาน | **MISSING:** 7 ตารางไม่มี `event_id` (DBA-03) | FR-12.1 | ทุกตารางยกเว้น `users` (ขัดข้อเท็จจริง) | T06 |
| **RULE-02** | `Database!A28` | คำนวณตารางเหรียญจาก `placements` และคะแนนจาก `match_entries` แบบ Real-time/Cache ไม่เก็บยอดใน `teams` | อ่านตารางเหรียญ/คะแนน หรือผลเปลี่ยน | มีข้อมูล `placements` / `match_entries` | Aggregate Query (+ Redis Cache) | ข้อมูลไม่เพี้ยนเมื่อแก้ผล | **MISSING:** Cache invalidation เมื่อแก้ผล/ปลดล็อก | FR-08.2, FR-08.3 | `placements`, `match_entries`, `teams` | T05 |
| **RULE-03** | `Database!A29` | Bracket Lock: ห้าม Scorekeeper แก้ผลเมื่อ `next_match_id` เริ่มหรือจบแล้ว | Scorekeeper ส่งคำขอแก้ผล | แมตช์มี `next_match_id` | ตรวจสถานะ `next_match_id`; หากเริ่ม/จบ บล็อก Scorekeeper; Event Admin ปลดล็อก + บันทึก `audit_logs` พร้อมเหตุผล | ป้องกันแก้ผลย้อนหลังโดยพลการ | **MISSING:** Cascade หลังเปลี่ยนผู้ชนะเมื่อรอบถัดไปแข่งแล้ว (BRA-02), ไม่มี `reason` (DBA-13) | FR-08.1, FR-11.1 | `matches`, `audit_logs` | T07 |
| **RULE-04** | `Database!A30` | Offline Queue Idempotency: แนบ `client_request_id` และ `updated_at` | PWA ซิงค์ข้อมูลเมื่อกลับออนไลน์ | มีรายการใน IndexedDB Queue | ตรวจ `client_request_id` กันซ้ำ + เทียบ `updated_at` กันทับผลใหม่กว่า | ไม่มี Duplicate / Stale overwrite | **MISSING:** DB ไม่มีคอลัมน์รองรับ (DBA-09); ไม่มี Policy แจ้งเตือนเมื่อถูกปฏิเสธ | FR-06.3 | `matches`, `match_entries` | T10 |
| *IMPLICIT-01* | `FR-01.3`, `NFR-05` | Auto-Contrast: คำนวณ Luminance เลือกสีตัวอักษรขาว/ดำให้ Contrast ≥ 4.5:1 | บันทึก/แสดงสีธีม | มีค่าสีธีมใน `events.theme_config` | คำนวณ WCAG Luminance | Contrast ≥ 4.5:1 | ไม่ครอบคลุมสีทีม `teams.color_hex` (FRA-09) | FR-01.3 | `events` | T09 |
| *IMPLICIT-02* | `FR-04.2`, `Database!D12` | ตรวจโควตานักกีฬาและกันชื่อซ้ำข้ามทีม/รุ่น | Team Manager ลงทะเบียนนักกีฬา | อยู่ในงานเดียวกัน | `UNIQUE(event_id, student_code)` + เทียบ `max_athletes_per_team` | ปฏิเสธเมื่อซ้ำหรือเกินโควตา | ขาด `entry_athletes`, ชนข้ามสถาบัน (FRA-16, DBA-14) | FR-04.2 | `athletes`, `sports` | T02 |
| *IMPLICIT-03* | `FR-08.2` | Tie-breaker รอบพบกันหมด: คะแนน → H2H → ผลต่างประตู/เซต | คำนวณตารางคะแนน | `format` = `round_robin` / `group_knockout` | เรียงตามลำดับ 3 เกณฑ์ | ได้อันดับกลุ่ม | ไม่มีแต้ม ชนะ/เสมอ/แพ้, 3-way H2H, เกณฑ์สุดท้าย, ความต่างตามกีฬา (BRA-04) | FR-08.2 | `divisions`, `match_entries`, `entries` | — |
| *IMPLICIT-04* | `FR-03.2`, `FR-08.3`, `Database!D17` | อันดับ 3: `single` (เดี่ยว) หรือ `shared` (ร่วม) | ปิดรุ่น / บันทึกอันดับ | กำหนด `third_place_rule` ใน `divisions` | `placements` ไม่ตั้ง UNIQUE บน `rank` | ออกเหรียญทองแดงได้ 1 หรือ 2 ทีม | ไม่มีแมตช์ชิงที่ 3 (`loser_next_match_id`), ไม่ระบุกรณีน้อยกว่า 4 ทีม (BRA-06) | FR-03.2, FR-08.3 | `divisions`, `placements` | T05 |

### 3.2 กฎที่เสนอเพิ่มเติม (PROPOSED / NEEDS CONFIRMATION — ไม่ใช่ข้อกำหนดเดิม)

| Proposed ID | หัวข้อ | ข้อเสนอเบื้องต้น (PROPOSED) | สิ่งที่ต้องยืนยันจากเจ้าของระบบ |
|---|---|---|---|
| **PROP-BR-01** | Match Status State Machine | 5 สถานะ: `scheduled`, `in_progress`, `completed`, `postponed`, `cancelled` (ทางเลือก: แทนด้วย `warmup`/`forfeit`) | ยืนยันชื่อและ Transition ของ '5 สถานะ' ใน `FR-05.2` |
| **PROP-BR-02** | Result Status & Approval | `draft` → `submitted` (Scorekeeper) → `verified` (Event Admin) → `disputed` (ระหว่างทักท้วง) → `official` (รับรองแล้ว); เลื่อนผู้ชนะเมื่อ `verified`/`official` เท่านั้น | Live Score แสดงผล `draft`/`submitted` พร้อมป้าย "ไม่เป็นทางการ" หรือไม่? ต้องใช้ Maker-Checker หรือไม่? |
| **PROP-BR-03** | Unlock Cascade Policy | กรณี `next_match` ยัง `scheduled`: อัปเดตคู่แข่งอัตโนมัติ; กรณี `next_match` `in_progress`/`completed`: บังคับให้ Event Admin ยกเลิก/รีเซ็ตแมตช์ปลายทางและเพิกถอน Placement/Certificate ที่เกี่ยวข้องอย่างมีสติใน Transaction เดียวพร้อม Audit Log | ยอมรับนโยบาย Cascade reset หรือห้ามเปลี่ยนผู้ชนะเมื่อรอบถัดไปจบแล้ว? |
| **PROP-BR-04** | Multi-Sport Scoring & Winner | นิยาม `score_type` = `points_high`, `sets_bo3`, `sets_bo5`, `time_low`, `distance_high`, `esports_boN`; กำหนด Schema `score_detail` แยกตามประเภท | รายการชนิดกีฬาจริงทั้งหมดที่จะใช้ใน มรน. เฟื่องฟ้าเกมส์, กีฬาสี และ พ.จ.น.ก. สัมพันธ์ |
| **PROP-BR-05** | Knockout Draw & Walkover | ห้าม `outcome = draw` ใน Knockout (บันทึกผลตัดสินต่อเวลา/จุดโทษใน `score_detail`); เพิ่ม `walkover`, `forfeit`, `disqualified` พร้อม Default score ต่อชนิดกีฬา (เช่น ฟุตบอล 2-0/3-0) | กติกา Walkover ของแต่ละกีฬา |
| **PROP-BR-06** | Medal Tally Ordering | ค่าเริ่มต้น: เรียงตาม ทอง → เงิน → ทองแดง → ชื่อทีม (หรือตาม `SUM(points)` ถ้ารุ่นให้คะแนนถ้วยรวม) ตั้งค่าได้ต่อ `event` | เกณฑ์เรียงตารางเหรียญและระบบคะแนนรวม |
| **PROP-BR-07** | Dispute SLA & Freeze | ยื่นทักท้วงได้ภายใน X นาที/ชั่วโมงหลัง `submitted` และก่อน `official`; ระหว่าง `disputed` ให้ระงับการเลื่อนสายและการออก E-Certificate ของรุ่นนั้น | กำหนดเวลายื่นทักท้วง และอำนาจตัดสินชี้ขาด |

### 3.3 การประเมินความรองรับความหลากหลายของชนิดกีฬา
- **ข้อเท็จจริงในสเปก:** ระบบระบุว่าจะรองรับกีฬาภายในมหาลัย, กีฬาสีโรงเรียน และกีฬาสัมพันธ์ 4 มหาลัย (`Overview!B6:B8`) และรองรับคะแนนแบบ 'เลข เซต เวลา และเกม E-Sports' (`FR-06.2`) พร้อมรูปแบบ `knockout | round_robin | group_knockout | ranking | esports` (`FR-03.2`)
- **ข้อจำกัดที่พบ:**
  1. โมเดล `entries` ผูกกับ `team_id` พร้อม `UNIQUE(division_id, team_id)` ทำให้รองรับ **กีฬาประเภททีมแบบ 1 ทีมต่อคณะ/สี** ได้ดี แต่ **ไม่รองรับกีฬาประเภทบุคคล** (เช่น วิ่ง 100 เมตร, ว่ายน้ำ, เทเบิลเทนนิสเดี่ยว ที่คณะเดียวส่งได้ 2–3 คนและชิงเหรียญรายบุคคล) (BRA-08)
  2. รูปแบบ `ranking` (แข่งรอบคัดเลือก/ชิงชนะเลิศหลายคนพร้อมกันแล้วจัดอันดับตามเวลา/ระยะ) ไม่มีโครงสร้าง Heat/Lane/Position/ทิศทางคะแนน (DBA-12)
  3. กฎ Tie-breaker ใน `FR-08.2` ระบุเฉพาะ 'ผลต่างประตู/เซต' ซึ่งใช้ไม่ได้กับกีฬาจับเวลาหรือ E-Sports ที่ใช้ Head-to-head/Game diff/Round diff (BRA-04)

## 4. Edge Case & Failure Scenario Analysis (§10)

> ตารางนี้แยกชัดเจนตามข้อกำหนด: **Existing Requirement Coverage** / **Missing Requirement** / **Potential Risk** / **Proposed Handling** / **Needs Confirmation** (ไม่สรุปว่าเป็น Bug ของระบบหากยังไม่มีข้อกำหนด)

| # | หมวด (Edge Case / Failure) | Existing Requirement Coverage | Missing Requirement | Potential Risk | Proposed Handling | Needs Confirmation |
|---:|---|---|---|---|---|---|
| 1 | **Duplicate Registration** | `UNIQUE(event_id, student_code)`, `UNIQUE(division_id, team_id)`, `FR-04.2`, T02 | นิยามการซ้ำข้ามรุ่น, ข้ามสถาบัน (`student_code` ซ้ำกันต่างมหาลัย), การซ้ำของชื่อทีม/ชื่อรุ่น | กีฬาสัมพันธ์ 4 มหาลัยลงทะเบียนนักศึกษาที่รหัสชนกันไม่ได้ (RISK-17) | ใช้ Unique คู่กับสังกัด (`team_id`/institution) + `entry_athletes` | นิยาม Identifier ของนักกีฬาในกีฬาสีและกีฬาสัมพันธ์ |
| 2 | **Invalid Participant** | `FR-04.3`, `FR-06.1` (QR Check-in), `athletes.is_verified` | กฎ Check-in ว่าต้อง `is_verified = true` และอยู่ใน Entry ของแมตช์; การจับสวมสิทธิ์จากภาพแคป QR | นักกีฬาที่ยังไม่ผ่านอนุมัติหรือถูก DQ ลงแข่งได้ (RISK-18) | Server ตรวจ `entry_athletes` + `is_verified` + แสดงรูปถ่ายเต็มจอให้กรรมการเทียบ | ต้องตรวจสอบตัวตนเพิ่ม (เช่น บัตรนักศึกษาจริงคู่ E-ID) หรือไม่ |
| 3 | **Unauthorized Operation** | 4-Layer Middleware, `NFR-03`, T06 | Guard แยกราย Action, Object-level tenant check, ตรวจ `users.is_active`, ป้องกัน Cross-tenant user edit | Cross-tenant IDOR (RISK-01), Account Takeover (RISK-02), Team Manager ยื่น Dispute ไม่ได้ (RISK-15) | แยก Guard ราย Endpoint + Composite Tenant FK + ปิดสิทธิ์ Event Admin แก้รหัสบัญชีข้ามงาน | ขอบเขตสิทธิ์ของ Super Admin ในการแก้ข้อมูลการแข่งขัน |
| 4 | **Missing Required Data** | ไม่ระบุ Nullability ใน DB Schema (`DBA-01`) | Validation rules ของทุก Input, Mandatory fields ต่อสถานะ (เช่น เริ่มแข่งได้ไหมถ้ายังไม่มีสนาม/นักกีฬาเช็กอินไม่ครบ) | ข้อมูลไม่สมบูรณ์ทำให้คำนวณคะแนน/ออก E-Certificate พัง (NULL ใน PDF) | ระบุ `NOT NULL` + Schema Validation ระดับ API + Draft vs Publish check | ฟิลด์ใดบังคับก่อนเริ่มแข่ง vs ก่อนออกเกียรติบัตร |
| 5 | **Invalid Competition Status** | `RULE-03` (ล็อกแมตช์หลังรอบถัดไปเริ่ม), `RBAC!C17` (Active/Archived) | State Machine ของ Event, Match (5 สถานะ), Result, News, Dispute | บันทึกผลให้แมตช์ที่ยกเลิกแล้ว หรือแก้ไขข้อมูลในงาน Archived (RISK-04) | กำหนด State Transition Table และบังคับใน Domain Service | ชื่อ 5 สถานะแมตช์ และนโยบาย Read-only ของงาน Archived |
| 6 | **Duplicate Match Result** | `RULE-04` (`client_request_id` ใน Offline Queue), `UNIQUE(match_id, entry_id)` | DB ไม่มีตาราง/คอลัมน์ Idempotency (`DBA-09`), ไม่ครอบคลุม Online double-click submit | บันทึก Audit Log ซ้ำ, Trigger แจ้งเตือน/เลื่อนสายซ้ำ (RISK-06) | `idempotency_keys` + Transaction + ปิดปุ่มระหว่างส่ง | ระยะเวลาเก็บ Idempotency Key (เช่น 24–72 ชม.) |
| 7 | **Conflicting Schedule** | `FR-05.2` (แจ้งเตือนทีม/สนามชนกัน), `FR-05.3`, T03 | `matches` ไม่มีเวลาสิ้นสุด/ระยะเวลา (`DBA-10`), ไม่มีเวลาพักขั้นต่ำของทีม, ไม่ระบุ Warn vs Block | ตารางแข่งซ้อนทับกันโดยระบบตรวจไม่เจอ (RISK-07) | เพิ่ม `scheduled_end_at` + Buffer + Exclusion/Overlap Check | อนุญาตให้ Event Admin กด Override คำเตือนชนเวลาได้หรือไม่ |
| 8 | **Invalid Score** | `FR-06.2` ระบุ 4 ประเภทคะแนน, `match_entries(score_numeric, score_detail)` | ขอบเขตคะแนนต่อประเภท (ติดลบ?, เซตเกิน Best-of-N?, Draw ใน Knockout?, ผลคะแนนไม่ตรงกับ `outcome`) | ข้อมูล `score_numeric` ขัดกับ `outcome` (เช่น คะแนนน้อยกว่าแต่เลือก `win`) | Validator แยกตาม `score_type` + คำนวณ `outcome` อัตโนมัติ (ยกเว้น Walkover/DQ) | กฎคะแนนของแต่ละชนิดกีฬา |
| 9 | **Concurrent Updates** | `RULE-04` (เทียบ `updated_at` สำหรับ Offline Queue) | ไม่ครอบคลุม 2 Scorekeeper แก้แมตช์เดียวกันแบบออนไลน์, หรือ Admin แก้พร้อม Scorekeeper | Lost Update เขียนทับคะแนนล่าสุดโดยไม่รู้ตัว (RISK-06) | Optimistic Locking (`version` / `If-Match` ETag) คืน `409 Conflict` | รูปแบบ UI แสดง Conflict ให้ผู้ใช้เลือก (Reload vs Merge) |
| 10 | **Failed Approval** | `FR-11.2` (ยื่นทักท้วงก่อนปิดรับรองผล), `RBAC!E7` (อนุมัติทีม) | Flow เมื่อ Event Admin **ปฏิเสธ** นักกีฬา หรือ **ปฏิเสธ** ผลการแข่งขัน / รับคำร้อง Dispute | นักกีฬาหรือผลที่ถูกปฏิเสธค้างสถานะ ไม่มีทางแก้ไขส่งใหม่ | สถานะ `rejected` พร้อม `rejection_reason` + แจ้งเตือนผู้ส่งให้แก้ไขส่งใหม่ | จำนวนครั้งที่อนุญาตให้ส่งแก้ไขใหม่หลังปิดรับสมัคร |
| 11 | **Deleted Related Records** | ไม่มีกำหนด `ON DELETE` หรือ Soft Delete (`DBA-05`) | กฎเมื่อลบ Team / Sport / Venue / User ที่มีประวัติแมตช์หรือ Audit Log ผูกอยู่ | ลบข้อมูลลูกหลานหายหมด (`CASCADE`) หรือ Database Error (`FK violation`) | `ON DELETE RESTRICT` สำหรับข้อมูลแข่งขัน + Soft Delete/Archive (`is_active`/`archived_at`) | นโยบายการลบทีมที่ถอนตัวกลางคัน vs ก่อนเริ่มแข่ง |
| 12 | **Inconsistent Database State** | `NFR-04` (ACID Transaction), `RULE-02` (ไม่เก็บยอดรวมใน `teams`) | Cascade เมื่อปลดล็อกแก้ผลรอบก่อนหน้า, การซิงค์ `score_display` กับ `score_detail`, การยกเลิก `certificates` | Bracket, Medal Tally และ E-Certificate แสดงผู้ชนะคนละคน (RISK-03) | หุ้ม Score+Advance+Placement ใน ACID Transaction + Revoke Certificate เมื่อ Placement เปลี่ยน | ยืนยัน Cascade Policy (PROP-BR-03) |
| 13 | **Network Failure** | `FR-06.3`, `NFR-04`, T10 (Offline Queue IndexedDB + Auto-sync) | กรณีเน็ตหลุดระหว่าง WebSocket (พลาด Event ระหว่างขาดการเชื่อมต่อ), กรณี Access Token หมดอายุขณะออฟไลน์ | ผู้ชม/OBS แสดงสกอร์ค้างเก่า; Scorekeeper ซิงค์ไม่ได้เพราะ 401 | WebSocket reconnect + Full state resync; PWA แจ้งให้ Re-login โดยไม่ลบคิวใน IndexedDB | นโยบายจัดการคิวออฟไลน์ที่ค้างเกิน X ชั่วโมง |
| 14 | **Duplicate API Requests** | `RULE-04` (เฉพาะ Score Offline Queue) | ไม่ครอบคลุมการสร้างงาน/โคลนงาน (`FR-01.1`), ออกเกียรติบัตร (`FR-08.4`), ส่ง Notification (`FR-10.1`), ยื่น Dispute (`FR-11.2`) | โคลนงานซ้ำ 2 งาน, ส่งแจ้งเตือน LINE ซ้ำหลายรอบเปลืองโควตา (RISK-13) | Idempotency-Key Header สำหรับ Mutating API สำคัญ + Notification Outbox Unique key | รายการ Endpoint ที่บังคับ Idempotency Key |
| 15 | **Race Conditions** | `NFR-04` (ACID) | (1) สองทีมลงทะเบียนนักกีฬาจนเต็มโควตาพร้อมกัน; (2) สองแมตช์รอบรองจบพร้อมกันแล้วอัปเดต `next_match_id` เดียวกัน; (3) Auto-Scheduler รันพร้อมกัน 2 ครั้ง; (4) กด Verify + Dispute พร้อมกัน | เกินโควตานักกีฬา, ช่อง `next_slot` ทับกัน, ตารางแข่งเบิ้ล | Row-level lock (`SELECT ... FOR UPDATE`) บน Parent (`division`/`match`) + DB Unique Constraints | ยืนยันความจำเป็นของ Distributed Lock (Redis) หากขยายหลาย Instance |

## 5. Findings Register — Sports Business Rules

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| BRA-02 | MISSING | CRITICAL | P1-Must | Result lifecycle & unlock cascade | ไม่มีการนิยามสถานะแมตช์/ผล, ขั้นตอนอนุมัติผล และนโยบายเมื่อ Event Admin ปลดล็อกแล้วเปลี่ยนผู้ชนะหลังจากแมตช์ถัดไปแข่งไปแล้ว (FR-08.1/RULE-03… |
| BRA-01 | MISSING | HIGH | P1-Must | Business rules catalogue | มีกฎที่ระบุเป็นทางการเพียง 4 ข้อ (RULE-01..04) ซึ่งเป็นกฎตรรกะการแข่งขันเพียง 2 ข้อ (RULE-02, RULE-03) กฎอื่นแฝงอยู่ในคำอธิบาย FR โดยไม่มี B… |
| BRA-03 | MISSING | HIGH | P1-Must | Walkover / DQ / cancellation | ไม่มีกฎ Walkover/Forfeit/No-show, Disqualification, Withdrawal, Abandoned/Cancelled/Postponed match ทั้งในระดับ FR และ DB |
| BRA-04 | MISSING | HIGH | P1-Must | Round robin points & tie-breakers | ไม่มีตารางแต้ม (ชนะ/เสมอ/แพ้), H2H สำหรับ 3 ทีมขึ้นไป, เกณฑ์สุดท้าย (จับฉลาก/Fair play) และความต่างตามกีฬา ('ผลต่างประตู/เซต' ใช้กับกีฬาที่จ… |
| BRA-05 | AMBIGUOUS | HIGH | P1-Must | Knockout draw | outcome = draw ใช้ได้ทุก format แต่ใน Knockout ต้องมีผู้ชนะ ไม่ได้ระบุว่าตัดสินอย่างไร (ต่อเวลา/จุดโทษ/ไทเบรก) และเก็บข้อมูลที่ใด |
| BRA-06 | MISSING | HIGH | P1-Must | Third place | รองรับ single/shared แต่ไม่มีกฎ: single ต้องมีแมตช์ชิงที่ 3 (DB ไม่รองรับ ดู DBA-11), shared ให้ผู้แพ้รอบรองทั้งสองได้เหรียญทองแดง และ Brack… |
| BRA-07 | MISSING | HIGH | P2-Should | Seeding & bye | ไม่ระบุวิธีวาง Seed/Bye (Standard seeding, สุ่ม, จับฉลาก) และการใช้ entries.seed_number จึงตรวจ 'วาง Bye ถูกต้อง' ใน T03 แบบวัดผลได้ไม่ได้ |
| BRA-08 | MISSING | HIGH | P1-Must | Individual & ranking sports | Entry/Placement ผูกกับทีมเท่านั้น จึงรองรับกีฬาประเภทบุคคล (กรีฑา ว่ายน้ำ แบดเดี่ยว) ที่นักกีฬาหลายคนจากทีมเดียวลงแข่งแยกกันและได้เหรียญรายบ… |
| BRA-10 | MISSING | HIGH | P1-Must | Eligibility | นอกจาก 'โควตา' และ 'ชื่อซ้ำ' ไม่มีกฎคุณสมบัตินักกีฬา (สถานะนักศึกษา, สังกัดคณะ/สี, เพศ/อายุของรุ่น, จำนวนกีฬาสูงสุดต่อคน) แม้ Overview B7 จะ… |
| BRA-09 | MISSING | MEDIUM | P2-Should | Medal tally / overall points | ไม่ระบุวิธีเรียงตารางเหรียญ, การให้คะแนนรวม (placements.points) สำหรับถ้วยรวม และวิธีตัดสินเมื่อตารางเหรียญเสมอกัน |
| BRA-11 | MISSING | MEDIUM | P2-Should | Group qualification | group_knockout ไม่ระบุจำนวนทีมที่เข้ารอบต่อกลุ่ม, การจับคู่ไขว้ (A1 vs B2) และ Best runner-up |
| BRA-12 | AMBIGUOUS | MEDIUM | P2-Should | Score types | รองรับ 'คะแนนเลข เซต เวลา E-Sports' แต่ไม่ระบุวิธีตัดสินผู้ชนะตามแต่ละประเภท (Best-of-N, ความละเอียดของเวลา, ทิศทางการเรียง) และ Validation |
| BRA-13 | MISSING | MEDIUM | P2-Should | Scheduling rules | ไม่มีเวลาพักขั้นต่ำของทีม, Buffer ของสนาม, นโยบายเมื่อเวลาชน (บล็อก/เตือน) และกฎการเลื่อนแข่ง/ย้ายสนาม (FR-10.1 กล่าวถึงเพียงการแจ้งเตือน) |
| BRA-14 | MISSING | MEDIUM | P2-Should | Dispute rules | ไม่มีกำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา และผู้มีอำนาจตัดสินสุดท้าย |
| BRA-16 | RISK | MEDIUM | P2-Should | Concurrent scoring | Scorekeeper หลายคนในกีฬาเดียวกันแก้แมตช์เดียวกันพร้อมกันได้ RULE-04 ครอบคลุมเฉพาะ Offline Queue ไม่ครอบคลุมการแก้ไขพร้อมกันแบบออนไลน์ |
| BRA-17 | AMBIGUOUS | MEDIUM | P2-Should | Provisional vs official | ไม่ระบุว่า Live Score, การเลื่อนสาย และการแจ้งผล (FR-10.1) ใช้ผลชั่วคราวหรือผลที่ยืนยันแล้ว |
| BRA-18 | MISSING | MEDIUM | P2-Should | Event lifecycle | ไม่มีสถานะงานและ Transition (Draft/Pending/Active/Suspended/Archived) และไม่ระบุว่าข้อมูลใดถูกล็อกหลัง Archive |
| BRA-15 | CONFIRMED | INFO | P4-Future | Consistent rules | RULE-03 สอดคล้องกับ FR-08.1 และ T07, RULE-02 สอดคล้องกับ FR-08.3 และ 'อันดับ 3 ร่วม' สอดคล้องกันทั้ง FR-03.2/FR-08.3/divisions/placements |


### 5.1 รายละเอียดพร้อมหลักฐาน

#### BRA-01 — Business rules catalogue

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 26 · Col A · ID/Entity: รหัสกฎ (Rule ID)<br>“รหัสกฎ (Rule ID)”<br><br>`Database` · Row 27 · Col A — รหัสกฎ (Rule ID) · ID/Entity: RULE-01<br>“RULE-01”<br><br>`Database` · Row 30 · Col A — รหัสกฎ (Rule ID) · ID/Entity: RULE-04<br>“RULE-04” |
| Audit Finding / Explanation | มีกฎที่ระบุเป็นทางการเพียง 4 ข้อ (RULE-01..04) ซึ่งเป็นกฎตรรกะการแข่งขันเพียง 2 ข้อ (RULE-02, RULE-03) กฎอื่นแฝงอยู่ในคำอธิบาย FR โดยไม่มี BR ID, Trigger, Condition และ Exception |
| Recommendation | จัดทำ Business Rules Catalogue (BR-xxx) และอ้างจาก FR |

#### BRA-02 — Result lifecycle & unlock cascade

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **CRITICAL** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 24 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.1<br>“แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)”<br><br>`Database` · Row 29 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-03<br>“ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ)”<br><br>`NFR` · Row 20 · Col B — สถานการณ์และขั้นตอนการทดสอบ (Test Scenario & Steps) · ID/Entity: T07<br>“แก้ผลย้อนหลังหลังรอบถัดไปเริ่มแข่งแล้ว + ตรวจ Audit Log”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…” |
| Audit Finding / Explanation | ไม่มีการนิยามสถานะแมตช์/ผล, ขั้นตอนอนุมัติผล และนโยบายเมื่อ Event Admin ปลดล็อกแล้วเปลี่ยนผู้ชนะหลังจากแมตช์ถัดไปแข่งไปแล้ว (FR-08.1/RULE-03/T07) ผลคือแมตช์ปลายทาง อันดับ เหรียญ เกียรติบัตร และ Social Card อาจขัดแย้งกัน |
| Recommendation | กำหนด Result State Machine, Cascade policy (บล็อก/ย้อนผล/ต้องอนุมัติ) และการคำนวณใหม่ พร้อม Test Case |

#### BRA-03 — Walkover / DQ / cancellation

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)”<br><br>`Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)”<br><br>`FR` · Row 19 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-06.1<br>“Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์” |
| Audit Finding / Explanation | ไม่มีกฎ Walkover/Forfeit/No-show, Disqualification, Withdrawal, Abandoned/Cancelled/Postponed match ทั้งในระดับ FR และ DB |
| Recommendation | นิยามกฎและผลต่อ Bracket/Standings/เหรียญ |

#### BRA-04 — Round robin points & tie-breakers

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 25 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.2<br>“คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต)”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)” |
| Audit Finding / Explanation | ไม่มีตารางแต้ม (ชนะ/เสมอ/แพ้), H2H สำหรับ 3 ทีมขึ้นไป, เกณฑ์สุดท้าย (จับฉลาก/Fair play) และความต่างตามกีฬา ('ผลต่างประตู/เซต' ใช้กับกีฬาที่จับเวลาหรือ E-Sports ไม่ได้) ลำดับในข้อความ FR กับ tie_breaker_rules JSONB ก็ยังไม่ได้ระบุว่าอย่างไหนเป็นตัวหลัก |
| Recommendation | กำหนด Points/Tie-breaker ต่อรุ่น (Configurable) พร้อมค่าเริ่มต้น |

#### BRA-05 — Knockout draw

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 24 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.1<br>“แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)”<br><br>`Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)” |
| Audit Finding / Explanation | outcome = draw ใช้ได้ทุก format แต่ใน Knockout ต้องมีผู้ชนะ ไม่ได้ระบุว่าตัดสินอย่างไร (ต่อเวลา/จุดโทษ/ไทเบรก) และเก็บข้อมูลที่ใด |
| Recommendation | ห้าม draw ใน Knockout และเก็บข้อมูลการตัดสินใน score_detail ตาม Schema |

#### BRA-06 — Third place

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 11 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.2<br>“สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)”<br><br>`Database` · Row 14 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: matches<br>“id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verif…” |
| Audit Finding / Explanation | รองรับ single/shared แต่ไม่มีกฎ: single ต้องมีแมตช์ชิงที่ 3 (DB ไม่รองรับ ดู DBA-11), shared ให้ผู้แพ้รอบรองทั้งสองได้เหรียญทองแดง และ Bracket ที่มี Bye หรือมี Entry น้อย (เช่น 3 ทีม) จะได้อันดับ 3 อย่างไร |
| Recommendation | นิยามกฎอันดับ 3 รวมถึง Edge case จำนวน Entry น้อย |

#### BRA-07 — Seeding & bye

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 17 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.3<br>“Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม”<br><br>`Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)” |
| Audit Finding / Explanation | ไม่ระบุวิธีวาง Seed/Bye (Standard seeding, สุ่ม, จับฉลาก) และการใช้ entries.seed_number จึงตรวจ 'วาง Bye ถูกต้อง' ใน T03 แบบวัดผลได้ไม่ได้ |
| Recommendation | กำหนดอัลกอริทึมและผลที่คาดหวังสำหรับ 3–16 Entry |

#### BRA-08 — Individual & ranking sports

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)”<br><br>`Database` · Row 17 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: placements<br>“id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT)”<br><br>`FR` · Row 11 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.2<br>“สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)” |
| Audit Finding / Explanation | Entry/Placement ผูกกับทีมเท่านั้น จึงรองรับกีฬาประเภทบุคคล (กรีฑา ว่ายน้ำ แบดเดี่ยว) ที่นักกีฬาหลายคนจากทีมเดียวลงแข่งแยกกันและได้เหรียญรายบุคคลไม่ได้ format = ranking ไม่มีกฎ ทิศทางคะแนน (น้อยดี/มากดี), Heat/Final |
| Recommendation | ยืนยัน Scope กีฬาบุคคล และหากอยู่ใน Scope ให้เพิ่ม Entry ระดับนักกีฬา/คู่ |

#### BRA-09 — Medal tally / overall points

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 26 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.3<br>“บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ”<br><br>`Database` · Row 17 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: placements<br>“id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT)” |
| Audit Finding / Explanation | ไม่ระบุวิธีเรียงตารางเหรียญ, การให้คะแนนรวม (placements.points) สำหรับถ้วยรวม และวิธีตัดสินเมื่อตารางเหรียญเสมอกัน |
| Recommendation | กำหนด Medal ranking rule แบบตั้งค่าได้ต่องาน |

#### BRA-10 — Eligibility

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 13 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.2<br>“Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น”<br><br>`Overview & Architecture` · Row 7 · Col B · ID/Entity: 2) กีฬาสีโรงเรียน/หน่วยงาน:<br>“การแข่งขันกีฬาสี 4–6 สี พร้อมระบบ Digital E-ID ตรวจสอบสิทธิ์นักกีฬา และ Live Scoreboard รองรับผู้ชมจำนวนมาก” |
| Audit Finding / Explanation | นอกจาก 'โควตา' และ 'ชื่อซ้ำ' ไม่มีกฎคุณสมบัตินักกีฬา (สถานะนักศึกษา, สังกัดคณะ/สี, เพศ/อายุของรุ่น, จำนวนกีฬาสูงสุดต่อคน) แม้ Overview B7 จะระบุ 'ตรวจสอบสิทธิ์นักกีฬา' |
| Recommendation | กำหนด Eligibility Rules ต่อรุ่น |

#### BRA-11 — Group qualification

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 11 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-03.2<br>“สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared)”<br><br>`Database` · Row 13 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: entries<br>“id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable)” |
| Audit Finding / Explanation | group_knockout ไม่ระบุจำนวนทีมที่เข้ารอบต่อกลุ่ม, การจับคู่ไขว้ (A1 vs B2) และ Best runner-up |
| Recommendation | นิยาม Qualification rules |

#### BRA-12 — Score types

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 20 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-06.2<br>“Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports”<br><br>`Database` · Row 10 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: divisions<br>“id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB)”<br><br>`Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)” |
| Audit Finding / Explanation | รองรับ 'คะแนนเลข เซต เวลา E-Sports' แต่ไม่ระบุวิธีตัดสินผู้ชนะตามแต่ละประเภท (Best-of-N, ความละเอียดของเวลา, ทิศทางการเรียง) และ Validation |
| Recommendation | นิยาม score_type และ Winner determination ต่อประเภท |

#### BRA-13 — Scheduling rules

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)”<br><br>`FR` · Row 31 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-10.1<br>“แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API” |
| Audit Finding / Explanation | ไม่มีเวลาพักขั้นต่ำของทีม, Buffer ของสนาม, นโยบายเมื่อเวลาชน (บล็อก/เตือน) และกฎการเลื่อนแข่ง/ย้ายสนาม (FR-10.1 กล่าวถึงเพียงการแจ้งเตือน) |
| Recommendation | กำหนด Scheduling rules |

#### BRA-14 — Dispute rules

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 33 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-11.2<br>“Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล” |
| Audit Finding / Explanation | ไม่มีกำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา และผู้มีอำนาจตัดสินสุดท้าย |
| Recommendation | กำหนด Dispute rules |

#### BRA-15 — Consistent rules

| Field | Value |
|---|---|
| Status | **CONFIRMED** |
| Severity | **INFO** |
| Fix Priority | P4-Future |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 29 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-03<br>“ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ)”<br><br>`FR` · Row 24 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.1<br>“แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)”<br><br>`NFR` · Row 20 · Col C — ผลลัพธ์ที่คาดหวัง (Expected Outcome) · ID/Entity: T07<br>“บล็อก Scorekeeper และบันทึกประวัติการแก้เมื่อ Event Admin ปลดล็อก”<br><br>`Database` · Row 28 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-02<br>“คำนวณตารางเหรียญจาก placements และคำนวณตารางคะแนนจาก match_entries แบบ Real-time/Cached Query ไม่เก็บยอดรวมซ้ำซ้อนในตาราง teams” |
| Audit Finding / Explanation | RULE-03 สอดคล้องกับ FR-08.1 และ T07, RULE-02 สอดคล้องกับ FR-08.3 และ 'อันดับ 3 ร่วม' สอดคล้องกันทั้ง FR-03.2/FR-08.3/divisions/placements |
| Recommendation | คงไว้ |

#### BRA-16 — Concurrent scoring

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 30 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-04<br>“การส่งผลคะแนนจาก PWA Offline Queue ต้องแนบ client_request_id และ updated_at เพื่อป้องกันการบันทึกซ้ำซ้อน (Duplicate Entry) หรือการเขียนทับผลที่มีสถานะใหม่กว่าบนเซิร์ฟเวอร์”<br><br>`Database` · Row 21 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: scorekeeper_assignments<br>“id (PK), membership_id (FK event_memberships), sport_id (FK sports)” |
| Audit Finding / Explanation | Scorekeeper หลายคนในกีฬาเดียวกันแก้แมตช์เดียวกันพร้อมกันได้ RULE-04 ครอบคลุมเฉพาะ Offline Queue ไม่ครอบคลุมการแก้ไขพร้อมกันแบบออนไลน์ |
| Recommendation | ใช้ Optimistic locking (version) กับทุกการเขียนผล |

#### BRA-17 — Provisional vs official

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 22 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-07.1<br>“Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh”<br><br>`FR` · Row 24 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-08.1<br>“แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)” |
| Audit Finding / Explanation | ไม่ระบุว่า Live Score, การเลื่อนสาย และการแจ้งผล (FR-10.1) ใช้ผลชั่วคราวหรือผลที่ยืนยันแล้ว |
| Recommendation | กำหนดว่าแต่ละ Consumer ใช้ผลสถานะใด |

#### BRA-18 — Event lifecycle

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Database` · Row 4 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: events<br>“id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at”<br><br>`RBAC` · Row 17 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: ชั้นที่ 2<br>“แยก :slug จาก URL เพื่อค้นหา event_id จากฐานข้อมูล ตรวจสอบสถานะงานว่า Active หรือ Archived”<br><br>`RBAC` · Row 4 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน)<br>“จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน)” |
| Audit Finding / Explanation | ไม่มีสถานะงานและ Transition (Draft/Pending/Active/Suspended/Archived) และไม่ระบุว่าข้อมูลใดถูกล็อกหลัง Archive |
| Recommendation | กำหนด Event state machine |
