# 08 — Missing Requirements & Gap Analysis

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ภาพรวมช่องว่าง (Gap Summary)

จากการตรวจสอบครบทั้ง 5 ชีต พบข้อกำหนดที่ขาดหายไปและประเด็นที่ต้องยืนยันทั้งหมด **40 รายการ**:
- **MISSING (ขาดข้อกำหนดชัดเจน):** 37 รายการ
- **NEEDS CONFIRMATION (ต้องยืนยันขอบเขต/กฎกับเจ้าของระบบ):** 3 รายการ
- นอกจากนี้ในรายการ Findings ทั้งหมด (134 รายการ) มี Finding ที่จัดสถานะ `MISSING` จำนวน 52 รายการ, `AMBIGUOUS` จำนวน 25 รายการ และ `NEEDS CONFIRMATION` จำนวน 3 รายการ

### 1.1 สรุปตามหมวดหมู่ (Gaps by Area)

| หมวดหมู่ (Area) | จำนวน | รหัส GAP |
|---|---:|---|
| Account | 2 | GAP-01, GAP-02 |
| RBAC | 1 | GAP-03 |
| Event | 2 | GAP-04, GAP-05 |
| Registration | 4 | GAP-06, GAP-07, GAP-08, GAP-09 |
| Match | 1 | GAP-10 |
| Result | 3 | GAP-11, GAP-12, GAP-13 |
| Schedule | 1 | GAP-14 |
| Bracket | 3 | GAP-15, GAP-16, GAP-17 |
| Standings | 1 | GAP-18 |
| Ranking | 1 | GAP-19 |
| Qualification | 1 | GAP-20 |
| Medal | 1 | GAP-21 |
| Integrity | 1 | GAP-22 |
| Dispute | 1 | GAP-23 |
| Certificate | 1 | GAP-24 |
| Notification | 1 | GAP-25 |
| Reporting | 1 | GAP-26 |
| Privacy | 1 | GAP-27 |
| Security | 2 | GAP-28, GAP-40 |
| Eligibility | 1 | GAP-29 |
| Audit | 1 | GAP-30 |
| NFR | 9 | GAP-31, GAP-32, GAP-33, GAP-34, GAP-35, GAP-36, GAP-37, GAP-38, GAP-39 |

## 2. รายการ Missing Requirements & Gaps ทั้งหมด (40 รายการ)

