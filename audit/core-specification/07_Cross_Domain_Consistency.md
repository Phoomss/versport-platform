# 07 — Cross-Domain Consistency Audit

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ภาพรวมการตรวจสอบความสอดคล้องข้ามโดเมน

ตรวจสอบความเชื่อมโยงและความขัดแย้งระหว่างทั้ง 5 ชีต (`Overview & Architecture`, `FR`, `NFR`, `RBAC`, `Database`) ตามหัวข้อ §9.1–§9.6
- Cross-Domain Findings (`XD`): **8 รายการ** (CRITICAL 0 / HIGH 4 / MEDIUM 3 / LOW 1 / INFO 0)
- Cross-Sheet / Overview & Structure Findings (`SRC`): **12 รายการ** (CRITICAL 0 / HIGH 0 / MEDIUM 5 / LOW 7 / INFO 0)

## 2. FR ↔ NFR Consistency (§9.1)

| ประเด็น | ผลตรวจ | หลักฐาน |
|---|---|---|
| **FR ที่ไม่มี NFR รองรับชัดเจน** | หลาย FR สำคัญไม่ได้เชื่อมกับ NFR โดยเฉพาะ: `FR-05.3` (Auto-Scheduler — ไม่มีเวลาคำนวณสูงสุด), `FR-08.4` / `FR-12.2` (PDF/Excel Generation — ไม่มี timeout/async target), `FR-10.1` (Notification delivery SLA), `FR-04.2` (Privacy/PDPA สำหรับข้อมูลนักกีฬา) | `NFR!A3:E9` |
| **Traceability ผิด / ไม่สองทาง (XDA-02)** | (1) `FR-06.3` อ้าง `NFR-02` (Performance) แทนที่จะเป็น `NFR-04` (Offline Reliability); (2) `NFR-01` อ้าง `T03` (Auto-Scheduler); (3) `NFR-03` อ้าง `T09` (Auto-Contrast); (4) `T09` อ้าง `NFR-05` แต่ `NFR-05` ไม่อ้าง `T09` | `FR!D21`, `NFR!E3,E5,E7,D22` |
| **ความตึงเครียดระหว่าง NFR กับ FR (NFRA-04)** | `NFR-02` กำหนดหน้าหลักโหลดบน 4G ≤ 2 วินาที แต่อนุญาตให้บีบอัดรูป WebP สูงสุด ≤ 2 MB (`Overview!D29`, `NFR!C4`) — หากหน้าหลักมี Hero Banner + ข่าวหลายรูปที่ใกล้ 2 MB อาจไม่ผ่านเกณฑ์ 2 วินาที (ข้อคิดเห็นผู้ตรวจ) | `NFR!C4`, `FR-01.2`, `FR-02.1` |
| **ความขัดแย้งเรื่อง Phase (XDA-01, FRA-34)** | `NFR-04` กำหนด 'Audit Log ทุกการแก้คะแนน' และ `RULE-03` ใช้กับ `FR-08.1` (Phase 1) แต่ `FR-11.1` (Audit Log) ถูกวางไว้ใน Phase 3 | `FR!C24,C32`, `NFR!C6`, `Database!C29` |
| **Test Case Coverage (XDA-03)** | `T01–T10` อ้างถึง FR เพียง **14 / 32 ข้อ** (43.75%) — อีก **18 FR** ไม่มี Test Case อ้างถึงเลย และ `NFR-06` ไม่มี Test Case | `NFR!D14:D23` |

## 3. FR ↔ RBAC Consistency (§9.2)

### 3.1 FR ที่ไม่มี Role/Permission ชัดเจน หรือขัดกับ Guard

| FR | ปัญหาความสอดคล้องกับ RBAC | Finding |
|---|---|---|
| `FR-11.2` (Dispute) | **CONFLICT:** Team Manager ต้องกด Dispute (`RBAC!D9`) แต่ Guard (`RBAC!G9`) อนุญาตเฉพาะ `event_admin` และ `scorekeeper` | RBA-02 |
| `FR-08.4` (E-Cert) | **CONFLICT:** Team Manager ต้องโหลด E-Cert ทีมตน (`RBAC!D10`) แต่ Guard (`RBAC!G10`) อนุญาตเฉพาะ `event_admin`; Public โหลด E-Cert ตนโดยไม่ล็อกอิน (`RBAC!B10`) | RBA-03, RBA-07 |
| `FR-09.2` (Social Card) | อ้าง 'ฝ่าย PR' (`FR!E29`, `Overview!E35`) ซึ่งไม่มี Role นี้ใน RBAC 5 บทบาท และไม่มีแถวใน RBAC Matrix | FRA-31, RBA-13 |
| `FR-07.2` (OBS Overlay) | `Overview!E34` อ้าง 'ทีมสตรีมสด (OBS Crew)' ซึ่งไม่มีใน RBAC และไม่ระบุว่าใครมีสิทธิ์สร้าง/รีเซ็ต OBS URL | FRA-25, RBA-13, RBA-14 |
| `FR-10.1` (Notifications) | ไม่มีแถวใน RBAC Matrix สำหรับการสมัคร/ยกเลิก/ส่งประกาศแจ้งเตือน | XDA-04 |
| `FR-04.3` (E-ID) | ไม่ระบุชัดเจนว่า Event Admin หรือ Team Manager หรือ System เป็นผู้ออก/ออกใหม่บัตร E-ID | FRA-17 |
| `FR-06.2` (Scorekeeper) | `FR!E20` ระบุ 'ดูเฉพาะกีฬาที่รับผิดชอบ' ขัดกับ `RBAC!C3` 'ดูได้ทั้งหมดในงาน' (ควรระบุว่าเป็นการจำกัดสิทธิ์หน้าบันทึกคะแนน ไม่ใช่หน้าสาธารณะ) | FRA-22, RBA-19 |

### 3.2 Permission ใน RBAC ที่ไม่มี FR รองรับ (Orphan Permissions — XDA-04)

