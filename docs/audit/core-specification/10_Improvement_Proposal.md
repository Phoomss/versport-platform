# 10 — Improvement Proposal

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. หลักการจัดลำดับการปรับปรุง

แยก **Priority ในการแก้ไข** ออกจาก **Severity ของปัญหา** เพื่อวางแผนการทำงานก่อนจัดทำ SRS และก่อนเริ่มพัฒนาระบบ:
- **Must Fix (`P1-Must`):** 59 Findings — **ต้องแก้ไขก่อนเขียน SRS ฉบับอนุมัติและก่อนเริ่มพัฒนา** (ปิดความเสี่ยง Critical/High, แก้ Conflict, แก้ Schema บล็อกเกอร์)
- **Should Fix (`P2-Should`):** 54 Findings — **ควรแก้ไขให้เสร็จระหว่างจัดทำ SRS / SDD** ก่อน Freeze Design ของแต่ละ Phase
- **Could Improve (`P3-Could`):** 17 Findings — **ปรับปรุงคุณภาพเอกสารและความสะอาดของระบบ** ทำควบคู่ระหว่างการปรับปรุงสเปก
- **Future Enhancement (`P4-Future`):** 4 Findings + ข้อเสนอต่อยอดระยะถัดไป

---

## 2. Must Fix — ต้องแก้ไขก่อนจัดทำ SRS / เริ่มพัฒนา (`P1-Must`)

### 2.1 แผนงานเร่งด่วน 7 หมวด (Actionable Work Packages)

| Package | สิ่งที่ต้องทำ | Findings / Gaps ที่ปิดได้ | เหตุผล |
|---|---|---|---|
| **WP-1: Tenant Isolation & Account Security** | (1) เพิ่ม `event_id` + Composite FK `(id, event_id)` ใน 7 ตารางลูก (หรือกำหนด PostgreSQL RLS + Join-scope มาตรฐาน); (2) ปิดสิทธิ์ Event Admin ไม่ให้แก้ Credential บัญชีที่มี Membership งานอื่น; (3) แยก Guard ของ RBAC ราย Endpoint แก้ Conflict แถว 9, 10, 11; (4) ระบุขอบเขต Super Admin (Break-glass) และแก้ Public E-Cert verification | DBA-03, RBA-08, RBA-02, RBA-03, RBA-04, RBA-06, RBA-07, XDA-06, RBA-01, RBA-16, RBA-17 | ปิด Critical Issues 2 จาก 3 รายการ และป้องกันการรั่วไหลข้ามสถาบันและยึดบัญชี |
| **WP-2: Competition State Machines & Result Integrity** | (1) นิยาม Enum & State Transition ของ `events.status`, `matches.status` (5 สถานะ), `matches.result_status`, `disputes.status`; (2) นิยาม Workflow ส่งผล→ยืนยัน→รับรองผล; (3) นิยาม Unlock Cascade Policy และ Revoke E-Cert; (4) เพิ่มกฎ Walkover/Forfeit/DQ/Draw-in-KO/Points/Tie-breaker/Medal ranking | BRA-02, BRA-01, BRA-03, BRA-04, BRA-05, BRA-06, BRA-08, BRA-10, FRA-19, FRA-22, FRA-26, FRA-27, FRA-28, DBA-02 | ปิด Critical Issue ที่ 3 (`BRA-02`) และทำให้ทีมพัฒนา/QA เข้าใจกติกาตรงกัน |
| **WP-3: Database Schema Structural Fixes** | (1) เพิ่มตาราง `entry_athletes`, `disputes`, `idempotency_keys`; (2) เพิ่ม `scheduled_end_at`/duration, `loser_next_match_id`, `match_entries.updated_at`/`position`, `outcome` values, `matches` unlock fields, `audit_logs.reason`; (3) แก้ `athletes` uniqueness สำหรับงานหลายสถาบัน; (4) จัดทำ Data Dictionary ระบุ Type/Length/Nullability/Default/ON DELETE ครบทุกคอลัมน์ | DBA-01, DBA-05, DBA-07, DBA-08, DBA-09, DBA-10, DBA-11, DBA-12, DBA-13, DBA-14, XDA-05 | แก้ความขัดแย้งกับ RULE-01, RULE-04 และปลดล็อก FR 7 ข้อที่พัฒนาไม่ได้/ติด DB |
| **WP-4: Phase Re-alignment & Dependency Fix** | (1) ย้ายการเขียน Audit Log (`FR-11.1` backend) มา Phase 1; (2) ย้าย `FR-08.2` (Round Robin Standings) มา Phase 1 หรือปิด `round_robin` ใน Phase 1; (3) เพิ่ม FR สร้าง Bracket Manual ใน Phase 1; (4) แก้ Roadmap `Overview!F33:F34` (FR-02.2, FR-05.4) และเปลี่ยน 'LINE Notify' เป็น 'LINE Messaging API' | XDA-01, FRA-27, FRA-34, SRC-05, SRC-07 | ทำให้ Phase 1 ส่งมอบได้จริงโดยไม่ติดค้างฟีเจอร์จาก Phase 3 |
| **WP-5: Requirement Structure & Missing Core FRs** | (1) ขยาย FR ทั้ง 32 ข้อให้มี Actor, Trigger, Preconditions, Flows, Validation, Acceptance Criteria; (2) เพิ่ม FR ที่ขาดระดับ Core: Account CRUD (GAP-01), Password/Reset (GAP-02), Scorekeeper Assignment (GAP-03), Athlete Verification & Registration Window (GAP-06/07), Dispute Resolution (GAP-23) | FRA-01, FRA-02, FRA-05, FRA-07, FRA-14, FRA-16, FRA-23, FRA-29, FRA-35, FRA-36, SRC-11 | ทำให้ Spec อยู่ในระดับที่นำไปเขียน SRS และประเมินงาน/สร้าง Test Case ได้ |
| **WP-6: Measurable NFRs & Missing Categories** | (1) เพิ่ม Workload/Percentile/Pass Criteria ให้ NFR-01..NFR-07; (2) เพิ่มหมวดที่ขาด: Availability, Privacy/PDPA, Monitoring/Logging, Backup RPO/RTO, Rate Limiting/Security Controls; (3) เพิ่ม Test Scenarios ให้ครบ 18 FR ที่ยังไม่มี Test และ NFR-06 | NFRA-01, NFRA-02, NFRA-04, NFRA-05, NFRA-06, NFRA-08, XDA-03 | ทำให้ NFR ทดสอบได้จริงและป้องกันระบบล่ม/ผิด PDPA วันแข่ง |
| **WP-7: Governance & Truthful Status** | แก้ข้อความใน `Overview!D22`, `NFR!D10`, `NFR!C24` ที่ระบุว่าสเปก 'สมบูรณ์ 100% / ผ่านเกณฑ์ทั้งหมด' ให้สะท้อนสถานะ Draft และเพิ่ม Change Control / Approval Gate | SRC-01 | ป้องกันการตัดสินใจผิดพลาดของผู้บริหาร (RISK-20) |

