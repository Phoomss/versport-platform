# VERSPORT — UX/UI Design Specification

> **Every Sport. Every Scale.**  
> ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลางแบบปรับแต่งได้ (Central Sports Competition Management System)

## 0. Document control

| รายการ | รายละเอียด |
|---|---|
| Document ID | UX-VERSPORT-001 (เสนอ) |
| Version | v0.2.0-DRAFT |
| วันที่ | 2026-12-07 |
| เจ้าของเอกสาร | UX/UI Designer & Frontend Developer |
| ผู้ทบทวน | ผู้พัฒนา Backend / Business Owner / QA Lead ตามบทบาททีม |
| ขอบเขต | Phase 1 (Must Have) ตามรายละเอียด FR รายข้อ; Phase 2–3 เป็นทะเบียนส่วนขยาย |
| Source of Truth | `Versport_SRS_Final_v1.1.0_TH.md` (`SRS-VERSPORT-001`), `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` |
| สถานะต้นทาง | Baseline v1.0.0 APPROVED; CR-001 v1.1.0-RC PENDING SIGN-OFF ตาม SRS |
| Figma | [Versport — Design Platform](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform) |
| สถานะเอกสารนี้ | ข้อเสนอเพื่อทบทวน ไม่ใช่การอนุมัติ Requirement หรือการยืนยันผลทดสอบ |

### 0.1 วิธีใช้และหลักการควบคุมเอกสาร

เอกสารนี้รวม Design Brief, User Research Summary, Persona, Journey, IA, Sitemap, Navigation, User Flow, Screen Inventory, Screen Specification, UI States, UX Writing และ UX Decision Log เข้าด้วยกัน เพื่อลดเอกสารซ้ำสำหรับทีมสองคน ใช้รหัส FR/NFR/PERM/AC/T ของ SRS เดิม ไม่สร้าง Requirement ใหม่โดยไม่ผ่าน Change Request (CR)

- **[SRS]** = ข้อกำหนดจากเอกสารต้นฉบับ; ค้นย้อนกลับด้วยรหัสและเลขบท
- **[UX]** = การแปลงข้อกำหนดเป็นแนวทางออกแบบที่เสนอ เช่น ชื่อ Route, จำนวนหน้าจอ, ลำดับเมนู, ชื่อปุ่ม และ Figma frame
- **[Research]** = ข้อมูลจากข้อความสัมภาษณ์ที่ผู้ใช้ส่งในบทสนทนา (5 คน); ไม่ใช่ผลสำรวจเชิงสถิติ
- **[OPEN]** = ประเด็นที่ยังขัดกันหรือรอยืนยัน ห้ามถือว่าอนุมัติแล้ว

เอกสารอ้างอิง: [S1] SRS v1.1.0-RC บท 1 (scope), 2 (architecture), 3 (FR), 4 (NFR), 5 (interfaces/errors), 7 (rules), 8 (RBAC), 9 (AC/TC), 10 (traceability); [S2] ข้อความสัมภาษณ์ INT-01–05 ในบทสนทนา; [S3] Figma และแนวทางธีมเดิมในบทสนทนา. [S4] Final Core Spec Excel ต้นฉบับ (แท็บ FR, NFR, RBAC, Database); รอบ v0.2.0 ตรวจอ่าน SRS และ Excel โดยตรงแล้ว เทียบ FR ทั้ง 32 ข้อกับ phase รายข้อใน SRS และทบทวน NFR/RBAC/ข้อมูลที่มีผลต่อ UX แบบเจาะจง (ไม่ใช่ audit ฐานข้อมูลทุกคอลัมน์). ไม่ได้ตรวจไฟล์เสียงหรือ Figma สด และไม่ได้แก้ไข Figma. หาก SRS ขัดกับ baseline/Excel ให้ทีมตรวจและลงมติผ่าน CR ก่อนล็อกงานที่กระทบ.

### 0.2 Revision history & design audit

| Version | การเปลี่ยนแปลง | สถานะ |
|---|---|---|
| v0.1.0-DRAFT | UX architecture, 32 screen groups, 9 flows, Phase 1 traceability | ฉบับก่อนหน้า |
| v0.2.0-DRAFT | ตรวจ Excel/SRS, ปรับ About และ Soft Delete, เพิ่ม permission/action contract, context recovery, UI edge cases, reusable screen patterns, prototype test matrix และ design gates | พร้อมให้ทีมทบทวน; ไม่ใช่ baseline sign-off |

**สรุปการตรวจต้นทาง [S1/S4]:** Excel `FR!A4:C35` มี 32 FR (16/8/8 ตาม Phase 1/2/3); SRS บท 3 มี 43 FR (23/9/11). FR เดิมทั้ง 32 ข้อคงรหัสและ phase รายข้อเดิม; เพิ่ม 11 FR (`13.1–13.4`, `14.1–14.2`, `15.1–15.4`, `16.1`). Excel `FR!A20:C20`, `A28:C28`, `A32:C32` ยืนยัน Score Entry P1, Fan Mode P2, Audit Log P3 ตามรายละเอียดรายข้อ แต่ SRS §1.3 ขัดกัน จึงคง OPEN-01–03 เพื่อให้เจ้าของโครงการตัดสิน. Excel `FR!E30` และ SRS ภาคผนวก ง `DEC-BIZ-013` อนุมัติ About Developer; ไม่ต้องรออนุมัติความจำเป็นของหน้าอีก แม้รายละเอียด FR-09.3 ยังมีข้อความเก่าว่ารอยืนยัน. การลบข่าว/กีฬา/สื่อเป็น Soft Delete ตาม DEC-BIZ-013 และ DEC-DB-003 ไม่ใช่ Hard Delete. Excel NFR-02 ใช้ WebP ≤2MB; SRS NFR-02 แยกไฟล์ต้นฉบับ ≤2MB และภาพแสดงผล ≤300KB. SRS ปรับ RBAC และ security เพิ่มจาก Excel (เช่น Break-Glass, membership boundary); ใช้รายละเอียด SRS ที่รับรองเป็นหลัก ไม่ใช้สิทธิ์กว้างจาก Excel เพียงอย่างเดียว. เก็บข้อขัดแย้งและคำขอเปลี่ยนแปลงไว้ใน §12.

### 0.3 การแบ่งแหล่งข้อมูลกลาง (ไม่เขียนซ้ำ)

| แหล่งข้อมูล | สิ่งที่เก็บ |
|---|---|
| SRS + Final Core Spec | FR, NFR, RBAC, Business Rules, Database, AC และ Test ID |
| เอกสารนี้ | เหตุผล UX, โครงสร้างหน้า, interaction, mapping และสถานะออกแบบ |
| Figma | Flow diagram, wireframe, design system, UI, prototype; ลิงก์กลับมาที่ Screen ID |
| `VERSPORT_DESIGN_SYSTEM.md` (ถัดไป) | Token, Component, Variant, accessibility implementation; ไม่ต้องคัดลอก palette ทุกหน้า |
| `VERSPORT_FE_SPEC.md` (ถัดไป) | Route ที่อนุมัติ, state, API integration, security, architecture |
| `VERSPORT_FE_QA.md` (ถัดไป) | Test cases ที่รันจริง, evidence, defect, pass/fail; อ้าง AC/T เดิม |
| GitHub Issues / PR | Backlog, ผู้รับผิดชอบ, สถานะ, change request และ evidence |

## 1. Design overview

### 1.1 ปัญหาและเป้าหมาย

Versport เป็น Multi-Tenant platform โดยแยกงานผ่าน `/e/:slug` และ `event_id` ใช้ได้กับกีฬาภายในมหาวิทยาลัย โรงเรียน หน่วยงาน และกีฬาระหว่างสถาบัน. ผู้ชมต้องค้นหาข้อมูลได้โดยไม่ล็อกอิน ส่วนผู้จัดงานและผู้บันทึกคะแนนต้องทำงานได้ภายใต้สิทธิ์ของตน. UX ต้องให้ผู้ใช้รู้ว่างานใด กีฬาชนิดใด รุ่นใด และข้อมูลมีสถานะใด โดยไม่ปะปนข้อมูลข้ามงาน. [SRS §1.2, RULE-01, PERM-PUB-01]

| Design goal | แนวทาง UX | วิธีตรวจรับ |
|---|---|---|
| Find the match | ตารางกรองกีฬา ทีม วันที่ สนาม สถานะ; เปิดรายละเอียดได้ | AC-FR-15 / T19 |
| Trust the result | แยก match status กับ result status; ผลไม่เป็นทางการก่อน official | BR-006/007 / T04,T07 |
| Field usability | มือถือ ปุ่ม ≥44px; กรอกคะแนน ≤3 ขั้นตอน | NFR-01 / AC-NFR-01 / T04 |
| Inclusive access | contrast ≥4.5:1, WCAG 2.1 AA, ข้อความ+ไอคอนคู่สี | NFR-05 / T09 |
| Flexible branding | ธีมงานจริงปรับได้ มี live preview และ auto-contrast | FR-01.2/01.3 / T01,T09 |
| Safe management | แสดง context ของงานและสิทธิ์; ยืนยันการกระทำสำคัญ | RULE-01/03, FR-13.1 / T06,T07 |
| Fast access | หน้าแรก 4G ≤2 วินาที ตามเกณฑ์ SRS; ไม่ให้กราฟิกแย่งข้อมูล | NFR-02 / T04,T30 |

### 1.2 ขอบเขต Phase 1

ใช้รายละเอียด FR ในบท 3 เป็น working scope **ชั่วคราว** จนทีมยืนยันประเด็นใน §12: 23 Must Have, 9 Should Have และ 11 Could Have. จำนวนนี้เป็นการจัดกลุ่มข้อกำหนด ไม่ใช่จำนวนหน้าจอ.

| กลุ่มงาน | FR Phase 1 | ผลลัพธ์ UX |
|---|---|---|
| Event & Theme | 01.1–01.3, 13.4 | สร้าง/โคลน/ตั้งสถานะงาน; Theme Studio |
| CMS | 02.1, 02.3 | จัดการข่าวและอ่านข่าว |
| Sports & teams | 03.1, 03.2, 04.1 | กีฬา รุ่น กติกา ทีม และ entries |
| Venue & scheduling | 05.1, 05.2, 05.4 | สนาม QR ตารางและตัวกรอง |
| Score & result | 06.2, 15.1, 15.2 | กรอกผล รับรองผล ข้อยกเว้น (06.2 รอยืนยัน Phase) |
| Bracket & medal | 08.1, 08.3, 14.2 | สร้างสายแบบ manual, เลื่อนสาย, จัดอันดับ/เหรียญ |
| Public sharing | 09.3 | แชร์ลิงก์/QR, About Developer (ยืนยันโดย DEC-BIZ-013 และ Excel FR!E30) |
| Auth & RBAC | 12.1, 13.1–13.3 | เข้าระบบ จัดการสมาชิกและมอบหมายกีฬา |

ไม่รวมการชำระเงิน ขายตั๋ว/จองที่นั่ง เซิร์ฟเวอร์วิดีโอในตัว Native App และอุปกรณ์ IoT ตาม SRS §1.4. ระบบบัตรกิจกรรมผู้ชมจากการสัมภาษณ์เป็นแนวคิดนอก baseline; ไม่ใช่ Digital Athlete E-ID และไม่รวม Phase 1. ไม่เพิ่มหน้าถ่ายทอดสดวิดีโอหรือ Facebook Live โดยอัตโนมัติ; หากต้องการให้เสนอ CR. PWA พื้นฐานอยู่ใน NFR-01 แต่ offline score queue, WebSocket live scoreboard และ OBS เป็น FR ระยะ 2; การทดสอบ NFR ที่พึ่งส่วนขยายต้องตกลง phase gate.

## 2. User research, persona & journey

### 2.1 หลักฐานจากภาคสนาม

