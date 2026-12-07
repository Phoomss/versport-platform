# 02 — Overall Description

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 2: Overall Description · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 2.1 Product Perspective (มุมมองผลิตภัณฑ์และสถาปัตยกรรม)

ระบบเป็นเว็บแอปพลิเคชันแบบ **Path-Based Multi-Tenant Platform (`/e/:slug`)** ที่ทำงานบนสถาปัตยกรรม 4 ชั้น (Frontend Mobile-First PWA, Backend REST + Real-Time Engine, PostgreSQL 16 + Redis 7+ และ Object Storage R2/S3 + Docker) โดยแยกข้อมูลของแต่ละงานแข่งขันด้วย `event_id` และป้องกันการเข้าถึงข้ามสถาบันด้วย Server Middleware 4 ชั้น (เสนอเสริม Layer 4.5 Object Tenant Guard ใน `DEC-SEC-006`)

```text
[Spectators / Fans (Mobile PWA)] ──┐
[Scorekeepers (Offline-First PWA)]─┼──► HTTPS ──► [Frontend: Next.js PWA]
[Team Managers / Event Admins] ────┤                     │
[OBS Live Broadcast Crew] ─────────┘                     ▼
                                       [Backend API + Real-Time Engine (DEC-TECH-001/002)]
                                        ├── 4.5-Layer Security & Tenant Middleware
                                        ├── PostgreSQL 16 (20 Orig + 5 Proposed Tables | DEC-DB-001)
                                        ├── Redis 7+ (Cache, Pub/Sub, Token Version)
                                        └── External: R2/S3, LINE Messaging API, Web Push
```

## 2.2 Product Functions (กลุ่มฟังก์ชันหลักของระบบ)

ระบบประกอบด้วย **12 โมดูลต้นฉบับ** (32 `FR-01.1..12.2`) และ **4 โมดูลเสนอเพิ่ม** (11 `FR-13.1..16.1`) เพื่อปิดช่องว่างและ Orphan Permissions:
1. **Multi-Tenant & Theme Studio (`FR-01.1..01.3`):** สร้าง/โคลนงาน, ตั้งค่าแบรนด์/ธีม/คำเรียกทีม, Auto-Contrast
2. **CMS ข่าวสารและสื่อ (`FR-02.1..02.3`):** ข่าว Rich-Text/Scheduled, Live Ticker, แกลเลอรี, อ่านสาธารณะ
3. **CMS กีฬาและกติกา (`FR-03.1..03.2`):** ชนิดกีฬา, ระเบียบการ PDF, รุ่นกีฬา, Format & Third-Place Rule
4. **ทีม นักกีฬา และ Digital E-ID (`FR-04.1..04.3`, `FR-14.1..14.2`):** จัดการทีม/Entry/Seed, ลงทะเบียนนักกีฬาพร้อมโควตา/อนุมัติ, ออกบัตร E-ID QR
5. **สนาม แผนที่ และตารางแข่ง (`FR-05.1..05.4`):** แผนที่สนาม/Venue QR, ตารางแข่ง 5 สถานะ + ตรวจชนเวลา, Auto-Scheduler, ค้นหาสาธารณะ
6. **เช็กอินสนามและ Scorekeeper PWA (`FR-06.1..06.3`, `FR-15.1..15.2`):** สแกน QR Check-in, กรอกผลหลายประเภท, Offline Queue, Approval Workflow และ Competition Exceptions
7. **Real-Time Live & OBS Overlay (`FR-07.1..07.2`):** Live Scoreboard ไม่ต้อง Refresh และ OBS Transparent Browser Source
8. **Bracket อันดับ เหรียญ และ E-Cert (`FR-08.1..08.4`, `FR-15.4`):** สายแข่ง Auto-Advance/Lock/Unlock, Round Robin Standings, อันดับ 3 ร่วม + เหรียญรวม, Verified E-Certificate + Revocation
9. **Fan Mode, Social Card และ Share (`FR-09.1..09.3`):** Zero-Login Fan Mode (`localStorage`), PR Social Card PNG, ลิงก์/QR แชร์
10. **Multi-Channel Notifications (`FR-10.1`):** Web Push และ LINE Messaging API *(ตัด LINE Notify ออกตาม `SRC-07`)*
11. **Audit Log & Dispute Workflow (`FR-11.1..11.2`, `FR-15.3`):** Append-Only Audit Log, คำร้องทักท้วงผลและการพิจารณาตัดสิน
12. **Auth, RBAC, Account Admin & Reports (`FR-12.1..12.2`, `FR-13.1..13.4`, `FR-16.1`):** JWT/Refresh Revoke, Account/Membership/Password, Scorekeeper Assignment, Event Lifecycle, Official Export PDF/Excel, Platform Reports

## 2.3 User Classes and Characteristics (กลุ่มผู้ใช้งาน)

