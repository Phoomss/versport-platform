# 10 — Acceptance Criteria

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 10: Consolidated Verification & Acceptance Criteria (5 Categories) · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 10.0 Governance Note on Acceptance Criteria

เกณฑ์ตรวจรับทั้งหมดในเอกสารนี้แยกชัดเจนระหว่าง **เกณฑ์ที่มีหลักฐานยืนยันจากต้นฉบับ** กับ **เกณฑ์ที่ติด `[PENDING DEC-*]` หรือ `TBD`** ห้ามใช้เป็นเกณฑ์ตรวจรับสัญญา (UAT Sign-off) จนกว่า Decision Owners จะอนุมัติรายการที่เกี่ยวข้อง

## 10.1 Functional Acceptance Criteria (43 FRs)

| FR ID | Status | Acceptance Criteria Summary | Test Ref |
|---|---|---|---|
| `FR-01.1` | **PENDING BUSINESS DECISION** | Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น [PENDING DEC-BIZ-010: โมเดล Onboarding, Clone Scope และกฎ `slug`] | T11 |
| `FR-01.2` | **PENDING BUSINESS DECISION** | Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) [PENDING DEC-BIZ-013, DEC-SEC-004: ข้อจำกัดไฟล์อัปโหลดและพฤติกรรม Light/Dark mode] | T01 |
| `FR-01.3` | **PROPOSED** | Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) | T09 |
| `FR-02.1` | **PENDING BUSINESS DECISION** | Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา [PENDING DEC-BIZ-013, DEC-DB-003: Master หมวดหมู่และนโยบาย Soft/Hard Delete] | T12 |
| `FR-02.2` | **PENDING BUSINESS DECISION** | Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` [PENDING DEC-BIZ-013, DEC-BIZ-014: Ticker Expiry และ PDPA/Media Consent] | T13 |
| `FR-02.3` | **PROPOSED** | Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` | T14 |
| `FR-03.1` | **PENDING BUSINESS DECISION** | Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` [PENDING DEC-BIZ-013, DEC-SEC-004: ผลของการปิดกีฬาหลังมีแมตช์แล้ว, โควตาขั้นต่ำ และ PDF File Validation] | T15 |
| `FR-03.2` | **PENDING BUSINESS DECISION** | Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ [PENDING DEC-BIZ-001, DEC-BIZ-002, DEC-BIZ-003: แยก `esports` ออกจาก `format`, ขอบเขต `ranking` และค่า enum `score_type`] | T16 |
| `FR-04.1` | **PENDING BUSINESS DECISION** | Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง [PENDING DEC-BIZ-001, DEC-BIZ-016: จำนวนทีมสูงสุดต่อรุ่น และอนุญาต >1 Entry ต่อทีมในกีฬาบุคคลหรือไม่] | T17 |
| `FR-04.2` | **PENDING BUSINESS DECISION** | Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม [PENDING DEC-BIZ-005, DEC-DB-004, DEC-BIZ-014: กฎซ้ำข้ามรุ่น, Eligibility, รหัสข้ามสถาบัน และ PDPA Consent] | T02 |
| `FR-04.3` | **PENDING BUSINESS DECISION** | Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` — รอยืนยัน) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ [PENDING DEC-BIZ-012, DEC-SEC-005] | T02 |
| `FR-05.1` | **PENDING BUSINESS DECISION** | Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ [PENDING DEC-BIZ-013, DEC-BIZ-015: พฤติกรรมเมื่อสแกน Venue QR และ Phase ของ Campus Map] | T18 |
| `FR-05.2` | **PENDING BUSINESS DECISION** | Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `scheduled_end_at` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน [PENDING DEC-BIZ-006: ชื่อ 5 สถานะ, Transition, เวลาพักขั้นต่ำ และนโยบาย Soft Warning vs Hard Block] | T03a |
| `FR-05.3` | **PENDING BUSINESS DECISION** | Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา [PENDING DEC-BIZ-004, DEC-BIZ-006: กฎ Seed/Bye และ Scheduling Constraints] | T03b |
| `FR-05.4` | **PROPOSED** | Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` | T19 |
| `FR-06.1` | **PENDING BUSINESS DECISION** | Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ [PENDING DEC-BIZ-005: ช่วงเวลา Check-in และผู้เล่นขั้นต่ำ] | T04 |
| `FR-06.2` | **PENDING BUSINESS DECISION** | Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล [PENDING DEC-BIZ-002, DEC-BIZ-007, DEC-BIZ-018] | T04, T20 |
| `FR-06.3` | **PENDING TECHNICAL DECISION** | Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ [PENDING DEC-TECH-003: นโยบาย 409 Conflict และ 401 Token Expiry ขณะออฟไลน์] | T10 |
| `FR-07.1` | **PENDING BUSINESS DECISION** | Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด [PENDING DEC-BIZ-007, DEC-TECH-002: แสดงป้าย Provisional/Official และเลือก WebSocket vs SSE] | T04 |
| `FR-07.2` | **PENDING BUSINESS DECISION** | Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ [PENDING DEC-BIZ-012, DEC-SEC-005: สิทธิ์สร้าง/หมุน Token และ Court-level URL] | T04 |
| `FR-08.1` | **PENDING BUSINESS DECISION** | Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` [PENDING DEC-BIZ-004, DEC-BIZ-007, DEC-BIZ-009] | T05a, T07 |
| `FR-08.2` | **PENDING BUSINESS DECISION** | Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003, DEC-BIZ-015: กฎแต้ม/H2H 3+ ทีม และย้ายมา Phase 1] | T21 |
| `FR-08.3` | **PENDING BUSINESS DECISION** | Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` [PENDING DEC-BIZ-004: แหล่งข้อมูลอันดับ, เกณฑ์เรียงตารางเหรียญ และ `placements.points`] | T05a |
| `FR-08.4` | **PENDING BUSINESS DECISION** | Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` [PENDING DEC-BIZ-014, DEC-SEC-005: สิทธิ์ดาวน์โหลดสาธารณะและข้อมูล PII บนหน้า Verify] | T05b |
| `FR-09.1` | **CONFIRMED** | Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การเชื่อมกับ Push Notification รอ `DEC-BIZ-013`)* | T22 |
| `FR-09.2` | **PENDING BUSINESS DECISION** | Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ [PENDING DEC-BIZ-012: ระบุ Role ผู้ใช้งาน 'ฝ่าย PR'] | T23 |
| `FR-09.3` | **PENDING BUSINESS DECISION** | Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง [PENDING DEC-BIZ-013: ยืนยันความจำเป็นของ Sub-FR `FR-09.3b` หน้าเกี่ยวกับผู้พัฒนา] | T24 |
| `FR-10.1` | **PENDING TECHNICAL DECISION** | Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ [PENDING DEC-TECH-004, DEC-BIZ-007, DEC-BIZ-019] | T25 |
| `FR-11.1` | **PENDING BUSINESS DECISION** | Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant [PENDING DEC-BIZ-015: ย้าย `FR-11.1a` การบันทึกมา Phase 1] | T07 |
| `FR-11.2` | **PENDING BUSINESS DECISION** | Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin [PENDING DEC-BIZ-011: Dispute SLA & Freeze Policy] | T26 |
| `FR-12.1` | **PENDING BUSINESS DECISION** | Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที [PENDING DEC-SEC-001, DEC-SEC-003, DEC-SEC-004] | T06 |
| `FR-12.2` | **PENDING BUSINESS DECISION** | Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` [PENDING DEC-BIZ-011: Template ทางการและเงื่อนไขการรับรองผลครบ] | T27 |
| `FR-13.1` *(NEW)* | **PENDING BUSINESS DECISION** | Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A | T06 |
| `FR-13.2` *(NEW)* | **PENDING BUSINESS DECISION** | Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ | T06 |
| `FR-13.3` *(NEW)* | **PROPOSED** | Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 | T06 |
| `FR-13.4` *(NEW)* | **PENDING BUSINESS DECISION** | Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ | T11 |
| `FR-14.1` *(NEW)* | **PENDING BUSINESS DECISION** | Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ | T02 |
| `FR-14.2` *(NEW)* | **PENDING BUSINESS DECISION** | Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` | T03a, T05a |
| `FR-15.1` *(NEW)* | **PENDING BUSINESS DECISION** | Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log | T04, T07 |
| `FR-15.2` *(NEW)* | **PENDING BUSINESS DECISION** | Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ | T28 |
| `FR-15.3` *(NEW)* | **PENDING BUSINESS DECISION** | Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน | T26 |
| `FR-15.4` *(NEW)* | **PENDING BUSINESS DECISION** | Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม | T05b |
| `FR-16.1` *(NEW)* | **PENDING BUSINESS DECISION** | Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 | T29 |