| ID | ผู้ให้ข้อมูล | หลักฐาน (เรียบเรียง ไม่ใช่คำพูดตรง) | ผลต่อ UX |
|---|---|---|---|
| INT-01 | อาจารย์สุ | 00:14–00:31 ดูใน LINE อาจารย์; ไม่แน่ใจนักศึกษาเข้าถึง; เช็กคู่ที่กำลังแข่งไม่ได้ | ตารางและสถานะสาธารณะ |
| INT-02 | อาจารย์คนที่ 2 | 00:03–00:33 รับตารางจากฝ่ายแผน/กีฬา แชร์ต่อ; ตารางไม่ค่อยตรงเวลา | เวลาล่าสุดและสถานะจริง ไม่อนุมานจากเวลาตามตาราง |
| INT-03 | คิว นักกีฬา | 00:16–00:50 เช็กโต๊ะกรรมการ/เว็บถ้ามี; แจ้งเลื่อนเวลาผ่านกลุ่ม | คิวแข่ง สนาม และการเปลี่ยนแปลงจากแหล่งกลาง |
| INT-04 | คิม นักกีฬาวอลเลย์บอล | 00:25–00:37 หากมีไลฟ์อาจดูเพจ Facebook มหาวิทยาลัย; ไม่แน่ใจทุกคณะมีหรือไม่ | ยังไม่ใช่หลักฐานว่าต้องมี live video; แยกจาก scoreboard |
| INT-05 | นักศึกษาคนที่ 2 | 00:33, 00:50–01:11 อาจารย์ที่ปรึกษาส่งข้อมูล; ไปชมกีฬาที่ลงชื่อและนำบัตรให้พี่สกาดำเนินการ | ช่องทางสาธารณะ; บัตรกิจกรรมเป็น opportunity รอยืนยัน ไม่สรุปว่ากระบวนการเดิมยุ่งยาก |

ข้อมูลมีขนาดตัวอย่างน้อยและข้อความถอดเสียงบางช่วงไม่ชัดเจน. ยังไม่มีข้อมูลสัมภาษณ์ผู้จัดงาน กรรมการ หรือ Super Admin ที่เพียงพอสำหรับยืนยัน workflow; persona ฝ่ายจัดการด้านล่างเป็น proto-persona ตาม SRS ไม่ใช่ข้อมูลวิจัยที่พิสูจน์แล้ว.

### 2.2 Persona แบบกระชับ

| Persona / Role | งานที่ต้องทำ (Jobs to be done) | Pain point / สมมติฐาน | ความสำเร็จ |
|---|---|---|---|
| P01 นักกีฬา/ผู้ชม (ROLE-01) | รู้คิว เวลา สนาม ผล และสถานะ | ต้องถามกรรมการ/LINE; ตารางอาจไม่ตรง | ค้นเจอแมตช์ของตนและเห็นสถานะล่าสุด |
| P02 อาจารย์/กองเชียร์ (ROLE-01) | ติดตามงาน ทีม ผล และส่งข้อมูลต่อ | ช่องทางกระจัดกระจาย | เปิดลิงก์ได้ไม่ต้องล็อกอิน; แชร์ได้ |
| P03 Scorekeeper (ROLE-02) | เลือกแมตช์ที่รับผิดชอบ กรอกผล ส่งตรวจ | สมมติฐาน: หน้างานต้องทำเร็ว/แสงกลางแจ้ง | ≤3 ขั้นตอน; ไม่แก้กีฬานอกสิทธิ์/แมตช์ล็อก |
| P04 Team Manager (ROLE-03) | ดูข้อมูลทีมและ preview; ระยะ 2 ลงทะเบียน | สมมติฐาน: ต้องทราบช่วงสมัคร/สถานะอนุมัติ | จำกัดงาน/ทีมตน; ไม่แสดงฟังก์ชันระยะถัดไป |
| P05 Event Admin (ROLE-04) | ตั้งงาน จัดข้อมูล ตาราง และรับรองผล | สมมติฐาน: ลดเวลาชนและความผิดพลาดจากข้อมูลซ้ำ | สร้างงานพร้อมแข่ง; ตรวจผลและแก้ไขตามกฎ |
| P06 Super Admin (ROLE-05) | สร้าง/โคลน/ควบคุมงานและบัญชีกลาง | สมมติฐาน: ต้องป้องกันการกระทบงานอื่น | จัดการวงจรชีวิตและ context ถูกต้อง |

### 2.3 Journey หลัก (As-is → To-be)

| ช่วง | As-is จากสัมภาษณ์ | To-be ที่เสนอ | อ้างอิง |
|---|---|---|---|
| ก่อนแข่ง | รับตารางจาก LINE / ผู้ประสานงาน | เปิด event link/QR → กรองกีฬาและทีม → ดูสนาม | FR-05.1/05.4/09.3 |
| ระหว่างแข่ง | เช็กโต๊ะกรรมการหรือกลุ่ม; เวลาคลาดเคลื่อน | เปิดแมตช์ → อ่านสถานะจริงและเวลาอัปเดต (ถ้ามีข้อมูล) | FR-05.2/06.2/15.2 |
| หลังแข่ง | รอรายงานในกลุ่ม | ดูผลที่ระบุ provisional/official → สายแข่ง/เหรียญ | FR-08.1/08.3/15.1 |
| ส่งต่อ | แชร์ข้อมูลระหว่างบุคคล | คัดลอก deep link หรือ QR ของงาน/แมตช์ | FR-09.3 |

## 3. UX principles & role boundaries

1. **Event context first:** ชื่อ/โลโก้งานอยู่ใน header; รายการงานและการสลับ context ต้องไม่ทำให้ข้อมูลจากงานเดิมค้าง.
2. **Information before decoration:** ให้เวลา สนาม ทีม และสถานะสำคัญกว่า hero/animation; ไม่ใช้ภาพหรือ blur ที่ลดความชัดเจน.
3. **Public without login:** ไม่บังคับสมัครบัญชีเพื่อดูข้อมูลที่เผยแพร่; ไม่มี role นักกีฬาแยกจาก SRS.
4. **Permission-aware:** ไม่ใช้ Role อย่างเดียวตัดสินการแก้ไข ต้องพิจารณา event/sport/team/resource/lifecycle/lock และ permission จาก server.
5. **Progressive disclosure:** เมนูพื้นฐานสั้น; Form แสดง field ตามประเภทกีฬาและสถานะ; คำสั่งเสี่ยงแยกจากปุ่มทั่วไป.
6. **One design, many tenants:** ใช้ semantic tokens, components และ layout เดียว ไม่สร้าง UI ซ้ำทั้งระบบสำหรับ 5 ธีม.
7. **Truthful UI:** ไม่แสดงคะแนนสมมติในระบบจริง ไม่ใช้ป้าย LIVE เพื่ออ้างว่าอัปเดตแบบ real-time ใน Phase 1; หากแสดงสถานะ `live` ให้สื่อว่า “กำลังแข่งขัน” และบอกเวลาข้อมูลจริง.

### 3.1 Role navigation matrix (UX proposal; ไม่แทน RBAC บท 8)

| Role | Scope | จุดเริ่ม / เมนูหลัก Phase 1 | ข้อจำกัดที่แสดงใน UX |
|---|---|---|---|
| ROLE-01 Public / Fan | งานสาธารณะ | Home, Schedule, Results, More | อ่านข้อมูลสาธารณะ; Fan Mode รอยืนยัน |
| ROLE-02 Scorekeeper | งาน + sport_id ที่มอบหมาย | Assigned matches, score entry, account | ไม่ยืนยันผลแทน admin; ไม่แก้แมตช์ล็อกหรือกีฬานอกสิทธิ์ |
| ROLE-03 Team Manager | งาน + team_id | ข้อมูลทีมที่ได้รับอนุญาต, theme preview read-only, account | ไม่จัดการทีมอื่น; สมัครนักกีฬา/ทักท้วงยังไม่เปิดใน Phase 1 |
| ROLE-04 Event Admin | event_id งานตน | Overview, Theme, News, Sports/Divisions, Teams/Entries, Venues, Schedule/Bracket, Results/Placements, Members | จัดการ membership งานตน ไม่แก้ global credential/สถานะงานแทน Super Admin |
| ROLE-05 Super Admin | Platform | Events, Accounts, Account settings | แก้ผลเฉพาะ Break-Glass พร้อมเหตุผล/audit/แจ้ง Event Admin ตาม SRS |

ทุก role ที่มีสิทธิ์สามารถกลับหน้าสาธารณะได้โดยไม่ลดสิทธิ์อ่าน. Menu visibility ไม่ใช่ security boundary; API ต้องบังคับ Guards/RLS. ไม่ให้แอดมินกลางเข้าถึงหน้ากรอกผลปกติเพียงเพราะเป็น role สูงสุด. [SRS §8, DEC-SEC-001/002]

### 3.2 Event lifecycle และ authorization states

| State | UX |
|---|---|
| `draft` | ไม่เปิดหน้าสาธารณะจนผ่านเงื่อนไข; admin ที่มีสิทธิ์ตั้งค่าภายใน; preview ไม่ใช่ public publish |
| `active` + `is_public=true` | Public อ่าน; management ตาม permission |
| `active` + `is_public=false` | Public ปฏิเสธตาม server; ไม่แสดงข้อมูลจาก cache เดิม |
| `archived` | อ่านอย่างเดียวสำหรับสิทธิ์ระดับงาน; public อ่านเมื่อ is_public=true; ป้าย “งานสิ้นสุดแล้ว” |
| `suspended` | ปิด access ตาม matrix SRS; ข้อความกลาง ไม่เผยรายละเอียด; Super Admin จัดการตามสิทธิ์ |

วงจรหลักคือ draft → active → archived (FR-13.4/BR-001); suspended ปรากฏใน FR-13.4 และ SRS-ERR; `pending` ปรากฏใน AC-FR-36 แต่ไม่อยู่ในวงจรหลัก BR-001. ทั้งสองต้องยืนยัน transition/สิทธิ์ที่อนุญาต. ไม่ออกแบบปุ่ม transition ที่ไม่มีสัญญา API ยืนยัน. [OPEN-08]

## 4. Information Architecture, sitemap & navigation

### 4.1 Sitemap (proposed)

```mermaid
flowchart TD
  PL[Platform / Event directory] --> PU[Public Event /e/:slug]
  PL --> AU[Authentication]
  AU --> WS[Authorized workspace / selected event]
  AU --> SA[Super Admin]
  PU --> H[Home]
  PU --> S[Schedule / Match detail]
  PU --> R[Results / Bracket / Medals]
  PU --> M[More: Sports / Teams / Venues / News / About]
  WS --> SK[Scorekeeper: matches / score entry]
  WS --> TM[Team Manager: permitted team / read-only preview]
  WS --> EA[Event Admin: setup / schedule / results / members]
  SA --> EV[Events / lifecycle / clone]
  SA --> AC[Platform accounts]
```

- Public bottom navigation: หน้าแรก / ตาราง / ผลแข่ง / เพิ่มเติม (Liquid Glass ที่ทำไว้เดิม; ปรับเป็น solid fallback ได้). News จากหน้าแรกและ More; Schedule → Match Detail; Results → Bracket/Medals; Sports → Division; Teams → รายการที่ทีมลงแข่ง. แชร์อยู่ใน Event/Match detail.
- Scorekeeper: เน้นรายการแมตช์ที่ได้รับมอบหมายและบัญชี; ไม่ใช้ bottom nav สาธารณะครอบหน้ากรอกคะแนน. แสดงชื่อกีฬา/งานบน screen.
- Event Admin: desktop/tablet sidebar แบ่ง Setup, Competition, Content, Access; มือถือใช้ drawer/section navigation. Score form mobile-first.
- Super Admin: platform shell แยกจาก event shell. เข้างานผ่าน route/event context ที่ server ยืนยัน; Break-Glass เป็นขั้นตอนเฉพาะ ไม่ใช่ปุ่มแก้ผลทั่วไป.
- การมีหน้า central directory / workspace overview เป็นข้อเสนอ UX สำหรับ platform; ไม่กำหนด public directory เปิดเผยงาน private/draft. หาก API ไม่มี ให้ใช้ลิงก์งานโดยตรงและหน้ารายการงานที่ได้รับอนุญาต.

### 4.2 Context switching & navigation recovery [UX]

| สถานการณ์ | พฤติกรรมที่ต้องออกแบบ | จุดตรวจรับ |
|---|---|---|
| เปิด deep link / QR ตรงไปยังแมตช์ | resolve slug ก่อนโหลด theme/ข้อมูล; เปิดได้โดยไม่ login เมื่อ public; หากไม่มีสิทธิ์ใช้ข้อความกลางและทางกลับ | RULE-01, FR-09.3 / T06,T24 |
| บัญชีมีหลาย membership | แสดงชื่องาน สถาบัน บทบาทที่ server อนุญาต; เลือกงานและ workspace ตามสิทธิ์จริง; ไม่สมมติว่า role เดียวทั่วระบบ | FR-13.1, DEC-SEC-001 / T06 |
| สลับงาน A → B | ตรวจ unsaved changes ก่อนเปลี่ยน; ล้างข้อมูล/ตัวกรอง/preview ของ A จากหน้าจอ; รอ context B และ render theme B; หาก B ไม่อนุญาตไม่แสดงข้อมูล A ค้าง | FR-01.2, RULE-01 / T01,T06 |
| สลับจาก Public ไป Management | รักษา event context ที่ตรวจแล้ว; login เมื่อจำเป็น; return path ต้องอยู่ในระบบและตรวจ permission ซ้ำ; ไม่ให้ public login บังคับ | FR-12.1, PERM-PUB-01 / T06 |
| Back/forward หรือ reload | กลับรายการด้วย filter ที่เกี่ยวข้องกับงานเดิม [UX: URL query หรือ state ตาม FE spec]; ไม่ย้อนคืนข้อมูลส่วนตัวจาก session ที่หมดอายุ | FR-05.4, NFR-03 / T19,T06 |
| ถูกถอนสิทธิ์ระหว่างเปิดหน้า | หยุด action ที่ไม่มีสิทธิ์, clear protected state, แจ้งสิทธิ์เปลี่ยน, กลับหน้าที่อนุญาต; ห้าม auto-submit draft ไปงานอื่น | FR-13.1/13.3 / T06 |