| Gap ID | หมวด | สถานะ | รายละเอียดข้อกำหนดที่ขาด / ประเด็น | หลักฐานอ้างอิงจากไฟล์ | ผลกระทบหากไม่ปิดช่องว่าง |
|---|---|---|---|---|---|
| **GAP-01** | Account | **MISSING** | การจัดการบัญชีผู้ใช้ (สร้าง/แก้ไข/ระงับ/ลบ, กำหนด Membership/Role, Super Admin สร้าง Event Admin) | RBAC!E11, RBAC!F11, users.is_active | ไม่สามารถสร้าง/ระงับผู้ใช้หรือมอบ Role ในระบบจริงได้ตามที่ RBAC ระบุ |
| **GAP-02** | Account | **MISSING** | จัดการรหัสผ่าน (เปลี่ยน, ลืม/รีเซ็ต, นโยบาย) | RBAC!C11 | ผู้ใช้ลืมรหัสผ่านเข้าไม่ได้ เสี่ยงรหัสผ่านอ่อนและถูกยึดบัญชี |
| **GAP-03** | RBAC | **MISSING** | มอบหมาย/ถอน Scorekeeper กับกีฬา | Database!B21 (scorekeeper_assignments) | ไม่สามารถกำหนดขอบเขต Scorekeeper ตามตาราง scorekeeper_assignments ได้ |
| **GAP-04** | Event | **NEEDS CONFIRMATION** | ยื่นคำขอเปิดงาน + อนุมัติ/ปฏิเสธ (Onboarding) | FR-01.1, NFR!B22 (T09), Overview!B9 | ไม่รู้ว่าจะต้องพัฒนา Self-service onboarding form หรือให้ Super Admin สร้างตรง |
| **GAP-05** | Event | **MISSING** | Event lifecycle: เปิด/ระงับ/เก็บถาวร และผลต่อการเข้าถึง | RBAC!A4, RBAC!C17 | งานที่ถูกระงับหรือเก็บถาวรยังอาจถูกแก้ไขหรือแสดงผลผิดพลาด |
| **GAP-06** | Registration | **MISSING** | อนุมัติ/ปฏิเสธนักกีฬา (Verification) พร้อมเหตุผล | RBAC!E7, athletes.is_verified | คอลัมน์ athletes.is_verified และสิทธิ์อนุมัติใน RBAC ไม่มี Flow รองรับ |
| **GAP-07** | Registration | **MISSING** | ช่วงเวลาเปิด-ปิดรับสมัคร | RBAC!D7 'ก่อนปิดรับ' | บังคับกฎ 'แก้ไขก่อนปิดรับ' (RBAC!D7) ไม่ได้ |
| **GAP-08** | Registration | **MISSING** | จัดการ Entry (ส่งทีมลงรุ่น), Seed, Group | Database!B13 (entries) | ตั้งค่า seed_number และ group_name ใน entries ไม่ได้ |
| **GAP-09** | Registration | **MISSING** | ลงทะเบียนนักกีฬาเข้ากีฬา/รุ่น (Sport roster) เพื่อใช้ตรวจโควตา | FR-04.2, Database!E12 | ตรวจโควตานักกีฬาต่อกีฬาและระบุผู้รับเกียรติบัตรไม่ได้ |
| **GAP-10** | Match | **MISSING** | Match status lifecycle (5 สถานะ) และ Transition | FR-05.2 | ทีมพัฒนาและ QA ตีความ '5 สถานะ' ใน FR-05.2 ไม่ตรงกัน |
| **GAP-11** | Result | **MISSING** | Workflow ส่งผล → ยืนยัน → รับรองเป็นทางการ | matches.reported_by/verified_by/result_status, RBAC!E9 | reported_by/verified_by/result_status ไม่ทำงานร่วมกัน เสี่ยงประกาศผลยังไม่รับรอง |
| **GAP-12** | Result | **MISSING** | Walkover / Forfeit / No-show | — | จัดการกรณีทีมไม่มาแข่ง/ขอยอมแพ้ไม่ได้ (พบบ่อยในงานกีฬาจริง) |
| **GAP-13** | Result | **MISSING** | Disqualification / Withdrawal | — | ตัดสิทธิ์นักกีฬา/ทีมที่ทำผิดกติกาไม่ได้ |
| **GAP-14** | Schedule | **MISSING** | ยกเลิก/เลื่อน/ยุติกลางคัน และจัดตารางใหม่ | FR-10.1 (แจ้งเตือนเลื่อนสนาม) | จัดการฝนตก/ไฟดับ/เลื่อนแข่งไม่ได้ แม้ FR-10.1 จะระบุให้แจ้งเตือนเลื่อนสนาม |
| **GAP-15** | Bracket | **MISSING** | การตัดสินเมื่อผลเสมอใน Knockout | match_entries.outcome draw | Bracket Knockout ค้างเมื่อคะแนนเท่ากันในเวลาปกติ |
| **GAP-16** | Bracket | **MISSING** | สร้างแมตช์ชิงอันดับ 3 (third_place_rule = single) | divisions.third_place_rule | third_place_rule = single ใช้งานไม่ได้เพราะไม่มีแมตช์ชิงที่ 3 |
| **GAP-17** | Bracket | **MISSING** | สร้าง/วาง Seed Bracket แบบ Manual ใน Phase 1 | Overview!D33 | Phase 1 สร้างสายแข่ง Knockout ไม่ได้เพราะ Auto-Scheduler อยู่ Phase 3 |
| **GAP-18** | Standings | **MISSING** | ตั้งค่าแต้ม ชนะ/เสมอ/แพ้ ต่อรุ่น | FR-08.2 | คำนวณตารางคะแนน Round Robin ไม่ได้ (ฟุตบอล 3/1/0 ต่างจากวอลเลย์บอล) |
| **GAP-19** | Ranking | **NEEDS CONFIRMATION** | บันทึกผลและจัดอันดับแบบ ranking (เวลา/ระยะ/บุคคล) | FR-03.2 'ranking' | กีฬาจับเวลา/ระยะ/บุคคล (กรีฑา ว่ายน้ำ) ใช้งานไม่ได้จริง |
| **GAP-20** | Qualification | **MISSING** | เลื่อนชั้นจากรอบแบ่งกลุ่มสู่ Knockout | FR-03.2 'group_knockout' | รูปแบบ group_knockout ส่งทีมเข้ารอบน็อกเอาต์ไม่ได้ |
| **GAP-21** | Medal | **MISSING** | กฎเรียงตารางเหรียญและคะแนนถ้วยรวม | placements.points | เรียงลำดับตารางเหรียญและถ้วยคะแนนรวมผิดหรือถูกโต้แย้ง |
| **GAP-22** | Integrity | **MISSING** | ย้อนผลต่อเนื่อง (Cascade) และคำนวณใหม่หลังปลดล็อก | FR-08.1, RULE-03 | ปลดล็อกแก้ผลย้อนหลังทำให้ Bracket เหรียญ และเกียรติบัตรขัดแย้งกัน |
| **GAP-23** | Dispute | **MISSING** | การพิจารณาข้อพิพาทโดย Event Admin (สถานะ, กำหนดเวลา, ผลการตัดสิน) | FR-11.2 | FR-11.2 ยื่นทักท้วงได้แต่ Event Admin ไม่มี Flow พิจารณาและตัดสิน |
| **GAP-24** | Certificate | **MISSING** | หน้าตรวจสอบเกียรติบัตรสาธารณะ และการเพิกถอน/ออกใหม่ | FR-08.4 | เกียรติบัตรที่ออกผิดหลังเปลี่ยนผลยังคงแสดงว่าถูกต้องเมื่อสแกน QR |
| **GAP-25** | Notification | **MISSING** | สมัคร/ยกเลิก/ตั้งค่าการแจ้งเตือน และ Log การส่ง | FR-10.1 | ผู้ใช้สมัคร/ยกเลิกแจ้งเตือนไม่ได้ และเสี่ยงส่งแจ้งเตือนซ้ำ |
| **GAP-26** | Reporting | **MISSING** | รายงานรวมระดับแพลตฟอร์มสำหรับ Super Admin | RBAC!F10 | RBAC!F10 ระบุสิทธิ์ Super Admin ดูรายงานรวม แต่ไม่มีฟีเจอร์รองรับ |
| **GAP-27** | Privacy | **MISSING** | PDPA: Consent, Data minimization, Retention, สิทธิ์ของเจ้าของข้อมูล | athletes (photo, student_code) | ความเสี่ยงด้านกฎหมาย PDPA จากการเก็บรูปถ่ายและรหัสนักศึกษา |
| **GAP-28** | Security | **MISSING** | การตรวจไฟล์อัปโหลด (ชนิด/ขนาด/SVG/PDF/มัลแวร์) | FR-01.2, FR-03.1, FR-04.2 | เสี่ยง Stored XSS (SVG), ไฟล์อันตราย และ Storage เต็ม |
| **GAP-29** | Eligibility | **MISSING** | กฎคุณสมบัตินักกีฬาต่อรุ่น | Overview!B7 'ตรวจสอบสิทธิ์' | ไม่สามารถ 'ตรวจสอบสิทธิ์นักกีฬา' ตามบริบทงานจริงใน Overview!B7 |
| **GAP-30** | Audit | **MISSING** | ขยายขอบเขต Audit (อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน, Login, Super Admin) | FR-11.1 | ไม่สามารถตรวจสอบย้อนหลังเหตุการณ์สำคัญนอกเหนือจากคะแนน/สิทธิ์ |
| **GAP-31** | NFR | **MISSING** | Availability target และ Maintenance window ช่วงวันแข่ง | NFR sheet | ไม่มีเกณฑ์ออกแบบ HA/SLA ช่วงวันแข่งขันจริง |
| **GAP-32** | NFR | **MISSING** | RPO/RTO, Retention, Off-site และ Restore test ของ Backup | NFR-04 | กู้คืนระบบไม่ได้ตามเวลาที่ยอมรับได้เมื่อ DB ล่มวันแข่ง |
| **GAP-33** | NFR | **MISSING** | Monitoring, Alerting, Application/Error logging | NFR sheet | ไม่ทราบว่าระบบล่มหรือ Error สูงจนกว่าผู้ชม/กรรมการจะแจ้ง |
| **GAP-34** | NFR | **MISSING** | Compatibility (Browser/OS ขั้นต่ำ, iOS Web Push) | NFR-01 D3 | PWA/Web Push/Camera QR อาจไม่ทำงานบน iOS/Android รุ่นที่ใช้หน้าสนาม |
| **GAP-35** | NFR | **MISSING** | Maintainability (Test coverage, Coding standard, API docs) | NFR sheet | ส่งมอบและดูแลรักษาระยะยาวลำบาก ไม่มีเกณฑ์คุณภาพโค้ด/เอกสาร API |
| **GAP-36** | NFR | **MISSING** | Rate limiting / Brute-force protection | NFR-03 | เสี่ยง Brute-force Login และ Enumeration โทเค็นสาธารณะ |
| **GAP-37** | NFR | **MISSING** | Interoperability: LINE Messaging API, Web Push, OBS (โควตา/ข้อจำกัด) | FR-10.1, FR-07.2 | ติดข้อจำกัดโควตาข้อความ LINE หรือข้อจำกัด OBS ในวันงาน |
| **GAP-38** | NFR | **NEEDS CONFIRMATION** | Localization/Timezone (Asia/Bangkok, ภาษา, รูปแบบวันที่บนเกียรติบัตร) | — | เวลาแข่ง/วันที่เกียรติบัตรคลาดเคลื่อน (UTC vs Asia/Bangkok, พ.ศ. vs ค.ศ.) |
| **GAP-39** | NFR | **MISSING** | Capacity: จำนวนงาน/แมตช์/ผู้ชมพร้อมกันทั้งระบบ | NFR-06 | รองรับผู้ชมพร้อมกันวันเปิดงาน/รอบชิงไม่ได้ |
| **GAP-40** | Security | **MISSING** | Session management: อายุ/การหมุน Refresh Token, Logout all, Concurrent sessions | FR-12.1, RBAC!C16 | เสี่ยง Session Hijacking และความสับสนเมื่อ Token หมดอายุขณะออฟไลน์ |