## 10.2 Security Acceptance Criteria

| Req ID | Security Verification Criterion | Test Ref | Status |
|---|---|---|---|
| `NFR-03` / `SRS-AUTH-01` | Access Token หมดอายุใน 15–30 นาที; Logout/Revoke บล็อก Refresh ทันที; Refresh Token Reuse เพิกถอนทั้ง Token Family (`DEC-SEC-003`) | `T06` | **PENDING TECHNICAL DECISION** |
| `SRS-AUTH-02` | บัญชีที่ `users.is_active=false` หรือ `event_memberships.is_active=false` ถูกปฏิเสธ `401/403` ทันทีโดยไม่รอ JWT หมดอายุ (`DEC-SEC-003`) | `T06` | **PENDING TECHNICAL DECISION** |
| `SRS-AUTH-03` | Login Rate Limiting + Lockout ทำงานเมื่อเดารหัสผิดเกินเกณฑ์ (`TBD`) และ Super Admin ต้องผ่าน MFA (`DEC-SEC-004`) | `T06` | **PENDING BUSINESS DECISION** |
| `SRS-AUTHZ-01` | **CRITICAL (`DEC-SEC-001`):** Event Admin งาน A ไม่สามารถแก้รหัสผ่าน/อีเมล/สถานะบัญชีที่มี Membership ในงาน B ได้ (คืน `403` 100%) | `T06` | **PENDING BUSINESS DECISION** |
| `SRS-AUTHZ-02` | Super Admin ปฏิบัติตามขอบเขตที่อนุมัติใน `DEC-SEC-002` (Read-Only หรือ Audited Break-Glass พร้อม `reason`) | `T06` | **PENDING BUSINESS DECISION** |
| `SRS-AUTHZ-03` | **CRITICAL (`DEC-DB-001`, `DEC-SEC-006`):** ส่ง Object ID ของงาน B ภายใต้ `/api/v1/e/event-a/...` ถูกปฏิเสธ `403/404` 100% ทั้งระดับ App และ DB | `T06` | **PENDING TECHNICAL DECISION** |
| `SRS-AUTHZ-04` | Team Manager ยื่น Dispute (`PERM-DSP-01`) และโหลด E-Cert ทีมตน (`PERM-CRT-01`) ได้ แต่ถูกปฏิเสธเมื่อเรียก Approve นักกีฬาหรือข้ามทีม (`403`) | `T06`, `T26` | **PROPOSED** |
| `SRS-IF-API-04` | Error Responses ทั้งหมดเป็น Standard JSON Envelope ไม่มี Stack Trace/SQL Error รั่วไหล; CMS ผ่าน XSS Sanitization และไฟล์อัปโหลดผ่าน Magic-Byte Check | `T06`, `T12` | **PENDING BUSINESS DECISION** |