ใช้ context selector เฉพาะเมื่อมีมากกว่าหนึ่งงาน/บทบาทที่ใช้งานได้จริง. ไม่เพิ่มระบบ self-registration หรือ role switching ที่ไม่ได้รับอนุญาต. การกำหนด URL query, caching และ implementation อยู่ใน FE Spec; Backend เป็นผู้บังคับสิทธิ์เสมอ.

### 4.3 Route conventions (proposed UI routes, ไม่ใช่ API endpoints)

`E = /e/:slug`, `A = /e/:slug/manage`, `K = /e/:slug/scorekeeper`, `TM = /e/:slug/team-manager`, `SA = /super-admin`. Route params ชี้ resource ภายใต้ event เดียวเท่านั้น. หน้าจอ list/create/edit อาจใช้ route/form ร่วมกัน; screen ID เป็นหน่วยออกแบบ ไม่ใช่ข้อบังคับจำนวน URL. การยืนยัน event slug/membership ทำบน server; ไม่รับ event_id จาก body ตาม SRS-IF-API-01. API route namespace ใช้ตาม SRS บท 5 และ OpenAPI ร่วมกับ Backend.

## 5. Screen inventory & screen specification (combined)

ตารางเดียวเป็นทั้ง inventory, routing proposal และรายละเอียด UX. ทุกแถวด้านล่างใช้ global states §7, accessibility §8 และ scope §3. `AC-nn` หมายถึง `AC-FR-nn` ของ SRS. Txx คือ Test ID ต้นทาง ไม่ใช่ผลทดสอบ. ชื่อ Screen/Route/Component เป็น [UX]. หน้าจอ P1* เป็น dependency หรือ scope รอยืนยัน ไม่ใช่งานอนุมัติใหม่. หน้ารวม 32 กลุ่ม screen ตามรายการด้านล่าง (ไม่รวม shared dialogs และ variants); จำนวน Figma frames จริงขึ้นกับ states/responsive.

### 5.1 Public / Platform (ไม่มี login เมื่อเปิดสาธารณะ)

| Screen ID / Route | วัตถุประสงค์และข้อมูลหลัก | Interaction / เงื่อนไขเฉพาะ | Trace FR / AC / T |
|---|---|---|---|
| UX-PUB-01 `/` | รายการงานสาธารณะ, ชื่อ/โลโก้, สถาบัน | เปิดงานที่มีสิทธิ์อ่าน; ไม่เปิดเผย draft/private; [UX] directory รอยืนยัน API | 01.1,13.4 / 01,36 / T11 |
| UX-PUB-02 `E` | Home: ชื่องาน, hero/banner, ข่าวปักหมุด, กำลังแข่ง/ถัดไป, ทางลัด | ดูรายละเอียด, ตาราง, ผล, แชร์; ไม่มี live score push ใน P1; hide section เมื่อไม่มีข้อมูล | 01.2/01.3,02.3,05.4,09.3 / 02,03,06,15,27 / T01,T09,T14,T19,T24 |
| UX-PUB-03 `E/news` + `/:newsSlug` | ข่าว published, หมวด, ปักหมุด, รูปปก, เนื้อหา | กรองหมวด/เปิดข่าว; draft/scheduled ไม่คืนข้อมูล; gallery ภายใต้ OPEN-04 | 02.3 / 06 / T14 |
| UX-PUB-04 `E/schedule` | ตาราง วันที่ กีฬา ทีม สนาม สถานะ; list cards | เลือกหลายตัวกรอง, clear, เปิดแมตช์; no results แยกจาก empty; รองรับ 360–430px | 05.4 / 15 / T19 |
| UX-PUB-05 `E/matches/:matchId` | รายละเอียดทีม รุ่น รอบ เวลา สนาม สถานะ ผล/ป้ายรับรอง | แชร์/QR, ดูสนามและสาย; ไม่แสดงข้อมูลนักกีฬาส่วนตัว; ไม่มีคะแนนใช้ “–” ไม่ใช้ 0:0 สมมติ | 05.4,08.1,09.3,15.1/15.2 / 15,21,27,39,40 / T19,T05a,T24,T04,T28 |
| UX-PUB-06 `E/sports` + `/:sportSlug` | ชนิดกีฬา รุ่น รายละเอียด PDF ระเบียบการ | เปิดกีฬา active และกติกาที่เผยแพร่; ดูแมตช์ตามรุ่น; [UX] presentation | 03.1/03.2,05.4 / 07,08,15 / T15,T16,T19 |
| UX-PUB-07 `E/teams` + `/:teamId` | ทีม/คณะ/สี ตาม team_label, โลโก้, รายการที่ลงแข่ง | เลือกทีมไป schedule; ไม่แสดงรายชื่อนักกีฬาหรือข้อมูลที่ไม่ได้เผยแพร่ | 04.1,05.4 / 09,15 / T17,T19 |
| UX-PUB-08 `E/venues` + `/:venueId` | สนาม, หมายเหตุ, แผนที่หรือพิกัด, QR | เปิดแผนที่เมื่อมี; QR ไปสนาม/ข้อมูลที่ได้รับอนุญาต; fallback เมื่อไม่มี map | 05.1 / 12 / T18 |
| UX-PUB-09 `E/results` | ผลแมตช์, กีฬา/รุ่น, status รับรอง | กรอง/เปิดรายละเอียด; ก่อน official ติดป้าย “ผลไม่เป็นทางการ” | 05.4,15.1 / 15,39 / T19,T04,T07 |
| UX-PUB-10 `E/bracket/:divisionId` | สายแข่ง knockout/group knockout ช่วง knockout | เลือกรุ่น/รอบ; TBD/Bye; เปิดแมตช์; ไม่สร้าง auto standings P3 | 08.1,14.2 / 21,38 / T05a,T07,T03a |
| UX-PUB-11 `E/medals` | ตารางคะแนนเหรียญจาก placements; อันดับ/ทอง/เงิน/ทองแดง | ดูเหรียญตามทีม/รุ่น; รองรับอันดับ 3 ร่วม; แสดงสถานะจาก server | 08.3 / 23 / T05a |
| UX-PUB-12 `E/about` | ชื่อ/บทบาท/หน้าที่ผู้พัฒนา | ข้อมูล static ที่ทีมยืนยัน; ไม่ใช้ข้อมูลติดต่อส่วนตัวโดยไม่ได้รับอนุญาต | 09.3 / 27 / T24; DEC-BIZ-013 / Excel FR!E30 (อนุมัติแล้ว) |

### 5.2 Authentication / shared workspace

| Screen ID / Route | วัตถุประสงค์และข้อมูลหลัก | Interaction / เงื่อนไขเฉพาะ | Trace FR / AC / T |
|---|---|---|---|
| UX-AUT-01 `/login` | Credential, password visibility, link ลืมรหัส | login → context ที่มีสิทธิ์; generic invalid credential, rate limit/lockout; MFA/TOTP state สำหรับ Super Admin เมื่อ policy เปิดใช้ (OPEN-05); ไม่เผยว่าบัญชีใดมีอยู่ | 12.1 / 31 / T06 |
| UX-AUT-02 `/activate`, `/forgot-password`, `/reset-password` | แบบฟอร์ม activation/reset ตาม token, policy รหัสผ่าน | ข้อความรับคำขอแบบกลาง; token หมดอายุ/ใช้แล้ว; ขอใหม่ตาม server; ≥10 ตัวตาม NFR-03 | 13.1/13.2,12.1 / 33,34,31 / T06 |
| UX-AUT-03 `/account`, `/workspace` | ข้อมูลบัญชีตน, เปลี่ยนรหัส, รายการงานที่มี membership (UX) | re-auth ตาม policy; logout; revoke sessions ตาม SRS; หากไม่มีสิทธิ์เข้าพื้นที่ แสดง CTA กลับ public | 12.1,13.1/13.2 / 31,33,34 / T06 |

### 5.3 Scorekeeper & Team Manager (Phase 1 conditional)

| Screen ID / Route | วัตถุประสงค์และข้อมูลหลัก | Interaction / เงื่อนไขเฉพาะ | Trace FR / AC / T |
|---|---|---|---|
| UX-SK-01 `K` | รายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย, สนาม/เวลา/สถานะ/lock | เลือกแมตช์ → score; ไม่แสดง action แก้ไขนอกขอบเขต; empty assignment | 06.2,13.3 / 17,35 / T04,T20,T06; P1* OPEN-01 |
| UX-SK-02 `K/matches/:matchId` | score form ตาม score_type, ทีม, สถานะ, version, ผลล่าสุด | ปุ่ม +/- ≥44px, กรอก/ตรวจและบันทึก ≤3 ขั้นตอน; ส่งผล submitted; locked/409/401; offline queue ยังไม่ใช่ P1 | 06.2,15.1,08.1 / 17,39,21 / T04,T20,T07; P1* OPEN-01 |
| UX-TM-01 `TM` | ทีมตนและข้อมูลที่อนุญาต; read-only theme preview | เปิด preview; ไม่มีสิทธิ์แก้ธีม; ลงทะเบียน P2 และ dispute P3 ไม่เปิดใน P1 | 01.2,13.1 / 02,33 / T01,T06; [UX] workspace ไม่บังคับแยก portal |

### 5.4 Event Admin

| Screen ID / Route | วัตถุประสงค์และข้อมูลหลัก | Interaction / เงื่อนไขเฉพาะ | Trace FR / AC / T |
|---|---|---|---|
| UX-EA-01 `A` | Overview งานปัจจุบัน, ทางลัด setup/competition, งานที่ต้องตรวจ | เข้า module; [UX] ไม่สร้าง platform analytics หรือ KPI ที่ API ไม่รองรับ | 01.2,05.2,15.1 / 02,13,39 / T01,T03a,T04 |
| UX-EA-02 `A/theme` | ชื่องาน, logo, hero banner, favicon, สี, font, light/dark, team_label | live mobile preview, upload validation, auto-contrast, save; preview ต่างจาก published; file ≤2MB, WebP output ≤300KB ตาม NFR-02 | 01.2/01.3 / 02,03 / T01,T09 |
| UX-EA-03 `A/news` + `/new`/`/:id/edit` | ข่าว/หมวด, rich text, cover, pin, status, publish_at | create/edit, draft/scheduled/published, pin, soft delete พร้อมยืนยัน; ตรวจ field; sanitize server; ไม่แสดง ticker/gallery manager P2 | 02.1 / 04 / T12 |
| UX-EA-04 `A/sports` + form | ชื่อ/slug, รูป, รายละเอียด, PDF, venue, coordinator, quota, active | create/edit, active/inactive, soft delete ตาม policy, preview PDF metadata, validate file; ไม่เลือกสนามต่างงาน | 03.1 / 07 / T15 |
| UX-EA-05 `A/sports/:id/divisions` + form | ชื่อรุ่น, format, score_type, third_place_rule, tie_breaker_rules | field เปลี่ยนตาม format, duplicate/invalid schema; ranking P2; automated standings P3 | 03.2 / 08 / T16 |
| UX-EA-06 `A/teams` + form/entries | ชื่อ/ชื่อย่อ สี โลโก้ รุ่นที่ลงแข่ง | create/edit, assign entries; ห้ามซ้ำตาม DEC-BIZ-001; team_label dynamic | 04.1 / 09 / T17 |
| UX-EA-07 `A/venues` + form | ชื่อ หมายเหตุ lat/lng หรือ map image, QR | create/edit, validate พิกัด, copy/download QR; fallback map image | 05.1 / 12 / T18 |
| UX-EA-08 `A/schedule` + match form | รุ่น คู่แข่งขัน สนาม start_at duration_minutes status | manual create/edit; แสดง team/venue collision พร้อมแมตช์ที่ชน; hard block/soft override ตาม policy | 05.2 / 13 / T03a |
| UX-EA-09 `A/bracket/:divisionId` | seed, group, Bye, next/loser match + slot | สร้างสาย manual, preview, validate cycle/cross-division; มี list editor ทางเลือกที่ใช้งาน keyboard ได้ | 14.2,08.1 / 38,21 / T03a,T05a,T07 |
| UX-EA-10 `A/results` + `/:matchId` | ผล submitted/verified/official, reported_by/verified_by เท่าที่อนุญาต, lock | review, verify ตาม state machine; admin กรอกและยืนยันเองได้พร้อม audit ตาม BR-007; unlock UF-07; ห้าม bypass | 15.1,08.1 / 39,21 / T04,T07,T05a |
| UX-EA-11 `A/placements` | รุ่น, rank, medal_type, team, summary | บันทึกตามกติกา, rank 3 ร่วมเมื่อ shared, ป้องกัน rank/medal mismatch; คำนวณรวมจาก server | 08.3 / 23 / T05a |
| UX-EA-12 `A/members` + assign dialog | membership, role, active, assigned sports | เชิญ/สร้างสมาชิก, deactivate membership, assign/revoke sport; ไม่แก้ global credentials | 13.1/13.3 / 33,35 / T06 |