| RBAC Cell | สิทธิ์ที่ระบุใน RBAC | สถานะในชีต FR |
|---|---|---|
| `RBAC!E11`, `F11` | Event Admin สร้างบัญชี Scorekeeper/Manager; Super Admin สร้าง Event Admin | ✗ ไม่มี FR (GAP-01) |
| `RBAC!C11` | Scorekeeper แก้รหัสผ่านตนเอง (และ Guard G11 บล็อกไว้ด้วย) | ✗ ไม่มี FR (GAP-02, RBA-04) |
| `RBAC!E7` | Event Admin อนุมัติทีม/นักกีฬา | ✗ ไม่มี FR (GAP-06) |
| `RBAC!D7` | Team Manager แก้รายชื่อนักกีฬา 'ก่อนปิดรับ' | ✗ ไม่มี FR กำหนดช่วงเวลาปิดรับ (GAP-07) |
| `RBAC!A4` | Super Admin 'ระงับงาน' | ✗ `FR-01.1` ระบุเฉพาะอนุมัติสร้างงานและโคลนงาน (GAP-05) |
| `RBAC!F10` | Super Admin 'ดูรายงานรวมทั้งแพลตฟอร์ม' | ✗ `FR-12.2` เป็น Export ระดับงาน (GAP-26) |
| `RBAC!D5` | Team Manager 'ดูตัวอย่างธีม' (Guard G5 บล็อกไว้) | ✗ ไม่มี FR (RBA-05) |
| `RBAC!E9` | Event Admin 'ยืนยันผล' | ✗ `FR-06.2` ไม่มี Workflow การยืนยันผล (GAP-11) |

## 4. FR ↔ Database Consistency (§9.3)

| FR | สิ่งที่ FR ต้องการ | ช่องว่างใน Database Schema | Finding |
|---|---|---|---|
| `FR-01.1` | อนุมัติสร้างงาน + โคลนโครงสร้างกติกา | `events` ไม่มี `approved_by`, `approved_at`, `cloned_from_event_id` และไม่มี `status` enum | FRA-07, DBA-21 |
| `FR-03.2` | `group_knockout`, `ranking`, `third_place_rule = single`, `score_type` | `divisions.score_type` ไม่มี enum; `matches` ไม่มี `loser_next_match_id` และไม่มี `stage`/`group`; `match_entries` ไม่มี `position` | FRA-14, DBA-11, DBA-12 |
| `FR-04.2` | ตรวจโควตานักกีฬาต่อกีฬา + กันชื่อซ้ำ | ไม่มีตาราง `entry_athletes` (ทั้งที่ `Database!E12` อ้าง M:N กับ entries); ไม่มี Registration Window | DBA-08, FRA-16 |
| `FR-05.2`, `FR-05.3` | ตรวจเวลาชน + Auto-Scheduler + 5 สถานะ | `matches` ไม่มี `end_at`/`duration` และไม่มี `status` enum | DBA-10, DBA-02 |
| `FR-06.3` | Offline Queue Idempotency (`RULE-04`) | ไม่มี `client_request_id` / `idempotency_keys`; `match_entries` ไม่มี `updated_at` | DBA-09 |
| `FR-08.1` | ปลดล็อกผลย้อนหลัง + บันทึกเหตุผล (`RULE-03`) | `matches` ไม่มีฟิลด์ปลดล็อก; `audit_logs` ไม่มีคอลัมน์ `reason` | DBA-13 |
| `FR-08.4` | ออกเกียรติบัตรให้นักกีฬาที่ได้เหรียญ + ตรวจสอบ | ไม่มี `entry_athletes` ระบุนักกีฬาใน Entry; `certificates` ไม่มี `status`/`revoked_at` และไม่มี `UNIQUE(placement_id, athlete_id)` | DBA-08, DBA-16 |
| `FR-10.1` | Web Push + LINE Messaging API แจ้งก่อนแข่ง 15 นาที | `push_subscriptions` ไม่มี `p256dh`/`auth` keys, ไม่มี `UNIQUE(endpoint)`, ไม่มี Notification Log/Outbox กันส่งซ้ำ | DBA-15, FRA-33 |
| `FR-11.2` | ส่งคำร้องทักท้วงผลพร้อมหลักฐานให้ Event Admin ตรวจสอบ | ไม่มีตาราง `disputes` / `dispute_attachments` (มีเพียง `audit_logs.dispute_note`) | DBA-07 |
| `FR-12.1` | Auth + Multi-Tenant RBAC + Security | `users` ไม่มี `failed_login_count`, `locked_until`, `password_changed_at` | DBA-24 |

## 5. RBAC ↔ Database Consistency (§9.4)