## 3. รายการประเด็นที่ต้องได้รับการยืนยันจากเจ้าของระบบ (Needs Confirmation Checklist)

ประเด็นต่อไปนี้ **Auditor ไม่สามารถตัดสินใจแทนได้** และจำเป็นต้องได้รับคำยืนยันเป็นลายลักษณ์อักษรก่อนเริ่มเขียน SRS และออกแบบระบบ:

| # | หัวข้อที่ต้องยืนยัน | ทางเลือก / คำถามชัดเจน | อ้างอิง |
|---:|---|---|---|
| 1 | **ขอบเขตกีฬาประเภทบุคคลและรูปแบบ `ranking`** | ระบบต้องรองรับกีฬาบุคคล (เช่น กรีฑา ว่ายน้ำ ที่ 1 คณะส่งหลายคน) หรือจำกัดเฉพาะกีฬาประเภททีม 1 ทีมต่อคณะ/สี? | BRA-08, FRA-14, GAP-19 |
| 2 | **ขั้นตอนการเปิดงานสถาบันใหม่ (Onboarding)** | สถาบันยื่นคำขอสมัครเองแล้ว Super Admin อนุมัติ (`T09`, `FR-01.1`) หรือ Super Admin เป็นผู้สร้างงานให้โดยตรง (`Overview!B9`)? | SRC-11, FRA-07, GAP-04 |
| 3 | **สิทธิ์ของ Super Admin ต่อข้อมูลการแข่งขัน** | Super Admin มีสิทธิ์กรอก/ยืนยัน/ปลดล็อกผลแข่งในงานของสถาบันหรือไม่ (`RBAC!C18` vs `RBAC!F9`)? หากมี ต้องเป็น Break-glass พร้อม Audit หรือไม่? | RBA-06 |
| 4 | **Multiple Roles & Multi-Team Manager** | ผู้ใช้ 1 คนใน 1 งานสามารถถือมากกว่า 1 Role (เช่น Scorekeeper + Team Manager) หรือดูแลมากกว่า 1 ทีมได้หรือไม่? | RBA-11 |
| 5 | **ชื่อและ Transition ของ '5 สถานะแมตช์' (`FR-05.2`)** | 5 สถานะคืออะไรบ้าง (เช่น Scheduled, Live, Finished, Postponed, Cancelled)? | FRA-19, GAP-10 |
| 6 | **Workflow ยืนยันผล & Maker-Checker** | Scorekeeper กรอกผลแล้วถือเป็นผลทางการเลย หรือ Event Admin ต้องยืนยันก่อน? และ Event Admin ยืนยันผลที่ตนเองกรอกได้หรือไม่? | FRA-22, RBA-12, BRA-17 |
| 7 | **นโยบาย Cascade เมื่อปลดล็อกแก้ผลย้อนหลัง** | เมื่อ Event Admin ปลดล็อกและเปลี่ยนผู้ชนะหลังแมตช์ถัดไปเริ่ม/จบแล้ว ระบบควรรีเซ็ตแมตช์ปลายทางและเพิกถอนเกียรติบัตรอัตโนมัติ หรือห้ามเปลี่ยนผู้ชนะ? | BRA-02, FRA-26 |
| 8 | **จำนวนทีม/Entry และ Capacity เป้าหมาย** | จำนวนงานพร้อมกัน, จำนวนทีมสูงสุดต่อรุ่น (มากกว่า '4–6 ทีม'), และจำนวนผู้ชม WebSocket รวมทั้งระบบช่วง Peak คือเท่าใด? | SRC-12, NFRA-08, GAP-39 |
| 9 | **รหัสนักกีฬาในงานหลายสถาบัน/กีฬาสี** | ในงานกีฬาสัมพันธ์ 4 มหาลัย (`Overview!B8`) รหัสนักศึกษาต่างสถาบันซ้ำกันได้ และกีฬาสีอาจไม่มีรหัสนักศึกษา — จะใช้คีย์ใดตรวจซ้ำ? | DBA-14 |
| 10 | **ข้อมูลส่วนบุคคล (PDPA) บนหน้าสาธารณะและ E-Certificate** | หน้าสาธารณะแสดงชื่อ-นามสกุล รูปถ่าย หรือรหัสนักศึกษาได้แค่ไหน? และต้องลบ/Anonymize ข้อมูลนักกีฬาหลังจบงานกี่วัน? | RBA-07, RBA-16, DBA-25, GAP-27 |
| 11 | **Tech Stack & Password Hashing** | Backend เลือก Node.js (NestJS/Express) หรือ Go? Password hashing เลือก Argon2id หรือ bcrypt? Real-time เลือก WebSocket (Socket.io) หรือ SSE? | SRC-08, FRA-24 |
| 12 | **Role ที่ยังไม่ได้นิยาม (PR / OBS Crew / ผู้บริหาร)** | ฝ่าย PR (FR-09.2), ทีมไลฟ์สด (FR-07.2) และผู้บริหาร (FR-12.2) ใช้ Role ใดใน 5 Role ที่มี หรือต้องเพิ่ม Role ใหม่? | RBA-13, FRA-31 |
| 13 | **ความจำเป็นของหน้าผู้พัฒนา (FR-09.3) และต้นฉบับเอกสารอ้างอิง** | `FR-09.3` (หน้าเกี่ยวกับผู้พัฒนา) เป็นข้อกำหนดส่งมอบโครงการจริงหรือไม่? และเอกสารต้นทาง `A-F01..B-F10, A-D04, A-D07` อยู่ที่ใด? | SRC-09, FRA-32 |
| 14 | **Backup RPO/RTO และ Availability ช่วงวันแข่ง** | ยอมรับข้อมูลสูญหายสูงสุดกี่ชั่วโมง (RPO) และระบบล่มได้สูงสุดกี่นาที/ชั่วโมง (RTO) ในวันแข่งขันจริง? | NFRA-06, GAP-31, GAP-32 |
| 15 | **Localization / Timezone / ปฏิทิน** | ระบบรองรับเฉพาะภาษาไทยและ Timezone `Asia/Bangkok` หรือรองรับหลายภาษา? วันที่บน E-Certificate ใช้ พ.ศ. หรือ ค.ศ.? | GAP-38 |