### 5.5 Super Admin

| Screen ID / Route | วัตถุประสงค์และข้อมูลหลัก | Interaction / เงื่อนไขเฉพาะ | Trace FR / AC / T |
|---|---|---|---|
| UX-SA-01 `SA/events` + `/new`/`/:id` | รายการงาน, institution_name, name, slug, team_label, status, visibility, initial Event Admin | สร้าง/โคลนเฉพาะโครงสร้างที่อนุญาต ไม่คัดลอกนักกีฬาและผล; lifecycle confirmation; slug collision/reserved; archive ไม่ hard delete | 01.1,13.4 / 01,36 / T11 |
| UX-SA-02 `SA/accounts` | บัญชีกลาง, active, membership assignment | create, แต่งตั้ง Event Admin, suspend global account ตาม permission; one-time activation | 13.1 / 33 / T06 |

**หมายเหตุจำนวน:** 12 Public + 3 Auth + 3 Scorekeeper/Team Manager + 12 Event Admin + 2 Super Admin = 32 กลุ่ม screen. การนับเป็นกลุ่ม screen ที่เสนอ (รวม list/detail/form บางกลุ่ม) ไม่ใช่ 32 Figma frames ตายตัว. ใช้ shared state/dialog §7 ไม่เพิ่ม screen count โดยไม่จำเป็น.

### 5.6 Shared dialogs / interactions (ใช้ซ้ำ ไม่สร้างหน้าใหม่)

| ID | รายละเอียด | Trace |
|---|---|---|
| UX-DLG-01 Share | deep link, copy, QR, download; error fallback ให้คัดลอกข้อความ | FR-09.3 / T24 |
| UX-DLG-02 Schedule conflict | เวลาและรายการที่ชน, field ที่แก้ได้; override เฉพาะ soft warning + เหตุผลและ audit | FR-05.2,15.2 / T03a,T28 |
| UX-DLG-03 Match exception | walkover/forfeit/disqualified/cancelled/postponed ตาม API; reason; เวลาใหม่; default score/ผลกระทบตามกติกา | FR-15.2 / AC-FR-40 / T28 |
| UX-DLG-04 Unlock & cascade | impact preview จาก server, audit reason, double confirmation, loading/rollback | FR-08.1,RULE-03 / AC-FR-21 / T07 |
| UX-DLG-05 Lifecycle & access | action + ชื่องาน/บัญชี/เนื้อหา + consequence; archive/soft delete ตามประเภท; ยืนยันการเปลี่ยนสถานะตาม server | FR-13.4/13.1, DEC-BIZ-013, DEC-DB-003 / T11,T06,T12,T15 |
| UX-DLG-06 Break-Glass | ขอบเขตงาน/แมตช์, เหตุผล, ผลกระทบ, audit และแจ้ง Event Admin; เปิดเฉพาะ policy | DEC-SEC-002, §8.1 / T06,T07 |
| UX-DLG-07 Unsaved changes | save/discard/stay สำหรับฟอร์มที่เปลี่ยนแล้ว [UX] | NFR-01 |

### 5.7 Screen patterns & reuse plan [UX]

| Pattern | Screen groups | ข้อกำหนดที่ต้องออกแบบร่วม |
|---|---|---|
| Public list/detail | PUB-03–09 | header/event context, filter, pagination/load more ตาม API, empty/no results, deep link, back state |
| CRUD list + form | EA-03–07, EA-12, SA-01/02 | list, create/edit, validation, permission, soft delete/disable ตาม domain; ไม่สร้างหน้า add/edit ต่าง component โดยไม่จำเป็น |
| Workspace / overview | EA-01, SK-01, TM-01, PUB-02 | แสดงงานที่ต้องทำตาม role; data missing fallback; ไม่เพิ่ม dashboard metric ที่ไม่มี API |
| Transactional form | SK-02, EA-08/10/11, DLG-02–04/06 | permission/lock, validation, pending save, conflict, impact, success จาก server |
| Visual editor | EA-02, EA-09, PUB-10 | preview, responsive view, keyboard-accessible alternative, error/empty |
| Authentication | AUT-01–03 | field error, lockout, token expiry, no membership, conditional MFA; ไม่เผยบัญชี |

ทุก pattern ใช้ base screen และ variant ร่วมกันใน Figma; สร้างเฉพาะ variant ที่มี interaction แตกต่างอย่างมีนัยสำคัญ. ไม่มีการเพิ่ม screen group ใน v0.2.0.

### 5.8 Permission/action contract — สรุปสำหรับ Design Handoff

ตารางนี้เป็น index แสดงการกระทำหลักตาม SRS §8.2 ไม่ใช่ permission matrix ใหม่. ตรวจ permission จริงพร้อม event/sport/team scope และสถานะในทุก action. R1–R5 หมายถึง ROLE-01–05; สิทธิ์ของ R5 นอกเหนือจากที่ระบุให้ตรวจ contract ก่อนแสดง action.

| Screen/action | Permission ที่อ้างอิง | Role / เงื่อนไขสำคัญ | เมื่อทำไม่ได้ |
|---|---|---|---|
| PUB-02–12 อ่านข้อมูล / แชร์ | PERM-PUB-01 | R1–R5 ตามการเปิดเผยข้อมูล | 403/404 ตาม server; ไม่ให้ login เป็นข้อบังคับสำหรับ public |
| SA-01 สร้าง/โคลน/เปลี่ยนสถานะ | PERM-EVT-01 | R5 เท่านั้น | ไม่แสดงปุ่มกับ R4 |
| EA-02 / TM-01 ตั้งค่า/preview | PERM-EVT-02 | R4 แก้ไขงานตน; R3 preview อ่านอย่างเดียว | read-only preview ไม่มี save/upload |
| EA-03–05 ข่าว กีฬา รุ่น | PERM-CMS-01 | R4 งานตน | ซ่อน action แก้ไขนอก scope |
| EA-06 / EA-09 ทีม entries และ manual bracket | PERM-TEAM-01 | R4 งานตน | ห้ามเลือก entity ข้ามงาน/รุ่น |
| EA-07/08 / DLG-02 สนาม ตาราง ตรวจชน | PERM-SCH-01 | R4 งานตน | แสดง conflict; override เฉพาะที่อนุญาต |
| SK-01/02 ดูแมตช์ที่รับผิดชอบ/บันทึกผล | PERM-MAT-01/02 | R2 เฉพาะกีฬา; R4 ตาม SRS; ไม่ locked | read-only เมื่อ lock/ถูกถอนสิทธิ์; 409/403 ตาม server |
| EA-10 / DLG-03/04 รับรอง/แก้ข้อยกเว้น/ปลดล็อก | PERM-MAT-03; PERM-SCH-01 สำหรับเลื่อนเวลา | R4 งานตน, ตรวจ state | ไม่มี verify สำหรับ R2; ไม่ bypass lock |
| EA-11 placements | PERM-PLC-01 | R4 งานตน | ห้ามแก้ข้อมูล read-only/archived |
| EA-12 สมาชิก/มอบหมายกีฬา | PERM-ACC-02 | R4 เฉพาะ membership งานตน | ไม่แสดงปุ่ม reset global credential หรือ suspend global user |
| SA-02 บัญชีกลาง | PERM-ACC-03 | R5 | ห้ามเข้าถึงด้วย R4 |
| AUT-02/03 เปลี่ยนรหัส/บัญชีตน | PERM-ACC-01 | R2–R5 ตนเอง; reset token ตาม contract | token invalid/expired ขอใหม่ |
| DLG-06 Break-Glass | DEC-SEC-002 / AC-SEC-06 | R5 เฉพาะโหมดที่ server อนุญาต, reason/audit/แจ้ง R4 | ห้ามใช้เป็น action แก้คะแนนทั่วไป |

**กฎ UI:** action ที่ผู้ใช้ไม่มีสิทธิ์ไม่ควรนำเสนอ; action ที่ผู้ใช้มีสิทธิ์แต่ยังไม่พร้อม (เช่น แมตช์ล็อก) แสดง disabled/read-only พร้อมเหตุผลที่เปิดเผยได้. การยืนยันสิทธิ์ต้องอ้าง server ไม่ใช่ role label จากหน้า UI. Phase 2–3 permissions คงอยู่ใน SRS และ §9 โดยยังไม่เปิด UI.

### 5.9 Screen detail contract — ตัวอย่างพร้อมส่งต่อ Frontend

ใช้ block เดียวใน Figma/issue ต่อ screen group ที่กำลังทำ ไม่ต้องสร้างเอกสารแยกเพิ่ม: `Screen ID / FR / AC / Role+scope / Route / Data fields / Allowed actions / States / Keyboard+responsive / Figma link / API reference / Test ID / Open decision`. ตาราง §5.1–5.5 เป็น brief หลัก; ตารางด้านล่างเพิ่มเฉพาะกรณีที่เสี่ยงต่อการตีความต่างกัน.

| Screen | Data / hierarchy ที่ต้องมี | Action / edge case ที่ต้องกำหนดใน wireframe |
|---|---|---|
| PUB-02 Home | event identity → ข่าว/การเปลี่ยนแปลงที่เผยแพร่ → แมตช์กำลังแข่ง/ถัดไป → ผล/เหรียญ → navigation | event ไม่มี banner/ข่าว/แมตช์, private, archived; ไม่ใช้ banner ใหญ่จนบังตาราง; ไม่มี live push P1 |
| PUB-04 Schedule | วัน/เวลา, กีฬา+รุ่น, ทีม, สนาม, match status; ตัวกรอง 5 มิติ | clear/apply, no results, refresh, back retains filter; เวลาใหม่/รอเวลาใหม่; แยกสถานะจากเวลา |
| PUB-05/09 Match & Results | ชื่อทีม/รุ่น/รอบ, เวลา สนาม, score_display จาก server, result status, lock ไม่ใช่ผลรับรอง | ผลยังไม่ official, ยังไม่มีคะแนน, Bye, cancelled, postponement, deep link ปิดการเข้าถึง; share เฉพาะข้อมูลสาธารณะ |
| EA-02 Theme Studio | draft settings + saved settings, preview mobile, file criteria, contrast feedback | เปลี่ยนสีแล้ว contrast ไม่ผ่าน → fallback/validation; save failure รักษา draft; reset to saved เป็น [UX] ไม่ใช่ reset event ทั้งหมด |
| EA-08 Schedule | division → entries → venue → start_at/duration → status | ป้องกัน dropdown ต่างงาน, แสดง conflict team/venue, เปลี่ยนเวลาและตรวจซ้ำ, ไม่ให้ bypass hard conflict |
| EA-09 / PUB-10 Bracket | division, round, entry/seed, next/loser slots, Bye, match number | TBD/Bye, incomplete bracket, 32 teams, scroll/list fallback, link detail, validate cycle; public ไม่เห็น editor |
| SK-02 Score entry | event/sport context, match/team, score controls ตาม score_type, version, server result status | thumb zone, 3 ขั้นตอน, invalid score, locked, double tap, network timeout และ 409; แยก save/submit; Phase 2 offline ยังไม่เปิด |
| EA-10 Result verification | reported/verified info เท่าที่อนุญาต, match/result state, score details, impact preview | verify ไม่ได้หาก state ไม่อนุญาต; self-verify R4 ตาม BR-007 มี audit; correction/rollback และ double confirmation |
| EA-12 / SA-02 Access | งาน, membership role, active, sport scope / global account | invite, revoke เฉพาะ membership, remove sport assignment; ป้องกันการระงับ global account โดย R4; role changed while open |
| EA-11 / PUB-11 Medals | rank, team identity, medal_type, counts จาก placements | shared third, empty, tied medal totals ให้ server กำหนดอันดับ; ไม่คำนวณยอดใน FE, ไม่แสดง official ก่อนเงื่อนไข |