## 10.3 Data Integrity Acceptance Criteria

| Req / Rule ID | Data Integrity Criterion | Test Ref | Status |
|---|---|---|---|
| `RULE-01` / `SRS-DATA-01` | **CRITICAL (`DEC-DB-001`):** Database ปฏิเสธการผูก FK ข้าม `event_id` ในทุกตารางระดับ Tenant 100% | `T06` | **PENDING TECHNICAL DECISION** |
| `RULE-02` | ตารางสรุปเหรียญและตารางคะแนนคำนวณสด/แคชจาก `placements`/`match_entries` ตรง DB 100% ไม่เก็บยอดซ้ำใน `teams` | `T05a`, `T21` | **CONFIRMED** |
| `RULE-03` / `BR-007` | **CRITICAL (`DEC-BIZ-009`):** Scorekeeper แก้ผลที่ `next_match` เริ่ม/จบแล้วไม่ได้ (`403`); Event Admin ปลดล็อกต้องบันทึก `audit_logs.reason` และทำ Cascade + Revoke E-Cert ใน ACID Transaction เดียว | `T07`, `T05b` | **PENDING BUSINESS DECISION** |
| `RULE-04` / `SRS-ERR-05` | ส่ง `client_request_id` ซ้ำจาก Offline Queue ไม่สร้างรายการเบิ้ล; Concurrent Update ด้วย `version` เก่าคืน `409 Conflict` | `T10` | **PENDING TECHNICAL DECISION** |
| `SRS-ERR-07` | จำลอง DB Error กลาง Transaction ยืนยันผล/เลื่อนสาย → Rollback 100% ไม่มีข้อมูลค้างครึ่งกลาง (`NFR-04`) | `T05a`, `T07` | **PENDING BUSINESS DECISION** |
| `SRS-DATA-05` | DB Role ของแอปพลิเคชันไม่สามารถ `UPDATE`/`DELETE` ตาราง `audit_logs` ได้ (Append-Only) และ Job Anonymize PII ไม่กระทบยอดเหรียญ | `T07`, `T30` | **PENDING BUSINESS DECISION** |