| หัวข้อ | การจัดเก็บใน Database | การประเมิน / ช่องว่าง |
|---|---|---|
| User ↔ Role ↔ Tenant | `users(is_super_admin)` + `event_memberships(user_id, event_id, role, team_id)` | โครงสร้างหลักชัดเจน สอดคล้องกับ Layer 3 (`RBAC!C18`) |
| Permission Storage | Hard-coded ใน Route Middleware (`RBAC!G3:G11`) ไม่มีตาราง `permissions` | ยอมรับได้สำหรับ Fixed 5 Roles แต่ต้องมี Permission Catalogue ในเอกสารเพื่อไม่ให้ Guard ขัดกัน |
| Multiple Roles | `UNIQUE(user_id, event_id)` (`Database!D6`) จำกัด 1 Role และ 1 `team_id` ต่องาน | **NEEDS CONFIRMATION (RBA-11):** หากอาจารย์ 1 คนดูแล 2 ทีม หรือเป็นทั้ง Scorekeeper และ Team Manager จะบันทึกไม่ได้ |
| Scorekeeper Scope | `scorekeeper_assignments(membership_id, sport_id)` | **CONFLICT (RBA-10):** `RBAC!C12` ระบุ 'Scoped per Sport & Match' แต่ DB เก็บเฉพาะ `sport_id` ไม่เก็บ `match_id` และไม่มี CHECK ว่า `membership.role = 'scorekeeper'` (DBA-29) |
| Tenant & Object Isolation | 7 ตารางลูกไม่มี `event_id` (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`) | **CRITICAL (DBA-03, XDA-06):** ขัดกับ `RULE-01` และเสี่ยง IDOR ระดับ Object เมื่อ Handler ลืม Join ตรวจ `event_id` |
| Cross-Tenant User Ownership | `users` เป็นตารางกลางไม่ผูก `event_id` | **CRITICAL (RBA-08):** Event Admin สามารถสร้างบัญชีได้ (`RBAC!E11`) แต่ไม่มีกลไกป้องกันไม่ให้ Event Admin แก้ไขบัญชีที่ใช้ในงานอื่น |
| Suspended Account | `users.is_active` | Layer 1 (`RBAC!C16`) ไม่ได้ระบุให้ตรวจสอบ `is_active` (RBA-09) |

## 6. Business Rules ↔ Database Consistency (§9.5)

| คำถามตรวจสอบ | ผล | หลักฐาน / เหตุผล |
|---|---|---|
| Database รองรับสถานะของการแข่งขันหรือไม่? | **✗ ไม่ครบ** | มีคอลัมน์ `events.status`, `matches.status`, `matches.result_status` แต่ไม่มี Enum/CHECK และไม่มี Transition rules (DBA-02) |
| สามารถป้องกันข้อมูลผิดกติกาได้หรือไม่? | **✗ ไม่ครบ** | ป้องกันได้บางส่วน (`divisions.format` CHECK, `UNIQUE(division_id, team_id)`) แต่ป้องกัน Cross-tenant FK, Draw ใน Knockout, Next-match cycle, Score ขัดกับ Outcome, Rank ขัดกับ Medal ไม่ได้ (DBA-03, 17, 29, BRA-05) |
| รองรับการเก็บประวัติผลการแข่งขันหรือไม่? | **△ บางส่วน** | `audit_logs(old_value, new_value)` เก็บประวัติการแก้ได้ แต่ไม่มี Snapshot/Version ของผลแข่ง และไม่มี `reason` สำหรับการปลดล็อก (DBA-13) |
| รองรับการเปลี่ยนแปลงสถานะอย่างถูกต้องหรือไม่? | **✗ ไม่ครบ** | ไม่มีตาราง `disputes`, ไม่มีฟิลด์ปลดล็อก, ไม่มีสถานะ `revoked` ของ `certificates`, ไม่มี `outcome` สำหรับ Walkover/DQ (DBA-07, 12, 13, 16) |

## 7. Cross-Sheet Overview & Phase Consistency

| จุดที่ตรวจสอบ | ข้อขัดแย้งที่พบ | Finding |
|---|---|---|
| Overview Roadmap vs FR Phase | `Overview!F33` (Phase 1) ใส่ `FR-02` ทั้งโมดูล (รวม `FR-02.2` ที่เป็น Phase 2); `FR-05.4` (Phase 1) หายจาก Roadmap; `Overview!D34` วาง Interactive Campus Map ใน Phase 2 แต่ `FR-05.1` อยู่ Phase 1 | SRC-05, SRC-06 |
| Phase 1 Dependencies บน Phase 3 | (1) `FR-08.1` (P1) พึ่ง `FR-11.1` (P3) ตาม RULE-03; (2) `FR-03.2` `round_robin` (P1) พึ่ง `FR-08.2` (P3); (3) Roadmap P1 ระบุ 'Knockout + Bye' แต่ไม่มี FR สร้าง Bracket Manual (Auto อยู่ `FR-05.3` P3); (4) `T05` รวม FR P1 + P3 | XDA-01 |
| Overview vs FR Channel / Onboarding | `Overview!D35` ระบุ 'LINE Notify' แต่ `FR-10.1` ระบุ 'LINE Messaging API' (SRC-07); Onboarding ระบุ 3 แบบต่างกันใน `Overview!B9`, `FR-01.1`, `T09` (SRC-11) | SRC-07, SRC-11 |
| Summary Formulas & Claims | `FR!D2` นับ `Backend/Frontend` ซ้ำทั้งสองฝั่ง (รวม 38 ≠ 32); `Overview!C22` รวม 73 ต่างหน่วย; ข้อความอ้างว่า 'สมบูรณ์ 100%' ทั้งที่ `FR!G4:G35` เป็น `Not Started` ทั้งหมด | SRC-01, SRC-02, SRC-03 |

## 8. End-to-End Traceability Summary (§9.6)

> ตาราง Traceability ฉบับเต็มครบทุก 32 FR และ Reverse Traceability อยู่ใน [`12_Audit_Traceability_Matrix.md`](file:///Users/mac/Desktop/versport-platform/audit/core-specification/12_Audit_Traceability_Matrix.md)

| จุดขาดของความเชื่อมโยง (Broken Links) | จำนวน | รายการ |
|---|---:|---|
| FR → External Source Ref ที่ตรวจไม่ได้ | 32 / 32 | เอกสาร A-F/B-F/A-D/C06 ไม่อยู่ใน Workspace; 9 ข้อใช้ป้ายกำกับไม่ใช่รหัส (SRC-09) |
| FR → Test Case ที่ไม่มี | 18 / 32 | FR-01.1, 02.1–02.3, 03.1–03.2, 04.1, 05.1, 05.4, 06.2, 08.2, 09.1–09.3, 10.1, 11.2, 12.1–12.2 |
| FR → RBAC Guard ขัดแย้ง/ขาด | 7 | FR-11.2, FR-08.4, FR-09.2, FR-07.2, FR-10.1, FR-04.3, FR-06.2 |
| FR → DB ขาด Entity/Field สำคัญ | 10 | FR-01.1, 03.2, 04.2, 05.2, 05.3, 06.3, 08.1, 08.4, 10.1, 11.2 |
| NFR → Test Case ที่ไม่มี | 1 / 7 | NFR-06 |
| NFR/FR → Trace ผิดเป้าหมาย | 4 | FR-06.3→NFR-02, NFR-01→T03, NFR-03→T09, NFR-05↔T09 ทางเดียว |

## 9. Findings Register — Cross-Domain (`XD`) & Source/Overview (`SRC`)

### 9.1 Cross-Domain Findings (`XD`)

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| XDA-01 | CONFLICT | HIGH | P1-Must | Phase dependencies | Dependency ข้าม Phase ขัดกัน: (1) FR-08.1 (P1) ต้องบันทึก Audit ตอนปลดล็อก แต่ FR-11.1 อยู่ P3 (2) round_robin (FR-03.2, P1) ไม่มีตารางคะแนน… |
| XDA-03 | MISSING | HIGH | P1-Must | Test coverage | FR 18 จาก 32 ข้อไม่มี Test Case อ้างถึง: FR-01.1, 02.1, 02.2, 02.3, 03.1, 03.2, 04.1, 05.1, 05.4, 06.2, 08.2, 09.1, 09.2, 09.3, 10.1, 11.2, … |
| XDA-05 | MISSING | HIGH | P1-Must | FR↔DB gaps | FR ที่ข้อมูลรองรับไม่พอ: FR-11.2 (ไม่มี disputes), FR-04.2/08.4 (ไม่มี entry_athletes), FR-06.3 (ไม่มี idempotency), FR-05.2/05.3 (ไม่มีเวลา… |
| XDA-06 | RISK | HIGH | P1-Must | Object-level authorization | Guard ทำงานระดับ Route (Role/Sport/Team) แต่ตารางลูกที่ไม่มี event_id (เช่น match_entries) ต้อง Join ขึ้นไปหลายชั้นเพื่อยืนยัน Tenant ถ้า Ha… |
| XDA-02 | ISSUE | MEDIUM | P2-Should | NFR traceability | Traceability ผิด/ไม่สองทาง: NFR-01→T03 (จัดตาราง), NFR-03→T09 (Auto-Contrast), NFR-05 ไม่อ้าง T09 แต่ T09 อ้าง NFR-05, FR-06.3 อ้าง NFR-02 แ… |
| XDA-04 | MISSING | MEDIUM | P2-Should | FR↔RBAC orphans | Permission ที่ไม่มี FR รองรับ: สร้างบัญชี (E11/F11), รายงานรวมแพลตฟอร์ม (F10), อนุมัตินักกีฬา (E7), ระงับงาน (A4), แก้รหัสผ่าน (C11) และ FR … |
| XDA-08 | AMBIGUOUS | MEDIUM | P2-Should | Fan Mode ↔ Notification | FR-09.1 เก็บทีมโปรดใน localStorage (ไม่มีข้อมูลฝั่ง Server) แต่ FR-10.1 ต้องรู้ทีมที่ติดตามเพื่อส่งแจ้งเตือน ไม่ได้ระบุ Flow การซิงค์ทีมโปรด… |
| XDA-07 | CONFLICT | LOW | P3-Could | event_id universality | หมายเหตุ B37 ระบุ 'ทุกข้อกำหนดต้องเชื่อมโยงกับ event_id' แต่ FR-12.1 (Auth), ฟังก์ชันของ Super Admin และ users เป็นระดับแพลตฟอร์ม |


#### XDA-01 — Phase dependencies

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 33 · Col D — ขอบเขตงานและฟีเจอร์สำคัญ (Key Deliverables & Scope) · ID/Entity: Phase 1<br>“Multi-Tenant /e/:slug, Theme Studio, 4-Layer RBAC + JWT, CMS ข่าวและกีฬา, 4–6 ทีม, ตารางแข่งพร้อมตรวจชนเวลา, Mobile Scorekeeper, สายแข่ง Knockout + Bye + อันดับ 3 ร่วม, สรุปเหรียญรางวัล”<br><br>`FR` · Row 24 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-08.1<br>“Phase 1”<br><br>`FR` · Row 32 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-11.1<br>“Phase 3”<br><br>`FR` · Row 17 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-05.3<br>“Phase 3”<br><br>`FR` · Row 25 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-08.2<br>“Phase 3”<br><br>`NFR` · Row 18 · Col D — ข้อกำหนดที่เกี่ยวข้อง (Related FR / NFR) · ID/Entity: T05<br>“FR-08.1, FR-08.3, FR-08.4” |
| Audit Finding / Explanation | Dependency ข้าม Phase ขัดกัน: (1) FR-08.1 (P1) ต้องบันทึก Audit ตอนปลดล็อก แต่ FR-11.1 อยู่ P3 (2) round_robin (FR-03.2, P1) ไม่มีตารางคะแนน (FR-08.2, P3) (3) Roadmap P1 ระบุ 'สายแข่ง Knockout + Bye' แต่การวาง Bye อัตโนมัติอยู่ FR-05.3 (P3) และไม่มี FR สร้าง Bracket แบบ Manual (4) T05 ทดสอบ FR P1 รวมกับ FR-08.4 (P3) |
| Recommendation | ทำ Dependency map และปรับ Phase หรือเพิ่ม FR รองรับใน Phase ต้น |

#### XDA-02 — NFR traceability

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 3 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-01<br>“A-D02, T03, T04”<br><br>`NFR` · Row 5 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-03<br>“T06, T09, A-D07”<br><br>`NFR` · Row 7 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-05<br>“FR-01.3, B-F02”<br><br>`NFR` · Row 22 · Col D — ข้อกำหนดที่เกี่ยวข้อง (Related FR / NFR) · ID/Entity: T09<br>“FR-01.3, NFR-05”<br><br>`FR` · Row 21 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-06.3<br>“NFR-02” |
| Audit Finding / Explanation | Traceability ผิด/ไม่สองทาง: NFR-01→T03 (จัดตาราง), NFR-03→T09 (Auto-Contrast), NFR-05 ไม่อ้าง T09 แต่ T09 อ้าง NFR-05, FR-06.3 อ้าง NFR-02 แทน NFR-04 |
| Recommendation | ปรับ Traceability ให้ถูกต้องและตรวจสองทาง |

#### XDA-03 — Test coverage

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 14 · Col D — ข้อกำหนดที่เกี่ยวข้อง (Related FR / NFR) · ID/Entity: T01<br>“FR-01.2”<br><br>`NFR` · Row 23 · Col D — ข้อกำหนดที่เกี่ยวข้อง (Related FR / NFR) · ID/Entity: T10<br>“FR-06.3, NFR-04” |
| Audit Finding / Explanation | FR 18 จาก 32 ข้อไม่มี Test Case อ้างถึง: FR-01.1, 02.1, 02.2, 02.3, 03.1, 03.2, 04.1, 05.1, 05.4, 06.2, 08.2, 09.1, 09.2, 09.3, 10.1, 11.2, 12.1, 12.2 ซึ่งรวมฟีเจอร์หลักอย่างการกรอกคะแนน (FR-06.2), Login (FR-12.1), ตารางคะแนน (FR-08.2) และ Dispute (FR-11.2) |
| Recommendation | เพิ่ม Test Scenario อย่างน้อย 1 Positive + 1 Negative ต่อ FR |

#### XDA-04 — FR↔RBAC orphans

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 11 · Col E — Event Admin (แอดมินสถาบัน) · ID/Entity: ดู Audit Log และจัดการบัญชีในงาน<br>“สร้างบัญชี Scorekeeper/Manager + ดู Audit Log งานตน”<br><br>`RBAC` · Row 10 · Col F — Super Admin (แอดมินกลาง) · ID/Entity: ประกาศอันดับ เหรียญ E-Cert และ Export PDF<br>“ดูรายงานรวมทั้งแพลตฟอร์ม”<br><br>`RBAC` · Row 7 · Col E — Event Admin (แอดมินสถาบัน) · ID/Entity: ลงทะเบียนทีมและนักกีฬา / ออก E-ID<br>“อนุมัติ/จัดการทุกทีม”<br><br>`RBAC` · Row 4 · Col A — ฟังก์ชันและขอบเขตงาน (Feature / Scope) · ID/Entity: จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน)<br>“จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน)” |
| Audit Finding / Explanation | Permission ที่ไม่มี FR รองรับ: สร้างบัญชี (E11/F11), รายงานรวมแพลตฟอร์ม (F10), อนุมัตินักกีฬา (E7), ระงับงาน (A4), แก้รหัสผ่าน (C11) และ FR ที่ไม่มี Permission ชัดเจน: FR-07.2 (สร้าง OBS URL), FR-09.2 (PR), FR-10.1 (สมัครรับแจ้งเตือน), FR-05.1 (Venue QR) |
| Recommendation | ปิดช่องว่างทั้งสองทิศทาง |

#### XDA-05 — FR↔DB gaps

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 33 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-11.2<br>“Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล”<br><br>`FR` · Row 13 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.2<br>“Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น”<br><br>`Database` · Row 30 · Col C — ข้อกำหนดและแนวทางปฏิบัติระดับโค้ด/ฐานข้อมูล (Enforcement Mec… · ID/Entity: RULE-04<br>“การส่งผลคะแนนจาก PWA Offline Queue ต้องแนบ client_request_id และ updated_at เพื่อป้องกันการบันทึกซ้ำซ้อน (Duplicate Entry) หรือการเขียนทับผลที่มีสถานะใหม่กว่าบนเซิร์ฟเวอร์”<br><br>`FR` · Row 16 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.2<br>“สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection)” |
| Audit Finding / Explanation | FR ที่ข้อมูลรองรับไม่พอ: FR-11.2 (ไม่มี disputes), FR-04.2/08.4 (ไม่มี entry_athletes), FR-06.3 (ไม่มี idempotency), FR-05.2/05.3 (ไม่มีเวลาสิ้นสุด), FR-10.1 (ไม่มี keys/outbox), FR-01.1 (ไม่มีข้อมูลการอนุมัติ/Clone) |
| Recommendation | ปรับ Schema ตาม DBA-07..DBA-16 |

#### XDA-06 — Object-level authorization

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `RBAC` · Row 9 · Col G — กลไกความปลอดภัย (Security / Endpoint Guard) · ID/Entity: สแกนเช็กอิน E-ID และรายงานผลสด (PWA)<br>“authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope”<br><br>`RBAC` · Row 19 · Col C — หน้าที่และตรรกะการตรวจสอบ (Logic & Enforcement) · ID/Entity: ชั้นที่ 4<br>“ตรวจสอบ scorekeeper_assignments ว่า Scorekeeper ได้รับมอบหมายกีฬาแมตช์นี้หรือไม่ หรือ Team Manager มี team_id ตรงกับทีมหรือไม่”<br><br>`Database` · Row 15 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: match_entries<br>“id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye)” |
| Audit Finding / Explanation | Guard ทำงานระดับ Route (Role/Sport/Team) แต่ตารางลูกที่ไม่มี event_id (เช่น match_entries) ต้อง Join ขึ้นไปหลายชั้นเพื่อยืนยัน Tenant ถ้า Handler ลืม Join อาจถูกโจมตีแบบ IDOR ด้วย ID ของงานอื่น (เช่น PATCH /e/a/matches/{id-ของงาน-b}) |
| Recommendation | บังคับตรวจ Object ownership แบบรวมศูนย์ (Repository scope) และเพิ่ม Test Case IDOR ระดับ Object |

#### XDA-07 — event_id universality

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 37 · Col B · ID/Entity: หมายเหตุทางเทคนิค:<br>“ทุกข้อกำหนดต้องเชื่อมโยงกับการตั้งค่า event_id เพื่อรักษาคุณสมบัติ Multi-Tenant Isolation และผ่านเกณฑ์การทดสอบ T01-T10 ในแท็บ NFR”<br><br>`Database` · Row 27 · Col E — ตารางที่เกี่ยวข้อง (Affected Tables) · ID/Entity: RULE-01<br>“ทุกตารางระดับ Tenant ยกเว้น users” |
| Audit Finding / Explanation | หมายเหตุ B37 ระบุ 'ทุกข้อกำหนดต้องเชื่อมโยงกับ event_id' แต่ FR-12.1 (Auth), ฟังก์ชันของ Super Admin และ users เป็นระดับแพลตฟอร์ม |
| Recommendation | ระบุรายการ FR ระดับ Platform ที่ได้รับการยกเว้น |

#### XDA-08 — Fan Mode ↔ Notification

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 28 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-09.1<br>“Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก”<br><br>`FR` · Row 31 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-10.1<br>“แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API”<br><br>`Database` · Row 23 · Col C — คอลัมน์และโครงสร้างฟิลด์ (Columns & Data Types) · ID/Entity: push_subscriptions<br>“id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at” |
| Audit Finding / Explanation | FR-09.1 เก็บทีมโปรดใน localStorage (ไม่มีข้อมูลฝั่ง Server) แต่ FR-10.1 ต้องรู้ทีมที่ติดตามเพื่อส่งแจ้งเตือน ไม่ได้ระบุ Flow การซิงค์ทีมโปรดไปยัง push_subscriptions |
| Recommendation | ระบุ Flow การสมัครรับแจ้งเตือนจาก Fan Mode |


### 9.2 Cross-Sheet & Source Structure Findings (`SRC`)

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| SRC-01 | ISSUE | MEDIUM | P1-Must | Overview / NFR summary | เอกสารอ้างว่า 'สเปกระบบสมบูรณ์ พร้อมส่งมอบ', 'ครอบคลุมครบถ้วน', 'ผ่านเกณฑ์มาตรฐานทั้งหมด', 'ครอบคลุม...100%' แต่ FR ทั้ง 32 ข้อมีสถานะ Not S… |
| SRC-05 | CONFLICT | MEDIUM | P1-Must | Roadmap vs FR Phase | Roadmap Phase 1 (F33) อ้าง 'FR-02' ทั้งโมดูล ซึ่งรวม FR-02.2 ที่ FR!C8 ระบุเป็น Phase 2 และ F34 ก็ระบุ FR-02.2 ใน Phase 2 ซ้ำ ขณะที่ FR-05.4… |
| SRC-07 | CONFLICT | MEDIUM | P1-Must | FR-10.1 | Roadmap Phase 3 ระบุ 'LINE Notify' แต่ FR-10.1 ระบุ 'LINE Messaging API' ข้อมูลภายนอก (ข้อคิดเห็นผู้ตรวจ ต้องยืนยัน): บริการ LINE Notify ประ… |
| SRC-09 | MISSING | MEDIUM | P2-Should | Source Ref | รหัสอ้างอิงต้นทาง (A-F01..A-F08, B-F01..B-F10, A-D02/A-D04/A-D07, C06) ชี้ไปยังเอกสารที่ไม่อยู่ในไฟล์นี้จึงตรวจย้อนกลับไม่ได้ และบางแถวใช้ป้… |
| SRC-11 | CONFLICT | MEDIUM | P1-Must | Event onboarding | B9 ระบุว่าสถาบันอื่น 'สร้างงานกีฬาใหม่ได้ทันทีผ่านระบบ Super Admin', FR-01.1 ระบุ 'Super Admin อนุมัติสร้างงาน' ส่วน T09 ระบุ 'สมัครเปิดงานส… |
| SRC-02 | ISSUE | LOW | P3-Could | Overview metric | C22 = C13+C17+C18+C20+C21 = 73 เป็นการรวมหน่วยที่ต่างชนิดกัน (FR + NFR + Test Case + ตาราง DB + กฎ) จึงไม่มีความหมายเชิงปริมาณ และไม่รวม RBA… |
| SRC-03 | ISSUE | LOW | P3-Could | FR summary formula | สูตร COUNTIF('*Frontend*') และ ('*Backend*') นับค่า 'Backend/Frontend' (6 แถว) ซ้ำทั้งสองฝั่ง ผลลัพธ์ 15+13+10 = 38 ≠ 32 ข้อ ส่วน F36 แสดงเฉ… |
| SRC-04 | RISK | LOW | P3-Could | Formulas | สูตรทั้งหมดอ้างช่วงแบบตายตัว (FR!A4:A35, NFR!A3:A9, Database!A4:A23) หากเพิ่มแถวนอกช่วง จำนวนสรุปจะผิดโดยไม่แจ้งเตือน |
| SRC-06 | CONFLICT | LOW | P2-Should | Roadmap vs FR-05.1 | Roadmap Phase 2 (D34) ระบุ 'Interactive Campus Map' แต่ FR-05.1 (Interactive Venue Map) อยู่ Phase 1 |
| SRC-08 | NEEDS CONFIRMATION | LOW | P2-Should | Tech stack | Backend ระบุ 'Node.js (NestJS / Express) หรือ Go' แต่ไลบรารีที่ระบุ (Prisma / TypeORM) ใช้ได้กับ Node.js เท่านั้น, 'JWT (Argon2)' จับคู่ผิดป… |
| SRC-10 | ISSUE | LOW | P2-Should | FR-06.3 / FR-07.1 / FR-10.1 | FR-06.3 (Offline Queue) อ้าง Source 'NFR-02' (Performance) แต่ Offline Queue ระบุใน NFR-04 และ FR-07.1 กับ FR-10.1 อ้าง 'B-F09' เดียวกันทั้ง… |
| SRC-12 | AMBIGUOUS | LOW | P2-Should | Team count | '4–6 สี', '4–6 ทีมหรือมากกว่า', 'จัดตาราง (4–6 ทีม)' ไม่ระบุขอบเขตบน จึงกำหนดเกณฑ์ทดสอบด้านความจุ/ขนาด Bracket ไม่ได้ |


#### SRC-01 — Overview / NFR summary

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 22 · Col D — สถานะและขอบเขต (Status & Scope) · ID/Entity: รวมข้อกำหนดและองค์ประกอบระบบทั้งหมด<br>“สเปกระบบสมบูรณ์ พร้อมส่งมอบทีมพัฒนาลงมือปฏิบัติงาน”<br><br>`Overview & Architecture` · Row 13 · Col D — สถานะและขอบเขต (Status & Scope) · ID/Entity: Functional Requirements (FR ทั้งหมด)<br>“32 ข้อกำหนด ครอบคลุม Phase 1 - 3 ครบถ้วน”<br><br>`NFR` · Row 10 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: สรุป NFR<br>“ผ่านเกณฑ์มาตรฐานทั้งหมด”<br><br>`NFR` · Row 24 · Col C — ผลลัพธ์ที่คาดหวัง (Expected Outcome) · ID/Entity: รวมกรณีทดสอบ<br>“ครอบคลุมฟังก์ชันวิกฤต ความปลอดภัย และการทำงานแบบออฟไลน์ 100%”<br><br>`FR` · Row 4 · Col G — สถานะ (Status) · ID/Entity: FR-01.1<br>“Not Started” |
| Audit Finding / Explanation | เอกสารอ้างว่า 'สเปกระบบสมบูรณ์ พร้อมส่งมอบ', 'ครอบคลุมครบถ้วน', 'ผ่านเกณฑ์มาตรฐานทั้งหมด', 'ครอบคลุม...100%' แต่ FR ทั้ง 32 ข้อมีสถานะ Not Started (FR!G4:G35) และไม่มีผลทดสอบใดๆ ในไฟล์ ข้อความเหล่านี้จึงไม่มีหลักฐานรองรับและทำให้ผู้อ่านเข้าใจผิดเรื่องความพร้อม |
| Recommendation | ลบหรือเปลี่ยนข้อความเชิงรับรองเป็นสถานะจริง เช่น 'Draft v1 – รอทบทวน' และแยกคอลัมน์ 'ผลการทดสอบ' ออกจาก 'เกณฑ์การทดสอบ' |

#### SRC-02 — Overview metric

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 22 · Col C — จำนวนรายการ (Total Items) · ID/Entity: รวมข้อกำหนดและองค์ประกอบระบบทั้งหมด<br>“=C13+C17+C18+C20+C21  ⇒ cached: 73”<br><br>`Overview & Architecture` · Row 22 · Col B — หมวดหมู่ข้อกำหนด (Category) · ID/Entity: รวมข้อกำหนดและองค์ประกอบระบบทั้งหมด<br>“รวมข้อกำหนดและองค์ประกอบระบบทั้งหมด” |
| Audit Finding / Explanation | C22 = C13+C17+C18+C20+C21 = 73 เป็นการรวมหน่วยที่ต่างชนิดกัน (FR + NFR + Test Case + ตาราง DB + กฎ) จึงไม่มีความหมายเชิงปริมาณ และไม่รวม RBAC (C19 เป็นข้อความ '5 Roles / 4 Layers') |
| Recommendation | เลิกใช้ผลรวมนี้ หรือแสดงเป็นรายการแยกหมวด |

#### SRC-03 — FR summary formula

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 2 · Col D · ID/Entity: สรุปภาพรวม:<br>“="Fullstack: "&COUNTIF(F4:F35,"*Fullstack*")&" \| Frontend: "&COUNTIF(F4:F35,"*Frontend*")&" \| Backend: "&COUNTIF(F4:F35,"*Backend*")  ⇒ cached: Fullstack: 15 \| Frontend: 13 \| Backend: 10”<br><br>`FR` · Row 36 · Col F — ฝั่งการพัฒนา (Stack) · ID/Entity: รวมจำนวนข้อกำหนดทั้งหมด<br>“="Fullstack: "&COUNTIF(F4:F35,"*Fullstack*")  ⇒ cached: Fullstack: 15” |
| Audit Finding / Explanation | สูตร COUNTIF('*Frontend*') และ ('*Backend*') นับค่า 'Backend/Frontend' (6 แถว) ซ้ำทั้งสองฝั่ง ผลลัพธ์ 15+13+10 = 38 ≠ 32 ข้อ ส่วน F36 แสดงเฉพาะ Fullstack ข้อมูลสรุปจึงคลาดเคลื่อน (ค่าจริง: Fullstack 15, Frontend 7, Backend 4, Backend/Frontend 6) |
| Recommendation | ใช้การนับแบบ exact match ต่อหมวด และเพิ่มหมวด Backend/Frontend แยก |

#### SRC-04 — Formulas

| Field | Value |
|---|---|
| Status | **RISK** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 13 · Col C — จำนวนรายการ (Total Items) · ID/Entity: Functional Requirements (FR ทั้งหมด)<br>“=COUNTA(FR!A4:A35)  ⇒ cached: 32”<br><br>`FR` · Row 2 · Col B · ID/Entity: สรุปภาพรวม:<br>“=COUNTA(A4:A35)&" ข้อกำหนด"  ⇒ cached: 32 ข้อกำหนด”<br><br>`NFR` · Row 10 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: สรุป NFR<br>“=COUNTA(A3:A9)&" ข้อกำหนด"  ⇒ cached: 7 ข้อกำหนด” |
| Audit Finding / Explanation | สูตรทั้งหมดอ้างช่วงแบบตายตัว (FR!A4:A35, NFR!A3:A9, Database!A4:A23) หากเพิ่มแถวนอกช่วง จำนวนสรุปจะผิดโดยไม่แจ้งเตือน |
| Recommendation | ใช้ Named Range / Table หรือช่วงเปิด และเพิ่มการตรวจนับใน Review checklist |

#### SRC-05 — Roadmap vs FR Phase

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 33 · Col F — โมดูลที่รวมในระยะ (Included Modules) · ID/Entity: Phase 1<br>“FR-01, FR-02, FR-03, FR-04.1, FR-05.1-5.2, FR-06.2, FR-08.1, FR-08.3, FR-09.3, FR-12.1”<br><br>`Overview & Architecture` · Row 34 · Col F — โมดูลที่รวมในระยะ (Included Modules) · ID/Entity: Phase 2<br>“FR-02.2, FR-04.2-4.3, FR-06.1, FR-06.3, FR-07.1-7.2, FR-09.1”<br><br>`FR` · Row 8 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-02.2<br>“Phase 2”<br><br>`FR` · Row 18 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-05.4<br>“Phase 1” |
| Audit Finding / Explanation | Roadmap Phase 1 (F33) อ้าง 'FR-02' ทั้งโมดูล ซึ่งรวม FR-02.2 ที่ FR!C8 ระบุเป็น Phase 2 และ F34 ก็ระบุ FR-02.2 ใน Phase 2 ซ้ำ ขณะที่ FR-05.4 (Phase 1 ตาม FR!C18) ไม่ปรากฏใน Roadmap ใดเลย |
| Recommendation | อ้าง FR รายข้อใน Roadmap (ไม่ใช้ระดับโมดูล) และเพิ่ม FR-05.4 ใน Phase 1 |

#### SRC-06 — Roadmap vs FR-05.1

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 34 · Col D — ขอบเขตงานและฟีเจอร์สำคัญ (Key Deliverables & Scope) · ID/Entity: Phase 2<br>“Offline-First PWA Queue (IndexedDB), WebSocket Live Scoreboard อัปเดตทันที, Team Manager Portal, ทะเบียนนักกีฬา + Digital E-ID QR Check-in, OBS Live Broadcast Overlay, Interactive Campus Map”<br><br>`FR` · Row 15 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-05.1<br>“จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม”<br><br>`FR` · Row 15 · Col C — ระยะพัฒนา (Phase) · ID/Entity: FR-05.1<br>“Phase 1” |
| Audit Finding / Explanation | Roadmap Phase 2 (D34) ระบุ 'Interactive Campus Map' แต่ FR-05.1 (Interactive Venue Map) อยู่ Phase 1 |
| Recommendation | ยืนยันว่าแผนที่อยู่ Phase ใด และแยกความต่างระหว่าง Venue Map (FR-05.1) กับแผนที่หน้าแรกของ Fan Mode (FR-09.1) |

#### SRC-07 — FR-10.1

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 35 · Col D — ขอบเขตงานและฟีเจอร์สำคัญ (Key Deliverables & Scope) · ID/Entity: Phase 3<br>“Auto-Scheduler จัดตาราง Knockout/Round Robin อัตโนมัติ, Social Card Generator (PNG), เกียรติบัตรออนไลน์ Verified E-Certificate (PDF+QR), Push Notification/LINE Notify, Audit Log & Dispute Workflow, Official Export PDF/Ex…”<br><br>`FR` · Row 31 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-10.1<br>“แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API” |
| Audit Finding / Explanation | Roadmap Phase 3 ระบุ 'LINE Notify' แต่ FR-10.1 ระบุ 'LINE Messaging API' ข้อมูลภายนอก (ข้อคิดเห็นผู้ตรวจ ต้องยืนยัน): บริการ LINE Notify ประกาศยุติให้บริการเมื่อ 31 มี.ค. 2025 จึงไม่ควรใช้เป็นช่องทาง |
| Recommendation | ใช้ LINE Messaging API อย่างเดียว และกำหนดเงื่อนไขการเป็นเพื่อนกับ LINE OA, โควตาข้อความ และค่าใช้จ่าย |

#### SRC-08 — Tech stack

| Field | Value |
|---|---|
| Status | **NEEDS CONFIRMATION** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 27 · Col C — เทคโนโลยีหลัก (Recommended Tech) · ID/Entity: Backend API & Real-Time Engine<br>“Node.js (NestJS / Express) หรือ Go”<br><br>`Overview & Architecture` · Row 27 · Col D — ไลบรารีและเฟรมเวิร์กสำคัญ (Key Libraries) · ID/Entity: Backend API & Real-Time Engine<br>“Socket.io / WebSocket, SSE, JWT (Argon2), Prisma / TypeORM”<br><br>`NFR` · Row 5 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-03<br>“HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS” |
| Audit Finding / Explanation | Backend ระบุ 'Node.js (NestJS / Express) หรือ Go' แต่ไลบรารีที่ระบุ (Prisma / TypeORM) ใช้ได้กับ Node.js เท่านั้น, 'JWT (Argon2)' จับคู่ผิดประเภท (Argon2 คือ password hashing ไม่ใช่ JWT) และ NFR-03 ยังเลือก 'Argon2/bcrypt' ไม่ได้ |
| Recommendation | ตัดสินใจ Tech Stack ให้เป็นค่าเดียว (ADR) และแยก Password Hashing ออกจาก Token |

#### SRC-09 — Source Ref

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 4 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-01.1<br>“A-F01”<br><br>`FR` · Row 13 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-04.2<br>“B-Scope”<br><br>`FR` · Row 14 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-04.3<br>“Differentiator”<br><br>`FR` · Row 25 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-08.2<br>“Tournament”<br><br>`FR` · Row 32 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-11.1<br>“Integrity”<br><br>`NFR` · Row 3 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-01<br>“A-D02, T03, T04” |
| Audit Finding / Explanation | รหัสอ้างอิงต้นทาง (A-F01..A-F08, B-F01..B-F10, A-D02/A-D04/A-D07, C06) ชี้ไปยังเอกสารที่ไม่อยู่ในไฟล์นี้จึงตรวจย้อนกลับไม่ได้ และบางแถวใช้ป้ายกำกับที่ไม่ใช่รหัส เช่น 'B-Scope', 'Differentiator', 'Tournament', 'Integrity', 'CMS' |
| Recommendation | แนบ/อ้างอิงเอกสารต้นทางพร้อมเวอร์ชัน และแทนป้ายกำกับด้วยรหัสอ้างอิงที่ตรวจย้อนกลับได้ |

#### SRC-10 — FR-06.3 / FR-07.1 / FR-10.1

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `FR` · Row 21 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-06.3<br>“NFR-02”<br><br>`FR` · Row 22 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-07.1<br>“B-F09”<br><br>`FR` · Row 31 · Col D — รหัสอ้างอิง (Source Ref) · ID/Entity: FR-10.1<br>“B-F09”<br><br>`NFR` · Row 6 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-04<br>“Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน” |
| Audit Finding / Explanation | FR-06.3 (Offline Queue) อ้าง Source 'NFR-02' (Performance) แต่ Offline Queue ระบุใน NFR-04 และ FR-07.1 กับ FR-10.1 อ้าง 'B-F09' เดียวกันทั้งที่เป็นคนละความสามารถ |
| Recommendation | แก้ Source Ref ของ FR-06.3 เป็น NFR-04 และยืนยัน B-F09 กับเอกสารต้นทาง |

#### SRC-11 — Event onboarding

| Field | Value |
|---|---|
| Status | **CONFLICT** |
| Severity | **MEDIUM** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 9 · Col B · ID/Entity: 4) Multi-Tenant Expansion:<br>“สถาบันอื่นสามารถสร้างงานกีฬาใหม่ได้ทันทีผ่านระบบ Super Admin พร้อมระบบ Auto-Contrast คำนวณสีตัวอักษรอัตโนมัติ”<br><br>`FR` · Row 4 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-01.1<br>“Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้”<br><br>`NFR` · Row 22 · Col B — สถานการณ์และขั้นตอนการทดสอบ (Test Scenario & Steps) · ID/Entity: T09<br>“สมัครเปิดงานสถาบันใหม่และทดสอบ Auto-Contrast สีธีม” |
| Audit Finding / Explanation | B9 ระบุว่าสถาบันอื่น 'สร้างงานกีฬาใหม่ได้ทันทีผ่านระบบ Super Admin', FR-01.1 ระบุ 'Super Admin อนุมัติสร้างงาน' ส่วน T09 ระบุ 'สมัครเปิดงานสถาบันใหม่' ทั้งสามข้อตีความได้ต่างกันว่าเป็นแบบ Self-service แล้วรออนุมัติ หรือ Super Admin สร้างให้โดยตรง |
| Recommendation | เลือกโมเดล Onboarding ให้ชัดเจน และหากมีการสมัคร ให้เพิ่ม FR/สถานะ/ตารางคำขอ |

#### SRC-12 — Team count

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `Overview & Architecture` · Row 7 · Col B · ID/Entity: 2) กีฬาสีโรงเรียน/หน่วยงาน:<br>“การแข่งขันกีฬาสี 4–6 สี พร้อมระบบ Digital E-ID ตรวจสอบสิทธิ์นักกีฬา และ Live Scoreboard รองรับผู้ชมจำนวนมาก”<br><br>`FR` · Row 12 · Col E — รายละเอียดข้อกำหนดเชิงหน้าที่ (Functional Requirement Specif… · ID/Entity: FR-04.1<br>“จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N”<br><br>`NFR` · Row 16 · Col B — สถานการณ์และขั้นตอนการทดสอบ (Test Scenario & Steps) · ID/Entity: T03<br>“จัดตารางอัตโนมัติ (4–6 ทีม) และตรวจชนตารางเวลา/สนาม” |
| Audit Finding / Explanation | '4–6 สี', '4–6 ทีมหรือมากกว่า', 'จัดตาราง (4–6 ทีม)' ไม่ระบุขอบเขตบน จึงกำหนดเกณฑ์ทดสอบด้านความจุ/ขนาด Bracket ไม่ได้ |
| Recommendation | ระบุจำนวนทีม/Entry สูงสุดต่อรุ่นและต่องานที่ต้องรองรับ |