## 6. Critical user flows

ให้สร้าง prototype เฉพาะ flow ที่เสี่ยง/ใช้บ่อยก่อน ไม่ต้องเชื่อมทุก CRUD screen ตั้งแต่รอบแรก. Diagram ใช้ Mermaid ใน Markdown และสามารถย้ายไป FigJam/Figma ได้โดยอ้าง Flow ID.

### UF-01 — Public ค้นหาแมตช์และแชร์ (UX-PUB-02/04/05, UX-DLG-01)

```mermaid
flowchart TD
  A[เปิดลิงก์งานหรือ QR] --> B{อ่านงานได้หรือไม่}
  B -->|ไม่ได้| X[Not available / กลับหน้าเริ่ม]
  B -->|ได้| C[ตารางการแข่งขัน]
  C --> D[กรองกีฬา ทีม วันที่ สนาม สถานะ]
  D --> E{พบแมตช์หรือไม่}
  E -->|ไม่พบ| F[ล้างหรือแก้ตัวกรอง]
  F --> D
  E -->|พบ| G[เปิดรายละเอียด]
  G --> H[อ่านเวลา สนาม สถานะ และผล]
  H --> I[แชร์ลิงก์ / QR]
```

AC-FR-15,27 / T19,T24; โหลด/กรองผิดพลาดให้ retry และรักษาตัวกรอง; ห้าม query ข้าม event; หากแมตช์ถูกเลื่อนแสดงสถานะและเวลาล่าสุดจาก server ไม่แต่งเวลาเดิมเมื่อไม่มีข้อมูล.

### UF-02 — Super Admin สร้างหรือโคลนงาน (UX-SA-01)

Login → Events → Create / Clone → กรอก slug/institution/name/team_label หรือเลือกต้นแบบ → ตรวจ scope การโคลนและ initial Event Admin → save → draft → ตรวจ readiness → เปลี่ยนสถานะตามสิทธิ์. ทางเลือก: slug ซ้ำ/สงวนให้แก้ field; ไม่แสดงนักกีฬา/ผลของงานเดิมใน clone preview; state transition ผิดให้แสดง current state. AC-FR-01,36 / T11.

### UF-03 — Event Admin ปรับธีม (UX-EA-02)

```mermaid
flowchart TD
 A[เปิด Theme Studio ในงานตน] --> B[ปรับชื่อ โลโก้ สี ฟอนต์ team label]
 B --> C[Live mobile preview / Light Dark]
 C --> D{สีและไฟล์ถูกต้องหรือไม่}
 D -->|ไม่| E[แจ้ง field error / fallback]
 E --> B
 D -->|ใช่| F[บันทึก]
 F --> G{Server ยืนยันหรือไม่}
 G -->|ไม่| H[รักษา draft / แก้ไขหรือ retry]
 G -->|ใช่| I[แสดงธีมที่บันทึกบน event]
```

AC-FR-02/03 / T01,T09; Team Manager มี preview อ่านอย่างเดียว. อัปโหลดรูปแสดง progress/error; fallback ค่าเดิมเมื่อ invalid; Preview ต้องไม่เปลี่ยนเว็บสาธารณะก่อน save.

### UF-04 — ตั้งค่าการแข่งขันและจัดตาราง (UX-EA-04–09)

สร้างกีฬา → สร้างรุ่นพร้อมกติกา/score type → เพิ่มทีมและ entries → เพิ่มสนาม → กำหนด seed/กลุ่ม/Bye และสาย manual ตาม format → จัด match และเวลา/duration → ตรวจ collision + cycle/cross-division → save → เปิด public ตาม event access. สนามและทีมสามารถจัดเตรียมก่อนหรือคู่ขนานกัน. ถ้า clash hard block ให้แก้; soft warning ให้ override เฉพาะที่ server อนุญาตพร้อมเหตุผล. AC-FR-07–09,12–13,38 / T15–T18,T03a,T05a.

### UF-05 — กรอกผล ตรวจรับ และเลื่อนสาย (UX-SK-01/02, UX-EA-10) [OPEN-01]

```mermaid
flowchart TD
 A[Scorekeeper เลือกแมตช์ที่ได้รับมอบหมาย] --> B{แก้ไขได้หรือไม่}
 B -->|ไม่ได้| X[อ่านอย่างเดียว / แจ้งเหตุ]
 B -->|ได้| C[กรอกคะแนนตาม score type]
 C --> D[บันทึก / ส่งผลตาม action ที่ server อนุญาต]
 D --> E{Server รับหรือไม่}
 E -->|409| F[แสดงคะแนนล่าสุดและ conflict]
 F --> C
 E -->|422| G[แก้ค่าคะแนน]
 G --> C
 E -->|สำเร็จ| H[submitted / รอตรวจ]
 H --> I[Event Admin ตรวจผล]
 I --> J[ยืนยันตาม state machine]
 J --> K[เลื่อนสายเมื่อถึง trigger ตาม SRS]
 K --> L[official เมื่อเข้าเงื่อนไขที่อนุมัติ]
```

หน้ากรอกผลหลัก: (1) เลือกแมตช์ (2) กรอก/กด +/- (3) บันทึก ตาม NFR-01; ไม่บังคับ modal ซ้ำทุกการกด. การ submit/verify เป็น action ตาม state machine ไม่เท่ากับบันทึก draft. Server ตรวจ version/idempotency, sport scope, lock และกติกา; 409 แสดง server state ไม่เขียนทับ. Event Admin สามารถกรอกและยืนยันเองได้พร้อม audit ตาม BR-007; Scorekeeper ไม่มีสิทธิ์ verify. Trigger auto-advance เป็น `verified` ตามแผนภาพ SRS §7; การเปลี่ยนเป็น official และหน้าต่างทักท้วงที่อยู่ P3 ต้องยืนยันสำหรับ P1 (OPEN-06). ไม่แสดง timer 30 นาทีหรือเปิด dispute ใน P1 โดยพลการ. AC-FR-17,21,39 / T04,T20,T05a,T07.

### UF-06 — เลื่อนเวลา/ข้อยกเว้น (UX-DLG-03, UX-EA-08/10)

เลือกแมตช์ → เลือก exception → ระบุเหตุผล → กรอกเวลาใหม่เมื่อเลื่อน (ตรวจ collision) / ตรวจ default score ตาม division เมื่อ walkover หรือ DQ → แสดงผลกระทบที่ server ให้ → บันทึก → อัปเดตหน้าสาธารณะ. ไม่สัญญา push notification ระยะ 1 (FR-10.1 ระยะ 3). AC-FR-40 / T28.

### UF-07 — ปลดล็อกผลอย่างปลอดภัย (UX-DLG-04)

เลือกผลที่ล็อก → ขอ impact preview จาก server → แสดงรายการแมตช์/ผล/อันดับที่จะกระทบ → ระบุ audit reason → ยืนยันครั้งที่ 1 → ยืนยันครั้งที่ 2 → รอผล transaction → refresh ผลและสาย. หากล้มเหลวไม่แสดงว่าสำเร็จ; rollback ตาม SRS-ERR-07. หาก E-Cert ยังไม่มีใน P1 ไม่แสดงผลกระทบเพิกถอนที่ไม่มีจริง; dependency ต้องยืนยัน (OPEN-06). AC-FR-21, AC-BR-03 / T07.

### UF-08 — บัญชีและการมอบหมาย (UX-AUT-01–03, UX-EA-12, UX-SA-02)

Super Admin สร้างบัญชี/แต่งตั้ง Event Admin → Event Admin เชิญหรือสร้างสมาชิกงานตน → ผู้ใช้ activate/login → เลือก context ที่อนุญาต → Event Admin มอบหมาย sport ให้ Scorekeeper → ตรวจรายการแมตช์ที่เข้าถึงได้. ทางเลือก: token หมดอายุ, account/membership disabled, wrong role, sport นอกงาน; 403 ไม่แสดงรายละเอียดเชิงลึก. การถอน membership งานหนึ่งไม่ระงับบัญชีข้ามงาน. AC-FR-31,33–35 / T06.

### UF-09 — จัดอันดับและเหรียญ (UX-EA-11, UX-PUB-11)

เลือก division → ตรวจผลและกติกาอันดับ → บันทึก placement → ตรวจ rank/medal และอันดับสามร่วม → server คำนวณยอดจาก placements → แสดงตารางเหรียญเรียงทอง เงิน ทองแดง. ไม่ให้ frontend เก็บยอดสะสมเอง. AC-FR-23 / T05a.

## 7. UI states, business rules & interaction specifications

### 7.1 สถานะการแข่งขันและสถานะผล (คนละมิติ)

| `match.status` | Label ไทยที่เสนอ | พฤติกรรม |
|---|---|---|
| scheduled | รอแข่งขัน | เวลา/สนาม; ไม่แสดงว่าแข่งแล้วจากนาฬิกาเพียงอย่างเดียว |
| live | กำลังแข่งขัน | แสดงสถานะจริงจาก server; ไม่ imply live stream / push |
| finished | แข่งขันจบแล้ว | แสดงผลตาม result_status; ไม่เท่ากับ official |
| postponed | เลื่อนการแข่งขัน | เวลาใหม่เมื่อมี; หากไม่มี “รอประกาศเวลาใหม่” |
| cancelled | ยกเลิกการแข่งขัน | แสดงสถานะและข้อมูลสาธารณะที่อนุญาต; ปิด action ที่ไม่ถูกต้อง |

| `result_status` | Label ไทยที่เสนอ | Public / Management |
|---|---|---|
| pending | รอผลการแข่งขัน | ไม่มีคะแนนให้ใช้ –; ไม่สร้างผลสมมติ |
| live_provisional | ผลระหว่างแข่งขัน | ป้ายผลไม่เป็นทางการ; P1 ไม่อ้าง push |
| submitted | ส่งผลแล้ว / รอตรวจสอบ | ผู้ชมเห็นป้ายผลไม่เป็นทางการเมื่อผลถูกเผยแพร่ตาม policy; admin review |
| verified | ตรวจสอบผลแล้ว | ยังไม่ official; แสดงป้ายผลไม่เป็นทางการ; trigger ตาม SRS |
| official | ผลอย่างเป็นทางการ | แสดงผลรับรองแล้วจาก server |
| disputed | อยู่ระหว่างทักท้วง | ป้ายผลไม่เป็นทางการ; flow dispute Phase 3 |

ใช้ข้อความ+ไอคอน+semantic color ไม่ใช้สีทีมแทน status. Lock (`is_locked` ตามกฎ) เป็น flag แยกอีกมิติ. UI ไม่คำนวณ lifecycle หรือ winner ที่มีผลทางธุรกิจเอง; ใช้ state/action ที่ server ยืนยัน. [BR-006/007, RULE-03]

### 7.2 Sports-specific score form [UX presentation ตาม BR-002]

| score_type | UI ที่เสนอ | ข้อควรระวัง |
|---|---|---|
| points | คะแนนสองฝั่ง ปุ่ม +/- และกรอกตัวเลขเมื่อเหมาะสม | server validate ค่าสกอร์/กติกา, knockout ห้ามเสมอ |
| sets | แยกคะแนนเซตและผลเซตตาม schema | ไม่ hardcode จำนวนเซตหรือกติกาวอลเลย์บอลทุกประเภท |
| time | input เวลา หน่วยและรูปแบบชัดเจน | เวลาน้อยชนะ; schema/precision ยืนยันร่วม Backend |
| esports | แสดง BO3/BO5 ตาม config, คะแนนเกม/แมตช์ | ไม่ hardcode จำนวนเกม; validation ตาม config |

Phase 1 กีฬาทีม 1 entry/ทีม; Phase 2 ranking/กีฬาบุคคล/หลาย entry ตาม DEC-BIZ-001. `third_place_rule=shared` แสดงอันดับ 3 สองทีม ไม่บังคับ podium มีแค่สามตำแหน่ง. Bye แสดง “ผ่านรอบ” แยกจากแมตช์ที่แข่งขันจริง; ไม่สมมติคู่แข่ง. Bracket บนมือถือให้เลื่อนแนวนอนเฉพาะพื้นที่สายหรือใช้ round list fallback พร้อม keyboard navigation. Round Robin/Group Knockout settings มีใน FR-03.2 แต่ automated standings อยู่ FR-08.2 P3; ขอบเขต P1 รอยืนยัน (OPEN-07).

### 7.3 Global states (ทุก screen ที่เกี่ยวข้อง)