| Role ID (Proposed) | User Class (Original `RBAC!B2:F2`) | ลักษณะการใช้งานและอุปกรณ์หลัก | ระดับสิทธิ์ |
|---|---|---|---|
| `ROLE-01` | Public / Fan (ผู้ชมทั่วไป) | ไม่ต้องล็อกอิน (Zero-Login), ใช้งานผ่านมือถือ (360–430px) กลางแจ้ง/สนามกีฬา | อ่านข้อมูลงานสาธารณะ + Fan Mode (`localStorage`) |
| `ROLE-02` | Scorekeeper (ผู้บันทึกคะแนน) | เจ้าหน้าที่สนาม, มือถือ/แท็บเล็ตกลางแจ้ง, เน็ตอาจหลุดบ่อย (ต้องใช้ Offline PWA) | สแกน Check-in + บันทึกผลเฉพาะกีฬาที่ได้รับมอบหมาย |
| `ROLE-03` | Team Manager (ผู้จัดการทีม) | อาจารย์/ตัวแทนคณะหรือสี, Desktop/Mobile | ส่ง/แก้นักกีฬาทีมตนก่อนปิดรับ, ยื่น Dispute, โหลด E-Cert ทีม |
| `ROLE-04` | Event Admin (แอดมินสถาบัน) | ผู้ดูแลงานแข่งขันของสถาบัน, Desktop เป็นหลัก | ควบคุมระดับ Tenant (`event_id` ตน) — ขอบเขตบัญชีกลางรอ `DEC-SEC-001` |
| `ROLE-05` | Super Admin (แอดมินกลาง) | ผู้ดูแลแพลตฟอร์มส่วนกลาง, Desktop + MFA (`DEC-SEC-004`) | ควบคุมระดับแพลตฟอร์ม — สิทธิ์เขียนผลแข่งรอ `DEC-SEC-002` |
| *Undefined* | `OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` | อ้างถึงใน `Overview!E34:E35` และ `FR-09.2` แต่ไม่อยู่ใน RBAC 5 บทบาท | **`PENDING BUSINESS DECISION` (`DEC-BIZ-012`)** |

## 2.4 Operating Environment (สภาพแวดล้อมการทำงาน)

- **Client Environment:** Mobile-First PWA (`360px–430px` confirmed จาก `NFR-01`) บน iOS Safari และ Android Chrome + Desktop Browser สำหรับ Admin + OBS Studio Browser Source *(Version Matrix ขั้นต่ำรอ `DEC-BIZ-018`)*
- **Server & Runtime:** Frontend `Next.js 14+ / React 18+ / TypeScript`; Backend `Node.js (NestJS/Express) หรือ Go` *(ยังไม่เลือก 1 Stack — `DEC-TECH-001`)*
- **Data & Cache Layer:** `PostgreSQL 16` + `Redis 7+` (`CONFIRMED` จาก `Overview!C28`)
- **Storage & Deployment:** Cloudflare R2 / AWS S3 + Docker Compose + `.env` (ติดตั้งเครื่องเปล่า `<= 15 นาที` ตาม `NFR-07`; Baseline Hardware/Network Spec = `TBD` ตาม `NFRA-09`)

## 2.5 Design and Implementation Constraints (ข้อจำกัดด้านการออกแบบ)

1. **Strict Multi-Tenant Isolation (`RULE-01`, `NFR-03`):** ห้ามรับ `event_id` ตรงจาก Request Body; แนวทาง DB-level Isolation สำหรับ 7 ตารางลูกรอ `DEC-DB-001`
2. **Real-Time Derived Aggregates (`RULE-02` — `CONFIRMED`):** ห้ามเก็บยอดเหรียญ/คะแนนสะสมซ้ำซ้อนในตาราง `teams`
3. **Offline-First & Idempotency (`RULE-04`, `NFR-04`):** รองรับการทำงานเมื่ออินเทอร์เน็ตสนามหลุดด้วย IndexedDB Queue (นโยบาย Conflict & Optimistic Lock รอ `DEC-TECH-003`)
4. **PDPA Legal Compliance (`NFR-10`, `DEC-BIZ-014`):** การเก็บและแสดงผลชื่อ รูปถ่าย และรหัสนักศึกษาต้องสอดคล้องกฎหมาย PDPA
5. **External Service Deprecation (`SRC-07`, `DEC-TECH-004`):** ห้ามใช้ LINE Notify (ยุติให้บริการแล้ว — ข้อคิดเห็นผู้ตรวจต้องยืนยัน); ใช้ LINE Messaging API ภายใต้ข้อจำกัดโควตา OA และข้อจำกัด iOS Safari Web Push (ต้องติดตั้ง PWA ก่อน)
6. **Immutable Baseline Constraint:** การพัฒนาต้องรักษา Original IDs และไม่เปลี่ยนแปลงข้อกำหนดที่ยัง `PENDING DECISION` โดยพลการ

## 2.6 Assumptions and Dependencies (สมมติฐานและความพึ่งพา)

- **Assumptions (สมมติฐานที่ยังรอการยืนยัน — `TBC`):**
  1. อุปกรณ์ Scorekeeper หน้าสนามมีกล้องและเบราว์เซอร์ที่รองรับ IndexedDB / Service Worker / Web Camera API (`DEC-BIZ-018`)
  2. เขตเวลาเริ่มต้นของงานคือ `Asia/Bangkok (UTC+7)` และวันที่เกียรติบัตรใช้ พ.ศ. (`DEC-BIZ-018`)
  3. ทีมสถาบันมีอีเมลใช้งานจริงสำหรับรับ Activation/Reset Link หากเลือก `DEC-SEC-001` Option A (`TBC`)
- **Key Dependencies:**
  1. **4 Critical Decisions (`06_Critical_Decision_Review/`):** `DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007`, `DEC-BIZ-009` — Hard Blocker ก่อน SRS Baseline
  2. **32 Non-Critical Decisions (`03_Decision_Register/`):** กติกาเฉพาะกีฬา, SLA/Backup/Capacity, PDPA, Phase Re-Alignment, Tech Stack, Security Controls
  3. **External Source Documents (`DEC-BIZ-019` — `NEEDS EVIDENCE`):** เอกสารต้นทาง `A-F*`/`B-F*`/`A-D*`/`C06`