## 10.4 Business Rule Acceptance Criteria

| BR ID | Business Rule Verification Criterion | Test Ref | Status |
|---|---|---|---|
| `BR-001` | Given งานมีสถานะ `archived` When Event Admin หรือ Scorekeeper พยายามแก้ไขข้อมูลแมตช์ Then ระบบปฏิเสธด้วย 403/409 และหน้าสาธารณะยังอ่านผลย้อนหลังได้ตามเงื่อนไข `is_public` | T11 | **PENDING BUSINESS DECISION** |
| `BR-002` | Given รุ่นวอลเลย์บอล (`sets_bo5`) และรุ่นวิ่ง 100 ม. (`time_low`) อยู่ในงานเดียวกัน When บันทึกผลแข่ง Then ระบบตรวจสอบความถูกต้องของสกอร์และตัดสินผู้ชนะตามกติกาประจำรุ่นนั้นๆ ไม่ปะปนกัน | T16, T20 | **PENDING BUSINESS DECISION** |
| `BR-003` | Given กลุ่ม A มี 3 ทีมคะแนนเท่ากัน When ระบบคำนวณตารางคะแนน Then เรียงอันดับตามลำดับ Tie-breaker ของรุ่นนั้นและส่งทีมเข้ารอบไขว้สายถูกต้อง | T21 | **PENDING BUSINESS DECISION** |
| `BR-004` | Given แมตช์ Knockout คะแนนปกติเสมอ หรือทีมชนะบาย (Walkover) When บันทึกผล Then ระบบบังคับกรอกผลชี้ขาด/ใช้สกอร์มาตรฐานตามรุ่นและอัปเดต Bracket/Medal Tally ถูกต้อง | T05a, T28 | **PENDING BUSINESS DECISION** |
| `BR-005` | Given ทีมส่งรายชื่อเกินโควตาหรือนักกีฬาซ้ำข้ามทีมหรือเลยเวลาปิดรับ When ส่งคำขอ Then ระบบปฏิเสธพร้อมรหัสเหตุผลชัดเจน | T02 | **PENDING BUSINESS DECISION** |
| `BR-006` | Given แมตช์ 2 คู่ใช้สนามหรือทีมเดียวกันในช่วงเวลาทับซ้อน When สร้างหรือเลื่อนเวลาแมตช์ Then ระบบตรวจจับและแจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ | T03a, T28 | **PENDING BUSINESS DECISION** |
| `BR-007` | Given Event Admin ปลดล็อกแก้ผู้ชนะรอบรองชนะเลิศหลังรอบชิงจบและออกเกียรติบัตรแล้ว When ยืนยัน Cascade Then แมตช์ปลายทาง/เหรียญอัปเดตสอดคล้อง, เกียรติบัตรเดิมเปลี่ยนเป็น `revoked` และ `audit_logs` บันทึก `reason` ครบใน Transaction เดียว | T07 | **PENDING BUSINESS DECISION** |
| `BR-008` | Given มีคำร้อง `open` อยู่ When ระบบพยายามออกเกียรติบัตรหรือเลื่อนสาย Then ถูกระงับจนกว่า Event Admin บันทึกคำตัดสิน | T26 | **PENDING BUSINESS DECISION** |