| State | ข้อกำหนด UX / ตัวอย่างข้อความ |
|---|---|
| Initial loading | Skeleton ตาม layout; ไม่แสดง 0 เป็นข้อมูลจริง |
| Refreshing | รักษาข้อมูลเดิมเมื่อ context เดิม; แจ้งกำลังอัปเดต; ไม่ค้างข้าม tenant |
| Empty | “ยังไม่มีการแข่งขัน” / “ยังไม่มีข่าวสาร”; CTA เพิ่มเมื่อมีสิทธิ์ |
| No results | “ไม่พบรายการตามตัวกรอง” + ล้างตัวกรอง |
| Network failure | “เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง”; P1 ไม่อ้างว่าบันทึก offline สำเร็จ |
| Validation | แจ้งใต้ field และสรุปจุดผิด; scroll/focus จุดแรก; เก็บ draft |
| Saving | แสดง progress, ป้องกันกดซ้ำ; ไม่ประกาศสำเร็จจน server ยืนยัน |
| Success | Toast/inline confirmation + ข้อมูลล่าสุดที่ server คืน |
| Read-only / locked | แสดงสถานะและเหตุผลที่อนุญาต; ซ่อน/disable action; มีทางกลับ |
| Stale / conflict | แสดงข้อมูลล่าสุดที่ server คืน; ไม่ overwrite แบบ blind |
| Unauthorized | “ไม่มีสิทธิ์เข้าถึงหน้านี้”; ไม่เผยว่าทรัพยากรต่างงานมีอยู่ |
| Session expired | login ใหม่ตาม auth policy; ไม่ทำ destructive action ซ้ำโดยอัตโนมัติ |
| Archived / suspended | ข้อความตาม lifecycle และสิทธิ์ §3.2; ไม่ cache ข้าม context |
| P2 sync pending | “รอซิงค์” / “ซิงค์ไม่สำเร็จ” / relogin; รักษาคิวตาม SRS-ERR-11, RULE-04; ไม่เปิดใช้ใน P1 |

### 7.4 Error mapping (UX copy proposal, อ้าง SRS §5.2)

| Error | UX action | Reference |
|---|---|---|
| 422 validation / file invalid | เน้น field; ระบุข้อกำหนดจริง; ไม่ลบข้อมูลอื่น | SRS-ERR-01 |
| 409 duplicate / clash | แสดงรายการชนที่อนุญาต; แก้ข้อมูล / override ตาม policy | SRS-ERR-02 |
| 401 / 403 | refresh/relogin ตาม policy หรือ forbidden; ข้อความกลาง | SRS-ERR-03/04 |
| 404 | หน้านี้ไม่พร้อมใช้งาน; ไม่เผย tenant enumeration | SRS-ERR-04 |
| 409 version / state | แสดง server state, reload/review; ไม่ blind overwrite | SRS-ERR-05/08 |
| Duplicate request | แสดงผลที่ server รับรอง; disable กดซ้ำระหว่างส่ง | SRS-ERR-06 |
| 500 transaction | “บันทึกไม่สำเร็จ กรุณาลองใหม่” เมื่อ server ยืนยัน rollback; ไม่แสดงผลครึ่งกลาง | SRS-ERR-07 |
| 502 / storage error | เก็บ draft; retry upload; ไม่แสดง broken URL | SRS-ERR-10 |
| 429 rate limit | แจ้งลองใหม่ตามเวลาที่ server ให้ (ไม่เดา countdown) | NFR-03, SRS-ERR-09 |
| Provider/WS/Offline | ระยะถัดไป: แจ้ง sync/reconnect ตาม SRS ไม่ให้ notification failure ทำลายการบันทึกผล | SRS-ERR-09/11/12 |

### 7.5 UX writing

ภาษาไทยเป็นหลัก ใช้คำเรียกทีมตาม `team_label` และแสดงวันเวลาเป็น พ.ศ. โดยอิง ISO-8601 UTC จาก server (NFR-14). ปุ่มระบุการกระทำจริง เช่น “บันทึกธีม”, “ส่งผลเพื่อตรวจสอบ”, “ยืนยันผล”, “ปลดล็อกและแก้ผล”, “เก็บถาวรงานกีฬา”. แยก “บันทึก” กับ “เผยแพร่”; ใช้ “ผลไม่เป็นทางการ” ตาม BR-007. ไม่ใช้คำว่า “สด” ถ้าไม่มีการอัปเดต real-time; ไม่ใช้ข้อความ error ดิบหรือข้อมูลส่วนบุคคล. Confirmation ต้องบอกสิ่งที่จะกระทบ เช่น ชื่อแมตช์และงาน ไม่ใช้ “คุณแน่ใจหรือไม่” อย่างเดียว.

### 7.6 Form recovery & high-risk actions [UX]

- เมื่อออกจากฟอร์มที่แก้ข้อมูลแล้ว แสดง Save / Discard / Stay เฉพาะเมื่อมี unsaved changes จริง; ถ้า save ไม่ผ่านให้อยู่หน้าเดิม. ห้ามย้าย draft ข้าม event หรือ user. ไม่เก็บข้อมูลอ่อนไหวใน localStorage โดยพลการ.
- Network timeout หลังส่งคะแนน: แสดง “ยังยืนยันผลการบันทึกไม่ได้” (ไม่กล่าวว่าล้มเหลวหรือสำเร็จทันที); ดึง server state แล้ว retry ตาม idempotency contract ด้วย request identity เดิมเมื่อเป็นคำขอเดิม. หาก `409` ให้เปรียบเทียบค่าที่กรอกกับค่าล่าสุด และเริ่มแก้ไขใหม่เมื่อผู้ใช้ยืนยัน; ห้าม force overwrite.
- สำหรับ delete/disable ใช้คำตาม domain: “ซ่อนข่าว/ลบข่าว”, “ปิดแสดงกีฬา/ลบกีฬา”, “เก็บถาวรงานกีฬา”, “ถอนสิทธิ์สมาชิก”. ข่าว/กีฬา/สื่อใช้ soft delete; ข้อมูลการแข่งขันที่มี reference ถูก restrict ตาม DEC-DB-003. ไม่เพิ่มฟีเจอร์ restore หรือ hard delete หากยังไม่มี API/policy. การลบสื่อ P2 ตาม phase.
- Confirmation ที่มีผลข้ามข้อมูล (Unlock/Cascade/Break-Glass) ต้องแสดง entity ที่กระทบจาก server ก่อน, ระบุเหตุผลเมื่อ SRS บังคับ, focus action ปลอดภัยก่อน, ป้องกัน double submit และแสดงผลเมื่อ transaction commit แล้ว. หาก impact เปลี่ยนระหว่าง preview กับยืนยัน ให้ขอ preview ใหม่ ไม่ยืนยันจากค่าค้าง.
- `401` ระหว่าง action เสี่ยง: refresh/re-login ตาม contract, ตรวจ permission/state/version ใหม่ก่อน submit; ไม่ retry destructive operation แบบไม่ตรวจผล. Phase 2 queue ใช้ RULE-04 และ SRS-ERR-11 เท่านั้น.

### 7.7 Content stress & status truth [UX]

| กรณีทดสอบเนื้อหา | การออกแบบที่ต้องตรวจ |
|---|---|
| ชื่อทีม/งานยาวทั้งไทยและอังกฤษ, team_label เปลี่ยน | wrap/line clamp ตามความสำคัญ; หน้ารายละเอียดอ่านชื่อเต็มได้; accessible name ไม่ถูกตัด |
| ไม่มีโลโก้/ภาพหรือโหลดไม่สำเร็จ | placeholder neutral + ชื่อ; ไม่สร้างภาพหรือคะแนนที่ไม่มีจริง |
| คะแนน 0 จริง เทียบกับยังไม่มีผล | แสดง 0 เมื่อ server มีค่า 0; แสดง “– / รอผล” เมื่อ null; ไม่ใช้ 0 เป็น fallback |
| เวลาเลื่อนหรือยังไม่ทราบสนาม | แสดงข้อมูลล่าสุดที่ server ยืนยัน; ไม่เดาเวลาเดิม/สนาม; ใช้ “รอประกาศเวลาใหม่” เมื่อไม่มีค่า |
| ข้อมูลสดแต่ไม่มี push / connection stale | `live` คือสถานะแมตช์ ไม่ใช่รับรองว่าข้อมูล realtime; แสดง updated_at เมื่อมี และปุ่ม refresh ตาม UX; P2 แยก reconnect |
| ตารางคะแนนเหรียญว่าง / อันดับสามร่วม | แสดง empty ไม่แสดงอันดับสมมติ; รองรับสองทีมอันดับ 3; ใช้ลำดับจาก backend |
| 32 ทีมต่อรุ่น / หลายแมตช์ / ชื่อสนามยาว | ทดสอบ bracket round-list, list filters, scroll เฉพาะ component, ไม่เกิด horizontal overflow ทั้งหน้า |
| ข้อมูลส่วนบุคคล | Public payload/preview/share ไม่แสดงรหัสนักศึกษา รูป/ข้อมูลนักกีฬาที่ไม่ได้อนุญาต หรือ audit detail; P2/P3 ใช้ NFR-10 และ whitelist ที่กำหนด |

## 8. Responsive, accessibility & visual direction

| ข้อกำหนด / เป้าหมาย | แนวทางออกแบบ |
|---|---|
| Mobile 360–430px | ใช้ 390px เป็น base Figma; ทดสอบ 360/430; list/card ไม่ใช้ table กว้างทั้งหน้า |
| Tablet 768px | two-column เมื่อเหมาะสม, form/preview side-by-side หรือ stacked |
| Desktop 1280px+ | admin sidebar, list/detail, ตารางอ่านง่าย; ตรวจ overflow เมื่อชื่อทีมยาว |
| Touch target ≥44px | ปุ่ม/interactive controls มีพื้นที่แตะจริง; +/- เด่นและห่างพอ |
| WCAG 2.1 AA / contrast ≥4.5:1 | auto-contrast สำหรับ theme; ทดสอบทุกสีและ glass จริง; label, focus, keyboard, screen reader |
| Lighthouse accessibility ≥90 | ตรวจหลัง implementation + axe + manual keyboard/ARIA; ไม่ใช้คะแนนแทน WCAG audit |
| Homepage 4G ≤2s | hero image optimized, skeleton, ลด blur/animation/asset ที่หนัก; ทดสอบจริงร่วม backend |
| Score entry ≤3 ขั้นตอน, success ≥95% | field task test ตาม NFR-01; ยังไม่วัดผล |
| Browser matrix | iOS 16+ Safari, Android 11+ Chrome 110+, desktop Chrome/Edge/Firefox 2 เวอร์ชันล่าสุด (NFR-12); OBS 29+ ใน P2 |
| PWA | installability ตาม NFR-01; offline queue ตาม FR-06.3 P2 ไม่สัญญาใน Phase 1 |

**Brand direction [UX / S3]:** Modern Athletic Technology / Athletic Minimalism. ใช้ 5 preset เดิม Athletic (`#C6F432`), Sport Tech (`#2563EB`), Future (`#7C3AED`), Energy (`#EA580C`), Universal (`#059669`) เป็น exploration ไม่ใช่ palette ที่ SRS บังคับ. Product identity แยกจาก event identity. Theme Studio ต้องรองรับ custom branding/auto-contrast ตาม FR-01.2/01.3 ไม่จำกัด preset. ใช้ light/dark variable modes, semantic tokens และ fallback color. Typography เดิม Barlow Condensed / Inter / Noto Sans Thai เป็นแนวทางรอยืนยัน; body ไทยอ่านง่าย. Liquid Glass เฉพาะ navigation ที่เหมาะสม: ข้อความต้องอ่านได้บนทุกพื้นหลัง, fallback solid surface เมื่อ blur ไม่รองรับ/contrast ไม่ผ่าน; รองรับ safe area และไม่ทับเนื้อหา. ไม่ใช้ glass กับ score input ที่ต้องอ่านกลางแจ้งหากลดความชัดเจน.

Component ที่ควรสร้างจาก screen inventory: event header, nav, match card, team identity, status label สองประเภท, filter/date bar, empty/skeleton/error, form fields, file uploader, table/list, score input variants, bracket node/round list, medal table, conflict dialog, impact preview, theme preview, membership picker. รายละเอียด token/variant แยกใน Design System และ Figma ไม่เขียนซ้ำใน UX spec.

### 8.1 Accessibility / field usability acceptance detail [UX]