### 2.2 รายการ Findings ทั้งหมดในกลุ่ม Must Fix (`P1-Must` — 59 รายการ)

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| BRA-02 | MISSING | CRITICAL | P1-Must | Result lifecycle & unlock cascade | ไม่มีการนิยามสถานะแมตช์/ผล, ขั้นตอนอนุมัติผล และนโยบายเมื่อ Event Admin ปลดล็อกแล้วเปลี่ยนผู้ชนะหลังจากแมตช์ถัดไปแข่งไปแล้ว (FR-08.1/RULE-03… |
| DBA-03 | CONFLICT | CRITICAL | P1-Must | Tenant isolation (RULE-01) | RULE-01 บังคับ 'ทุก Query ระดับงานต้องมี WHERE event_id' กับ 'ทุกตารางระดับ Tenant' แต่ 7 ตาราง (divisions, entries, matches, match_entries,… |
| RBA-08 | RISK | CRITICAL | P1-Must | Cross-tenant account management | Event Admin สร้างบัญชี Scorekeeper/Manager ได้ แต่ตาราง users เป็นบัญชีกลางที่ 'ถือสิทธิ์ต่างกันในหลายงานได้' ไม่ระบุว่า Event Admin แก้ไข/ร… |
| BRA-01 | MISSING | HIGH | P1-Must | Business rules catalogue | มีกฎที่ระบุเป็นทางการเพียง 4 ข้อ (RULE-01..04) ซึ่งเป็นกฎตรรกะการแข่งขันเพียง 2 ข้อ (RULE-02, RULE-03) กฎอื่นแฝงอยู่ในคำอธิบาย FR โดยไม่มี B… |
| BRA-03 | MISSING | HIGH | P1-Must | Walkover / DQ / cancellation | ไม่มีกฎ Walkover/Forfeit/No-show, Disqualification, Withdrawal, Abandoned/Cancelled/Postponed match ทั้งในระดับ FR และ DB |
| BRA-04 | MISSING | HIGH | P1-Must | Round robin points & tie-breakers | ไม่มีตารางแต้ม (ชนะ/เสมอ/แพ้), H2H สำหรับ 3 ทีมขึ้นไป, เกณฑ์สุดท้าย (จับฉลาก/Fair play) และความต่างตามกีฬา ('ผลต่างประตู/เซต' ใช้กับกีฬาที่จ… |
| BRA-05 | AMBIGUOUS | HIGH | P1-Must | Knockout draw | outcome = draw ใช้ได้ทุก format แต่ใน Knockout ต้องมีผู้ชนะ ไม่ได้ระบุว่าตัดสินอย่างไร (ต่อเวลา/จุดโทษ/ไทเบรก) และเก็บข้อมูลที่ใด |
| BRA-06 | MISSING | HIGH | P1-Must | Third place | รองรับ single/shared แต่ไม่มีกฎ: single ต้องมีแมตช์ชิงที่ 3 (DB ไม่รองรับ ดู DBA-11), shared ให้ผู้แพ้รอบรองทั้งสองได้เหรียญทองแดง และ Brack… |
| BRA-08 | MISSING | HIGH | P1-Must | Individual & ranking sports | Entry/Placement ผูกกับทีมเท่านั้น จึงรองรับกีฬาประเภทบุคคล (กรีฑา ว่ายน้ำ แบดเดี่ยว) ที่นักกีฬาหลายคนจากทีมเดียวลงแข่งแยกกันและได้เหรียญรายบ… |
| BRA-10 | MISSING | HIGH | P1-Must | Eligibility | นอกจาก 'โควตา' และ 'ชื่อซ้ำ' ไม่มีกฎคุณสมบัตินักกีฬา (สถานะนักศึกษา, สังกัดคณะ/สี, เพศ/อายุของรุ่น, จำนวนกีฬาสูงสุดต่อคน) แม้ Overview B7 จะ… |
| DBA-01 | MISSING | HIGH | P1-Must | All 20 tables | จาก 162 คอลัมน์ มีเพียง 40 คอลัมน์ (24.7%) ที่ระบุ Data Type/Enum (ดูสถิติใน 05_Database_Audit) และไม่มีการระบุ Length/Precision, Nullabilit… |
| DBA-02 | MISSING | HIGH | P1-Must | Status/enum columns | ไม่ระบุค่าที่เป็นไปได้ของ events.status, matches.status ('5 สถานะ'), matches.result_status, matches.next_slot, news.status, divisions.score_… |
| DBA-05 | MISSING | HIGH | P1-Must | Referential actions / soft delete | ไม่กำหนด ON DELETE/ON UPDATE ของ FK และไม่มีกลยุทธ์ Soft delete (ไม่มี deleted_at ในตารางใด) ถ้าลบทีม/กีฬา/งาน อาจลบผลแข่งตามไปด้วย (CASCADE… |
| DBA-07 | MISSING | HIGH | P1-Must | disputes | ไม่มีตาราง disputes รองรับ FR-11.2 (หลักฐาน, สถานะ, ผู้ตัดสิน, ผลการตัดสิน, เวลา) มีเพียง audit_logs.dispute_note ซึ่งเป็น Log ไม่ใช่ Workfl… |
| DBA-08 | MISSING | HIGH | P1-Must | entry_athletes | E12 ระบุ athletes 'M:N กับ entries/matches' แต่ไม่มีตารางเชื่อม athlete-entry มีเพียง match_rosters ระดับแมตช์ จึงตรวจโควตาต่อกีฬา/รุ่น (FR-… |
| DBA-09 | CONFLICT | HIGH | P1-Must | RULE-04 idempotency | RULE-04 กำหนดให้แนบ client_request_id และ updated_at กับ matches และ match_entries แต่ไม่มีคอลัมน์ client_request_id หรือตาราง Idempotency แ… |
| DBA-10 | MISSING | HIGH | P1-Must | matches timing | matches มีเพียง start_at ไม่มี end_at/estimated_duration การตรวจเวลาชน (FR-05.2) และ Auto-Scheduler (FR-05.3) จึงคำนวณช่วงเวลาที่ซ้อนทับกันไ… |
| DBA-11 | MISSING | HIGH | P1-Must | Bracket structure | มีเพียง next_match_id/next_slot สำหรับผู้ชนะ ไม่มี loser_next_match_id จึงทำแมตช์ชิงอันดับ 3 (third_place_rule = single) ไม่ได้ และไม่มี sta… |
| DBA-12 | MISSING | HIGH | P1-Must | Outcome / entry status | match_entries.outcome มีเพียง win/loss/draw/bye ไม่มี walkover/forfeit/disqualified/no_contest, entries ไม่มี status (withdrawn/disqualified… |
| DBA-14 | RISK | HIGH | P1-Must | athletes uniqueness | UNIQUE(event_id, student_code) จะชนกันในงานกีฬาสัมพันธ์ 4 มหาวิทยาลัย (Overview B8) ที่รหัสนักศึกษาต่างสถาบันอาจซ้ำกัน และกีฬาสีโรงเรียน/หน่… |
| FRA-01 | MISSING | HIGH | P1-Must | FR ทั้ง 32 ข้อ | ชีต FR มีเพียง 7 คอลัมน์ (ID, Module, Phase, Source Ref, Description, Stack, Status) จาก 18 คุณลักษณะที่ต้องมี ขาด Name, Actor, Trigger, Pre… |
| FRA-02 | MISSING | HIGH | P1-Must | FR ทั้ง 32 ข้อ | ไม่มี Acceptance Criteria รายข้อ มีเพียง Test Case รวม 10 ข้อ (T01–T10) ที่อ้างถึง FR 14 ข้อ อีก 18 ข้อไม่มีเกณฑ์ตรวจรับใดๆ (ดู XDA-03) |
| FRA-07 | AMBIGUOUS | HIGH | P1-Must | FR-01.1 | 'อนุมัติสร้างงาน' ไม่ระบุว่าใครยื่นคำขอ ใช้ข้อมูลอะไร มีสถานะงานใดบ้าง และ 'โคลนโครงสร้างกติกา' คัดลอกอะไรบ้าง (Sports? Divisions? Venues? T… |
| FRA-14 | CONFLICT | HIGH | P1-Must | FR-03.2 | รูปแบบแข่ง 'esports' จัดหมวดผิด เพราะ E-Sports คือชนิดกีฬาซึ่งแข่งแบบ knockout/round robin ได้เช่นกัน, รูปแบบ 'ranking' (เช่น กรีฑา/ว่ายน้ำ)… |
| FRA-16 | CONFLICT | HIGH | P1-Must | FR-04.2 | 'กันชื่อซ้ำข้ามทีม/รุ่น' ขัดกับการที่นักกีฬา 1 คนลงได้หลายรุ่น/หลายกีฬา (M:N) ถ้าตีความว่าห้ามซ้ำข้ามรุ่น, 'ตรวจโควตา' ทำไม่ได้เพราะไม่มีตาร… |
| FRA-19 | AMBIGUOUS | HIGH | P1-Must | FR-05.2 | 'รองรับ 5 สถานะ' แต่ไม่มีการระบุชื่อสถานะในไฟล์ใดเลย (matches.status ไม่มี enum), Conflict Detection ต้องรู้เวลาสิ้นสุดแต่ matches มีเพียง s… |
| FRA-22 | MISSING | HIGH | P1-Must | FR-06.2 | ไม่มี Workflow การส่งผลแล้วยืนยันผล ทั้งที่ DB มี reported_by/verified_by/result_status และ RBAC!E9 ระบุ 'ยืนยัน', ไม่มีกฎตรวจคะแนนตามประเภท… |
| FRA-23 | MISSING | HIGH | P1-Must | FR-06.3 | 'ซิงค์อัตโนมัติ' ไม่ระบุนโยบายเมื่อข้อมูลชนกัน (Server มีผลใหม่กว่า), ไม่ระบุกรณี Access Token (15–30 นาที) หมดอายุขณะออฟไลน์ และ client_req… |
| FRA-26 | AMBIGUOUS | HIGH | P1-Must | FR-08.1 | ไม่ระบุว่าการเลื่อนผู้ชนะเกิดตอนส่งผลหรือตอนยืนยันผล, ไม่ระบุวิธีจัดการผลเสมอใน Knockout และเมื่อ Event Admin ปลดล็อกแล้วเปลี่ยนผู้ชนะหลังรอ… |
| FRA-27 | CONFLICT | HIGH | P1-Must | FR-08.2 | ตารางคะแนน Round Robin อยู่ Phase 3 แต่รูปแบบ round_robin เปิดใช้ตั้งแต่ Phase 1 (FR-03.2) และ Use Case 1 ต้องใช้ Round Robin, ลำดับ Tie-bre… |
| FRA-28 | AMBIGUOUS | HIGH | P1-Must | FR-08.3 | ไม่ระบุว่าอันดับบันทึกเองหรือคำนวณจาก Bracket/Standings, ไม่ระบุวิธีเรียงตารางเหรียญ (Gold-first หรือคะแนนรวม), ไม่ระบุที่มาของ placements.p… |
| FRA-29 | MISSING | HIGH | P1-Must | FR-08.4 | ระบุผู้รับเกียรติบัตรไม่ได้ว่า 'นักกีฬาที่ได้เหรียญ' คือใคร เพราะไม่มีตารางผูกนักกีฬากับ Entry (มีเพียง match_rosters รายแมตช์), certificate… |
| FRA-34 | CONFLICT | HIGH | P1-Must | FR-11.1 | Audit Log อยู่ Phase 3 แต่ RULE-03 (ใช้กับ FR-08.1 ใน Phase 1) บังคับให้บันทึกลง audit_logs เมื่อปลดล็อก และ NFR-04 กำหนด 'Audit Log ทุกการแ… |
| FRA-35 | MISSING | HIGH | P1-Must | FR-11.2 | ไม่มี Dispute Lifecycle (ยื่น/รับเรื่อง/รับ/ปฏิเสธ), กำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา และไม่มีตาราง disputes (มีเพียง audit_… |
| FRA-36 | MISSING | HIGH | P1-Must | FR-12.1 | ไม่มีนโยบายรหัสผ่าน, ลืม/รีเซ็ตรหัสผ่าน, การล็อกบัญชีเมื่อเดารหัส, อายุ Refresh Token/Rotation และไม่ระบุว่าล็อกอินด้วย username หรือ email … |
| NFRA-01 | MISSING | HIGH | P1-Must | NFR ทั้ง 7 ข้อ | โครงสร้าง NFR มี ID, Category, Spec, Verification, Traceability แต่ไม่แยก Metric/Target/Measurement Condition/Acceptance Criteria และไม่ระบุ… |
| NFRA-02 | MISSING | HIGH | P1-Must | NFR coverage | จาก 15 หมวดมาตรฐาน: ครอบคลุมพอใช้ 3 หมวด (Usability, Accessibility, Performance), บางส่วน 7 หมวด, ไม่มีเลย 5 หมวด (Availability, Privacy/PDP… |
| NFRA-04 | AMBIGUOUS | HIGH | P1-Must | NFR-02 | ไม่ระบุ Percentile (p95/p99), จำนวนผู้ใช้พร้อมกัน และนิยาม 'โหลดหน้าหลัก' (LCP? Full load? Cold/Warm cache?), WebSocket Latency ไม่ระบุจุดเร… |
| NFRA-05 | ISSUE | HIGH | P1-Must | NFR-03 | เป็นรายการกลไก ไม่ใช่ข้อกำหนดที่วัดผลได้, ยังเลือก Argon2/bcrypt ไม่ได้, ไม่มี Rate limiting/Lockout, Password policy, CSRF (Refresh Token อ… |
| NFRA-06 | ISSUE | HIGH | P1-Must | NFR-04 | 'Backup รายวัน' ไม่มี RPO/RTO, ระยะเก็บรักษา, Off-site และการทดสอบ Restore, ไม่มีเป้า Availability ช่วงวันแข่ง, ซ้ำกับ FR-06.3/FR-11.1 และเก… |
| NFRA-08 | AMBIGUOUS | HIGH | P1-Must | NFR-06 | 'หลายสถาบันพร้อมกัน' ไม่ระบุจำนวน, '100+ concurrent WebSocket ต่อแมตช์' ไม่ระบุจำนวนแมตช์พร้อมกันหรือยอดรวมทั้งระบบ ซึ่งอาจต่ำเกินไปเทียบกับ… |
| RBA-01 | MISSING | HIGH | P1-Must | RBAC model | ไม่มี Role ID/คำอธิบาย/ความรับผิดชอบ และไม่มี Permission ID (Resource × Action × Scope) Matrix มี 9 Feature rows (แถว 3–11) ที่รวมหลาย Actio… |
| RBA-02 | CONFLICT | HIGH | P1-Must | Dispute permission | Team Manager 'ดูผล + กด Dispute' แต่ Guard ของแถวนี้คือ authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope ซึ่งไม่รวม team_… |
| RBA-06 | CONFLICT | HIGH | P1-Must | Super Admin scope | แถวผลการแข่งขันระบุ Super Admin เพียง 'ดู Audit Log ทั้งระบบ' แต่ Layer 3 อนุญาต is_super_admin ผ่านทุก authorizeEventRole ดังนั้นในทางปฏิบั… |
| RBA-07 | AMBIGUOUS | HIGH | P1-Must | Public E-Cert | Public 'โหลด E-Cert ตน' แต่ Public เป็น Zero-Login และนักกีฬาไม่มีบัญชีผู้ใช้ ระบบจึงพิสูจน์ความเป็นเจ้าของไม่ได้ ผลคือใครก็ดาวน์โหลดเกียรติ… |
| RBA-16 | RISK | HIGH | P1-Must | Personal data exposure | Public 'ดูรายชื่อทีมสาธารณะ' และหน้า Verify E-Cert ไม่ได้ระบุว่าเปิดเผยข้อมูลส่วนบุคคลใดได้ (ชื่อ-สกุล, รูปถ่าย, รหัสนักศึกษา) และไม่มีข้อกำ… |
| RBA-17 | MISSING | HIGH | P1-Must | Security controls | ไม่มีข้อกำหนด: Rate limiting/Brute-force protection, Account lockout, MFA (Super Admin), Password policy, Refresh token rotation/reuse detec… |
| XDA-01 | CONFLICT | HIGH | P1-Must | Phase dependencies | Dependency ข้าม Phase ขัดกัน: (1) FR-08.1 (P1) ต้องบันทึก Audit ตอนปลดล็อก แต่ FR-11.1 อยู่ P3 (2) round_robin (FR-03.2, P1) ไม่มีตารางคะแนน… |
| XDA-03 | MISSING | HIGH | P1-Must | Test coverage | FR 18 จาก 32 ข้อไม่มี Test Case อ้างถึง: FR-01.1, 02.1, 02.2, 02.3, 03.1, 03.2, 04.1, 05.1, 05.4, 06.2, 08.2, 09.1, 09.2, 09.3, 10.1, 11.2, … |
| XDA-05 | MISSING | HIGH | P1-Must | FR↔DB gaps | FR ที่ข้อมูลรองรับไม่พอ: FR-11.2 (ไม่มี disputes), FR-04.2/08.4 (ไม่มี entry_athletes), FR-06.3 (ไม่มี idempotency), FR-05.2/05.3 (ไม่มีเวลา… |
| XDA-06 | RISK | HIGH | P1-Must | Object-level authorization | Guard ทำงานระดับ Route (Role/Sport/Team) แต่ตารางลูกที่ไม่มี event_id (เช่น match_entries) ต้อง Join ขึ้นไปหลายชั้นเพื่อยืนยัน Tenant ถ้า Ha… |
| DBA-13 | MISSING | MEDIUM | P1-Must | RULE-03 unlock state | RULE-03 ต้อง 'ปลดล็อกและบันทึกเหตุผล' แต่ matches ไม่มีฟิลด์สถานะการปลดล็อก (unlocked_by/unlocked_at/unlock_expires) และ audit_logs ไม่มีคอล… |
| FRA-05 | AMBIGUOUS | MEDIUM | P1-Must | FR-02.1, 02.2, 03.1, 03.2, 04.1, 04.3, 05.1, 05.2,… | FR 15 ข้อไม่ระบุ Actor ต้องเดาเอาจากชีต RBAC และบางข้อ RBAC ก็ไม่ระบุผู้ทำ เช่น ใครเป็นผู้ออก E-ID (FR-04.3) ใครสร้าง OBS URL (FR-07.2) |
| RBA-03 | CONFLICT | MEDIUM | P1-Must | E-Cert download | Team Manager 'โหลด E-Cert ทีมตน' แต่ Guard คือ ['event_admin'] เท่านั้น |
| RBA-04 | CONFLICT | MEDIUM | P1-Must | Account self-service | Scorekeeper 'แก้รหัสผ่านตนเอง' และ Team Manager 'ดูประวัติทักท้วงทีมตน' แต่ Guard ของแถวคือ ['event_admin'] เท่านั้น อีกทั้ง Event Admin/Tea… |
| SRC-01 | ISSUE | MEDIUM | P1-Must | Overview / NFR summary | เอกสารอ้างว่า 'สเปกระบบสมบูรณ์ พร้อมส่งมอบ', 'ครอบคลุมครบถ้วน', 'ผ่านเกณฑ์มาตรฐานทั้งหมด', 'ครอบคลุม...100%' แต่ FR ทั้ง 32 ข้อมีสถานะ Not S… |
| SRC-05 | CONFLICT | MEDIUM | P1-Must | Roadmap vs FR Phase | Roadmap Phase 1 (F33) อ้าง 'FR-02' ทั้งโมดูล ซึ่งรวม FR-02.2 ที่ FR!C8 ระบุเป็น Phase 2 และ F34 ก็ระบุ FR-02.2 ใน Phase 2 ซ้ำ ขณะที่ FR-05.4… |
| SRC-07 | CONFLICT | MEDIUM | P1-Must | FR-10.1 | Roadmap Phase 3 ระบุ 'LINE Notify' แต่ FR-10.1 ระบุ 'LINE Messaging API' ข้อมูลภายนอก (ข้อคิดเห็นผู้ตรวจ ต้องยืนยัน): บริการ LINE Notify ประ… |
| SRC-11 | CONFLICT | MEDIUM | P1-Must | Event onboarding | B9 ระบุว่าสถาบันอื่น 'สร้างงานกีฬาใหม่ได้ทันทีผ่านระบบ Super Admin', FR-01.1 ระบุ 'Super Admin อนุมัติสร้างงาน' ส่วน T09 ระบุ 'สมัครเปิดงานส… |


---

## 3. Should Fix — ควรแก้ไขในขั้นตอน SRS / SDD (`P2-Should` — 54 รายการ)

เน้นความครบถ้วนของ Constraint, ความชัดเจนของ Workflow รอง, การทำ Traceability สองทาง และการตัดสินใจด้านเทคนิค (ADR):
- **ADR ด้านสถาปัตยกรรม:** เลือก Tech Stack เดียว (Node.js vs Go, Argon2id vs bcrypt, WebSocket vs SSE — `SRC-08`, `FRA-24`), ชนิด PK (`DBA-04`), นิยาม JSONB Schema ทั้ง 4 ตัว (`DBA-20`)
- **Database Integrity & Performance:** เพิ่ม FK Indexes (`DBA-18`), เพิ่ม UNIQUE/CHECK ที่ขาด 7+ จุด (`DBA-17`, `DBA-29`), เพิ่ม Audit columns (`DBA-06`), แยก Web Push keys `p256dh`/`auth` (`DBA-15`), เพิ่ม `certificates` revocation (`DBA-16`), เพิ่ม Account lockout columns (`DBA-24`)
- **RBAC & Security Polish:** ตรวจ `users.is_active` ใน Layer 1 (`RBA-09`), ยืนยัน Multi-role (`RBA-11`), Maker-Checker (`RBA-12`), นิยาม Role PR/OBS/ผู้บริหาร (`RBA-13`), เพิ่ม Permission ที่ขาด (`RBA-14`), มาตรฐาน Token Entropy (`RBA-18`)
- **Requirement & Traceability Polish:** แตก 15 FR ที่ไม่ Atomic (`FRA-04`), เพิ่ม Priority MoSCoW (`FRA-03`), ลบคำคลุมเครือ (`FRA-06`), แก้ Traceability ผิดพลาด 4 จุด (`XDA-02`, `SRC-10`), แนบเอกสารต้นทาง `A-F`/`B-F`/`A-D` (`SRC-09`), แก้ `FR-04.3`, `05.3`, `06.1`, `09.2`, `10.1`

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| BRA-07 | MISSING | HIGH | P2-Should | Seeding & bye | ไม่ระบุวิธีวาง Seed/Bye (Standard seeding, สุ่ม, จับฉลาก) และการใช้ entries.seed_number จึงตรวจ 'วาง Bye ถูกต้อง' ใน T03 แบบวัดผลได้ไม่ได้ |
| BRA-09 | MISSING | MEDIUM | P2-Should | Medal tally / overall points | ไม่ระบุวิธีเรียงตารางเหรียญ, การให้คะแนนรวม (placements.points) สำหรับถ้วยรวม และวิธีตัดสินเมื่อตารางเหรียญเสมอกัน |
| BRA-11 | MISSING | MEDIUM | P2-Should | Group qualification | group_knockout ไม่ระบุจำนวนทีมที่เข้ารอบต่อกลุ่ม, การจับคู่ไขว้ (A1 vs B2) และ Best runner-up |
| BRA-12 | AMBIGUOUS | MEDIUM | P2-Should | Score types | รองรับ 'คะแนนเลข เซต เวลา E-Sports' แต่ไม่ระบุวิธีตัดสินผู้ชนะตามแต่ละประเภท (Best-of-N, ความละเอียดของเวลา, ทิศทางการเรียง) และ Validation |
| BRA-13 | MISSING | MEDIUM | P2-Should | Scheduling rules | ไม่มีเวลาพักขั้นต่ำของทีม, Buffer ของสนาม, นโยบายเมื่อเวลาชน (บล็อก/เตือน) และกฎการเลื่อนแข่ง/ย้ายสนาม (FR-10.1 กล่าวถึงเพียงการแจ้งเตือน) |
| BRA-14 | MISSING | MEDIUM | P2-Should | Dispute rules | ไม่มีกำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา และผู้มีอำนาจตัดสินสุดท้าย |
| BRA-16 | RISK | MEDIUM | P2-Should | Concurrent scoring | Scorekeeper หลายคนในกีฬาเดียวกันแก้แมตช์เดียวกันพร้อมกันได้ RULE-04 ครอบคลุมเฉพาะ Offline Queue ไม่ครอบคลุมการแก้ไขพร้อมกันแบบออนไลน์ |
| BRA-17 | AMBIGUOUS | MEDIUM | P2-Should | Provisional vs official | ไม่ระบุว่า Live Score, การเลื่อนสาย และการแจ้งผล (FR-10.1) ใช้ผลชั่วคราวหรือผลที่ยืนยันแล้ว |
| BRA-18 | MISSING | MEDIUM | P2-Should | Event lifecycle | ไม่มีสถานะงานและ Transition (Draft/Pending/Active/Suspended/Archived) และไม่ระบุว่าข้อมูลใดถูกล็อกหลัง Archive |
| DBA-04 | NEEDS CONFIRMATION | MEDIUM | P2-Should | Primary keys | ไม่ระบุชนิด PK (UUID หรือ Serial) ถ้าใช้ Serial และนำ ID ไปใส่ใน URL จะถูกไล่เดา ID (Enumeration) ได้ง่ายขึ้น |
| DBA-06 | MISSING | MEDIUM | P2-Should | Audit columns | created_at ไม่มีใน 11 ตาราง (venues, sports, divisions, athletes, entries, matches, match_entries, match_rosters*, placements, news, scoreke… |
| DBA-15 | MISSING | MEDIUM | P2-Should | push_subscriptions | ไม่มีคอลัมน์ keys (p256dh/auth) ที่ Web Push ต้องใช้, ไม่มี UNIQUE endpoint, ไม่มีประเภทการแจ้งเตือนที่สมัคร, สถานะ active และไม่ระบุความหมา… |
| DBA-16 | MISSING | MEDIUM | P2-Should | certificates | ไม่มี status/revoked_at/revoked_reason และไม่มี UNIQUE(placement_id, athlete_id) จึงออกเกียรติบัตรซ้ำได้ และยกเลิกไม่ได้เมื่อผลเปลี่ยน |
| DBA-17 | MISSING | MEDIUM | P2-Should | Missing constraints | ขาด UNIQUE: teams(event_id,name), divisions(sport_id,name), match_entries(match_id,slot), refresh_tokens(token_hash) (ปัจจุบันเป็นแค่ INDEX)… |
| DBA-18 | ISSUE | MEDIUM | P2-Should | FK indexes | PostgreSQL ไม่สร้าง Index ให้ FK อัตโนมัติ แต่ FK หลายตัวไม่มี Index: divisions.sport_id (ตารางนี้ไม่มี Index เลย), event_memberships.event_… |
| DBA-20 | MISSING | MEDIUM | P2-Should | JSONB | JSONB 4 ฟิลด์ (theme_config, tie_breaker_rules, score_detail, old/new_value) ไม่มี Schema ทำให้ตรวจข้อมูลไม่ได้และแต่ละ Client อาจเขียนรูปแบ… |
| DBA-21 | MISSING | MEDIUM | P2-Should | events / sports attributes | events ไม่มีวันเริ่ม-สิ้นสุดงาน, Timezone, ช่วงรับสมัคร, approved_by/cloned_from และ sports ไม่มีประเภทกีฬา (ทีม/บุคคล) และจำนวนนักกีฬาขั้นต… |
| DBA-24 | MISSING | MEDIUM | P2-Should | users | ไม่มี failed_login_count/locked_until, password_changed_at, last_login_at, updated_at, must_change_password ไม่ระบุว่า username/email ไม่แยก… |
| DBA-25 | RISK | MEDIUM | P2-Should | PII retention | athletes เก็บ full_name, student_code, photo_url แต่ไม่มีนโยบาย Retention/Deletion/Consent และ Backup ระบุเพียง 'Backup รายวัน' |
| DBA-29 | RISK | MEDIUM | P2-Should | Integrity checks | next_match_id ไม่มีการป้องกัน Cycle/ต่าง Division และ scorekeeper_assignments ไม่ตรวจว่า membership.role = scorekeeper และกีฬาอยู่งานเดียวกั… |
| FRA-03 | MISSING | MEDIUM | P2-Should | FR ทั้ง 32 ข้อ | ไม่มีคอลัมน์ Priority (ระยะพัฒนา Phase ไม่ใช่ลำดับความสำคัญทางธุรกิจ) ถ้าเวลาไม่พอจึงตัดสินใจลด Scope ไม่ได้ |
| FRA-04 | ISSUE | MEDIUM | P2-Should | FR-01.1, 01.2, 02.1, 02.2, 03.1, 04.2, 05.1, 05.2,… | FR 15 ข้อไม่เป็น Atomic คือรวมหลายความสามารถไว้ในข้อเดียว เช่น FR-02.2 (Ticker + Gallery), FR-09.3 (Share + หน้าผู้พัฒนา), FR-08.1 (แสดง Bra… |
| FRA-06 | AMBIGUOUS | MEDIUM | P2-Should | Vague terms | พบคำที่ไม่มีเกณฑ์วัด เช่น 'อัตโนมัติ' (FR-01.3, 05.3, 06.3, 08.1, 08.3), 'ทันที' (FR-05.2, 07.1, 09.2), 'หรือมากกว่า' (FR-04.1), 'รองรับ' (F… |
| FRA-10 | MISSING | MEDIUM | P2-Should | FR-02.1 | สถานะ 'scheduled' ต้องมีกลไกเผยแพร่ตามเวลา (Job) แต่ไม่ได้ระบุ, หมวดหมู่เป็นข้อความอิสระ (news.category), ไม่มีสถานะ Unpublish/Archive และไม… |
| FRA-13 | AMBIGUOUS | MEDIUM | P2-Should | FR-03.1 | 'ปิดแสดงผลชนิดกีฬา' ไม่ระบุผลกระทบต่อแมตช์/ตาราง/เหรียญที่มีอยู่ ไม่ระบุข้อจำกัดไฟล์ PDF กติกา และโควตามีเฉพาะ max_athletes_per_team (ไม่มีจ… |
| FRA-15 | AMBIGUOUS | MEDIUM | P2-Should | FR-04.1 | '4–6 ทีมหรือมากกว่า' ไม่มีขอบเขต, ไม่บังคับชื่อทีมไม่ซ้ำ และ 'ผูกทีมลงแข่งหลายกีฬาแบบ M:N' ถูก implement ผ่าน entries ที่ UNIQUE(division_id… |
| FRA-17 | MISSING | MEDIUM | P2-Should | FR-04.3 | ไม่ระบุเงื่อนไขการออก E-ID (ต้อง is_verified ก่อนหรือไม่), การยกเลิก/ออกใหม่เมื่อบัตรรั่วไหล และ QR แบบ Static ที่ถูกแคปหน้าจอส่งต่อได้ ซึ่ง… |
| FRA-20 | MISSING | MEDIUM | P2-Should | FR-05.3 | ไม่ระบุ Input/Constraint ของ Auto-Scheduler (ช่วงเวลาที่ใช้ได้ของสนาม, ระยะพักขั้นต่ำของทีม, ระยะเวลาแมตช์, วิธีวาง Seed/Bye) ทำให้ทดสอบ T03… |
| FRA-21 | MISSING | MEDIUM | P2-Should | FR-06.1 | ไม่ระบุกฎการ Check-in: นักกีฬาต้องอยู่ในทีม/Entry ของแมตช์, ต้องได้รับการยืนยันแล้ว, ช่วงเวลา Check-in, การจัดการเมื่อสแกนไม่ผ่าน, ผู้เล่นขั… |
| FRA-24 | AMBIGUOUS | MEDIUM | P2-Should | FR-07.1 | ไม่ระบุว่า Live Score แสดงผลชั่วคราว (ยังไม่ยืนยัน) หรือเฉพาะผลที่ยืนยันแล้ว และยังเลือกระหว่าง WebSocket กับ SSE ไม่ได้ |
| FRA-31 | AMBIGUOUS | MEDIUM | P2-Should | FR-09.2 | 'สำหรับฝ่าย PR' แต่ไม่มี Role PR ใน RBAC (มี 5 Role) ไม่ระบุว่าใครสร้าง Social Card ได้ และ html2canvas ต้องใช้ CORS กับรูปบน R2/S3 |
| FRA-33 | CONFLICT | MEDIUM | P2-Should | FR-10.1 | Web Push ต้องเก็บ endpoint + keys (p256dh, auth) แต่ push_subscriptions มีเพียง endpoint_or_line_id, ไม่มี Flow สมัคร/ยกเลิก, LINE Messaging… |
| NFRA-03 | AMBIGUOUS | MEDIUM | P2-Should | NFR-01 | '≤3 ขั้นตอน' ไม่นิยามว่าขั้นตอนนับอย่างไร, 'ทดสอบกลางแจ้งจริง' ไม่มีเกณฑ์ผ่าน, ไม่ครอบคลุมหน้าจอ Admin บน Desktop และอ้าง T03 (จัดตารางอัตโน… |
| NFRA-10 | ISSUE | MEDIUM | P2-Should | T01–T10 | Test Case ไม่มี Preconditions/Test data/Steps แยกรายขั้น/Pass-fail criteria ที่วัดได้ บางข้อรวมหลาย FR ข้าม Phase (T05: FR-08.1/08.3 อยู่ Ph… |
| RBA-09 | RISK | MEDIUM | P2-Should | Suspended account | Layer 1 ตรวจ JWT และ revoked_at ของ Refresh Token แต่ไม่ตรวจ users.is_active บัญชีที่ถูกระงับจึงยังใช้ Access Token ได้จนหมดอายุ (15–30 นาที… |
| RBA-10 | CONFLICT | MEDIUM | P2-Should | Scorekeeper scope | RBAC สรุปว่า Scorekeeper 'Scoped per Sport & Match' แต่ scorekeeper_assignments เก็บเพียง (membership_id, sport_id) จึงจำกัดสิทธิ์ระดับแมตช์… |
| RBA-11 | NEEDS CONFIRMATION | MEDIUM | P2-Should | Multiple roles | UNIQUE(user_id, event_id) ทำให้ผู้ใช้ 1 คนมีได้ 1 Role ต่องาน และ Team Manager ผูกได้เพียง 1 team_id ต่องาน ยังไม่ได้ยืนยันว่าเป็นข้อกำหนดธุ… |
| RBA-12 | RISK | MEDIUM | P2-Should | Segregation of duties | Event Admin 'กรอก/ยืนยัน' ผลได้ทั้งคู่ ไม่มีกฎห้ามยืนยันผลที่ตนเองเป็นคนกรอก (reported_by = verified_by) |
| RBA-13 | MISSING | MEDIUM | P2-Should | Undefined roles | Overview อ้างกลุ่มผู้ใช้ 'ทีมสตรีมสด (OBS Crew)', 'ผู้บริหารสถาบัน', 'ฝ่ายประชาสัมพันธ์ (PR)' และ FR-09.2 อ้าง 'ฝ่าย PR' ซึ่งไม่อยู่ใน RBAC … |
| RBA-14 | MISSING | MEDIUM | P2-Should | Unassigned permissions | ไม่ได้กำหนดผู้มีสิทธิ์ในการ: มอบหมาย Scorekeeper เข้ากีฬา, สร้าง/หมุน OBS URL, ออก/ออกใหม่ E-ID, ตัดสินข้อพิพาท, จัดการ Entry/Seed/Group, ระ… |
| RBA-15 | AMBIGUOUS | MEDIUM | P2-Should | Event status in guard | Layer 2 ตรวจเพียง 'Active หรือ Archived' แต่ RBAC!A4 มี 'ระงับงาน' และ FR-01.1 มีการ 'อนุมัติ' (สถานะรออนุมัติ) ไม่ระบุว่างาน Archived อ่านอ… |
| RBA-18 | RISK | MEDIUM | P2-Should | Bearer tokens | Endpoint ที่ไม่ต้องล็อกอินแต่ใช้ Token (obs_overlay_token, e_id_qr_token, verify_code, qr_code_token) ไม่ได้ระบุ Entropy/ความยาว อายุ การหมุ… |
| SRC-09 | MISSING | MEDIUM | P2-Should | Source Ref | รหัสอ้างอิงต้นทาง (A-F01..A-F08, B-F01..B-F10, A-D02/A-D04/A-D07, C06) ชี้ไปยังเอกสารที่ไม่อยู่ในไฟล์นี้จึงตรวจย้อนกลับไม่ได้ และบางแถวใช้ป้… |
| XDA-02 | ISSUE | MEDIUM | P2-Should | NFR traceability | Traceability ผิด/ไม่สองทาง: NFR-01→T03 (จัดตาราง), NFR-03→T09 (Auto-Contrast), NFR-05 ไม่อ้าง T09 แต่ T09 อ้าง NFR-05, FR-06.3 อ้าง NFR-02 แ… |
| XDA-04 | MISSING | MEDIUM | P2-Should | FR↔RBAC orphans | Permission ที่ไม่มี FR รองรับ: สร้างบัญชี (E11/F11), รายงานรวมแพลตฟอร์ม (F10), อนุมัตินักกีฬา (E7), ระงับงาน (A4), แก้รหัสผ่าน (C11) และ FR … |
| XDA-08 | AMBIGUOUS | MEDIUM | P2-Should | Fan Mode ↔ Notification | FR-09.1 เก็บทีมโปรดใน localStorage (ไม่มีข้อมูลฝั่ง Server) แต่ FR-10.1 ต้องรู้ทีมที่ติดตามเพื่อส่งแจ้งเตือน ไม่ได้ระบุ Flow การซิงค์ทีมโปรด… |
| DBA-22 | ISSUE | LOW | P2-Should | audit_logs | ไม่ระบุว่า event_id เป็น nullable (การกระทำระดับแพลตฟอร์มของ Super Admin), ชนิดของ ip_address (INET), ไม่มี user_agent/reason, ไม่ระบุ Appen… |
| FRA-12 | AMBIGUOUS | LOW | P2-Should | FR-02.3 | ไม่ระบุกฎการมองเห็น (แสดงเฉพาะ status=published และงานที่ is_public เท่านั้นหรือไม่) แม้ RBAC!B3 จะระบุ 'เฉพาะงานที่เปิดสาธารณะ' |
| NFRA-07 | ISSUE | LOW | P2-Should | NFR-05 | CONFIRMED ว่าวัดผลได้ (4.5:1, มีข้อความ/ไอคอนคู่สี) แต่ไม่ระบุระดับ WCAG (เช่น 2.1 AA), Keyboard/Screen reader/Alt text และ Traceability ไม่… |
| RBA-05 | CONFLICT | LOW | P2-Should | Theme preview | Team Manager 'ดูตัวอย่างธีม' แต่ Guard คือ ['event_admin'] และไม่มี FR ที่ให้ Team Manager ดูตัวอย่างธีม |
| SRC-06 | CONFLICT | LOW | P2-Should | Roadmap vs FR-05.1 | Roadmap Phase 2 (D34) ระบุ 'Interactive Campus Map' แต่ FR-05.1 (Interactive Venue Map) อยู่ Phase 1 |
| SRC-08 | NEEDS CONFIRMATION | LOW | P2-Should | Tech stack | Backend ระบุ 'Node.js (NestJS / Express) หรือ Go' แต่ไลบรารีที่ระบุ (Prisma / TypeORM) ใช้ได้กับ Node.js เท่านั้น, 'JWT (Argon2)' จับคู่ผิดป… |
| SRC-10 | ISSUE | LOW | P2-Should | FR-06.3 / FR-07.1 / FR-10.1 | FR-06.3 (Offline Queue) อ้าง Source 'NFR-02' (Performance) แต่ Offline Queue ระบุใน NFR-04 และ FR-07.1 กับ FR-10.1 อ้าง 'B-F09' เดียวกันทั้ง… |
| SRC-12 | AMBIGUOUS | LOW | P2-Should | Team count | '4–6 สี', '4–6 ทีมหรือมากกว่า', 'จัดตาราง (4–6 ทีม)' ไม่ระบุขอบเขตบน จึงกำหนดเกณฑ์ทดสอบด้านความจุ/ขนาด Bracket ไม่ได้ |


---

## 4. Could Improve — ปรับปรุงคุณภาพเพิ่มเติม (`P3-Could` — 17 รายการ)

- แก้สูตรสรุป `FR!D2` ที่นับซ้ำ และยกเลิกผลรวมต่างหน่วย `Overview!C22` (`SRC-02`, `SRC-03`), ใช้ Excel Table/Named Range (`SRC-04`)
- ขยาย Auto-Contrast ให้ครอบคลุม `teams.color_hex` (`FRA-09`)
- พิจารณา OBS Overlay ระดับสนาม (Court-level) นอกเหนือจากระดับแมตช์ (`FRA-25`)
- ปรับ Naming Convention (`cover_image` → `cover_image_url`, แยก `endpoint_or_line_id` — `DBA-23`), ปรับความสัมพันธ์ `media_assets`→`news` (`DBA-26`), ปรับ Normalization 3 จุด (`DBA-19`) และอัปเดตเอกสาร Relationship (`DBA-28`)
- แยก FR-02.2 และ FR-09.3 (`FRA-11`, `FRA-32`) และระบุ Template รายงาน PDF/Excel (`FRA-37`)

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| DBA-19 | ISSUE | LOW | P3-Could | Normalization | พบ Denormalization ที่ยังไม่ระบุเหตุผลหรือ Constraint ป้องกันความไม่สอดคล้อง: match_rosters.entry_id (หาได้จาก athlete→team→entry), match_en… |
| DBA-23 | ISSUE | LOW | P3-Could | Naming | ตั้งชื่อไม่สม่ำเสมอ (cover_image กับ *_url, endpoint_or_line_id เป็นคอลัมน์หลายความหมาย) |
| DBA-26 | ISSUE | LOW | P3-Could | media_assets / news | media_assets ระบุวัตถุประสงค์ว่า 'สื่อประกอบข่าว' แต่ไม่มี news_id, mime_type, size และ news ไม่มี created_at/updated_at และ category เป็นข้… |
| DBA-28 | ISSUE | LOW | P3-Could | Relationship docs | E5 ระบุ users 1:N เพียง event_memberships, refresh_tokens แต่ยังมี FK จาก news.author_id, media_assets.uploaded_by, audit_logs.user_id, matc… |
| FRA-08 | AMBIGUOUS | LOW | P3-Could | FR-01.2 | ไม่ระบุข้อจำกัดไฟล์ (ชนิด/ขนาด/สัดส่วน), รายการฟอนต์ที่ให้เลือก, 'โหมดสว่าง/มืด' เป็นค่าเริ่มต้นของงานหรือให้ผู้ใช้สลับเอง และการแก้ธีมมีขั้… |
| FRA-09 | RECOMMENDATION | LOW | P3-Could | FR-01.3 | CONFIRMED: วัดผลได้ผ่าน NFR-05 (≥4.5:1) และ T09 ข้อเสนอแนะ: ระบบมีสีทีม (teams.color_hex) ที่ใช้บน Badge/Bracket/OBS ด้วย แต่ FR-01.3 ครอบคล… |
| FRA-11 | ISSUE | LOW | P3-Could | FR-02.2 | รวม 2 ฟีเจอร์ไว้ในข้อเดียว, Ticker ไม่มีเวลาหมดอายุ, Gallery ไม่ระบุผู้อัปโหลด การคัดกรอง และความยินยอมของบุคคลในภาพ (PDPA) |
| FRA-18 | AMBIGUOUS | LOW | P3-Could | FR-05.1 | ไม่ระบุว่าการสแกน 'QR Code แยกตามสนาม' ทำอะไร (เปิดตารางของสนาม? เช็กอิน Scorekeeper?) และ venues.qr_code_token ไม่มี UNIQUE |
| FRA-25 | MISSING | LOW | P3-Could | FR-07.2 | ไม่ระบุผู้สร้าง OBS URL, อายุและการหมุนเวียน/เพิกถอน obs_overlay_token และ Overlay ผูกระดับแมตช์ ซึ่งทีมไลฟ์ต้องเปลี่ยน URL ทุกแมตช์ |
| FRA-32 | ISSUE | LOW | P3-Could | FR-09.3 | รวม 2 เรื่องที่ไม่เกี่ยวกัน (ปุ่มแชร์ + หน้าผู้พัฒนา) และไม่มีแหล่งข้อมูลของหน้าผู้พัฒนาใน DB |
| FRA-37 | AMBIGUOUS | LOW | P3-Could | FR-12.2 | ไม่ระบุเนื้อหา/รูปแบบรายงาน 'ฉบับทางการ' และเงื่อนไขว่าผลต้องได้รับการรับรองครบก่อน Export |
| NFRA-09 | CONFIRMED | LOW | P3-Could | NFR-07 | วัดผลได้ (≤15 นาที, มี Docker Compose/Migration/Seed) แต่ไม่ระบุสภาพเครื่องและเครือข่าย (เวลา Pull image) ที่ใช้วัด |
| RBA-19 | AMBIGUOUS | LOW | P3-Could | Schedule visibility | Scorekeeper 'ดูเฉพาะกีฬาที่รับผิดชอบ' และ Team Manager 'ดูตารางทีมตนเอง' ได้น้อยกว่า Public ('ดูตารางและแผนที่') ไม่ชัดว่าเป็นข้อจำกัดของหน้… |
| SRC-02 | ISSUE | LOW | P3-Could | Overview metric | C22 = C13+C17+C18+C20+C21 = 73 เป็นการรวมหน่วยที่ต่างชนิดกัน (FR + NFR + Test Case + ตาราง DB + กฎ) จึงไม่มีความหมายเชิงปริมาณ และไม่รวม RBA… |
| SRC-03 | ISSUE | LOW | P3-Could | FR summary formula | สูตร COUNTIF('*Frontend*') และ ('*Backend*') นับค่า 'Backend/Frontend' (6 แถว) ซ้ำทั้งสองฝั่ง ผลลัพธ์ 15+13+10 = 38 ≠ 32 ข้อ ส่วน F36 แสดงเฉ… |
| SRC-04 | RISK | LOW | P3-Could | Formulas | สูตรทั้งหมดอ้างช่วงแบบตายตัว (FR!A4:A35, NFR!A3:A9, Database!A4:A23) หากเพิ่มแถวนอกช่วง จำนวนสรุปจะผิดโดยไม่แจ้งเตือน |
| XDA-07 | CONFLICT | LOW | P3-Could | event_id universality | หมายเหตุ B37 ระบุ 'ทุกข้อกำหนดต้องเชื่อมโยงกับ event_id' แต่ FR-12.1 (Auth), ฟังก์ชันของ Super Admin และ users เป็นระดับแพลตฟอร์ม |


---

## 5. Future Enhancement — ข้อเสนอต่อยอดระยะถัดไป (`P4-Future`)

> หมายเหตุ: รายการต่อไปนี้เป็น **ข้อเสนอเสริมเพื่ออนาคต (Out of Current Core Scope)** ไม่ใช่ข้อบกพร่องของสเปกปัจจุบัน

1. **Multi-Format Tournament Extension:** รองรับ Double Elimination, Swiss System และระบบ Seed อัตโนมัติจากอันดับปีที่ผ่านมา
2. **Institution Registry & Cross-Event Analytics:** แยกตาราง `institutions` เพื่อดูสถิติย้อนหลังหลายปีของแต่ละสถาบัน และเชื่อมต่อกับระบบทะเบียนนักศึกษา (SSO / Student API)
3. **Court-Level Digital Signage & TV Mode:** หน้าจอแสดงตารางสนามและ Live Score แบบ Kiosk/TV สำหรับติดหน้าโรงยิมนอกเหนือจาก OBS Overlay
4. **Live Commentary & Play-by-Play Timeline:** เก็บเหตุการณ์รายนาที (ใบเหลือง/ใบแดง, ผู้ทำประตู, เปลี่ยนตัว) เพื่อสรุปสถิตินักกีฬายอดเยี่ยม (MVP)
5. **Automated Smoke & Contract Testing:** สร้าง OpenAPI/AsyncAPI spec จาก SRS/SDD เพื่อทำ Contract testing และ Security regression test (`T06` อัตโนมัติใน CI/CD)

*(รายการ Finding สถานะ CONFIRMED/INFO ที่คงไว้เป็นแนวทางที่ดีในระบบ: FRA-30, RBA-20, DBA-27, BRA-15)*