## 10.5 Non-Functional Acceptance Criteria (`NFR-01` – `NFR-14`)

| NFR ID | Measurable Acceptance Criterion (Excel-Verified + `TBD`) | Verification Method | Status |
|---|---|---|---|
| `NFR-01` | Mobile `360px–430px`, ปุ่ม `>= 44px`, กรอกผล `<= 3 ขั้นตอน`, ติดตั้ง PWA ได้ *(นิยามขั้นตอน & Desktop = `TBD`)* | Field Usability Test + Lighthouse (`T04`) | **PENDING BUSINESS DECISION** |
| `NFR-02` | โหลดหน้าหลัก 4G `<= 2s`, API `<= 500ms`, Real-time `<= 1s`, WebP `<= 2MB` *(Percentile & Load = `TBD`)* | DevTools 4G + Load Test (`T04`, `T30`) | **PENDING BUSINESS DECISION** |
| `NFR-03` | ปฏิเสธ Cross-Tenant/Unauthorized 100% + ผ่าน Security Controls (`TBD`) | Security Suite (`T06`) | **PENDING BUSINESS DECISION** |
| `NFR-04` | 0 Duplicate/Lost score ระหว่างปิดเน็ต (`T10`) + ACID Rollback 100% | Fault Injection (`T10`, `T07`) | **PENDING BUSINESS DECISION** |
| `NFR-05` | Contrast `>= 4.5:1` ทุกสีธีม + ข้อความ/ไอคอนคู่สี *(WCAG Level = `TBD`)* | Lighthouse / WAVE (`T09`) | **PENDING BUSINESS DECISION** |
| `NFR-06` | `>= 100` concurrent WS/SSE ต่อแมตช์ *(ยอดรวม Peak = `TBD`)* | Stress Test + `EXPLAIN ANALYZE` (`T30`) | **PENDING BUSINESS DECISION** |
| `NFR-07` | ติดตั้งเครื่องเปล่า `.env` + Docker + Migration/Seed เสร็จใน `<= 15 นาที` *(Baseline Env Spec = `TBD` — `NFRA-09` OPEN)* | Clean-Machine Drill (`T08`) | **CONFIRMED** *(Residual `TBD`)* |
| `NFR-08` | Uptime ช่วงวันแข่ง `>= TBD` และไม่มี Downtime จาก Maintenance ระหว่างแข่ง | Uptime Monitoring (`T30`) | **PENDING BUSINESS DECISION** |
| `NFR-09` | Backup อย่างน้อยรายวัน + กู้คืน Staging ผ่าน RPO/RTO `TBD` | Scheduled Restore Drill (`T30`) | **PENDING BUSINESS DECISION** |
| `NFR-10` | Public API ไม่คืน `student_code` + ล้าง/Anonymize PII ตาม Retention `TBD` | Payload Audit + Purge Job Test (`T30`) | **PENDING BUSINESS DECISION** |
| `NFR-11` | `/healthz`, `/readyz` + Alert ทำงานเมื่อ 5xx/Latency เกินเกณฑ์ `TBD` | Alert Simulation Drill | **PENDING TECHNICAL DECISION** |
| `NFR-12` | ฟังก์ชันหลักทำงานครบทุกอุปกรณ์ใน Supported OS/Browser Matrix `TBD` | Physical Device Matrix Test | **PENDING BUSINESS DECISION** |
| `NFR-13` | CI Pipeline Lint/Typecheck 0 Error + Test Coverage `>= TBD` + OpenAPI 3.1 | CI/CD Pipeline Gate | **PENDING TECHNICAL DECISION** |
| `NFR-14` | LINE Messaging API/Web Push ไม่ส่งซ้ำ + แสดงเขตเวลา/วันที่ตาม `TBD` | Integration & Localization Test (`T25`) | **PENDING BUSINESS DECISION** |