| จุดตรวจ | วิธีออกแบบและตรวจ |
|---|---|
| Navigation | safe-area bottom + scroll padding; active tab มี text/icon และ focus; glass ไม่บังเนื้อหา/แป้นพิมพ์; fallback solid เมื่อ blur/contrast ไม่ผ่าน |
| Forms / errors | label คงอยู่ไม่ใช้ placeholder อย่างเดียว; error เชื่อม field; focus จุดผิดแรก; keyboard ไม่บังปุ่มบันทึก; ใส่ input mode ตามชนิดคะแนน |
| Keyboard & assistive technology | ลำดับ tab ตาม visual order; focus visible; modal trap/restore focus; icon-only มี accessible name; status updates มีการประกาศที่เหมาะสม |
| Theme custom colors | ทดลองสีขาว ดำ สีใกล้พื้นหลังและสีอิ่มตัว; คำนวณ contrast จากสีพื้นจริงหลัง composite สำหรับ glass; ใช้ fallback ไม่ใช่แค่เลือกขาว/ดำจาก brand hex |
| Field use | ทดสอบ Scorekeeper ด้วยมือเดียวและกลางแจ้ง; ปุ่ม ≥44px; ไม่บังคับ hover, animation หรือ gesture ที่ไม่มีทางเลือก |
| Responsive & long content | 360/390/430px, 768px, 1280px+; text enlargement/zoom และ keyboard; ตาราง/สายแข่งมี list alternative เมื่อเหมาะสม |
| Motion | transition สั้นและไม่ขัดการทำงาน; รองรับ reduced motion; ไม่สร้าง ticker/animation ที่ยังไม่อยู่ใน phase |

เป็น design checks เพิ่มเติมเพื่อรองรับ NFR-01/05/12 ไม่ใช่ผล WCAG audit. ใช้ Figma ตรวจเชิงภาพและทดสอบ DOM จริงใน FE QA; เกณฑ์ SRS ยังเหมือนเดิม.

## 9. Phase 2–3 extension register (ไม่ใช่ backlog ที่อนุมัติให้ทำพร้อม Phase 1)

| Phase | FR | UX surface ที่เพิ่มเมื่อเปิด phase | AC / T |
|---|---|---|---|
| 2 | 02.2 | CMS ticker/gallery; public display | 05 / T13 |
| 2 | 04.2 | Team Manager athlete registration/consent/quota | 10 / T02 |
| 2 | 04.3 | Digital Athlete E-ID / reissue/revoke | 11 / T02 |
| 2 | 06.1 | QR camera / roster / photo verification | 16 / T04 |
| 2 | 06.3 | Offline queue / conflict / re-login / sync | 18 / T10 |
| 2 | 07.1 | Real-time scoreboard / reconnect / provisional | 19 / T04 |
| 2 | 07.2 | OBS transparent overlay / token controls | 20 / T04 |
| 2 | 09.1 | Favorite team, next match, venue shortcut (รอยืนยัน phase) | 25 / T22 |
| 2 | 14.1 | Registration window, athlete approval/reject + reason | 37 / T02 |
| 3 | 05.3 | Auto-schedule constraints / preview / confirm | 14 / T03b |
| 3 | 08.2 | Standings / tie-breaker | 22 / T21 |
| 3 | 08.4 | Certificate issue/download/verify | 24 / T05b |
| 3 | 09.2 | Social Card preview/download PNG | 26 / T23 |
| 3 | 10.1 | Notification opt-in/status ตาม policy | 28 / T25 |
| 3 | 11.1 | Audit log viewer (logging dependency แยก) | 29 / T07 |
| 3 | 11.2 | Team Manager dispute form/evidence | 30 / T26 |
| 3 | 12.2 | Export PDF/XLSX / job status | 32 / T27 |
| 3 | 15.3 | Dispute review / decision note | 41 / T26 |
| 3 | 15.4 | Certificate revoke/public verification | 42 / T05b |
| 3 | 16.1 | Platform analytics | 43 / T29 |

หมายเหตุ: ranking/individual sport ตาม BR-002/DEC-BIZ-001 เพิ่มใน Phase 2. ระยะ 2–3 ให้เปิดเฉพาะเมื่อ scope ได้รับอนุมัติ; ห้ามแสดงปุ่มที่ยังทำงานไม่ได้หรืออ้างว่าเป็นฟังก์ชัน MVP ที่เสร็จแล้ว. รหัส AC-FR-25–30 ตรวจจากรายละเอียด FR ในบทที่ 3 ของ SRS แล้ว.

## 10. Traceability matrix — Phase 1 (23 FR)

ตารางนี้เป็น index ตรวจความครอบคลุมด้าน UX ไม่ใช่ RTM ใหม่แทน SRS. รหัส AC ใช้ prefix `AC-FR-`. ทุกหน้าจออยู่สถานะ Planned/Needs review เว้นแต่มีต้นแบบ exploration เดิม; ยังไม่มีการยืนยัน design acceptance.

| FR | Screen / shared component | AC | T | UX coverage |
|---|---|---|---|---|
| FR-01.1 | SA-01 | 01 | T11 | create/clone, slug, initial admin |
| FR-01.2 | EA-02, TM-01, PUB-02 | 02 | T01 | settings, preview, readonly |
| FR-01.3 | EA-02, global theme | 03 | T09 | contrast, fallback |
| FR-02.1 | EA-03 | 04 | T12 | CMS statuses, fields, validation |
| FR-02.3 | PUB-03 | 06 | T14 | published news; gallery OPEN-04 |
| FR-03.1 | EA-04, PUB-06 | 07 | T15 | sport form, active, PDF |
| FR-03.2 | EA-05 | 08 | T16 | format, score type, third place |
| FR-04.1 | EA-06, PUB-07 | 09 | T17 | teams + entries |
| FR-05.1 | EA-07, PUB-08 | 12 | T18 | venue, map, QR |
| FR-05.2 | EA-08, DLG-02 | 13 | T03a | schedule, collision, status |
| FR-05.4 | PUB-04/05 | 15 | T19 | search and filter |
| FR-06.2 | SK-01/02 | 17 | T04,T20 | score entry P1* |
| FR-08.1 | PUB-10, EA-09/10, DLG-04 | 21 | T05a,T07 | advance, lock, unlock |
| FR-08.3 | PUB-11, EA-11 | 23 | T05a | placements, medals |
| FR-09.3 | PUB-02/05/12, DLG-01 | 27 | T24 | share QR, about |
| FR-12.1 | AUT-01/03 | 31 | T06 | login/session/logout |
| FR-13.1 | SA-02, EA-12, AUT-02 | 33 | T06 | accounts vs memberships |
| FR-13.2 | AUT-02/03 | 34 | T06 | password change/reset |
| FR-13.3 | EA-12, SK-01 | 35 | T06 | sport assignment |
| FR-13.4 | SA-01, lifecycle states | 36 | T11 | event lifecycle |
| FR-14.2 | EA-09 | 38 | T03a,T05a | manual bracket, seeds, bye |
| FR-15.1 | SK-02, EA-10, PUB-05/09 | 39 | T04,T07 | result state, verification |
| FR-15.2 | EA-08/10, DLG-03, PUB-05 | 40 | T28 | exception / reschedule |

## 11. Design workflow, Figma organization & QA gate

### 11.1 Workflow แบบ vertical slice

1. ตรวจ FR, AC, Role, Phase และ OPEN item ของ module; ถ้าไม่ชัดเจนทำ decision ticket ก่อน.
2. ใช้ screen row ใน §5 เป็น brief; เพิ่ม field/action ที่ยืนยันจาก API โดยไม่คัดลอก SRS.
3. Wireframe 1 base mobile + responsive layout ตามความจำเป็น; review กับ Backend ว่าข้อมูล/state/action มีจริง.
4. สร้าง component/variant ที่จำเป็นใน Figma; ใช้ tokens เดิมและทดสอบ custom theme.
5. ทำ high fidelity + prototype ของ critical flow; บันทึก Figma link ใน issue ที่ใช้ Screen ID.
6. พัฒนา Next.js ด้วย shared schema/API contract; ทดสอบ mock กับ contract ที่ตกลงก่อนเชื่อมจริง.
7. ทดสอบ AC/T ที่เกี่ยวข้อง + accessibility/responsive; เก็บหลักฐานใน FE QA และ PR. ถ้าไม่ผ่านแก้และทดสอบใหม่.

### 11.2 Figma structure (เสนอปรับจากไฟล์เดิม ไม่ได้แก้ในรอบนี้)

| Page | เนื้อหา |
|---|---|
| 00 Overview & UX Architecture | links, scope, sitemap, critical flows, open decisions |
| 01 Design System | theme variables, typography, components, states; ใช้ของเดิมแล้วตรวจ contrast |
| 02 Public | UX-PUB-* / wireframes + hi-fi sections |
| 03 Authentication & Account | UX-AUT-* |
| 04 Scorekeeper / Team Manager | UX-SK-*, UX-TM-*; P1 scope gate |
| 05 Event Admin | UX-EA-* |
| 06 Super Admin | UX-SA-* |
| 07 Prototype & QA | critical flow, test frames, links to QA evidence |
| 99 Archive & Explorations | home 10 แบบเดิม, ตัวเลือกที่ยังไม่ได้อนุมัติ |

Frame naming: `UX-PUB-04 / Schedule / Mobile / Default`, `UX-PUB-04 / Schedule / Mobile / Empty`, `UX-EA-02 / Theme Studio / Desktop / Default`. ไม่ทำทุกหน้าซ้ำ 5 themes × 2 modes; ใช้ variables/instances แล้วเลือก test representative + ตรวจ contrast ทุก mode/custom colors. ผูก component states ที่ใช้จริง ไม่สร้างทุก variant ที่ไม่ถูกใช้. Design review ใช้ checklist เดียวกับ implementation.

### 11.3 ลำดับการทำงานที่เสนอ (dependency-based)

| Wave | งาน UX/Frontend | งานที่ต้องตกลงร่วมกับ Backend | ผลลัพธ์ |
|---|---|---|---|
| W0 | Scope, route/navigation, design foundations | ยืนยัน OPEN-01–08 ที่กระทบ MVP, CR-001, API namespace | screen inventory reviewed |
| W1 | Auth + event shell + theme studio + public shell | auth/membership/event/theme contract | tenant/theme foundation |
| W2 | Sports/divisions/teams/entries/venues/news | schema validation, uploads, permissions | จัดตั้งงานพร้อมข้อมูล |
| W3 | schedule, conflict, manual bracket + public filters | schedule/seed/bye contract | ตารางและสายที่ใช้งานได้ |
| W4 | score entry, verification, exception, unlock, placements | state/trigger/lock/cascade contract | วงจรแข่งครบ (ตาม scope ที่ยืนยัน) |
| W5 | public results/medals/news/share/about; regression | integration, seed, accessibility/performance | MVP demo + คู่มือ/หลักฐาน |

ทำ Public Schedule คู่ขนานกับ W3 ด้วย mock data ตาม contract; อย่ารอ Figma ทุกหน้าจอเสร็จ. งาน W4 มี dependency สูงและต้องตัดสินตั้งแต่ W0. Dashboard มีเฉพาะข้อมูลจำเป็น ไม่ทำ analytics P3.

### 11.4 Design-ready / Definition of Done (ข้อเสนอทีม)

- [ ] ระบุ Screen ID, FR, AC/T, role, event scope และ phase แล้ว
- [ ] เส้นทางหลัก/ทางเลือก/error/empty/loading/permission/lock ที่เกี่ยวข้องครบ
- [ ] Backend ยืนยัน field, action, validation, status และ error contract ที่ใช้
- [ ] Figma ใช้ reusable component และ semantic tokens; ตรวจ 360–430px, 768px, 1280px+ ตามหน้าที่เกี่ยวข้อง
- [ ] Touch target, contrast, keyboard/focus, screen reader และ copy ผ่าน design review
- [ ] Prototype critical flow ใช้งานได้; ไม่แสดงฟังก์ชันนอก phase เป็นของจริง
- [ ] Implementation เชื่อม API จริงและทดสอบ AC/T; ไม่มี mock ที่แอบแสดงเป็นข้อมูลจริง
- [ ] QA evidence + PR link ถูกเก็บ; ไม่ประกาศ Passed หากยังไม่ได้ทดสอบ

Test scenarios เริ่มต้น: Public filter และ cross-tenant (T19,T06); Theme Studio preview/contrast (T01,T09); Scorekeeper field task (T04,T20); Schedule overlap (T03a,T28); lock/unlock/cascade (T07); lifecycle (T11); news visibility (T14); share (T24). ทดสอบมือถือจริงและเก็บ task completion/time/error; รายละเอียด test execution อยู่ FE QA ไม่คัดลอก SRS. เป้าหมาย 95% success และ 2s/4G เป็น target ไม่ใช่ผลการทดสอบ.

### 11.5 Prototype & field validation plan [UX]

ทดสอบด้วย task ไม่ใช่ถามเพียงว่าหน้าสวยหรือไม่. เสนอรอบแรก 5–8 คนตามที่เข้าถึงได้ (นักกีฬา/ผู้ชม, เจ้าหน้าที่รายงานผล, ผู้จัดงาน); ผู้มีบทบาทที่ยังไม่เคยสัมภาษณ์ควรได้รับเชิญโดยตรง. จำนวนนี้เป็นการทดสอบเชิงคุณภาพ ไม่ใช่ตัวอย่างที่พิสูจน์ผลประชากร. ใช้ข้อมูลสมมติ ไม่ใช้บัญชีจริง/ข้อมูลนักศึกษาจริง. ผลการทดสอบเก็บใน FE QA หรือ GitHub issue เดียวต่อ task.

| UX test task | Screen / Flow | สถานการณ์และผลที่คาดหวัง | Trace |
|---|---|---|---|
| UX-T01 | PUB-04/05, UF-01 | หาคิวทีมและสนามจากลิงก์งาน, กรองแล้วแชร์แมตช์; ไม่ต้อง login | AC-FR-15/27, T19,T24 |
| UX-T02 | PUB-05/09 | เปรียบเทียบแมตช์จบแล้วแต่ยังไม่ official กับผล official และแมตช์เลื่อน; ผู้ใช้แยกสถานะได้ | BR-006/007, T04,T28 |
| UX-T03 | EA-02, UF-03 | เปลี่ยนสี/ชื่อ/คำเรียกทีม, ตรวจ preview และ save, ทดสอบ theme A/B ไม่รั่ว | AC-FR-02/03, T01,T09 |
| UX-T04 | EA-08, UF-04/06 | จัดตารางที่ชนสนามหรือทีม; ระบุคู่ที่ชนและแก้เวลาได้ | AC-FR-13/40, T03a,T28 |
| UX-T05 | SK-01/02, UF-05 | กรอกคะแนนตามกีฬาที่มอบหมาย ≤3 ขั้นตอน, จำลอง locked/409; ไม่บันทึกซ้ำ | AC-FR-17, NFR-01, T04,T20,T07 |
| UX-T06 | EA-10, UF-05/07 | ตรวจผลและปลดล็อกพร้อม impact/reason/ยืนยันสองชั้น; เข้าใจสิ่งที่จะกระทบ | AC-FR-21/39, T05a,T07 |
| UX-T07 | AUT-03, EA-12, SA-02 | สลับงานและถอนสิทธิ์ membership; ไม่สับสนกับ global account | AC-FR-33/35, T06 |
| UX-T08 | PUB-10/11, EA-11, UF-09 | อ่าน Bye/ทีมรอคู่แข่ง, อันดับสามร่วม และเหรียญรวม | AC-FR-21/23/38, T05a,T03a |

เก็บข้อมูลขั้นต่ำ: task ID, role, device/viewport, theme, success (ผ่านเอง/ต้องช่วย/ไม่ผ่าน), เวลา, จุดผิด, feedback, severity, Figma/issue link, retest. คำนวณ task success = จำนวนสำเร็จตามนิยามที่ทีมตกลง / จำนวนครั้งทดสอบ; แยกผล prototype จาก E2E จริง. NFR-01 target ≥95% และ ≤3 ขั้นตอนยังต้องพิสูจน์ตามแผน QA; ห้ามสรุปว่าผ่านจากผู้ทดสอบจำนวนน้อยเพียงอย่างเดียว.

### 11.6 Lightweight handoff gates (แยก Design-ready จาก Implemented)

| Gate | หลักฐานขั้นต่ำ | เกณฑ์ผ่าน |
|---|---|---|
| G0 Scope-ready | FR/AC/Phase/OPEN link และ screen ID | ไม่มี blocker ที่ทำให้เข้าใจ scope ผิด; ถ้ายังไม่ตกลง mark conditional |
| G1 Design-ready | Figma base screen + states + permission/action map + responsive rule | critical flow และ error/empty/lock ที่เกี่ยวข้องครบ; BE ตรวจความเป็นไปได้ของ data/actions |
| G2 Dev-ready | G1 + API/schema reference + design token/component link | mock/contract ตรงกัน, ระบุ unknown fields และ error handling; ไม่ต้องรอหน้าทั้งระบบ |
| G3 Implementation QA | PR/build + AC/T evidence + accessibility/responsive result | ทดสอบผ่านตาม phase และไม่มี defect blocker ที่ค้าง |

สถานะใน GitHub issue: `Planned → Design-ready → Dev-ready → Implemented → QA-passed`; เพิ่ม `Blocked` เมื่อมี OPEN decision. ไม่ใช้คำว่า Done สำหรับ Figma ที่ยังไม่ผ่าน implementation. Reviewer ใช้สองคนสลับทบทวนงานของกันและกันตามบทบาทที่กำหนด; UX Spec เป็น reference ไม่ทำ tracker สถานะซ้ำ. Severity ที่เสนอ: **Blocker** = ข้อมูลข้ามงาน/ผิดสิทธิ์/ผลผิด/บันทึกสูญหายหรือ flow หลักทำไม่ได้; **Major** = งานหลักติดขัด/อ่านไม่ได้/ไม่ผ่าน accessibility ที่กำหนด; **Minor** = visual/copy issue ที่ไม่ขัดการใช้งานหลัก. Blocker/Major ที่กระทบ AC/NFR ต้องแก้และ retest ก่อนรับงาน.

## 12. UX decision log & open items

| ID | ประเด็น | Working decision / สถานะ | ผู้ทบทวนที่เสนอ |
|---|---|---|---|
| UX-DEC-01 | ลดเอกสารซ้ำ | รวม inventory/spec/trace; ใช้ Figma เป็น visual source; Proposed | ทีม |
| UX-DEC-02 | Theme | 5 presets เป็น design reference; custom theme + auto-contrast เป็น requirement; Proposed | UX/Frontend |
| UX-DEC-03 | Navigation | public floating glass 4 tabs; admin sidebar/drawer; solid fallback; Proposed | UX/QA |
| UX-DEC-04 | UI routing | ใช้ E/A/K/TM/SA route proposal; ไม่แทน API contract; Proposed | FE/BE |
| UX-DEC-05 | Status | แยก match/result/lock; label ไทย; Proposed UI mapping จาก BR-006/007 | FE/BE |
| OPEN-01 | FR-06.2 | §1.3 วาง FR-06.1–06.3 ใน P2 แต่ FR-06.2 รายข้ออยู่ P1; ร่าง score entry online P1 เพื่อรองรับ FR-15.1; ต้องยืนยันก่อน lock | Business Owner/QA |
| OPEN-02 | FR-09.1 | Roadmap P1 vs รายข้อ P2; ไม่เปิด Favorite ใน P1 จนยืนยัน | Product Owner |
| OPEN-03 | FR-11.1 | Roadmap P1 vs รายข้อ P3; logging ที่เป็น dependency ต้องคงตามกฎ แต่หน้า Audit Viewer ยัง P3 จนยืนยัน | BE/Security |
| OPEN-04 | FR-02.2/02.3 | gallery read P1 แต่ gallery management P2; WebP 2MB vs 300KB; ใช้ NFR-02 working target (input 2MB/output 300KB) และแยก gallery state รอยืนยัน | BE/QA |
| OPEN-05 | CR-001 / Auth | SRS RC ยัง pending; FR-12.1 ระบุ access 15–30 นาที vs NFR-03/DEC-SEC-003 15 นาที; UX ไม่ hardcode timer; ยืนยัน stack/auth policy | Owners/Security |
| OPEN-06 | Result workflow | FR-15.1/08.1/15.2 P1 อ้าง notification/E-Cert/dispute P3; ยืนยัน official timing/30-min window, trigger, cascade impact และ side effects ที่ใช้จริงใน P1; ไม่ตัด audit/cascade ที่จำเป็น | Sports Director/BE/QA |
| OPEN-07 | Round Robin | FR-03.2 รองรับ format แต่ FR-08.2 auto standings P3; ยืนยันสิ่งที่ public/admin ทำได้ใน P1 โดยไม่สร้าง logic เพิ่ม | Sports Director |
| OPEN-08 | Lifecycle / Break-Glass | ยืนยัน transition pending/suspended และ access matrix, screen/API สำหรับ Break-Glass; ไม่ invent ปุ่มหรือสิทธิ์ | Security/BE |
| OPEN-09 | FR-04.3 (P2) | Signed JWT vs CSPRNG token ใน AC; UX E-ID รอ contract; ไม่ต้องทำใน P1 | Security/BE |
| OPEN-10 | FR-09.3 | **Resolved by source review**: DEC-BIZ-013 (APPROVED) + Excel FR!E30 ยืนยันหน้า About Developer; คงหน้า static. รอเพียงเนื้อหาชื่อ/บทบาท/หน้าที่จากทีม ไม่ใช่รออนุมัติ scope | Owners |
| OPEN-11 | PWA / NFR gates | NFR-01/04/05 มีทั้ง core และ dependencies P2; ยืนยัน gate การทดสอบแต่ละ phase ไม่ลด target เอง | QA/Owners |
| OPEN-12 | Schedule & result data | ยืนยัน hard/soft collision, เงื่อนไข override, public visibility ของ provisional/เวลาเดิม/updated_at, score schema และ action contract | Sports Director/BE |
| OPEN-13 | Platform directory / Team Manager | central public listing และ workspace ที่เสนออาจไม่ต้องมี route แยก; ยืนยัน API/scope และไม่เผยงาน/ทีม private | FE/BE |
| OPEN-14 | Source verification | **Resolved for FR ID/Phase**: เทียบ Excel FR!A4:C35 ทั้ง 32 รายการกับ SRS แล้ว; NFR/RBAC/Database ทบทวนเฉพาะส่วนเกี่ยวข้องกับ UX; ไม่ใช่ full cell audit | ทีม |
| OPEN-15 | MFA / login contract | NFR-03 และ DEC-SEC-004 ระบุ MFA optional แต่ AC-SEC-03 กล่าวถึงการปฏิเสธ Super Admin ที่ไม่ผ่าน MFA; กำหนด conditional MFA UI ภายใน AUT-01/03 และยืนยัน policy/การเปิดใช้งานก่อน implement | Security/QA |
| OPEN-16 | Source permission granularity | Excel RBAC!F5:F8 ให้ Super Admin จัดการกว้าง แต่ SRS §8.2 แจก permission เฉพาะ role และ DEC-SEC-002 จำกัดการแก้ผล; ใช้ least privilege ใน design, ยืนยัน action contract สำหรับ R5 และ multi-membership | Security/BE |

### 12.1 Decision queue — จัดลำดับเพื่อไม่ให้รอทั้งระบบ

| ช่วงที่ต้องตัดสิน | Open item | สิ่งที่ทีมต้องตกลง |
|---|---|---|
| W0/W1 ก่อน Auth/Tenant/Theme | OPEN-05,08,13,15,16 | CR-001, lifecycle access, directory/API, membership/permission, MFA |
| W0 ก่อนล็อก MVP / W2 | OPEN-01,02,03,04,11 | score entry phase, fan mode, audit UI vs log, gallery, PWA gates |
| W2/W3 ก่อน competition UI | OPEN-07,12 | Round Robin scope, conflict policy, public score/time schema |
| W4 ก่อนรับรองผล/ปลดล็อก | OPEN-06 | official timing, verified trigger, cascade และ dependency ของ P3 |
| ก่อน Phase 2 | OPEN-09 | E-ID token contract |

OPEN-10/14 มีผลตรวจแหล่งอ้างอิงแล้ว แต่ยังต้องทบทวนรายงานทั้งหมดโดยทีม. ไม่ถือว่าการเรียงลำดับหรือข้อเสนอ UX เป็นการอนุมัติ CR. ระหว่างรอสามารถทำ Design Foundation, public layout และ reusable components ที่ไม่ผูกกับข้อขัดแย้งได้.

## 13. Approval & next action

| รายการ | สถานะ |
|---|---|
| ตรวจ screen inventory และ phase กับ SRS/Excel | FR ID/Phase cross-check done; screen scope pending team review |
| ยืนยัน OPEN ที่เป็น blocker Phase 1 | Pending |
| อนุมัติ IA / Navigation / critical flows | Pending |
| ตรวจ API contract สำหรับ W1–W4 | Pending |
| อนุมัติ design system / UI | Pending |
| ทดสอบกับผู้ใช้งานจริง | Not run |

เริ่มจาก **W0: Review scope, roles, IA, screen inventory และ OPEN items** แล้วจึงสร้าง wireframe/ปรับ Figma. เอกสารนี้ยังไม่ใช่ Design System ฉบับสมบูรณ์หรือ Frontend architecture final; ไม่ได้สร้างหน้าจอใหม่ ไม่ได้แก้ SRS/Excel/Figma และไม่อ้างว่ามีการทดสอบแล้ว. เมื่อทีมยืนยันให้เพิ่ม revision และลิงก์ PR/CR แทนการแก้ baseline โดยไม่มีประวัติ.
