# Versport — ข้อกำหนดความต้องการซอฟต์แวร์ v1.2.0-RC

**ฉบับทบทวน 30 ธันวาคม 2569 · รอรับรอง** อ้างอิงโค้ด a562d24 และ [ฉบับก่อนหน้า](../SRS_BASELINE_v1.1.0/Versport_SRS_Final_v1.1.0_TH.md)

สืบทอดข้อกำหนดจาก v1.1.0-RC และรวม [CR-002](00_Change_Control/CR-002_Academic_Competitions.md) ในบท 3, 9 และ 10 คงสถานะรอลงนามของ CR-001 และ CR-002 ไว้ การอนุมัติและผลตรวจที่อ้างถึงเอกสารต้นทางไม่ครอบคลุมข้อเสนอใหม่

**ก่อนตรวจรับ** ให้ตรวจระยะทักท้วงตามบท 7.3 และ T39 รวมถึงสิทธิ์งานส่วนตัว การซิงก์คะแนนและการเพิกถอนโทเค็นตาม T36–T38 เอกสารฉบับนี้ไม่ได้รายงานผลการรันทดสอบ

## สารบัญรายบท

- [บทที่ 1 — บทนำ](01_SRS/01_Introduction.md)
- [บทที่ 2 — ภาพรวมระบบและสถาปัตยกรรม](01_SRS/02_Overall_Description.md)
- [บทที่ 3 — ข้อกำหนดเชิงหน้าที่ 52 ข้อ](01_SRS/03_Functional_Requirements.md)
- [บทที่ 4 — ข้อกำหนดเชิงคุณภาพ 14 ข้อ](01_SRS/04_Non_Functional_Requirements.md)
- [บทที่ 5 — ส่วนเชื่อมต่อและข้อผิดพลาด](01_SRS/05_External_Interface_Requirements.md)
- [บทที่ 6 — ข้อกำหนดข้อมูลและฐานข้อมูล 25 ตาราง](01_SRS/06_Data_Requirements.md)
- [บทที่ 7 — กฎธุรกิจและการรับรองผล](01_SRS/07_Business_Rules.md)
- [บทที่ 8 — สิทธิ์และความปลอดภัย](01_SRS/08_RBAC_and_Security.md)
- [บทที่ 9 — เกณฑ์ตรวจรับ 106 ข้อและกรณีทดสอบ T01–T39](01_SRS/09_Acceptance_Criteria.md)
- [บทที่ 10 — ตารางตรวจสอบย้อนกลับ](01_SRS/10_Traceability_Matrix.md)

## ภาคผนวก

- [ภาคผนวก ก — อภิธานศัพท์ (เวอร์ชัน 1.1.0)](02_Appendices/A_Glossary.md)
- [ภาคผนวก ข — คำย่อและสัญลักษณ์ (เวอร์ชัน 1.1.0)](02_Appendices/B_Abbreviations.md)
- [ภาคผนวก ค — เอกสารอ้างอิงทั้งหมด (เวอร์ชัน 1.1.0)](02_Appendices/C_Reference_Documents.md)
- [ภาคผนวก ง — บันทึกสรุปการตัดสินใจทั้ง 36 ข้อ (เวอร์ชัน 1.1.0 · อัปเดตตาม CR-001)](02_Appendices/D_Decision_Register_Snapshot.md)
- [ภาคผนวก จ — เส้นทาง HTTP ของโมดูลธุรกิจ](02_Appendices/E_API.md)
- [ภาคผนวก ฉ — พจนานุกรมข้อมูล](02_Appendices/F_Data_Dictionary.md)


## บทที่ 1 — บทนำ

### 1.1 วัตถุประสงค์ของเอกสาร
เอกสารข้อกำหนดความต้องการซอฟต์แวร์ (Software Requirements Specification: SRS) ฉบับภาษาไทย **`v1.2.0-RC`** นี้จัดทำขึ้นเพื่อเป็นข้อกำหนดกลางและ **ฐานเทคโนโลยี (Technology Baseline)** ของโครงการ **Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง** โดยสืบทอดข้อกำหนดทั้งหมดที่ผ่านการอนุมัติใน Baseline `v1.0.0` และปรับปรุงภายใต้คำขอเปลี่ยนแปลง **`CR-001`** เพื่อล็อกสถาปัตยกรรมหลักแบบ **`NestJS` Modular Monolith + Standalone Worker** คู่กับ **`Next.js 14+` PWA** ในโครงสร้าง **`pnpm` + `Turborepo` Monorepo** พร้อมชุดไลบรารีมาตรฐานครบทุกชั้น และเรียบเรียงเอกสารทั้งชุดเป็นภาษาไทยอย่างสมบูรณ์

### 1.2 ขอบเขตและบริบทการใช้งานจริง
ระบบเป็นแพลตฟอร์มจัดการแข่งขันกีฬาแบบ **Multi-Tenant** ที่แยกข้อมูลแต่ละงานแข่งขันด้วยเส้นทาง URL (`/e/:slug`) และคีย์ `event_id` พัฒนาในรูปแบบ **Mobile-First PWA** รองรับทั้งการติดตั้งแบบพอร์ทัลส่วนกลาง (Centralized Portal) และการติดตั้งแยกเฉพาะสถาบัน (Self-Host) ผ่าน Docker Compose ภายใน `<= 15 นาที` (`NFR-07`) ครอบคลุม 4 บริบทหลัก:
1. **กีฬาภายในสถาบัน:** เช่น มรน. เฟื่องฟ้าเกมส์ (5 คณะ) รองรับนักศึกษา นักกีฬา คณะ/สี การแข่งขันแบบแพ้คัดออก (Knockout), พบกันหมด (Round Robin) และตารางสรุปเหรียญรางวัล
2. **กีฬาสีโรงเรียนหรือหน่วยงาน:** รองรับ 4–6 สี (สูงสุด `32` ทีมต่อรุ่นตาม `DEC-BIZ-016`) พร้อมบัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์ (Digital E-ID) และตารางคะแนนสด (Live Scoreboard)
3. **กีฬาสัมพันธ์ระหว่างสถาบัน:** เช่น พ.จ.น.ก. สัมพันธ์ (4 มหาวิทยาลัยราชภัฏ) รองรับหลายชนิดกีฬา (กีฬาทีมในระยะที่ 1 และกีฬาบุคคล/`ranking` ในระยะที่ 2 ตาม `DEC-BIZ-001`), อันดับ 3 ร่วม (`shared`), เกียรติบัตรออนไลน์ตรวจสอบได้ (Verified E-Certificate) และหน้าซ้อนทับถ่ายทอดสด (OBS Live Overlay)
4. **การขยายรองรับหลายสถาบัน (Multi-Tenant Expansion):** แอดมินกลางสร้างและอนุมัติงานกีฬาใหม่ได้ทันที พร้อมระบบปรับแต่งสีธีมและคำนวณค่าความต่างสีอัตโนมัติ (Auto-Contrast มาตรฐาน `WCAG 2.1 Level AA`, `>= 4.5:1`)

### 1.3 ขอบเขตในระบบและระยะการส่งมอบที่อนุมัติ (`DEC-BIZ-015`)
- **ระยะที่ 1 — โครงสร้างหลัก (`Must Have`):** ระบบหลายสถาบันและปรับแต่งธีม (`FR-01.1`–`01.3`, `FR-13.4`), ระบบจัดการข่าวสาร กีฬา และรุ่นการแข่งขัน (`FR-02.1`, `02.3`, `03.1`, `03.2`), การจัดการทีมและสร้างสายแข่งแบบกำหนดเอง (`FR-04.1`, `FR-14.2`), สนามและตารางแข่ง 5 สถานะพร้อม `duration_minutes` (`FR-05.1`, `05.2`, `05.4`), การเลื่อนสายอัตโนมัติและตารางเหรียญ (`FR-08.1`, `08.3`, `15.1`, `15.2`), โหมดแฟนกีฬาและการแชร์ (`FR-09.1`, `09.3`), ระบบยืนยันตัวตน RBAC 4.5 ชั้นและการจัดการบัญชี (`FR-12.1`, `13.1`–`13.3`) และบันทึกประวัติการแก้ไข (`FR-11.1`)
- **ระยะที่ 2 — ระบบสนามสดและ PWA (`Should Have`):** แถบข่าววิ่งและคลังภาพ (`FR-02.2`), กีฬาบุคคลและการส่งหลายรายการต่อทีม (`DEC-BIZ-001`), การลงทะเบียน/อนุมัตินักกีฬาและบัตร Digital E-ID (`FR-04.2`, `04.3`, `14.1`), การสแกน QR เช็กอิน การบันทึกคะแนนผ่าน PWA และคิวออฟไลน์ (`FR-06.1`–`06.3`), ตารางคะแนนสดผ่าน NestJS WebSocket + Redis Pub/Sub และ OBS Overlay (`FR-07.1`, `07.2`)
- **ระยะที่ 3 — ระบบอัตโนมัติ ประชาสัมพันธ์ ข้อพิพาท และเกียรติบัตร (`Could Have`):** จัดตารางอัตโนมัติ (`FR-05.3`), ตารางคะแนนพบกันหมดอัตโนมัติ (`FR-08.2`), เกียรติบัตรออนไลน์และการเพิกถอน (`FR-08.4`, `15.4`), การ์ดสรุปผลโซเชียล (`FR-09.2`), แจ้งเตือนผ่าน Outbox (Web Push VAPID และ LINE Messaging API — `FR-10.1`), ระบบยื่นและพิจารณาข้อพิพาทภายใน 30 นาที (`FR-11.2`, `15.3`), ส่งออกรายงาน PDF/XLSX (`FR-12.2`) และรายงานรวมระดับแพลตฟอร์ม (`FR-16.1`)

### 1.4 สิ่งที่อยู่นอกขอบเขตและข้อยกเว้นที่อนุมัติ
1. **บริการ LINE Notify:** ตัดออกจากระบบอย่างเป็นทางการเนื่องจากยุติให้บริการแล้ว (ใช้ LINE Messaging API และ Web Push VAPID แทนตาม `DEC-TECH-004`)
2. **ระบบที่ไม่รวมในโครงการ:** ระบบชำระเงิน/ค่าสมัคร, ระบบขายตั๋ว/จองที่นั่ง, เซิร์ฟเวอร์ถ่ายทอดสดวิดีโอในตัว, แอปพลิเคชัน Native แยกแพลตฟอร์ม และอุปกรณ์จับเวลาฮาร์ดแวร์ IoT
3. **ข้อยกเว้นเอกสารต้นทางย่อย 23 รหัส (`DEC-BIZ-019` — `VERSPORT-WAIVER-2026-12-07`):** ยกเว้นการแนบไฟล์ต้นทางย่อยภายนอก 23 รหัส และให้ใช้ชุด `Final Core Spec` ร่วมกับเอกสาร Baseline ฉบับนี้เป็นแหล่งอ้างอิงหลัก พร้อมแยกรหัส `B-F09` ที่ซ้ำกันเป็น `FR-07.1` และ `FR-10.1` ชัดเจน

### 1.5 ผู้มีส่วนได้ส่วนเสียและทีมพัฒนา (`VERSPORT-CHARTER-2026-01`)
- **ทีมพัฒนาและผู้จัดทำเอกสาร:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Full-Stack Developer), นายสมหมาย สุภาวงศ์ (Full-Stack Developer)
- **บทบาทผู้มีอำนาจตามธรรมนูญโครงการ (`VERSPORT-CHARTER-2026-01`):**
  - นายนรงศ์ศักดิ์ ภูมิประเสริฐ: ผู้รับผิดชอบโครงการร่วม (Co-Project Owner), สถาปนิกระบบ/ฐานข้อมูล/ความปลอดภัย
  - นายสมหมาย สุภาวงศ์: ผู้รับผิดชอบโครงการร่วม (Co-Project Owner), เจ้าของระบบธุรกิจ, ผู้อำนวยการฝ่ายจัดการแข่งขัน, หัวหน้าทีมทดสอบ (QA Lead)
- **กลุ่มผู้ใช้งานระบบ:** `ROLE-01` ผู้ชมทั่วไป (รวมฝ่ายประชาสัมพันธ์และผู้บริหารใช้งานหน้าสาธารณะและ Social Card ตาม `DEC-BIZ-012`), `ROLE-02` ผู้บันทึกคะแนน, `ROLE-03` ผู้จัดการทีม, `ROLE-04` แอดมินสถาบัน, `ROLE-05` แอดมินกลาง และทีมถ่ายทอดสด OBS (ใช้โทเค็นอ่านอย่างเดียว `obs_overlay_token`)

### 1.6 มาตรฐานรหัสข้อกำหนด
รักษารหัสข้อกำหนดต้นฉบับครบ 100% (`FR-01.1`–`12.2`, `NFR-01`–`07`, `RULE-01`–`04`, `T01`–`T10`, ชื่อ 20 ตารางเดิม) ร่วมกับรหัสเพิ่มเติมที่อนุมัติ (`FR-13.1`–`16.1`, `NFR-08`–`14`, `ROLE-01`–`05`, 23 `PERM-*`, `BR-001`–`008`, 48 `SRS-*`, 97 `AC-*`, `T11`–`T30` และ 5 ตารางใหม่) รวม **117 ข้อกำหนดเดิม** เมื่อเพิ่ม 9 ข้อในบท 3.17–3.18 จะมี 126 ข้อกำหนด

### 1.7 ขอบเขตฉบับทบทวน 30 ธันวาคม 2569

งานเดียวจัดได้ทั้งกีฬาและทักษะวิชาการ ผู้ดูแลกำหนดหมวด รูปแบบสมัคร และกฎจัดอันดับแยกต่อรายการ ทีมเดิมส่งผู้เข้าแข่งขันได้ทั้งสองหมวด ผู้ชมติดตามผลตามสิทธิ์เผยแพร่ของงาน ส่วนเจ้าหน้าที่ใช้บัญชีตามบทบาทเมื่อทำงานในงานส่วนตัว

ฉบับนี้สืบทอดข้อกำหนดหลัก 43 ข้อ เพิ่ม 4 ข้อตาม CR-002 และแยกพฤติกรรมที่ต้องตรวจรับเพิ่มอีก 5 ข้อ รวม 52 ข้อ รายละเอียดใหม่ในบท 3.17–3.18 ยังรอรับรอง การให้คะแนนวิชาการใช้คะแนนรวมหรือเวลาที่ผู้ดูแลงานบันทึก ไม่รวมการให้คะแนนแยกรายกรรมการ รูบริกตัดสินเสมอเฉพาะงาน หรือหน้ากรอกผลจัดอันดับแยกสำหรับผู้บันทึกคะแนน

## บทที่ 2 — ภาพรวมระบบและสถาปัตยกรรม

### 2.1 มุมมองผลิตภัณฑ์และสถาปัตยกรรมหลัก (`CR-001`)
ระบบ Versport ใช้สถาปัตยกรรมแบบ **Modular Monolith + Standalone Background Worker** ภายใต้โครงสร้าง **`pnpm` + `Turborepo` Monorepo** แยกโปรเจกต์อย่างเป็นระบบออกเป็น 4 ส่วน ได้แก่ **`apps/web`** (`Next.js 14+` App Router PWA), **`apps/api`** (**`NestJS` Modular Monolith**), **`apps/worker`** (**`NestJS` Standalone Worker** บน `BullMQ`) และ **`packages/shared`** (แชร์ Zod Schemas, TypeScript Types, Error Codes และฟังก์ชันวันที่ พ.ศ.) เชื่อมต่อผ่าน Reverse Proxy (`Caddy` หรือ `Nginx`) ไปยังฐานข้อมูลส่วนกลาง **`PostgreSQL 16`** และ **`Redis 7+`** โดยบังคับแยกข้อมูลข้ามสถาบันแบบหลายชั้นด้วย `event_id NOT NULL` + Composite Tenant FK + PostgreSQL RLS ผ่าน **`TenantPrismaService`** (`DEC-DB-001 Option A`) ร่วมกับ NestJS Guards 4.5 ชั้น (`DEC-SEC-006`)

```mermaid
flowchart TD
    PUB["ผู้ชมทั่วไปและฝ่ายประชาสัมพันธ์ (Mobile PWA - ไม่ต้องล็อกอิน)"]
    SK["ผู้บันทึกคะแนนหน้าสนาม (Offline-First PWA: Serwist + Dexie.js)"]
    TM["ผู้จัดการทีม (หน้าเว็บจัดการทีม)"]
    EA["แอดมินสถาบัน (หน้าเว็บบริหารงานกีฬา)"]
    SA["แอดมินกลาง (หน้าเว็บควบคุมแพลตฟอร์ม)"]
    OBS["ทีมถ่ายทอดสด OBS (หน้าซ้อนทับโปร่งใสผ่านโทเค็นอ่านอย่างเดียว)"]

    RP["Reverse Proxy: Caddy (Auto-HTTPS/TLS + WebSocket) หรือ Nginx"]
    FE["apps/web: Next.js 14+ (App Router / Tailwind + shadcn/ui / TanStack Query / Zustand / PWA)"]
    SH["packages/shared: Zod Schemas + TS Types + Error Codes + dayjs (พ.ศ.)"]
    API["apps/api: NestJS Modular Monolith (Domain Modules + REST + Socket.IO Gateway)"]
    WRK["apps/worker: NestJS Standalone Worker (BullMQ Outbox / PDFKit-pdf-lib / sharp / exceljs / Cron)"]
    MW["NestJS Guards 4.5 ชั้น + TenantPrismaService (PostgreSQL RLS app.current_event_id)"]
    DB["ฐานข้อมูลหลัก: PostgreSQL 16 (25 ตาราง, UUID v7, Composite FK, WAL Archiving)"]
    RD["Redis 7+ ตัวเดียว 4 หน้าที่ (Cache / Socket.IO Pub-Sub / Rate Limit / BullMQ Queue)"]
    S3["Object Storage: Cloudflare R2 / AWS S3 (Dev: MinIO) ผ่าน @aws-sdk/client-s3"]
    OUT["แจ้งเตือนภายนอก: LINE Messaging API (@line/bot-sdk) และ Web Push (web-push VAPID)"]
    MAIL["ระบบส่งอีเมล: nodemailer / Resend (One-Time Token อายุไม่เกิน 24 ชั่วโมง)"]

    PUB -->|"HTTPS /e/:slug"| RP
    SK -->|"HTTPS บันทึกคะแนนและเช็กอิน QR"| RP
    TM -->|"HTTPS"| RP
    EA -->|"HTTPS"| RP
    SA -->|"HTTPS"| RP
    OBS -->|"HTTPS /obs/overlay/:token"| RP

    RP --> FE
    RP -->|"REST API + Socket.IO"| API
    FE -.->|"ใช้ร่วมกัน"| SH
    API -.->|"ใช้ร่วมกัน"| SH
    WRK -.->|"ใช้ร่วมกัน"| SH
    FE -->|"REST (TanStack Query Polling Fallback) + socket.io-client"| API
    API --> MW
    MW --> DB
    API --> RD
    API --> S3
    RD -->|"BullMQ Jobs"| WRK
    FE -->|"เก็บคะแนนเมื่อออฟไลน์"| LOCAL["คิวในอุปกรณ์"]
    LOCAL -->|"ซิงก์เมื่อเชื่อมต่อ ตรวจเวอร์ชันและคำขอซ้ำ"| API
    DB -->|"อ่าน notification_logs ที่รอส่ง"| POLL["Outbox Poller ใน apps/worker"]
    POLL -->|"เพิ่มงานแจ้งเตือน"| RD
    WRK --> DB
    WRK --> S3
    WRK --> OUT
    WRK --> MAIL
```

### 2.2 ฐานเทคโนโลยีและสภาพแวดล้อมการทำงานที่กำหนด (`CR-001`, `DEC-TECH-001..006`, `NFRA-09`)

#### 2.2.1 โครงสร้าง Monorepo และโค้ดที่ใช้ร่วมกัน
| ส่วนประกอบ | เทคโนโลยีมาตรฐานที่กำหนด | หน้าที่และขอบเขต |
|---|---|---|
| **Monorepo & Package Manager** | **`pnpm` + `Turborepo`** | บริหารจัดการ Workspace, Dependency Cache และ Pipeline Build/Test ให้ผ่านเกณฑ์ติดตั้ง `<= 15 นาที` (`NFR-07`) |
| **Shared Package (`packages/shared`)** | **TypeScript + `Zod` + `dayjs`** | แชร์ DTO/JSONB Schemas (`schema_version`), TypeScript Types, รหัส Error มาตรฐาน และฟังก์ชันแปลงวันที่ พ.ศ. ระหว่าง `apps/web`, `apps/api`, `apps/worker` |

#### 2.2.2 ฝั่งหน้าบ้าน (`apps/web` — `Next.js 14+` App Router / TypeScript / PWA)
| หน้าที่ | เทคโนโลยีและไลบรารีมาตรฐาน | เหตุผลและข้อกำหนดที่รองรับ |
|---|---|---|
| **Framework หลัก** | **`Next.js 14+` (App Router / React 18+ / TypeScript)** | รองรับ SSR/CSR, Mobile-First PWA (`360–430px`), Tablet (`768px`), Desktop (`1280px+`) และ OBS Overlay (`NFR-01`, `NFR-12`) |
| **UI & Styling** | **`Tailwind CSS` + `shadcn/ui`** | ปรับแต่ง Dynamic CSS Variables Theme Engine ได้ยืดหยุ่น และคุมมาตรฐาน `WCAG 2.1 Level AA` / Auto-Contrast `>= 4.5:1` (`FR-01.3`, `NFR-05`) |
| **Server State & Fallback** | **`TanStack Query`** | จัดการ REST Caching, Auto-Retry และ **REST Polling Fallback** อัตโนมัติเมื่อ WebSocket ขาดการเชื่อมต่อ (`DEC-TECH-002`) |
| **Client State** | **`Zustand`** | น้ำหนักเบา เหมาะสำหรับ State หน้ากรอกคะแนนสด, โหมดแฟนกีฬา และการติดตามสถานะคิวออฟไลน์ |
| **Form & Validation** | **`React Hook Form` + `Zod`** | ตรวจสอบข้อมูลฝั่ง Client โดยใช้ Schema ร่วมจาก `packages/shared` |
| **PWA & Offline Queue** | **`Serwist` + `Dexie.js`** | `Serwist` จัดการ Service Worker แทน `next-pwa` ที่หยุดพัฒนาแล้ว และ `Dexie.js` หุ้ม IndexedDB สำหรับคิวส่งคะแนนออฟไลน์แบบ FIFO (TTL `24 ชั่วโมง`, Retry `5` ครั้ง — `FR-06.3`, `DEC-TECH-003`) |
| **Real-Time Client** | **`socket.io-client`** | เชื่อมต่อ NestJS WebSocket Gateway พร้อม Auto-Reconnect และ Full State Resync (`<= 1 วินาที` — `FR-07.1`, `FR-07.2`) |
| **QR & Social Card** | **`html5-qrcode`, `qrcode`, `html-to-image` (หรือ `html2canvas`)** | สแกน E-ID Check-in หน้าสนาม (`FR-06.1`), สร้าง Venue/Verify QR (`FR-05.1`, `FR-15.4`) และเรนเดอร์ Social Card PNG (`FR-09.2`) |
| **วันที่ภาษาไทย (พ.ศ.)** | **`dayjs` (`buddhistEra` + `timezone`)** | แปลงวันเวลา ISO-8601 UTC จากฐานข้อมูลเป็นรูปแบบ พ.ศ. ภาษาไทย (`DEC-BIZ-018`, `NFR-14`) |

#### 2.2.3 ฝั่งหลังบ้าน (`apps/api` Modular Monolith + `apps/worker` Standalone Worker — `NestJS`)
| หน้าที่ | เทคโนโลยีและไลบรารีมาตรฐาน | เหตุผลและข้อกำหนดที่รองรับ |
|---|---|---|
| **Runtime & Framework** | **`NestJS` (Node.js 20 LTS / TypeScript)** *(ล็อกตัด `Express` ออกตาม `CR-001`)* | สถาปัตยกรรม Modular Monolith แบ่ง Domain Modules ชัดเจน พร้อม NestJS Guards 4.5 ชั้น (`DEC-TECH-001`, `DEC-SEC-006`) |
| **ORM & Database** | **`Prisma ORM` + `PostgreSQL 16` + `uuidv7`** | คีย์หลัก `UUID v7` ทุก 25 ตาราง, Composite Tenant FK, WAL Archiving (`RPO <= 15 นาที`) และ **`TenantPrismaService`** รัน `SET LOCAL app.current_event_id` ทุก Transaction (`DEC-DB-001`, `DEC-DB-002`) |
| **Validation & API Docs** | **`nestjs-zod`** *(หรือ `class-validator` + `Zod`)* + **`@nestjs/swagger`** | ตรวจ `schema_version` ในทุก JSONB (`DEC-TECH-005`) และสร้างเอกสาร OpenAPI 3.1 อัตโนมัติ (`NFR-13`) |
| **Auth & Security** | **`argon2`, `@nestjs/jwt`, `helmet`, `@nestjs/throttler` (Redis Store), `otplib`, `file-type`** | เข้ารหัสรหัสผ่าน `Argon2id`, Access `15 นาที` + Refresh Rotation `7 วัน` (`HttpOnly; Secure; SameSite=Lax`), Rate Limit `5 ครั้ง/15 นาที` + Lockout `15 นาที`, MFA (TOTP) สำหรับแอดมินกลาง และตรวจ Magic Bytes ไฟล์อัปโหลด (`NFR-03`, `DEC-SEC-003/004`) |
| **Real-Time Gateway** | **`@nestjs/websockets` + `@nestjs/platform-socket.io` + `@socket.io/redis-adapter` + `ioredis`** | รองรับ `100+` concurrent connections ต่อแมตช์ (`<= 1 วินาที`) และขยาย Horizontal Scaling ข้าม Instance ผ่าน Redis Pub/Sub (`NFR-02`, `NFR-06`, `DEC-TECH-002`) |
| **Queue & Background Jobs** | **`@nestjs/bullmq` (`BullMQ`) + `@nestjs/schedule`** | รันใน **`apps/worker`** โดยใช้ **`Redis 7+` ตัวเดิม** (ไม่เพิ่ม RabbitMQ/Kafka) สำหรับ Outbox Notification, สร้าง PDF/บีบอัดภาพ, PDPA Anonymize 365 วัน และล้าง `idempotency_keys` (`DEC-TECH-004`, `NFR-10`) |
| **Media & Document Engine** | **`sharp` (WebP `<= 300KB`), `PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit`, `exceljs`** | ประมวลผลภาพเร็วและใช้ RAM น้อย; **สร้าง E-Certificate PDF ภาษาไทย (ฝังฟอนต์ Sarabun/Prompt) โดยไม่ใช้ Puppeteer/Chromium** เพื่อคุม RAM ให้อยู่ใน `4 GB` (`NFR-02`, `NFR-07`, `FR-08.4`, `FR-12.2`) |
| **Notifications & Email** | **`@line/bot-sdk`, `web-push` (VAPID), `nodemailer` / `Resend`** | ส่งแจ้งเตือนผ่าน LINE Messaging API (ตัด LINE Notify), Web Push และอีเมล One-Time Activation/Reset Token อายุไม่เกิน 24 ชม. (`DEC-TECH-004`, `DEC-SEC-001`, `NFR-14`) |
| **Object Storage** | **`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`** | ใช้โค้ดชุดเดียวเชื่อม **Cloudflare R2 / AWS S3** (Production) และ **MinIO** (Development/Docker Compose) พร้อมตั้งค่า CORS Allowlist และ Signed URL สำหรับข้อมูล PII (`SRS-IF-SW-03`) |
| **Observability & Health** | **`nestjs-pino`, `@nestjs/terminus` (`/health`), `prom-client`, `@sentry/nestjs`** | Structured JSON Logs (เก็บ `90 วัน`, ห้ามรั่ว Secret/PII), Health Probe ตรวจ DB/Redis, Prometheus/Sentry Alert (`5xx > 2%` หรือ `p95 > 1s` ต่อเนื่อง `5 นาที` — `NFR-11`, `DEC-TECH-006`) |

#### 2.2.4 โครงสร้างพื้นฐาน การทดสอบ และ CI/CD
| หน้าที่ | เทคโนโลยีและเครื่องมือมาตรฐาน | เกณฑ์การตรวจสอบ |
|---|---|---|
| **Container & Reverse Proxy** | **`Docker Compose` + `Caddy`** *(Auto-HTTPS/TLS + HTTP/2 + WS)* หรือ **`Nginx`** | ชุด Service มาตรฐาน: `caddy`, `web`, `api`, `worker`, `postgres:16`, `redis:7` (+ `minio` ใน dev/staging) ติดตั้งเครื่องเปล่า (`2 vCPU / 4 GB RAM / >= 50 Mbps`) รวม Build + Migrate + Seed + Smoke Test เสร็จใน **`<= 15 นาที`** ทั้ง 2 รอบ (`NFR-07`, `T08`) |
| **Cluster Deployment (ทางเลือกเสริม)** | **`Kubernetes` (`Kustomize` — `infra/k8s/`)** | รองรับการขยายแนวนอน (`HPA`, `PDB`, `Ingress` พร้อม Sticky Cookie สำหรับ Socket.IO, `NetworkPolicy`) แยก Secret ระหว่าง `versport_app` (`NOBYPASSRLS`) กับ `db-migrate` Job (`versport_owner` — `DEC-DB-001`) และคง `versport-worker` ที่ `1` replica โดยไม่แทนที่เกณฑ์ติดตั้ง `Docker Compose` (`NFR-06`, `NFR-07`) |
| **Operations & Monitoring** | **`infra/ops/` (`ServiceMonitor`, `PrometheusRule`, Scripts, Runbooks)** | ชุดสคริปต์ตรวจ Manifest (`k8s-validate.sh`), Build/Deploy (`build-images.sh`, `k8s-deploy.sh`), สำรองข้อมูล (`db-backup.sh`), กฎแจ้งเตือน Prometheus (`/metrics` ผ่าน `METRICS_TOKEN`) และคู่มือ Release/Incident (`NFR-08`, `NFR-09`, `NFR-11`) |
| **Unit & Integration Test** | **`Jest` + `@nestjs/testing` + `Supertest`** | Coverage **`>= 70%`** บน Core Logic (Bracket, RBAC, Tenant Isolation, Cascade — `NFR-13`, `T06`) |
| **E2E, PWA & Accessibility** | **`Playwright` + `@axe-core/playwright`** | ทดสอบ Flow หลัก, Offline Queue, และตรวจสอบ `WCAG 2.1 Level AA` อัตโนมัติ (`NFR-05`, `T04`, `T09`, `T10`) |
| **Load & Stress Test** | **`k6`** | จำลอง `500` concurrent users, `100+` WebSocket/แมตช์, `p95 <= 500ms`, Error Rate `< 1%` (`NFR-02`, `NFR-06`, `T30`) |
| **CI/CD Pipeline** | **`GitHub Actions` (`.github/workflows/` + `infra/ops/ci/`)** | บังคับผ่าน ESLint + Prettier + `tsc --noEmit` + Unit/Integration Tests + Docker Build และมีเทมเพลต Release Workflow (`docker-release.workflow.example.yml`) สำหรับ Build/Push GHCR และตรวจ Kustomize (`NFR-13`) |

### 2.3 ข้อจำกัดด้านการออกแบบและสมมติฐานที่ยืนยันแล้ว
1. **การแยกข้อมูลข้ามสถาบันอย่างเด็ดขาด (`DEC-DB-001 Option A`, `DEC-SEC-006`):** ทุกคำขอภายใต้ `/e/:slug` ต้องตั้งค่า `app.current_event_id` ใน PostgreSQL Session ผ่าน **`TenantPrismaService`** หลังผ่าน NestJS Guard ชั้นที่ 2 และตรวจสอบ `resource.event_id === req.event.id` ในทุก Service/Repository
2. **การคำนวณตารางเหรียญและคะแนนสด (`RULE-02`):** คำนวณตารางเหรียญจาก `placements` (เรียงแบบ Olympic ทอง→เงิน→ทองแดง รองรับอันดับ 3 ร่วม) และคำนวณตารางคะแนนจาก `match_entries` ไม่เก็บยอดสะสมซ้ำซ้อนในตาราง `teams`
3. **การคุ้มครองบัญชีผู้ใช้ร่วมข้ามงาน (`DEC-SEC-001 Option A`):** บัญชีกลางใน `users` เข้าร่วมได้หลายงาน แต่แอดมินสถาบันจัดการได้เฉพาะ `event_memberships` ของงานตนเอง การตั้ง/รีเซ็ตรหัสผ่านใช้ One-Time Token อายุไม่เกิน `24 ชั่วโมง`
4. **การคุ้มครองข้อมูลส่วนบุคคลและภาษาไทย (`DEC-BIZ-014`, `DEC-BIZ-018`):** เก็บข้อมูลส่วนบุคคล `365 วัน` หลังปิดงานแล้วทำ Anonymize โดยไม่กระทบยอดเหรียญ บังคับเก็บ Consent ก่อนบันทึกนักกีฬา แสดงวันที่บนหน้าเว็บเป็น พ.ศ. (`dayjs`) และจัดเก็บในฐานข้อมูลเป็น ISO-8601 UTC

### 2.4 เหตุผลการเลือกสถาปัตยกรรม Modular Monolith + Worker และข้อกำหนดควบคุมเชิงวิศวกรรม (`CR-001`)
1. **เหตุผลที่ไม่แยกเป็น Microservices เต็มรูปแบบ:**
   - **ความผูกพันของข้อมูลและ ACID Transaction:** 25 ตารางใน `PostgreSQL 16` เชื่อมโยงด้วย Composite FK `(ref_id, event_id)` และ PostgreSQL RLS โดยกระบวนการยืนยันผล→เลื่อนสาย→คำนวณเหรียญ→เพิกถอนเกียรติบัตร→บันทึก Audit/Outbox ต้องสำเร็จหรือ Rollback พร้อมกันใน Transaction เดียว (`NFR-04`, `DEC-BIZ-009`)
   - **ข้อจำกัดทรัพยากรเครื่องเป้าหมาย (`NFR-07`):** สเปกมาตรฐาน `2 vCPU / 4 GB RAM` พร้อมเวลาติดตั้ง `<= 15 นาที` ไม่เหมาะกับการรัน Node.js Microservices หลาย Container + Message Broker แยก
   - **ความเหมาะสมกับขนาดโหลดและทีมพัฒนา (`NFR-06`):** โหลด `500` concurrent users / `20` แมตช์สด สามารถรองรับได้ด้วย `apps/api` เดียว และรองรับการขยายแนวนอน (Horizontal Scaling) ผ่าน `@socket.io/redis-adapter` ได้ทันทีเมื่อโหลดเติบโต
2. **ขอบเขต Domain Modules ภายใน `apps/api` (Modular Monolith Boundaries):**
   - แบ่งโมดูลชัดเจน ได้แก่ `auth`, `tenant-context`, `events`, `venues`, `sports-divisions`, `teams-athletes`, `entries`, `matches-scoring`, `realtime`, `disputes`, `placements-certificates`, `news-media` และ `audit` โดยห้ามเรียกข้าม Prisma Repository ของโมดูลอื่นโดยตรง (ต้องสื่อสารผ่าน Public Service Interface ของโมดูลเท่านั้น) เพื่อรองรับการแยก Service ในอนาคตหากมีความจำเป็น
3. **ข้อกำหนดควบคุมเชิงวิศวกรรมที่บังคับใช้ตั้งแต่ระยะที่ 1 (3 Architectural Guardrails):**
   - **ห้ามใช้ Puppeteer / Headless Chromium สำหรับสร้าง E-Certificate PDF:** ใช้ **`PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit`** ฝังฟอนต์ไทยบน Template เพื่อประหยัด RAM และลดขนาด Docker Image ให้ผ่านเกณฑ์ `NFR-07`
   - **ใช้ `Redis 7+` ตัวเดียวทำ 4 หน้าที่:** Cache เหรียญ/ตารางคะแนน + Socket.IO Pub/Sub + Rate Limiting (`@nestjs/throttler`) + `BullMQ` Queue โดยไม่เพิ่ม Message Broker อื่น
   - **บังคับใช้ `TenantPrismaService` ตั้งแต่ระยะที่ 1:** หุ้ม Interactive `$transaction` เพื่อยิง `SET LOCAL app.current_event_id` อัตโนมัติทุกคำขอระดับ Tenant ควบคู่ Guard ชั้นที่ 4.5 (`DEC-DB-001`, `DEC-SEC-006`)

### 2.5 เส้นทางข้อมูลที่ต้องแยกจากกัน

- เว็บผู้ชมใช้ข้อมูลที่เผยแพร่ ทีมโปรดอยู่ในเบราว์เซอร์ภายใต้ `versport:fan:<eventId>` การติดดาวไม่ใช่การสมัคร Web Push หรือ LINE
- พื้นที่เจ้าหน้าที่โหลดข้อมูลตามสมาชิกภาพและขอบเขตงาน เมื่อโหลดหน้าใหม่ต้องตรวจสิทธิ์ซ้ำโดยไม่พึ่งข้อมูลสาธารณะ
- เมื่อขาดการเชื่อมต่อ อุปกรณ์เก็บคำสั่งคะแนนพร้อมรหัสคำขอและเวอร์ชัน เมื่อเชื่อมต่ออีกครั้งให้ใช้ผลตอบกลับรายคำสั่งเพื่อปรับคิว คะแนนที่ยังไม่ซิงก์ไม่ใช่ผลที่ผู้ชมเห็น
- งานวิชาการใช้ sports, divisions, entries และ matches ร่วมกับกีฬา ไม่ต้องสร้างฐานข้อมูลแยก

## บทที่ 3 — ข้อกำหนดเชิงหน้าที่ 52 ข้อ

### 3.1 Multi-Tenant & Theme Studio

#### FR-01.1: การสร้างงานกีฬาและโคลนโครงสร้างกติกา

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-01.1` *(รหัสเดิมคงไว้ 100% · `CHG-001`)* |
| **ชื่อข้อกำหนด** | การสร้างงานกีฬาและโคลนโครงสร้างกติกา |
| **รายละเอียด** | **ต้นฉบับ (`FR!E4`):** Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้ · **ข้อกำหนดที่รับรอง:** แอดมินกลางอนุมัติสร้างงาน `/e/:slug` วงจรชีวิต `draft → active → archived` (`DEC-BIZ-010`) |
| **ผู้ใช้งานหลัก** | แอดมินกลาง (`ROLE-05`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Super Admin ผ่าน Layer 1 (`authenticateJWT` + `requireActiveUser`) และมี `is_super_admin=true` |
| **เหตุการณ์กระตุ้น** | Super Admin สั่งสร้างงานใหม่หรือโคลนโครงสร้างจากงานเดิม |
| **ขั้นตอนหลัก** | 1) กรอกข้อมูลงาน (`slug`, `institution_name`, `name`, `team_label`) หรือเลือกงานต้นแบบ 2) ระบบตรวจ `slug` ไม่ซ้ำ 3) สร้างระเบียน `events` (และคัดลอกโครงสร้างตาม Clone Scope ที่อนุมัติ) 4) แต่งตั้ง Event Admin เริ่มต้น |
| **ขั้นตอนทางเลือก** | โคลนโครงสร้างกติกา/กีฬา/รุ่น/สนามจากงานปีก่อนโดยไม่คัดลอกรายชื่อนักกีฬาและผลแข่ง |
| **การจัดการข้อยกเว้น** | `slug` ซ้ำหรือเป็นคำสงวน → คืน `409/422`; ผู้เรียกไม่ใช่ Super Admin → `403` |
| **ผลลัพธ์หลังดำเนินการ** | สร้างงานใหม่ `/e/:slug` สำเร็จพร้อม Audit Log และ Event Admin เริ่มต้น |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-03, NFR-06, PERM-EVT-01, BR-001, events, event_memberships, T11 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-010`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-01`:** Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-01.2: การปรับแต่งอัตลักษณ์ ธีม และคำเรียกทีมพร้อมตัวอย่างสด

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-01.2` *(รหัสเดิมคงไว้ 100% · `CHG-002`)* |
| **ชื่อข้อกำหนด** | การปรับแต่งอัตลักษณ์ ธีม และคำเรียกทีมพร้อมตัวอย่างสด |
| **รายละเอียด** | **ต้นฉบับ (`FR!E5`):** Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview · **ข้อกำหนดที่รับรอง:** ผู้จัดการทีมดูตัวอย่างธีมแบบอ่านอย่างเดียวได้ (`DEC-BIZ-013`); ภาพแสดงผลแปลงเป็น WebP `<= 300KB` (รับไฟล์ต้นฉบับ `<= 2MB` พร้อมตรวจ Magic Bytes) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 ใน `event_id` ของตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin แก้ไขข้อมูลงาน, อัปโหลดโลโก้/Banner/Favicon หรือปรับธีมสี/ฟอนต์/`team_label` |
| **ขั้นตอนหลัก** | 1) เลือกค่าธีมและอัปโหลดสื่อ 2) ระบบตรวจไฟล์อัปโหลดและแสดง Live Mobile Preview 3) กดบันทึก 4) อัปเดต `events` และ `theme_config` JSONB |
| **ขั้นตอนทางเลือก** | ดู Preview โหมดสว่าง/มืดก่อนบันทึก (Draft preview) |
| **การจัดการข้อยกเว้น** | ไฟล์เกินขนาด/ชนิดต้องห้าม (เช่น SVG ที่ไม่อนุญาต) → `422`; `color_hex` ผิดรูปแบบ → `422` |
| **ผลลัพธ์หลังดำเนินการ** | หน้า `/e/:slug` แสดงอัตลักษณ์และคำเรียกทีมใหม่ทันทีโดยไม่กระทบ Tenant อื่น |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-01, NFR-02, NFR-05, PERM-EVT-02, events, T01 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-02`:** Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-01.3: การคำนวณความต่างสีตัวอักษรอัตโนมัติ (Auto-Contrast)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-01.3` *(รหัสเดิมคงไว้ 100% · `CHG-003`)* |
| **ชื่อข้อกำหนด** | การคำนวณความต่างสีตัวอักษรอัตโนมัติ (Auto-Contrast) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E6`):** คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก · **ข้อกำหนดที่รับรอง:** ผ่านมาตรฐาน **WCAG 2.1 Level AA** ค่าความต่างสี `>= 4.5:1` พร้อมรองรับ Keyboard และ Screen Reader (`DEC-BIZ-018`) |
| **ผู้ใช้งานหลัก** | System |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | มีการเลือกสีธีมใน `events.theme_config` (และ `teams.color_hex` ตามข้อเสนอ `FRA-09`) |
| **เหตุการณ์กระตุ้น** | Event Admin เปลี่ยนค่าสีธีมหรือระบบเรนเดอร์องค์ประกอบ UI |
| **ขั้นตอนหลัก** | 1) ระบบแปลงค่าสีเป็น Relative Luminance ตามสูตร WCAG 2) คำนวณ Contrast เทียบขาว/ดำ 3) เลือกสีตัวอักษรที่มี Contrast `>= 4.5:1` อัตโนมัติ |
| **ขั้นตอนทางเลือก** | แสดงคำเตือนหากผู้ใช้เลือกสีที่คู่สีรองไม่ผ่าน Contrast |
| **การจัดการข้อยกเว้น** | ค่าสี Hex ไม่ถูกต้อง → ใช้ค่า Fallback และแจ้งเตือน Validation Error |
| **ผลลัพธ์หลังดำเนินการ** | ทุกปุ่มและแถบหัวข้อมี Contrast `>= 4.5:1` |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-05, T09, events, teams |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-018` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-03`:** Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.2 CMS ข่าวสารและสื่อ (News)

#### FR-02.1: ระบบจัดการข่าวสารและสถานะการเผยแพร่ (CMS)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-02.1` *(รหัสเดิมคงไว้ 100% · `CHG-004`)* |
| **ชื่อข้อกำหนด** | ระบบจัดการข่าวสารและสถานะการเผยแพร่ (CMS) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E7`):** Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ · **ข้อกำหนดที่รับรอง:** ลบข่าวแบบ Soft Delete (`deleted_at` — `DEC-DB-003`) และผ่านการกรองป้องกัน XSS (`NFR-03`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin สร้าง/แก้ไขข่าวสารหรือตั้งเวลาเผยแพร่ |
| **ขั้นตอนหลัก** | 1) กรอกหัวข้อ, หมวดหมู่, Rich-Text, รูปปก, สถานะ (`draft\|scheduled\|published`) และปักหมุด 2) ระบบ Sanitize HTML กัน XSS (`NFR-03`) 3) บันทึก `news` 4) หากเป็น `scheduled` ตัวตั้งเวลาจะเปลี่ยนเป็น `published` เมื่อถึง `published_at` |
| **ขั้นตอนทางเลือก** | บันทึกเป็น `draft` หรือยกเลิกปักหมุด/เก็บถาวรข่าวเก่า |
| **การจัดการข้อยกเว้น** | พบ Script/XSS payload → Sanitize ออก; `slug` ซ้ำในงานเดียวกัน → `409`; รูปปกไม่ผ่านเกณฑ์ → `422` |
| **ผลลัพธ์หลังดำเนินการ** | ข่าวถูกจัดเก็บอย่างปลอดภัยและแสดงตามสถานะที่กำหนด |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-03, PERM-CMS-01, news, T12 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-04`:** Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-02.2: แถบประกาศข่าวด่วน (Live Ticker) และคลังภาพการแข่งขัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-02.2` *(รหัสเดิมคงไว้ 100% · `CHG-005`)* |
| **ชื่อข้อกำหนด** | แถบประกาศข่าวด่วน (Live Ticker) และคลังภาพการแข่งขัน |
| **รายละเอียด** | **ต้นฉบับ (`FR!E8`):** แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery) · **ข้อกำหนดที่รับรอง:** ลบสื่อแบบ Soft Delete (`deleted_at`) และบีบอัดภาพ WebP `<= 300KB` (`NFR-02`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin เปิดประกาศด่วน (Live Ticker) หรืออัปโหลดภาพเข้า Match/Event Gallery |
| **ขั้นตอนหลัก** | 1) สำหรับ Ticker: กรอกข้อความประกาศด่วนและเวลาหมดอายุ (PROPOSED) แล้วเปิด `is_ticker=true` 2) สำหรับ Gallery: อัปโหลดภาพ, ระบบบีบอัด WebP (`<= 2MB`) และบันทึก `media_assets` |
| **ขั้นตอนทางเลือก** | ผูกภาพเข้ากับ `match_id` เฉพาะแมตช์ หรือเป็นภาพรวมของงาน (`match_id = NULL`) |
| **การจัดการข้อยกเว้น** | ไฟล์ภาพไม่ถูกต้องหรือ Storage ล้มเหลว → `422/502` และไม่สร้าง Orphan record |
| **ผลลัพธ์หลังดำเนินการ** | แถบ Ticker และแกลเลอรีพร้อมแสดงผลบนหน้าสาธารณะ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-02, PERM-CMS-01, news, media_assets, T13 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-05`:** Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | UI Ticker Display/Expiry Test + Image Compression Verification (T13) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-02.3: หน้าอ่านข่าวสารและชมแกลเลอรีสำหรับผู้ชมทั่วไป

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-02.3` *(รหัสเดิมคงไว้ 100% · `CHG-006`)* |
| **ชื่อข้อกำหนด** | หน้าอ่านข่าวสารและชมแกลเลอรีสำหรับผู้ชมทั่วไป |
| **รายละเอียด** | **ต้นฉบับ (`FR!E9`):** ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน · **ข้อกำหนดที่รับรอง:** สอดคล้องกับ Baseline v1.0.0 และ CR-001 |
| **ผู้ใช้งานหลัก** | ผู้ชมทั่วไป (`ROLE-01`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | งานมี `events.is_public = true` และสถานะอ่านสาธารณะได้ (`active\|archived`) |
| **เหตุการณ์กระตุ้น** | ผู้ชมทั่วไปเปิดหน้าข่าวสารหรือแกลเลอรีของ `/e/:slug` โดยไม่ล็อกอิน |
| **ขั้นตอนหลัก** | 1) Middleware `resolveEventFromSlug` ยืนยันงานเปิดสาธารณะ 2) Query เฉพาะ `news.status = 'published'` ของ `event_id` นั้น 3) เรียงข่าวปักหมุดขึ้นก่อนและรองรับกรองหมวดหมู่ 4) แสดงแกลเลอรีภาพ |
| **ขั้นตอนทางเลือก** | เข้าถึงจากลิงก์แชร์ข่าวโดยตรงผ่าน `news.slug` |
| **การจัดการข้อยกเว้น** | งานถูกระงับ (`suspended`) หรือ `is_public=false` → `404/403`; ข่าวเป็น `draft`/`scheduled` → `404` |
| **ผลลัพธ์หลังดำเนินการ** | ผู้ชมอ่านข่าวและดูภาพได้โดยไม่มีข้อมูล Draft หรือข้อมูลข้ามงานรั่วไหล |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-01, NFR-02, PERM-PUB-01, news, media_assets, T14 |
| **การตัดสินใจที่อ้างอิง** | ไม่มี |
| **เกณฑ์ตรวจรับ** | **`AC-FR-06`:** Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Public Access Positive + Draft Leakage Negative Test (T14) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.3 CMS กีฬาและกติกา (Sports)

> ข้อกำหนดเพิ่มเติมของ FR-03.1, FR-03.2, FR-04.1, FR-05.2 และ FR-15.1 สำหรับหมวดทักษะวิชาการ ดู [CR-002 การแข่งขันทักษะวิชาการ](00_Change_Control/CR-002_Academic_Competitions.md)

#### FR-03.1: การจัดการชนิดกีฬา ระเบียบการ PDF และโควตาทีม

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-03.1` *(รหัสเดิมคงไว้ 100% · `CHG-007`)* |
| **ชื่อข้อกำหนด** | การจัดการชนิดกีฬา ระเบียบการ PDF และโควตาทีม |
| **รายละเอียด** | **ต้นฉบับ (`FR!E10`):** เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน) · **ข้อกำหนดที่รับรอง:** ลบชนิดกีฬาแบบ Soft Delete (`deleted_at`) และตรวจ Magic Bytes ไฟล์ PDF (`DEC-SEC-004`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin เพิ่ม แก้ไข หรือปรับสถานะการแสดงผลชนิดกีฬา |
| **ขั้นตอนหลัก** | 1) กรอกชื่อกีฬา, `slug`, รูปปก, รายละเอียด, ระเบียบการ PDF, `default_venue_id`, ผู้ประสานงาน, `max_athletes_per_team` 2) ตรวจ PDF Validation 3) บันทึก `sports` |
| **ขั้นตอนทางเลือก** | ปิดการแสดงผล (`is_active=false`) กีฬาที่ยังไม่เปิดแข่ง [การลบกีฬาใช้ Soft Delete ตาม `DEC-BIZ-013`] |
| **การจัดการข้อยกเว้น** | `slug` ซ้ำในงาน → `409`; `default_venue_id` อยู่ต่างงาน → `403/422`; PDF ผิดประเภท → `422` |
| **ผลลัพธ์หลังดำเนินการ** | ชนิดกีฬาถูกจัดเก็บและปรับแสดงผลได้โดยไม่ต้องแก้โค้ด |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-CMS-01, sports, venues, T15 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-07`:** Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Sport CRUD + PDF Validation + Visibility Impact Test (T15) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-03.2: การจัดการรุ่นการแข่งขัน รูปแบบแข่ง ประเภทคะแนน และกติกาอันดับ 3

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-03.2` *(รหัสเดิมคงไว้ 100% · `CHG-008`)* |
| **ชื่อข้อกำหนด** | การจัดการรุ่นการแข่งขัน รูปแบบแข่ง ประเภทคะแนน และกติกาอันดับ 3 |
| **รายละเอียด** | **ต้นฉบับ (`FR!E11`):** สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared) · **ข้อกำหนดที่รับรอง:** ระยะที่ 1 รองรับกีฬาทีม / ระยะที่ 2 รองรับกีฬาบุคคลและ `ranking` (`DEC-BIZ-001`); ประเภทคะแนน `points`, `sets`, `time`, `esports` (BO3/BO5) พร้อม `schema_version` ใน JSONB |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`NestJS` + `Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 และมีชนิดกีฬา (`sports`) ในงานแล้ว |
| **เหตุการณ์กระตุ้น** | Event Admin สร้างหรือแก้ไขรุ่น/ประเภทการแข่งขัน (`divisions`) |
| **ขั้นตอนหลัก** | 1) ระบุชื่อรุ่น, รูปแบบแข่ง, `third_place_rule` (`single\|shared`), `score_type`, `tie_breaker_rules` 2) ระบบตรวจสอบพารามิเตอร์ตาม Format 3) บันทึก `divisions` |
| **ขั้นตอนทางเลือก** | ตั้งค่า `qualification_config` เพิ่มเติมสำหรับ `group_knockout` |
| **การจัดการข้อยกเว้น** | ชื่อรุ่นซ้ำในกีฬาเดียวกัน → `409`; พารามิเตอร์ Format/JSONB ผิด Schema → `422` |
| **ผลลัพธ์หลังดำเนินการ** | รุ่นกีฬาพร้อมรับการส่งทีมเข้าแข่งขัน (`entries`) |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-CMS-01, BR-002, BR-003, divisions, T16 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-08`:** Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Division Validation & Format Config Test (T16) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.4 ทีม นักกีฬา และ E-ID

#### FR-04.1: การจัดการทีม คณะ หรือสี และการผูกเข้าสู่รุ่นการแข่งขัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-04.1` *(รหัสเดิมคงไว้ 100% · `CHG-009`)* |
| **ชื่อข้อกำหนด** | การจัดการทีม คณะ หรือสี และการผูกเข้าสู่รุ่นการแข่งขัน |
| **รายละเอียด** | **ต้นฉบับ (`FR!E12`):** จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N · **ข้อกำหนดที่รับรอง:** รองรับสูงสุด `32` ทีมต่อรุ่น (ค่าเริ่มต้น `4–6` ทีม — `DEC-BIZ-016`) และระยะที่ 2 รองรับหลาย Entry ต่อทีมสำหรับกีฬาบุคคล |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`NestJS` + `Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin สร้าง/แก้ไขข้อมูลทีมและส่งทีมลงแข่งในรุ่นกีฬา |
| **ขั้นตอนหลัก** | 1) กรอกชื่อทีม, ชื่อย่อ, `color_hex`, โลโก้ 2) ตรวจชื่อทีมไม่ซ้ำในงานและรูปแบบ Hex 3) บันทึก `teams` 4) สร้างความสัมพันธ์ M:N ใน `entries` |
| **ขั้นตอนทางเลือก** | ส่งทีมเดิมลงหลายชนิดกีฬา/หลายรุ่นพร้อมกัน |
| **การจัดการข้อยกเว้น** | ชื่อทีมซ้ำ → `409`; ทีมเดียวส่งซ้ำในรุ่นเดียวกัน → ตรวจตามกฎ `DEC-BIZ-001` |
| **ผลลัพธ์หลังดำเนินการ** | ข้อมูลทีมและรายการลงแข่งพร้อมสำหรับลงทะเบียนนักกีฬาและจัดตาราง |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-TEAM-01, teams, entries, T17 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-09`:** Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-04.2: การลงทะเบียนนักกีฬา การตรวจโควตา และการป้องกันรายชื่อซ้ำ

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-04.2` *(รหัสเดิมคงไว้ 100% · `CHG-010`)* |
| **ชื่อข้อกำหนด** | การลงทะเบียนนักกีฬา การตรวจโควตา และการป้องกันรายชื่อซ้ำ |
| **รายละเอียด** | **ต้นฉบับ (`FR!E13`):** Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น · **ข้อกำหนดที่รับรอง:** ตรวจวันปิดรับสมัครใน `events`, ห้ามซ้ำข้ามทีมในงานเดียวกัน, บังคับ `UNIQUE(event_id, team_id, student_code)` (`DEC-DB-004`) และบังคับ Consent ตาม PDPA |
| **ผู้ใช้งานหลัก** | ผู้จัดการทีม (`ROLE-03`) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Team Manager ผ่าน Layer 1–4 (`checkTeamScope`) และอยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) |
| **เหตุการณ์กระตุ้น** | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย และรหัสนักศึกษาเข้าทีมและรุ่น |
| **ขั้นตอนหลัก** | 1) กรอกข้อมูลนักกีฬา + อัปโหลดรูป + บันทึก PDPA Consent (`DEC-BIZ-014`) 2) ผูกนักกีฬาเข้า `entry_athletes` (PROPOSED) 3) ระบบตรวจโควตา `max_athletes_per_team`, Eligibility และกันซ้ำข้ามทีม 4) บันทึก `athletes` (`is_verified=false` รออนุมัติ) |
| **ขั้นตอนทางเลือก** | แก้ไขรายชื่อนักกีฬาทีมตนเองก่อนเวลาปิดรับสมัคร |
| **การจัดการข้อยกเว้น** | เกินโควตา/รหัสซ้ำข้ามทีม/เลยเวลาปิดรับ → `409/422/403`; แก้ข้อมูลทีมอื่น → `403` |
| **ผลลัพธ์หลังดำเนินการ** | รายชื่อนักกีฬาถูกบันทึกพร้อมเข้าสู่ขั้นตอนตรวจสอบอนุมัติ (`FR-14.1`) |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-03, NFR-10, PERM-ATH-01, BR-005, athletes, entry_athletes(PROPOSED), T02 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-10`:** Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-04.3: การออกบัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์ (Digital E-ID QR)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-04.3` *(รหัสเดิมคงไว้ 100% · `CHG-011`)* |
| **ชื่อข้อกำหนด** | การออกบัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์ (Digital E-ID QR) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E14`):** ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม · **ข้อกำหนดที่รับรอง:** ใช้ **Signed JWT** สำหรับ `e_id_qr_token` (`DEC-SEC-005`) และแสดงรูปถ่ายนักกีฬาเมื่อสแกนเพื่อป้องกันการแคปหน้าจอสวมสิทธิ์ (`RISK-18`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | นักกีฬาอยู่ในระบบและผ่านเงื่อนไขออกบัตร (`is_verified=true` ตาม FR-14.1) |
| **เหตุการณ์กระตุ้น** | Event Admin (หรือระบบหลังอนุมัติ) สั่งออกหรือออกใหม่บัตร Digital Athlete E-ID |
| **ขั้นตอนหลัก** | 1) สร้าง `e_id_qr_token` แบบ CSPRNG ≥128-bit ไม่ซ้ำ 2) แสดงบัตรออนไลน์พร้อมรูป ชื่อ สังกัด และ QR Code 3) รองรับการเพิกถอนและสร้าง Token ใหม่เมื่อบัตรรั่วไหล |
| **ขั้นตอนทางเลือก** | ดาวน์โหลด/พิมพ์บัตร E-ID สำหรับใช้งานหน้าสนาม |
| **การจัดการข้อยกเว้น** | นักกีฬายังไม่ผ่านอนุมัติ → ปฏิเสธการออกบัตร (`409`) |
| **ผลลัพธ์หลังดำเนินการ** | นักกีฬามีบัตร E-ID QR ประจำตัวพร้อมใช้เช็กอินหน้าสนาม |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-EID-01, athletes, T02 |
| **การตัดสินใจที่อ้างอิง** | `DEC-SEC-005` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-11`:** Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` ตาม FR-14.1) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.5 สนาม แผนที่ และตารางแข่ง

#### FR-05.1: การจัดการสนามแข่งขัน พิกัดแผนที่ และรหัส QR ประจำสนาม

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-05.1` *(รหัสเดิมคงไว้ 100% · `CHG-012`)* |
| **ชื่อข้อกำหนด** | การจัดการสนามแข่งขัน พิกัดแผนที่ และรหัส QR ประจำสนาม |
| **รายละเอียด** | **ต้นฉบับ (`FR!E15`):** จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม · **ข้อกำหนดที่รับรอง:** เปิดใช้งาน Venue QR ด้วย `qr_code_token` แบบ **256-bit Random Base64URL** (`DEC-BIZ-013`, `DEC-SEC-005`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin สร้าง/แก้ไขข้อมูลสนามแข่งและสร้าง Venue QR |
| **ขั้นตอนหลัก** | 1) กรอกชื่อสนาม, หมายเหตุ, `map_lat`/`map_lng` (หรืออัปโหลดภาพแผนที่) 2) ตรวจช่วงพิกัด Lat(-90..90)/Lng(-180..180) 3) สร้าง `qr_code_token` ไม่ซ้ำ 4) บันทึก `venues` |
| **ขั้นตอนทางเลือก** | ใช้งานภาพแผนที่สถาบันแทนพิกัด GPS สำหรับอาคารในร่ม |
| **การจัดการข้อยกเว้น** | พิกัดนอกช่วงหรือ Token ซ้ำ → `422/409` |
| **ผลลัพธ์หลังดำเนินการ** | สนามและแผนที่พร้อมใช้งานในตารางแข่งและหน้าสาธารณะ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-SCH-01, venues, T18 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-12`:** Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-05.2: การจัดตารางการแข่งขัน 5 สถานะ และการตรวจจับเวลาชนกัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-05.2` *(รหัสเดิมคงไว้ 100% · `CHG-013`)* |
| **ชื่อข้อกำหนด** | การจัดตารางการแข่งขัน 5 สถานะ และการตรวจจับเวลาชนกัน |
| **รายละเอียด** | **ต้นฉบับ (`FR!E16`):** สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection) · **ข้อกำหนดที่รับรอง:** บังคับ 5 สถานะแมตช์ **`scheduled \\| live \\| finished \\| postponed \\| cancelled`** และใช้คอลัมน์ `duration_minutes` เพื่อตรวจจับเวลาชน (`DEC-BIZ-006`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`NestJS` + `Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3 และมี `divisions`, `entries`, `venues` พร้อมแล้ว |
| **เหตุการณ์กระตุ้น** | Event Admin สร้างหรือแก้ไขตารางการแข่งขัน |
| **ขั้นตอนหลัก** | 1) เลือกรุ่น คู่แข่ง สนาม `start_at` และ `duration_minutes` (หรือคำนวณจาก duration) และสถานะ (5 สถานะตาม `DEC-BIZ-006`) 2) ระบบตรวจช่วงเวลาทับซ้อนของสนามและทีม 3) แจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ 4) บันทึก `matches` และ `match_entries` |
| **ขั้นตอนทางเลือก** | Event Admin กด Override คำเตือนชนเวลาพร้อมบันทึก Audit Log (หากเลือก Soft Warning ใน `DEC-BIZ-006`) |
| **การจัดการข้อยกเว้น** | สนามหรือทีมเวลาชนกัน → แจ้งรายการคู่ชน; `venue_id` อยู่ต่างงาน → `403` |
| **ผลลัพธ์หลังดำเนินการ** | ตารางแข่งถูกบันทึกพร้อมสถานะที่ถูกต้องและตรวจสอบการชนเวลาแล้ว |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-SCH-01, BR-006, matches, venues, T03a |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-006`, `DEC-BIZ-012` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-13`:** Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `duration_minutes` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Schedule Overlap Positive/Negative + Status Transition Test (T03a) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-05.3: ระบบจัดสายและตารางการแข่งขันอัตโนมัติ (Auto-Scheduler)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-05.3` *(รหัสเดิมคงไว้ 100% · `CHG-014`)* |
| **ชื่อข้อกำหนด** | ระบบจัดสายและตารางการแข่งขันอัตโนมัติ (Auto-Scheduler) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E17`):** Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม · **ข้อกำหนดที่รับรอง:** จัดตารางอัตโนมัติในระยะที่ 3 โดยวาง Bye ให้ทีมวาง (Seed) อันดับต้น (`DEC-BIZ-004`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) / System |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Backend (`NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน Layer 1–3, มี `entries` และสนามพร้อมกำหนด Constraints |
| **เหตุการณ์กระตุ้น** | Event Admin สั่ง Auto-Schedule สำหรับ 1 `division` |
| **ขั้นตอนหลัก** | 1) ระบุช่วงเวลาสนาม, ระยะเวลาแมตช์, เวลาพักทีม และวิธีวาง Seed/Bye (`DEC-BIZ-004/006`) 2) ระบบสร้างสาย Knockout (วาง Bye อัตโนมัติ) หรือ Round Robin/Group Stage 3) ตรวจไม่มีเวลาชน 4) แสดง Preview ให้ยืนยันแล้วบันทึกใน Transaction เดียว |
| **ขั้นตอนทางเลือก** | ปรับแต่งเวลาบางคู่ด้วยมือหลัง Auto-Schedule (`FR-05.2`) |
| **การจัดการข้อยกเว้น** | ช่วงเวลา/สนามไม่เพียงพอต่อจำนวนแมตช์ → คืนรายการคู่ที่จัดไม่ได้ (`422`) และไม่บันทึกบางส่วน |
| **ผลลัพธ์หลังดำเนินการ** | ได้ตารางแข่งครบทั้งรุ่นโดยไม่มีการชนเวลา/สนาม |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-SCH-01, BR-004, matches, entries, venues, T03b |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-14`:** Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-05.4: หน้าค้นหาและกรองตารางการแข่งขันสำหรับผู้ชมทั่วไป

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-05.4` *(รหัสเดิมคงไว้ 100% · `CHG-015`)* |
| **ชื่อข้อกำหนด** | หน้าค้นหาและกรองตารางการแข่งขันสำหรับผู้ชมทั่วไป |
| **รายละเอียด** | **ต้นฉบับ (`FR!E18`):** ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ · **ข้อกำหนดที่รับรอง:** สอดคล้องกับ Baseline v1.0.0 และ CR-001 |
| **ผู้ใช้งานหลัก** | ผู้ชมทั่วไป (`ROLE-01`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | งานเปิดสาธารณะ (`is_public=true`) |
| **เหตุการณ์กระตุ้น** | ผู้ชมเปิดหน้าตารางแข่งและเลือกตัวกรองบนมือถือ |
| **ขั้นตอนหลัก** | 1) เลือกตัวกรองอย่างน้อย 1 อย่าง (กีฬา, ทีม, วันที่, สนาม, สถานะ) 2) ระบบ Query เฉพาะ `event_id` ของ `/e/:slug` 3) แสดงรายการแมตช์แบบ Mobile-first พร้อมสถานะที่มีข้อความและไอคอนคู่สี (`NFR-05`) |
| **ขั้นตอนทางเลือก** | ค้นหาหลายเงื่อนไขร่วมกันหรือเคลียร์ตัวกรองทั้งหมด |
| **การจัดการข้อยกเว้น** | ไม่พบแมตช์ตามเงื่อนไข → แสดง Empty State ชัดเจน |
| **ผลลัพธ์หลังดำเนินการ** | ผู้ชมค้นหาตารางแข่งที่ต้องการได้ภายในเกณฑ์เวลาของ `NFR-02` |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-01, NFR-02, PERM-PUB-01, matches, sports, teams, venues, T19 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-15`:** Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Mobile Filter Combination & Query Performance Test (T19) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.6 เช็กอินสนามและ Scorekeeper PWA

#### FR-06.1: การสแกน QR เช็กอินนักกีฬาหน้าสนามแข่งขัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-06.1` *(รหัสเดิมคงไว้ 100% · `CHG-016`)* |
| **ชื่อข้อกำหนด** | การสแกน QR เช็กอินนักกีฬาหน้าสนามแข่งขัน |
| **รายละเอียด** | **ต้นฉบับ (`FR!E19`):** Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์ · **ข้อกำหนดที่รับรอง:** สแกน Signed JWT E-ID แสดงรูปถ่ายตรวจเทียบใบหน้าจริง พร้อมตรวจสิทธิ์ใน `entry_athletes` |
| **ผู้ใช้งานหลัก** | ผู้บันทึกคะแนน (`ROLE-02`) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์อยู่ในช่วงเปิดเช็กอิน |
| **เหตุการณ์กระตุ้น** | Scorekeeper ใช้กล้องมือถือสแกน QR บนบัตร E-ID ของนักกีฬาหน้าสนาม |
| **ขั้นตอนหลัก** | 1) อ่าน `e_id_qr_token` 2) Server ตรวจว่านักกีฬาอยู่ `event_id` เดียวกัน, `is_verified=true`, อยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ และยังไม่เคยเช็กอินแมตช์นี้ 3) แสดงรูปถ่ายนักกีฬาขนาดใหญ่ให้กรรมการเทียบตัวจริง 4) ยืนยันบันทึก `match_rosters` |
| **ขั้นตอนทางเลือก** | ค้นหาด้วยรหัสนักกีฬาแบบ Manual เมื่อกล้องมีปัญหา (บันทึก `checked_in_by` เหมือนกัน) |
| **การจัดการข้อยกเว้น** | Token ไม่ถูกต้อง/ยังไม่ Verify/อยู่ทีมอื่น/เช็กอินซ้ำ → แจ้งเตือนสี+ข้อความชัดเจนและปฏิเสธ (`403/409/422`) |
| **ผลลัพธ์หลังดำเนินการ** | บันทึกการลงสนามจริงของนักกีฬาใน `match_rosters` สำเร็จ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-01, PERM-MAT-01, match_rosters, athletes, entry_athletes(PROPOSED), T04 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-004`, `DEC-BIZ-005` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-16`:** Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-06.2: หน้าบันทึกผลคะแนนสำหรับผู้บันทึกคะแนนผ่านมือถือ

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-06.2` *(รหัสเดิมคงไว้ 100% · `CHG-017`)* |
| **ชื่อข้อกำหนด** | หน้าบันทึกผลคะแนนสำหรับผู้บันทึกคะแนนผ่านมือถือ |
| **รายละเอียด** | **ต้นฉบับ (`FR!E20`):** Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports · **ข้อกำหนดที่รับรอง:** ออกแบบให้กรอกผลใน `<= 3` ขั้นตอน (เลือกแมตช์→กด +/-→บันทึก) อัตราทำสำเร็จ `>= 95%` รองรับทุกประเภทคะแนน และส่งผลเป็นสถานะ `submitted` (`DEC-BIZ-007`) |
| **ผู้ใช้งานหลัก** | ผู้บันทึกคะแนน (`ROLE-02`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์ไม่ถูกล็อก (`RULE-03`) |
| **เหตุการณ์กระตุ้น** | Scorekeeper เปิดหน้าบันทึกคะแนนแมตช์ในกีฬาที่รับผิดชอบและกดปุ่ม +/- หรือกรอกสกอร์ |
| **ขั้นตอนหลัก** | 1) แสดงรายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย 2) บันทึกคะแนนตาม `score_type` ด้วยปุ่มใหญ่ `>= 44px` ใน `<= 3 ขั้นตอน` (`NFR-01`) 3) ตรวจสอบคะแนนตามกติกาประเภทกีฬา (`DEC-BIZ-002`) 4) อัปเดต `matches`/`match_entries` พร้อม `version` |
| **ขั้นตอนทางเลือก** | อัปเดตสกอร์สดระหว่างแข่ง (`live_provisional`) ก่อนกดส่งผลจบแมตช์ (`submitted`) |
| **การจัดการข้อยกเว้น** | แมตช์ถูกล็อกแล้ว → `403` (ต้องให้ Event Admin ปลดล็อก); คะแนนผิดกติกา → `422`; `version` ชนกัน → `409 Conflict` |
| **ผลลัพธ์หลังดำเนินการ** | คะแนนถูกบันทึกและพร้อม Broadcast ไปยัง Live Scoreboard |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-01, PERM-MAT-02, RULE-03, BR-002, matches, match_entries, T04, T20 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-17`:** Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-06.3: คิวบันทึกผลคะแนนโหมดออฟไลน์และการซิงค์อัตโนมัติ (PWA)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-06.3` *(รหัสเดิมคงไว้ 100% · `CHG-018`)* |
| **ชื่อข้อกำหนด** | คิวบันทึกผลคะแนนโหมดออฟไลน์และการซิงค์อัตโนมัติ (PWA) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E21`):** Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต · **ข้อกำหนดที่รับรอง:** คิวออฟไลน์บน IndexedDB (อายุคิว `24 ชั่วโมง`, ลองซ้ำสูงสุด `5` ครั้งแบบ Exponential Backoff) ใช้ `version` + `client_request_id` โดยยึด Server-wins เป็นค่าเริ่มต้นพร้อมแจ้งเตือนเมื่อเกิด Conflict (`DEC-TECH-003`) |
| **ผู้ใช้งานหลัก** | ผู้บันทึกคะแนน (`ROLE-02`) / System |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | PWA Service Worker และ IndexedDB พร้อมทำงานบนอุปกรณ์ Scorekeeper |
| **เหตุการณ์กระตุ้น** | อินเทอร์เน็ตหน้าสนามหลุดระหว่าง Scorekeeper บันทึกหรือส่งคะแนน |
| **ขั้นตอนหลัก** | 1) PWA เก็บ Payload ลง IndexedDB Queue พร้อม `client_request_id` (UUID) และ `version` 2) แสดงสถานะ 'รอซิงค์' 3) เมื่อเชื่อมต่อเน็ตอีกครั้ง ซิงค์ขึ้น Server ตามลำดับ FIFO 4) Server ตรวจ `idempotency_keys` (`RULE-04`) และ `version` |
| **ขั้นตอนทางเลือก** | กดปุ่ม 'ซิงค์ทันที' ด้วยมือเมื่อสัญญาณกลับมา |
| **การจัดการข้อยกเว้น** | Access Token หมดอายุ (`401`) → คงคิวใน IndexedDB และให้ Re-login แล้วซิงค์ต่อ; Server มีผลใหม่กว่า (`409`) → แจ้ง Conflict ตาม `DEC-TECH-003` |
| **ผลลัพธ์หลังดำเนินการ** | ไม่มีข้อมูลคะแนนสูญหายหรือบันทึกซ้ำซ้อนหลังกลับมาออนไลน์ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-04, PERM-MAT-02, RULE-04, matches, match_entries, idempotency_keys(PROPOSED), T10 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-019`, `DEC-TECH-003` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-18`:** Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.7 Real-Time Live & OBS Overlay

#### FR-07.1: กระดานผลคะแนนสดแบบเวลาจริง (Real-Time Live Scoreboard)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-07.1` *(รหัสเดิมคงไว้ 100% · `CHG-019`)* |
| **ชื่อข้อกำหนด** | กระดานผลคะแนนสดแบบเวลาจริง (Real-Time Live Scoreboard) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E22`):** Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh · **ข้อกำหนดที่รับรอง:** ส่งข้อมูลผ่าน **NestJS WebSocket Gateway + Redis Pub/Sub** พร้อม REST Polling Fallback (`<= 1 วินาที`) แสดงป้าย 'ผลไม่เป็นทางการ' ก่อนถึงสถานะ `official` และแยกรหัสจาก `B-F09` ชัดเจน (`DEC-BIZ-019`) |
| **ผู้ใช้งานหลัก** | Public / System |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | งานเปิดสาธารณะและมีระบบ Real-Time (`@nestjs/websockets` + Socket.IO + `@socket.io/redis-adapter` ตาม `DEC-TECH-002`) + Redis Pub/Sub |
| **เหตุการณ์กระตุ้น** | Server Commit การอัปเดตคะแนนของแมตช์สำเร็จ |
| **ขั้นตอนหลัก** | 1) Backend Publish Event ผ่าน Redis Pub/Sub เฉพาะ Channel ของ `event_id`/`match_id` 2) Push ข้อมูลไปยังผู้ชมที่เชื่อมต่อ 3) หน้าจอมือถืออัปเดตคะแนนทันที `<= 1 วินาที` (`NFR-02`) โดยไม่ Refresh พร้อมป้าย Provisional/Official (`DEC-BIZ-007`) |
| **ขั้นตอนทางเลือก** | Client เน็ตหลุดชั่วคราว → Reconnect อัตโนมัติและดึง Full State Resync |
| **การจัดการข้อยกเว้น** | ช่อง Real-Time ขัดข้อง → Fallback เป็น Polling ชั่วคราวและแสดงสถานะการเชื่อมต่อ |
| **ผลลัพธ์หลังดำเนินการ** | ผู้ชมเห็นสกอร์ล่าสุดสอดคล้องกับฐานข้อมูลภายใน `<= 1 วินาที` |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-02, NFR-06, PERM-PUB-01, matches, match_entries, T04 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-19`:** Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | End-to-End Real-Time Latency & Reconnect Test (T04) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-07.2: หน้าซ้อนทับถ่ายทอดสดพื้นหลังโปร่งใสสำหรับ OBS Studio

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-07.2` *(รหัสเดิมคงไว้ 100% · `CHG-020`)* |
| **ชื่อข้อกำหนด** | หน้าซ้อนทับถ่ายทอดสดพื้นหลังโปร่งใสสำหรับ OBS Studio |
| **รายละเอียด** | **ต้นฉบับ (`FR!E23`):** สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ) · **ข้อกำหนดที่รับรอง:** ทีม OBS ใช้โทเค็นอ่านอย่างเดียว **256-bit Base64URL** ที่แอดมินสถาบันรีเซ็ตได้ และแสดงป้ายผลไม่เป็นทางการก่อน `official` (`DEC-BIZ-012`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) / OBS Crew (DEC-BIZ-012) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | แมตช์มี `obs_overlay_token` ที่ยังไม่ถูกเพิกถอน |
| **เหตุการณ์กระตุ้น** | ทีมไลฟ์สดโหลด URL `/obs/overlay/:token` ใน OBS Browser Source |
| **ขั้นตอนหลัก** | 1) ตรวจ `obs_overlay_token` (CSPRNG ≥128-bit) 2) เรนเดอร์พื้นหลังโปร่งใสพร้อมชื่อทีม โลโก้ สี เวลา และสกอร์ 3) รับอัปเดตสดผ่าน Real-Time Channel เดียวกับ `FR-07.1` |
| **ขั้นตอนทางเลือก** | Event Admin สั่ง Rotate/Revoke `obs_overlay_token` เมื่อลิงก์รั่วไหล |
| **การจัดการข้อยกเว้น** | Token ไม่ถูกต้องหรือถูกเพิกถอน → `404/403` (ไม่แสดงข้อมูลแมตช์) |
| **ผลลัพธ์หลังดำเนินการ** | OBS Overlay แสดงผลโปร่งใสและอัปเดตคะแนนสด `<= 1 วินาที` |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-02, PERM-OBS-01, matches, teams, T04 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-20`:** Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | OBS Browser Source Render, Latency & Token Rotation Test (T04) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.8 Bracket อันดับ เหรียญ และ E-Cert

#### FR-08.1: การเลื่อนผู้ชนะอัตโนมัติ การล็อกสาย และการปลดล็อกพร้อม Cascade

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-08.1` *(รหัสเดิมคงไว้ 100% · `CHG-021`)* |
| **ชื่อข้อกำหนด** | การเลื่อนผู้ชนะอัตโนมัติ การล็อกสาย และการปลดล็อกพร้อม Cascade |
| **รายละเอียด** | **ต้นฉบับ (`FR!E24`):** แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้) · **ข้อกำหนดที่รับรอง:** เลื่อนผู้ชนะเมื่อผลเป็น `verified`/`official`; หากปลดล็อกแก้ผู้ชนะหลังรอบถัดไปเริ่มหรือจบแล้ว ระบบแสดง Impact Preview + ยืนยันสองชั้น (Double Confirmation) + บังคับ `audit_logs.reason` และรัน **Controlled Cascade Reset + เพิกถอน E-Cert อัตโนมัติ** ใน ACID Transaction เดียว (`DEC-BIZ-009 Option A`) |
| **ผู้ใช้งานหลัก** | System / แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | รุ่นแข่งเป็น `knockout` หรือช่วง Knockout ของ `group_knockout` และมี `next_match_id` เชื่อมสายแล้ว |
| **เหตุการณ์กระตุ้น** | แมตช์จบและเข้าเงื่อนไข Trigger เลื่อนสาย (`DEC-BIZ-007`) หรือ Event Admin สั่งปลดล็อก (`RULE-03`) |
| **ขั้นตอนหลัก** | 1) แสดงแผนผังสายการแข่งขัน (Bracket) 2) เมื่อแมตช์ผ่าน Trigger ใน ACID Transaction ระบบนำผู้ชนะใส่ `next_match_id`/`next_slot` (และผู้แพ้ใส่ `loser_next_match_id` หาก `third_place_rule='single'`) 3) ล็อกไม่ให้ Scorekeeper แก้เมื่อแมตช์ถัดไปเริ่ม/จบ 4) Event Admin ปลดล็อกพร้อมระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) |
| **ขั้นตอนทางเลือก** | แมตช์ที่เป็น `is_bye=true` เลื่อนทีมที่มีอยู่เข้ารอบถัดไปทันที |
| **การจัดการข้อยกเว้น** | คะแนนเสมอใน Knockout → ปฏิเสธจนกว่าจะกรอกผลชี้ขาด (`DEC-BIZ-004`); Scorekeeper พยายามแก้แมตช์ล็อก → `403` |
| **ผลลัพธ์หลังดำเนินการ** | สายการแข่งขันและประวัติการปลดล็อกถูกต้องสอดคล้องใน ACID Transaction |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-04, PERM-MAT-03, RULE-03, BR-007, matches, audit_logs, T05a, T07 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-21`:** Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-08.2: การคำนวณตารางคะแนนแบบพบกันหมดและเกณฑ์ตัดสินกรณีคะแนนเท่ากัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-08.2` *(รหัสเดิมคงไว้ 100% · `CHG-022`)* |
| **ชื่อข้อกำหนด** | การคำนวณตารางคะแนนแบบพบกันหมดและเกณฑ์ตัดสินกรณีคะแนนเท่ากัน |
| **รายละเอียด** | **ต้นฉบับ (`FR!E25`):** คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต) · **ข้อกำหนดที่รับรอง:** คำนวณคะแนนพบกันหมดอัตโนมัติระยะที่ 3 (ชนะ `3` / เสมอ `1` / แพ้ `0` ปรับได้ใน JSONB) ลำดับ Tie-Breaker: `คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก` (`DEC-BIZ-003`) |
| **ผู้ใช้งานหลัก** | System |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Backend (`NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | รุ่นแข่งเป็น `round_robin` หรือรอบแบ่งกลุ่มของ `group_knockout` |
| **เหตุการณ์กระตุ้น** | ผู้ชมเปิดตารางคะแนน หรือมีผลแมตช์ในกลุ่มได้รับการยืนยัน |
| **ขั้นตอนหลัก** | 1) คำนวณตารางคะแนนสด/แคชจาก `match_entries` ตาม `RULE-02` 2) ใช้ตารางแต้มและลำดับ Tie-breaker ที่ตั้งค่าใน `divisions.scoring_config` / `tie_breaker_rules` (`DEC-BIZ-003`) 3) แสดงคะแนน ผลต่าง และอันดับกลุ่ม |
| **ขั้นตอนทางเลือก** | Invalidate Redis Cache อัตโนมัติเมื่อมีการแก้ผลหรือปลดล็อกย้อนหลัง |
| **การจัดการข้อยกเว้น** | เสมอกันทุกเกณฑ์ → แสดงสถานะรอตัดสินตาม Final Tie-breaker ที่อนุมัติ (`DEC-BIZ-003`) |
| **ผลลัพธ์หลังดำเนินการ** | ตารางคะแนนตรงกับ `match_entries` 100% |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | RULE-02, BR-003, match_entries, divisions, entries, T21 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-22`:** Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-08.3: การสรุปอันดับรางวัล อันดับ 3 ร่วม และตารางสรุปเหรียญรวม

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-08.3` *(รหัสเดิมคงไว้ 100% · `CHG-023`)* |
| **ชื่อข้อกำหนด** | การสรุปอันดับรางวัล อันดับ 3 ร่วม และตารางสรุปเหรียญรวม |
| **รายละเอียด** | **ต้นฉบับ (`FR!E26`):** บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ · **ข้อกำหนดที่รับรอง:** คำนวณสดจาก `placements` (`RULE-02`) เรียงเหรียญแบบ **Olympic (ทอง→เงิน→ทองแดง)** รองรับอันดับ 3 ร่วม (`DEC-BIZ-004`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) / System |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | รุ่นแข่งขันสิ้นสุดและผลเป็นทางการ (`official`) |
| **เหตุการณ์กระตุ้น** | Event Admin บันทึก/ยืนยันอันดับ 1–3 หรือผู้ชมเปิดตารางสรุปเหรียญรวม |
| **ขั้นตอนหลัก** | 1) บันทึก `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) 2) ตรวจความสอดคล้อง `rank`↔`medal_type` 3) คำนวณตารางสรุปเหรียญรวมสด/แคชจาก `placements` โดยไม่เก็บยอดใน `teams` (`RULE-02`) เรียงตาม Medal Ordering Rule (`DEC-BIZ-004`) |
| **ขั้นตอนทางเลือก** | คำนวณคะแนนถ้วยรวมจาก `SUM(placements.points)` หากงานเปิดใช้งาน |
| **การจัดการข้อยกเว้น** | บันทึกทีมเดิมซ้ำในรุ่นเดียวกัน → `409` (`UNIQUE(division_id, entry_id)`) |
| **ผลลัพธ์หลังดำเนินการ** | อันดับรางวัลและตารางสรุปเหรียญรวมอัปเดตถูกต้องสอดคล้องทุกกีฬา |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-04, PERM-PLC-01, RULE-02, BR-004, placements, teams, T05a |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-004`, `DEC-BIZ-012` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-23`:** Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-08.4: การออกเกียรติบัตรออนไลน์ (E-Certificate) และหน้าตรวจสอบ QR

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-08.4` *(รหัสเดิมคงไว้ 100% · `CHG-024`)* |
| **ชื่อข้อกำหนด** | การออกเกียรติบัตรออนไลน์ (E-Certificate) และหน้าตรวจสอบ QR |
| **รายละเอียด** | **ต้นฉบับ (`FR!E27`):** สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ · **ข้อกำหนดที่รับรอง:** รหัสตรวจสอบ `verify_code` แบบ **12 ตัวอักษรสุ่ม** (`DEC-SEC-005`); หน้าตรวจ E-Cert แสดงเฉพาะ Whitelist (`ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`) ห้ามเปิดเผยรหัสนักศึกษาเต็ม (`DEC-BIZ-014`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) / ผู้จัดการทีม (`ROLE-03`) / Public (DEC) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Fullstack (`NestJS` + `Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | มี `placements` ที่ได้รับการรับรอง (`official`) และมีรายชื่อนักกีฬาใน `entry_athletes` |
| **เหตุการณ์กระตุ้น** | Event Admin สั่งออกเกียรติบัตรออนไลน์ หรือ Team Manager/ผู้มีสิทธิ์ดาวน์โหลด |
| **ขั้นตอนหลัก** | 1) สร้างระเบียน `certificates` พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำด้วย Partial Unique) 2) สร้างไฟล์ PDF (`PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit` ฝังฟอนต์ไทยใน `apps/worker` — งดใช้ Puppeteer) พร้อม QR Code ชี้ไปยังหน้าตรวจสอบ (`FR-15.4`) และเก็บใน Object Storage 3) อนุญาตดาวน์โหลดตามสิทธิ์ `PERM-CRT-01/02` (`DEC-BIZ-014`) |
| **ขั้นตอนทางเลือก** | เพิกถอน (`status='revoked'`) และออกใหม่เมื่อผลแข่งถูกเปลี่ยนจาก Cascade (`DEC-BIZ-009`) |
| **การจัดการข้อยกเว้น** | ยังไม่มีรายชื่อนักกีฬาใน `entry_athletes` หรือผลยังไม่ `official` → ปฏิเสธ (`409`) |
| **ผลลัพธ์หลังดำเนินการ** | ออก E-Certificate PDF พร้อม QR ตรวจสอบได้ครบถ้วนและเพิกถอนได้เมื่อผลเปลี่ยน |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-PLC-01, PERM-CRT-01, PERM-CRT-02, certificates, placements, entry_athletes(PROPOSED), T05b |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-24`:** Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.9 Fan Mode, PR Card และผู้พัฒนา

#### FR-09.1: โหมดติดตามทีมโปรดสำหรับผู้ชมโดยไม่ต้องเข้าสู่ระบบ (Fan Mode)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-09.1` *(รหัสเดิมคงไว้ 100% · `CHG-025`)* |
| **ชื่อข้อกำหนด** | โหมดติดตามทีมโปรดสำหรับผู้ชมโดยไม่ต้องเข้าสู่ระบบ (Fan Mode) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E28`):** Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก · **ข้อกำหนดที่รับรอง:** สอดคล้องกับ Baseline v1.0.0 และ CR-001 |
| **ผู้ใช้งานหลัก** | ผู้ชมทั่วไป (`ROLE-01`) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | เบราว์เซอร์ผู้ชมรองรับ `localStorage` และงานเปิดสาธารณะ |
| **เหตุการณ์กระตุ้น** | ผู้ชมกดปุ่ม 'ติดตามทีมโปรด' บนหน้าเว็บ `/e/:slug` |
| **ขั้นตอนหลัก** | 1) บันทึก `team_id` โปรดลง `localStorage` แยกตาม `eventId` 2) เมื่อเปิดหน้าแรก ระบบปักหมุดส่วน 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามของทีมนั้นโดยไม่ต้องล็อกอิน |
| **ขั้นตอนทางเลือก** | กดยกเลิกติดตามหรือเปลี่ยนทีมโปรดได้ตลอดเวลา *(การสมัครแจ้งเตือนแยกตาม FR-10.1)* |
| **การจัดการข้อยกเว้น** | `localStorage` ถูกปิดใช้งาน → แสดงคำแนะนำและยังคงใช้งานหน้าเว็บปกติได้ |
| **ผลลัพธ์หลังดำเนินการ** | ผู้ชมติดตามแมตช์ถัดไปของทีมโปรดได้ทันทีแบบ Zero-Login |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-01, PERM-PUB-01, T22 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-013`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-25`:** Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การสมัครแจ้งเตือนแยกตาม FR-10.1)* *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-09.2: การสร้างการ์ดสรุปผลและตารางเหรียญสำหรับสื่อสังคมออนไลน์ (PNG)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-09.2` *(รหัสเดิมคงไว้ 100% · `CHG-026`)* |
| **ชื่อข้อกำหนด** | การสร้างการ์ดสรุปผลและตารางเหรียญสำหรับสื่อสังคมออนไลน์ (PNG) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E29`):** Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที · **ข้อกำหนดที่รับรอง:** ฝ่ายประชาสัมพันธ์และผู้บริหารใช้งานผ่านหน้าสาธารณะและดาวน์โหลด Social Card PNG ได้ (`DEC-BIZ-012`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) / Public (DEC-BIZ-012) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | ผู้ใช้งานมีสิทธิ์ตาม Role ที่อนุมัติ (`DEC-BIZ-012`) และ Object Storage ตั้งค่า CORS ถูกต้อง |
| **เหตุการณ์กระตุ้น** | ผู้ใช้เลือกแมตช์ที่จบแล้วหรือตารางเหรียญแล้วกดสร้าง Social Card |
| **ขั้นตอนหลัก** | 1) โหลดชื่อทีม โลโก้ สีทีม และคะแนน/เหรียญ 2) เรนเดอร์ด้วย HTML5 Canvas (`html-to-image` หรือ `html2canvas`) ตามธีมงาน 3) ดาวน์โหลดเป็นไฟล์ PNG สำหรับแชร์ Facebook/LINE |
| **ขั้นตอนทางเลือก** | เลือก Template แนวตั้ง (Story) หรือสี่เหลี่ยมจัตุรัส (Post) หากกำหนดใน UI |
| **การจัดการข้อยกเว้น** | รูปโลโก้ติดปัญหา CORS → แสดง Fallback Badge สีทีม+ชื่อย่อแทนไม่ให้ Export ค้าง |
| **ผลลัพธ์หลังดำเนินการ** | ได้ไฟล์ภาพ PNG ครบถ้วนพร้อมใช้งานประชาสัมพันธ์ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-PUB-01 or PERM-CMS-01 (DEC), matches, placements, T23 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-013` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-26`:** Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-09.3: การแชร์ลิงก์/QR Code งานแข่งขันและหน้าข้อมูลผู้พัฒนา

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-09.3` *(รหัสเดิมคงไว้ 100% · `CHG-027`)* |
| **ชื่อข้อกำหนด** | การแชร์ลิงก์/QR Code งานแข่งขันและหน้าข้อมูลผู้พัฒนา |
| **รายละเอียด** | **ต้นฉบับ (`FR!E30`):** ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ) · **ข้อกำหนดที่รับรอง:** เปิดใช้งานปุ่มแชร์ลิงก์/QR และหน้าข้อมูลผู้พัฒนาโครงการ (`DEC-BIZ-013`) |
| **ผู้ใช้งานหลัก** | ผู้ชมทั่วไป (`ROLE-01`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Frontend (`Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | งานเปิดสาธารณะ |
| **เหตุการณ์กระตุ้น** | ผู้ชมกดปุ่มแชร์ลิงก์/QR ของงานหรือแมตช์ หรือเปิดหน้าเกี่ยวกับผู้พัฒนา |
| **ขั้นตอนหลัก** | 1) สร้าง Deep Link URL และ QR Code ของงาน/แมตช์ปัจจุบันให้คัดลอกหรือดาวน์โหลด 2) หน้าเกี่ยวกับผู้พัฒนาแสดงข้อมูล Static (ชื่อ บทบาท หน้าที่) *[หน้าผู้พัฒนาตาม `DEC-BIZ-013`]* |
| **ขั้นตอนทางเลือก** | ใช้ Web Share API บนมือถือเมื่อเบราว์เซอร์รองรับ |
| **การจัดการข้อยกเว้น** | เบราว์เซอร์ไม่รองรับ Clipboard API → แสดงกล่องข้อความ URL ให้คัดลอกเอง |
| **ผลลัพธ์หลังดำเนินการ** | ผู้ชมแชร์ลิงก์/QR ได้ถูกต้องแม่นยำ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-PUB-01, events, matches, T24 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-013` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-27`:** Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Share Link/QR Validity + Static Page Render Test (T24) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.10 ระบบแจ้งเตือนหลายช่องทาง

#### FR-10.1: ระบบแจ้งเตือนหลายช่องทาง (Web Push และ LINE Messaging API)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-10.1` *(รหัสเดิมคงไว้ 100% · `CHG-028`)* |
| **ชื่อข้อกำหนด** | ระบบแจ้งเตือนหลายช่องทาง (Web Push และ LINE Messaging API) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E31`):** แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API · **ข้อกำหนดที่รับรอง:** ส่งแจ้งเตือนผ่าน NestJS Transactional Outbox ไปยัง **Web Push (VAPID)** และ **LINE Messaging API** (ไม่ใช้ LINE Notify) Timeout `5 วินาที`, Retry `3` ครั้ง และแยกรหัสจาก `B-F09` ชัดเจน (`DEC-TECH-004`, `DEC-BIZ-019`) |
| **ผู้ใช้งานหลัก** | System / Subscriber |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Backend (`NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | ผู้ใช้สมัครรับแจ้งเตือนใน `push_subscriptions` (Web Push keys หรือเป็นเพื่อน LINE OA แล้ว) |
| **เหตุการณ์กระตุ้น** | ถึงเวลา 15 นาทีก่อน `matches.start_at`, มีการเลื่อนสนาม/เวลา หรือผลแมตช์ผ่านเกณฑ์แจ้งเตือน (`DEC-BIZ-007`) |
| **ขั้นตอนหลัก** | 1) Scheduler/Event Worker สร้าง `dedup_key` ใน `notification_logs` กันส่งซ้ำ 2) ส่งผ่าน Web Push (RFC 8291) และ/หรือ LINE Messaging API *(ไม่ใช้ LINE Notify)* 3) บันทึกสถานะการส่งและจัดการ Retry |
| **ขั้นตอนทางเลือก** | ผู้ใช้ยกเลิกการสมัครรับแจ้งเตือน (`is_active=false`) |
| **การจัดการข้อยกเว้น** | Endpoint หมดอายุ (`410 Gone`) → ปิด `is_active=false`; LINE โควตาเต็ม/Timeout → บันทึก Error และหยุด Retry ตามขีดจำกัด (`DEC-TECH-004`) |
| **ผลลัพธ์หลังดำเนินการ** | ผู้ติดตามได้รับแจ้งเตือนตรงเวลาโดยไม่เกิดการส่งซ้ำซ้อน |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-14, push_subscriptions, notification_logs(PROPOSED), matches, T25 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-28`:** Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.11 Audit Log และข้อพิพาทผลแข่ง

#### FR-11.1: บันทึกประวัติการแก้ไขข้อมูลแบบเพิ่มอย่างเดียว (Append-Only Audit Log)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-11.1` *(รหัสเดิมคงไว้ 100% · `CHG-029`)* |
| **ชื่อข้อกำหนด** | บันทึกประวัติการแก้ไขข้อมูลแบบเพิ่มอย่างเดียว (Append-Only Audit Log) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E32`):** บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง · **ข้อกำหนดที่รับรอง:** บันทึกประวัติแบบเพิ่มอย่างเดียว (Append-Only `audit_logs`) ครอบคลุมการแก้คะแนน, สิทธิ์, แอดมินยืนยันผลเอง, โหมด Break-Glass และเหตุผล Cascade |
| **ผู้ใช้งานหลัก** | System / แอดมินสถาบัน (`ROLE-04`) / แอดมินกลาง (`ROLE-05`) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Fullstack (`NestJS` + `Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | เกิด Mutating Action สำคัญ (คะแนน, ปลดล็อก, สิทธิ์, อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน) |
| **เหตุการณ์กระตุ้น** | Backend ทำ Transaction ของ Action ที่ต้องตรวจสอบเสร็จสิ้น หรือ Admin เปิดหน้าดูประวัติ |
| **ขั้นตอนหลัก** | 1) บันทึก `audit_logs` (ผู้ทำ, `event_id` หรือ NULL สำหรับ Platform, `action`, `target_table`, `target_id`, `old_value`/`new_value` JSONB, `reason`, `ip_address` INET, เวลา) แบบ Append-only 2) Event Admin ดูได้เฉพาะงานตน, Super Admin ดูได้ทั้งระบบ |
| **ขั้นตอนทางเลือก** | กรองประวัติตามช่วงเวลา ตาราง ผู้ใช้งาน หรือ `target_id` (Phase 3 UI) |
| **การจัดการข้อยกเว้น** | พยายาม UPDATE/DELETE แถวใน `audit_logs` → DB Engine ปฏิเสธด้วยสิทธิ์ระดับตาราง |
| **ผลลัพธ์หลังดำเนินการ** | มีหลักฐานตรวจสอบย้อนหลังที่แก้ไขไม่ได้ครบทุกเหตุการณ์สำคัญ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-04, PERM-AUD-01, RULE-03, audit_logs, T07 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-012`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-29`:** Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Append-Only DB Privilege Check + Audit Coverage Test (T07) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-11.2: การยื่นคำร้องทักท้วงผลการแข่งขันโดยผู้จัดการทีม

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-11.2` *(รหัสเดิมคงไว้ 100% · `CHG-030`)* |
| **ชื่อข้อกำหนด** | การยื่นคำร้องทักท้วงผลการแข่งขันโดยผู้จัดการทีม |
| **รายละเอียด** | **ต้นฉบับ (`FR!E33`):** Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล · **ข้อกำหนดที่รับรอง:** ผู้จัดการทีมยื่นคำร้องทักท้วงได้ภายใน **30 นาทีหลัง `verified`** ผ่าน Guard `team_manager` + `checkTeamScope` พร้อมระงับการออก E-Cert จนกว่าจะตัดสิน (`DEC-BIZ-011`) |
| **ผู้ใช้งานหลัก** | ผู้จัดการทีม (`ROLE-03`) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Fullstack (`Next.js` + `NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Team Manager ผ่าน `PERM-DSP-01` (`checkTeamScope`), ทีมเป็นคู่แข่งในแมตช์ และอยู่ในช่วง Dispute Window (`DEC-BIZ-011`) |
| **เหตุการณ์กระตุ้น** | Team Manager กดส่งคำร้องทักท้วงผลพร้อมเหตุผลและไฟล์หลักฐาน |
| **ขั้นตอนหลัก** | 1) ตรวจสิทธิ์และช่วงเวลาทักท้วง 2) ตรวจ File Validation ของหลักฐาน 3) บันทึกลงตาราง `disputes` (`status='open'`) และ `dispute_attachments` 4) เปลี่ยน `matches.result_status='disputed'` และระงับ Auto-Advance/E-Cert ตาม `DEC-BIZ-011` |
| **ขั้นตอนทางเลือก** | Team Manager ติดตามสถานะคำร้องของทีมตนเอง (`PERM-DSP-01`) |
| **การจัดการข้อยกเว้น** | ทีมไม่ได้แข่งแมตช์นี้ → `403`; พ้น Dispute Window หรือผล `official` แล้ว → `409`; ไฟล์หลักฐานไม่ผ่าน → `422` |
| **ผลลัพธ์หลังดำเนินการ** | คำร้องทักท้วงเข้าสู่คิวตรวจสอบของ Event Admin (`FR-15.3`) พร้อมหลักฐานครบ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-DSP-01, BR-008, disputes(PROPOSED), dispute_attachments(PROPOSED), T26 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-30`:** Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.12 Auth, Multi-Tenant RBAC & Export

#### FR-12.1: ระบบเข้าสู่ระบบ การจัดการเซสชัน และตัวกรองสิทธิ์ 4.5 ชั้น

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-12.1` *(รหัสเดิมคงไว้ 100% · `CHG-031`)* |
| **ชื่อข้อกำหนด** | ระบบเข้าสู่ระบบ การจัดการเซสชัน และตัวกรองสิทธิ์ 4.5 ชั้น |
| **รายละเอียด** | **ต้นฉบับ (`FR!E34`):** เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน · **ข้อกำหนดที่รับรอง:** เข้าสู่ระบบด้วย **`Argon2id`**, JWT Access `15 นาที` + Refresh Rotation `7 วัน` (`HttpOnly; Secure; SameSite=Lax`), Rate Limit `5/15 นาที` + Lockout `15 นาที`, NestJS Guards 4.5 ชั้น + PostgreSQL RLS |
| **ผู้ใช้งานหลัก** | All Authenticated Roles |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · ฝั่งพัฒนา: Fullstack (`NestJS` + `Next.js`)) |
| **เงื่อนไขก่อนดำเนินการ** | บัญชีผู้ใช้มี `users.is_active = true` และรหัสผ่านตรงกับ `password_hash` |
| **เหตุการณ์กระตุ้น** | ผู้ใช้ส่งคำขอ Login, Refresh Token หรือ Logout/Revoke |
| **ขั้นตอนหลัก** | 1) ตรวจ Credential + Rate Limit/Lockout (`DEC-SEC-004`) 2) ออก JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) บันทึก Hash ใน `refresh_tokens` 3) ทุก API ผ่าน Middleware 4.5 ชั้นแยกสิทธิ์ข้ามงาน 4) เมื่อ Logout/Revoke ตั้งค่า `revoked_at` ทันที |
| **ขั้นตอนทางเลือก** | Refresh Token Rotation ออก Token ใหม่และเพิกถอนตัวเก่า (`DEC-SEC-003`) |
| **การจัดการข้อยกเว้น** | รหัสผิดเกินเกณฑ์ → ล็อกชั่วคราว (`429/423`); บัญชีถูกระงับ (`is_active=false`) → `403`; Reuse Revoked Refresh Token → Revoke ทั้ง Family |
| **ผลลัพธ์หลังดำเนินการ** | ยืนยันตัวตนและแยกสิทธิ์ข้ามสถาบันได้ปลอดภัยพร้อมเพิกถอนสิทธิ์ทันที |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | NFR-03, PERM-ACC-01, RULE-01, users, refresh_tokens, event_memberships, T06 |
| **การตัดสินใจที่อ้างอิง** | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-31`:** Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-12.2: การส่งออกรายงานสรุปผลการแข่งขันและตารางเหรียญ (PDF/XLSX)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-12.2` *(รหัสเดิมคงไว้ 100% · `CHG-032`)* |
| **ชื่อข้อกำหนด** | การส่งออกรายงานสรุปผลการแข่งขันและตารางเหรียญ (PDF/XLSX) |
| **รายละเอียด** | **ต้นฉบับ (`FR!E35`):** Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน · **ข้อกำหนดที่รับรอง:** ส่งออกรายงานทางการรูปแบบ PDF และ XLSX จากข้อมูลที่ผ่านการรับรองแล้ว (`DEC-BIZ-011`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · ฝั่งพัฒนา: Backend (`NestJS`)) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน `PERM-PLC-01` ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin สั่ง Export รายงานสรุปผลการแข่งขันและตารางเหรียญเป็น PDF หรือ Excel |
| **ขั้นตอนหลัก** | 1) ตรวจสถานะการรับรองผล (แสดงป้าย Draft หากยังมีแมตช์ยังไม่ `official` ตาม `DEC-BIZ-011`) 2) ดึงข้อมูลจาก `placements`/`matches`/`match_entries` 3) สร้างไฟล์ตาม Official Template (`FR-12.2` / `FRA-37`) และส่งให้ดาวน์โหลด |
| **ขั้นตอนทางเลือก** | เลือก Export เฉพาะบางชนิดกีฬาหรือสรุปรวมทั้งงาน |
| **การจัดการข้อยกเว้น** | งานขนาดใหญ่ใช้เวลานาน → รันเป็น Async Job และแจ้งลิงก์ดาวน์โหลดเมื่อพร้อม |
| **ผลลัพธ์หลังดำเนินการ** | ได้ไฟล์ PDF/Excel ฉบับทางการที่มีตัวเลขตรงกับฐานข้อมูล 100% |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-PLC-01, placements, matches, match_entries, T27 |
| **การตัดสินใจที่อ้างอิง** | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-32`:** Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | PDF/Excel Data Reconciliation vs DB Query Test (T27) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.13 การบริหารบัญชี สมาชิกภาพ และวงจรชีวิตงานกีฬา

#### FR-13.1: การจัดการบัญชีผู้ใช้และสิทธิ์สมาชิกประจำงานภายใต้ขอบเขตสถาบัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-13.1` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-033`)* |
| **ชื่อข้อกำหนด** | การจัดการบัญชีผู้ใช้และสิทธิ์สมาชิกประจำงานภายใต้ขอบเขตสถาบัน |
| **รายละเอียด** | Super Admin สร้าง/ระงับบัญชีระดับแพลตฟอร์มและแต่งตั้ง Event Admin; Event Admin เชิญ/สร้าง/ปิดใช้งาน `event_memberships` เฉพาะในงานตนเองโดยห้ามแก้ Credential บัญชีที่มี Membership ในงานอื่น · **ข้อกำหนดที่รับรอง:** แอดมินสถาบันจัดการเฉพาะ `event_memberships` ในงานตนเอง ห้ามแก้บัญชีกลางของผู้อื่น; ลิงก์ Activation/Reset ใช้ครั้งเดียวอายุไม่เกิน `24 ชั่วโมง` (`DEC-SEC-001 Option A`) |
| **ผู้ใช้งานหลัก** | แอดมินกลาง (`ROLE-05`), แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Super Admin (`PERM-ACC-03`) หรือ Event Admin (`PERM-ACC-02` ในงานตนเอง) |
| **เหตุการณ์กระตุ้น** | สร้าง/เชิญ/แก้ไข/ปิดใช้งานสิทธิ์ผู้ใช้ในงาน |
| **ขั้นตอนหลัก** | 1) Super Admin สร้างบัญชี/แต่งตั้ง `event_admin` หรือระงับ `users.is_active` 2) Event Admin เชิญหรือสร้าง Membership (`scorekeeper`/`team_manager`) ในงานตนและปิดสิทธิ์ผ่าน `event_memberships.is_active=false` โดยห้ามแก้ Credential บัญชีที่มี Membership งานอื่น (`DEC-SEC-001`) |
| **ขั้นตอนทางเลือก** | ส่ง One-Time Activation Link ให้ผู้ใช้ใหม่ตั้งรหัสผ่านเอง |
| **การจัดการข้อยกเว้น** | Event Admin พยายามแก้รหัส/ระงับบัญชีที่มี Membership งานอื่นหรือ Super Admin → ปฏิเสธ `403` + บันทึก Audit |
| **ผลลัพธ์หลังดำเนินการ** | จัดการสิทธิ์ในงานได้โดยไม่เกิด Cross-Tenant Account Takeover |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-ACC-02, PERM-ACC-03, users, event_memberships, T06 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-33`:** Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Cross-Tenant Account Escalation Negative Test (T06) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-13.2: การเปลี่ยนและรีเซ็ตรหัสผ่านด้วยตนเองพร้อมเพิกถอนโทเค็นเดิม

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-13.2` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-034`)* |
| **ชื่อข้อกำหนด** | การเปลี่ยนและรีเซ็ตรหัสผ่านด้วยตนเองพร้อมเพิกถอนโทเค็นเดิม |
| **รายละเอียด** | ผู้ใช้ที่มีบัญชีทุก Role เปลี่ยนรหัสผ่านตนเองได้เมื่อยืนยันรหัสเดิม และรีเซ็ตรหัสผ่านผ่าน One-Time Token ที่มีอายุจำกัด พร้อมบังคับ Password Policy และ Revoke Refresh Token เดิมทั้งหมด · **ข้อกำหนดที่รับรอง:** รหัสผ่านขั้นต่ำ `10` ตัวอักษร เมื่อเปลี่ยนรหัสสำเร็จให้เพิกถอน Refresh Tokens เดิมทั้งหมดทันที (`DEC-SEC-003`, `DEC-SEC-004`) |
| **ผู้ใช้งานหลัก** | ผู้ใช้ที่เข้าสู่ระบบทุกคน (`ROLE-02`–`ROLE-05`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | ผู้ใช้ที่มีบัญชีล็อกอิน (`PERM-ACC-01`) หรือร้องขอลืมรหัสผ่าน |
| **เหตุการณ์กระตุ้น** | ผู้ใช้เปลี่ยนรหัสผ่านตนเองหรือกดลืมรหัสผ่าน |
| **ขั้นตอนหลัก** | 1) เปลี่ยนรหัส: ยืนยันรหัสเดิม + ตรวจ Password Policy (`DEC-SEC-004`) + อัปเดต `password_hash` + Revoke `refresh_tokens` เดิมทั้งหมด 2) ลืมรหัส: ส่ง One-Time Token อายุจำกัดให้ตั้งรหัสใหม่ |
| **ขั้นตอนทางเลือก** | บังคับเปลี่ยนรหัสครั้งแรกเมื่อ `must_change_password=true` |
| **การจัดการข้อยกเว้น** | รหัสเดิมไม่ถูกต้อง → `401`; รหัสใหม่ไม่ผ่านเกณฑ์ → `422`; Reset Token หมดอายุ → `410/400` |
| **ผลลัพธ์หลังดำเนินการ** | รหัสผ่านได้รับการอัปเดตอย่างปลอดภัยและ Session เดิมถูกเพิกถอน |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-ACC-01, NFR-03, users, refresh_tokens, T06 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-34`:** Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Password Policy + Token Expiry + Session Revocation Test (T06) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-13.3: การมอบหมายและถอดถอนชนิดกีฬาสำหรับผู้บันทึกคะแนน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-13.3` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-035`)* |
| **ชื่อข้อกำหนด** | การมอบหมายและถอดถอนชนิดกีฬาสำหรับผู้บันทึกคะแนน |
| **รายละเอียด** | Event Admin มอบหมายหรือถอน `sport_id` ให้กับ `membership_id` ที่มี `role='scorekeeper'` ภายใน `event_id` เดียวกันเท่านั้น (ระบบป้องกันการมอบหมายให้ Role อื่นหรือกีฬาข้ามงาน) · **ข้อกำหนดที่รับรอง:** มอบหมายสิทธิ์ผู้บันทึกคะแนนระดับ `sport_id` ในตาราง `scorekeeper_assignments` (`DEC-BIZ-010`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน `PERM-ACC-02`, มี Membership ที่ `role='scorekeeper'` และ `sport_id` ในงานเดียวกัน |
| **เหตุการณ์กระตุ้น** | Event Admin มอบหมายหรือถอนชนิดกีฬาให้ Scorekeeper |
| **ขั้นตอนหลัก** | 1) ตรวจว่า `membership_id` มี `role='scorekeeper'` และ `sport_id` อยู่ `event_id` เดียวกัน 2) บันทึก/ลบใน `scorekeeper_assignments` 3) บันทึก Audit Log |
| **ขั้นตอนทางเลือก** | มอบหมายหลายชนิดกีฬาให้ Scorekeeper คนเดียว |
| **การจัดการข้อยกเว้น** | ผูกให้ Role อื่นที่ไม่ใช่ Scorekeeper หรือกีฬาข้ามงาน → `422/403` |
| **ผลลัพธ์หลังดำเนินการ** | Layer 4 `checkSportScope` บังคับสิทธิ์ได้ทันทีตามตารางมอบหมาย |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-ACC-02, scorekeeper_assignments, sports, T06 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-35`:** Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Sport Scope Assignment & Cross-Sport Rejection Test (T06) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-13.4: การควบคุมวงจรชีวิตงานกีฬา (Draft / Active / Archived)

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-13.4` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-036`)* |
| **ชื่อข้อกำหนด** | การควบคุมวงจรชีวิตงานกีฬา (Draft / Active / Archived) |
| **รายละเอียด** | Super Admin เปลี่ยนสถานะงานตาม State Machine (`draft/pending/active/suspended/archived`) โดย Layer 2 บังคับสิทธิ์อ่าน/เขียนตามสถานะและ `is_public` · **ข้อกำหนดที่รับรอง:** ควบคุมวงจรชีวิตงาน `draft → active → archived` (ใช้ Archive แทน Hard Delete — `DEC-DB-003`) |
| **ผู้ใช้งานหลัก** | แอดมินกลาง (`ROLE-05`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Super Admin ผ่าน `PERM-EVT-01` |
| **เหตุการณ์กระตุ้น** | Super Admin เปลี่ยนสถานะงาน (`draft\|pending\|active\|suspended\|archived`) |
| **ขั้นตอนหลัก** | 1) ตรวจความถูกต้องของ State Transition (`DEC-BIZ-010`) 2) อัปเดต `events.status` และบันทึก Audit Log 3) Layer 2 บังคับ Read-only (`archived`) หรือปิดการเข้าถึง (`suspended`) ทันที |
| **ขั้นตอนทางเลือก** | ปลดระงับงานกลับเป็น `active` พร้อมบันทึกเหตุผล |
| **การจัดการข้อยกเว้น** | Transition ผิดลำดับ → `409`; Event Admin พยายามเปลี่ยนสถานะเอง → `403` |
| **ผลลัพธ์หลังดำเนินการ** | วงจรชีวิตงานถูกควบคุมอย่างเป็นระบบทุก Endpoint |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-EVT-01, events, T11 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-36`:** Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Event State Transition & Layer 2 Access Enforcement Test (T11) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.14 การควบคุมการรับสมัครและการสร้างสายแข่งแบบกำหนดเอง

#### FR-14.1: การควบคุมช่วงเวลารับสมัครและการอนุมัติสิทธิ์นักกีฬา

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-14.1` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-037`)* |
| **ชื่อข้อกำหนด** | การควบคุมช่วงเวลารับสมัครและการอนุมัติสิทธิ์นักกีฬา |
| **รายละเอียด** | Event Admin กำหนดวันเวลาเปิด-ปิดรับสมัคร และตรวจสอบอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลให้นักกีฬาที่ Team Manager ส่งเข้ามา · **ข้อกำหนดที่รับรอง:** ตรวจช่วงเวลารับสมัคร อนุมัติ `is_verified=true` และบันทึก PDPA Consent (`DEC-BIZ-005`, `DEC-BIZ-014`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`), ผู้จัดการทีม (`ROLE-03`) |
| **ลำดับความสำคัญและระยะ** | **ควรจะมี (Should Have)** (ระยะที่ 2 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน `PERM-ATH-02` ในงานตนเอง |
| **เหตุการณ์กระตุ้น** | Event Admin ตั้งช่วงเวลาเปิด-ปิดรับสมัคร หรือตรวจสอบอนุมัติ/ปฏิเสธรายชื่อนักกีฬา |
| **ขั้นตอนหลัก** | 1) กำหนด `registration_open_at`/`registration_close_at` 2) ตรวจเอกสาร/รูปถ่ายนักกีฬา 3) กดอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลและแจ้ง Team Manager (`DEC-BIZ-005`) |
| **ขั้นตอนทางเลือก** | อนุมัติแบบกลุ่ม (Bulk Verify) สำหรับนักกีฬาที่ผ่านเกณฑ์ครบ |
| **การจัดการข้อยกเว้น** | ปฏิเสธโดยไม่ระบุเหตุผล → `422` |
| **ผลลัพธ์หลังดำเนินการ** | เฉพาะนักกีฬาที่ผ่านอนุมัติเท่านั้นที่ออก E-ID และลงสนามได้ |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-ATH-01, PERM-ATH-02, events, athletes, T02 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-37`:** Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Registration Window Boundary & Approval/Rejection Flow Test (T02) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-14.2: การสร้างสายแข่งขันและกำหนดทีมวาง/บายแบบกำหนดเองในระยะที่ 1

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-14.2` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-038`)* |
| **ชื่อข้อกำหนด** | การสร้างสายแข่งขันและกำหนดทีมวาง/บายแบบกำหนดเองในระยะที่ 1 |
| **รายละเอียด** | Event Admin จัดการ `entries` (`group_name`, `seed_number`, `status`) และสร้าง/เชื่อมโยงสายแข่ง (`matches.next_match_id`, `loser_next_match_id`, `is_bye`) แบบ Manual พร้อมตรวจป้องกัน Cycle · **ข้อกำหนดที่รับรอง:** สร้างสายแข่งและวาง Bye ให้ทีมวางอันดับต้นแบบกำหนดเองได้ในระยะที่ 1 โดยไม่ต้องรอ Auto-Scheduler (`DEC-BIZ-004`, `DEC-BIZ-015`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน `PERM-TEAM-01` และมี `divisions`/`teams` ในงานแล้ว |
| **เหตุการณ์กระตุ้น** | Event Admin จัดกลุ่ม, วาง Seed หรือสร้างสายแข่ง Knockout + Bye แบบ Manual (Phase 1) |
| **ขั้นตอนหลัก** | 1) กำหนด `entries.group_name` และ `seed_number` 2) สร้าง `matches` พร้อมผูก `next_match_id`, `loser_next_match_id` และ `is_bye` 3) ระบบตรวจป้องกัน Cycle และการเชื่อมข้าม Division (`DBA-29`) |
| **ขั้นตอนทางเลือก** | แก้ไขสายแข่งก่อนแมตช์แรกเริ่มแข่ง |
| **การจัดการข้อยกเว้น** | พบ Loop/Cycle ใน `next_match_id` หรือเชื่อมข้ามรุ่น → ปฏิเสธ `422` |
| **ผลลัพธ์หลังดำเนินการ** | Phase 1 สามารถสร้างสายแข่งและวาง Bye ใช้งานได้จริงโดยไม่ต้องรอ Phase 3 |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-TEAM-01, entries, matches, T03a, T05a |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-38`:** Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.15 การรับรองผล ข้อยกเว้นการแข่งขัน การพิจารณาข้อพิพาท และการเพิกถอนเกียรติบัตร

#### FR-15.1: กระบวนการรับรองผลการแข่งขัน 6 สถานะโดยแอดมินสถาบัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-15.1` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-039`)* |
| **ชื่อข้อกำหนด** | กระบวนการรับรองผลการแข่งขัน 6 สถานะโดยแอดมินสถาบัน |
| **รายละเอียด** | ควบคุมการเปลี่ยนสถานะผล `pending → live_provisional → submitted → verified → official` พร้อมระบุผู้ส่ง ผู้ยืนยัน และกฎ Segregation of Duties · **ข้อกำหนดที่รับรอง:** รับรองผล 6 สถานะ (`pending → live_provisional → submitted → verified → official` + `disputed`); แอดมินสถาบันสามารถกรอกและยืนยันเองได้โดยบันทึก `audit_logs` (`DEC-BIZ-007 Option A`, `DEC-BIZ-008`) |
| **ผู้ใช้งานหลัก** | ผู้บันทึกคะแนน (`ROLE-02`), แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Scorekeeper (`PERM-MAT-02`) ส่งผลแล้ว และ Event Admin (`PERM-MAT-03`) ตรวจสอบ |
| **เหตุการณ์กระตุ้น** | Scorekeeper กดส่งผล (`submitted`) และ Event Admin กดยืนยัน (`verified`) / รับรอง (`official`) |
| **ขั้นตอนหลัก** | 1) บันทึก `reported_by` ตอนส่งผล 2) ตรวจกฎ Maker-Checker (`DEC-BIZ-008`) 3) บันทึก `verified_by` และเปลี่ยน `result_status` ตาม State Machine (`DEC-BIZ-007`) 4) Trigger Auto-Advance และ Notification ตามสถานะที่อนุมัติ |
| **ขั้นตอนทางเลือก** | โหมด Fast-Track ต่อ Event หากอนุมัติ Option C ใน `DEC-BIZ-007` |
| **การจัดการข้อยกเว้น** | Scorekeeper พยายามเรียก Endpoint ยืนยันผล → `403`; ข้ามลำดับสถานะ → `409` |
| **ผลลัพธ์หลังดำเนินการ** | ผลการแข่งขันผ่านการรับรองอย่างโปร่งใสพร้อมหลักฐานผู้ส่งและผู้ยืนยัน |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-MAT-02, PERM-MAT-03, BR-007, matches, match_entries, T04, T07 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-39`:** Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Result State Machine + Unauthorized Verify Negative Test (T04, T07) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-15.2: การบันทึกข้อยกเว้นการแข่งขันและการเลื่อนตารางแข่ง

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-15.2` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-040`)* |
| **ชื่อข้อกำหนด** | การบันทึกข้อยกเว้นการแข่งขันและการเลื่อนตารางแข่ง |
| **รายละเอียด** | Event Admin บันทึกผล `walkover`, `forfeit`, `disqualified`, ยกเลิก (`cancelled`) หรือเลื่อนแข่ง/ย้ายสนาม (`postponed` → ตรวจชนเวลาใหม่ + แจ้งเตือน) พร้อมบันทึกเหตุผลใน Audit Log · **ข้อกำหนดที่รับรอง:** บันทึกกรณี `walkover`, `dq`, `cancelled`, `postponed` พร้อมตรวจเวลาชนใหม่ด้วย `duration_minutes` (`DEC-BIZ-004`, `DEC-BIZ-006`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`) |
| **ลำดับความสำคัญและระยะ** | **จำเป็นต้องมี (Must Have)** (ระยะที่ 1 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน `PERM-SCH-01` / `PERM-MAT-03` |
| **เหตุการณ์กระตุ้น** | เกิดเหตุไม่ปกติหน้าสนาม (ทีมไม่มาแข่ง, ถูกตัดสิทธิ์, ยกเลิก, ฝนตกเลื่อนสนาม) |
| **ขั้นตอนหลัก** | 1) เลือกประเภทข้อยกเว้น (`walkover\|forfeit\|disqualified\|cancelled\|postponed`) พร้อมระบุเหตุผล 2) หาก Walkover/DQ ใช้ Default Score/ผลต่อ Standings ตามกติการุ่น (`DEC-BIZ-004`) 3) หากเลื่อนแข่งให้ตรวจเวลาชนใหม่และส่งแจ้งเตือน (`FR-10.1`) 4) บันทึก Audit Log |
| **ขั้นตอนทางเลือก** | ย้ายสนามโดยคงเวลาเดิม |
| **การจัดการข้อยกเว้น** | เวลาใหม่ชนกับแมตช์อื่น → แจ้งเตือน Conflict (`FR-05.2`); ไม่มีเหตุผล → `422` |
| **ผลลัพธ์หลังดำเนินการ** | เหตุการณ์พิเศษหน้าสนามถูกบันทึกและคำนวณผลต่อเนื่องอย่างถูกต้อง |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-SCH-01, PERM-MAT-03, BR-004, matches, match_entries, entries, T28 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-40`:** Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-15.3: การพิจารณาและตัดสินคำร้องทักท้วงผลการแข่งขันโดยแอดมินสถาบัน

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-15.3` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-041`)* |
| **ชื่อข้อกำหนด** | การพิจารณาและตัดสินคำร้องทักท้วงผลการแข่งขันโดยแอดมินสถาบัน |
| **รายละเอียด** | Event Admin ตรวจสอบคำร้อง `disputes` พร้อมไฟล์หลักฐาน และตัดสินรับคำร้อง (`uphold` → เปิดปลดล็อกแก้ผล) หรือปฏิเสธ (`dismiss`) พร้อมเหตุผลและแจ้งผลกลับไปยัง Team Manager · **ข้อกำหนดที่รับรอง:** พิจารณาตัดสินคำร้องทักท้วงภายในกรอบ 30 นาทีหลัง `verified` และปลดระงับการออก E-Cert เมื่อตัดสินแล้ว (`DEC-BIZ-011`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`), ผู้จัดการทีม (`ROLE-03`) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Event Admin ผ่าน `PERM-DSP-02` และมีคำร้อง `disputes.status='open'` |
| **เหตุการณ์กระตุ้น** | Event Admin ตรวจสอบคำร้องทักท้วงผลและบันทึกคำตัดสิน |
| **ขั้นตอนหลัก** | 1) ตรวจเหตุผลและ `dispute_attachments` 2) เลือกตัดสิน `upheld` (รับคำร้อง → เปิดทางปลดล็อกแก้ผล) หรือ `dismissed` (ยกคำร้อง → ปลดระงับเดินหน้าต่อ) พร้อม `decision_note` 3) บันทึก `reviewed_by`/`resolved_at` และแจ้ง Team Manager |
| **ขั้นตอนทางเลือก** | เปลี่ยนสถานะเป็น `under_review` ระหว่างเรียกสอบพยาน |
| **การจัดการข้อยกเว้น** | ตัดสินโดยไม่ระบุ `decision_note` → `422`; ตัดสินคำร้องที่ปิดไปแล้ว → `409` |
| **ผลลัพธ์หลังดำเนินการ** | คำร้องทักท้วงปิดกระบวนการพร้อมบันทึกหลักฐานครบถ้วน |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-DSP-02, BR-008, disputes, audit_logs, T26 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-41`:** Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Dispute End-to-End Resolution & Freeze Release Test (T26) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

#### FR-15.4: การเพิกถอนเกียรติบัตรออนไลน์และแสดงสถานะถูกเพิกถอนผ่าน QR

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-15.4` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-042`)* |
| **ชื่อข้อกำหนด** | การเพิกถอนเกียรติบัตรออนไลน์และแสดงสถานะถูกเพิกถอนผ่าน QR |
| **รายละเอียด** | หน้าสาธารณะตรวจสอบ `verify_code` แสดงสถานะ `Valid` หรือ `Revoked` (พร้อมเหตุผล/วันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist และมี Rate Limiting · **ข้อกำหนดที่รับรอง:** เพิกถอน E-Cert อัตโนมัติเมื่อเกิด Cascade Reset และแสดงสถานะถูกเพิกถอน (`REVOKED`) ทันทีเมื่อสแกน QR เดิม (`DEC-BIZ-009 Option A`) |
| **ผู้ใช้งานหลัก** | แอดมินสถาบัน (`ROLE-04`), ผู้ชมทั่วไป (`ROLE-01`) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | มี `certificates.verify_code` ที่ออกโดยระบบ |
| **เหตุการณ์กระตุ้น** | บุคคลทั่วไปสแกน QR บน E-Certificate หรือ Event Admin สั่งเพิกถอนเกียรติบัตร |
| **ขั้นตอนหลัก** | 1) หน้าสาธารณะตรวจ `verify_code` ภายใต้ Rate Limit แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อมวันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist (`DEC-BIZ-014`) 2) Event Admin เพิกถอนได้เมื่อผลเปลี่ยน (`DEC-BIZ-009`) |
| **ขั้นตอนทางเลือก** | ออกเกียรติบัตรฉบับใหม่พร้อม `verify_code` ใหม่หลังแก้ผลเสร็จ |
| **การจัดการข้อยกเว้น** | รหัสไม่พบ → `404` (ข้อความทั่วไปกัน Enumeration); เรียกถี่เกินเกณฑ์ → `429` |
| **ผลลัพธ์หลังดำเนินการ** | ตรวจสอบความถูกต้องและสถานะการเพิกถอนเกียรติบัตรได้แบบ Real-Time |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-PLC-01, PERM-CRT-02, certificates, T05b |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-42`:** Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |


### 3.16 รายงานรวมระดับแพลตฟอร์มข้ามสถาบัน

#### FR-16.1: รายงานภาพรวมระดับแพลตฟอร์มข้ามสถาบันสำหรับแอดมินกลาง

| หัวข้อ | รายละเอียดข้อกำหนด (`v1.2.0-RC` — `NestJS + Next.js`) |
|---|---|
| **รหัสข้อกำหนด** | `FR-16.1` *(ข้อกำหนดเพิ่มเติมที่รับรอง · `CHG-043`)* |
| **ชื่อข้อกำหนด** | รายงานภาพรวมระดับแพลตฟอร์มข้ามสถาบันสำหรับแอดมินกลาง |
| **รายละเอียด** | Super Admin ดูภาพรวมและ Export สถิติระดับแพลตฟอร์ม (จำนวนงาน, จำนวนนักกีฬา, จำนวนแมตช์, สถานะงานทุกสถาบัน) ผ่าน Platform Endpoint ที่ไม่ผูก `event_id` เดียว · **ข้อกำหนดที่รับรอง:** แสดงรายงานสถิติรวมข้ามสถาบันเฉพาะแอดมินกลาง (`DEC-BIZ-013`) |
| **ผู้ใช้งานหลัก** | แอดมินกลาง (`ROLE-05`) |
| **ลำดับความสำคัญและระยะ** | **เพิ่มเติมได้ (Could Have)** (ระยะที่ 3 · Fullstack `NestJS` + `Next.js`) |
| **เงื่อนไขก่อนดำเนินการ** | Super Admin ผ่าน `PERM-PLT-01` (Platform Endpoint ไม่ผูก `event_id` เดียว) |
| **เหตุการณ์กระตุ้น** | Super Admin เปิดหน้าแดชบอร์ดสรุประดับแพลตฟอร์มหรือสั่ง Export |
| **ขั้นตอนหลัก** | 1) รวบรวมสถิติทุกสถาบัน (จำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์) 2) แสดงผลและรองรับ Export ตามข้อกำหนด (`DEC-BIZ-013`) |
| **ขั้นตอนทางเลือก** | กรองตามปีการศึกษาหรือสถานะงาน |
| **การจัดการข้อยกเว้น** | Event Admin หรือ Role อื่นพยายามเข้าถึง → `403` |
| **ผลลัพธ์หลังดำเนินการ** | Super Admin เห็นภาพรวมทั้งแพลตฟอร์มโดยไม่เปิดเผย PII เกินจำเป็น |
| **เอนทิตี กฎ และสิทธิ์ที่เกี่ยวข้อง** | PERM-PLT-01, events, matches, athletes, T29 |
| **การตัดสินใจที่อ้างอิง** | `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` |
| **เกณฑ์ตรวจรับ** | **`AC-FR-43`:** Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 *(รายละเอียดใน `09_Acceptance_Criteria.md`)* |
| **วิธีการทดสอบ** | Platform Report Aggregation & Role Isolation Test (T29) |
| **สถานะข้อกำหนด** | **`APPROVED (Baseline v1.0.0) / CR-001 Localized`** |

### 3.17 การแข่งขันทักษะวิชาการตาม CR-002

| รหัส | พฤติกรรมที่ต้องรองรับ |
| --- | --- |
| FR-ACA-01 | Event Admin สร้าง แก้ไข ค้นหา และกรองรายการด้วยหมวดกีฬา หรือทักษะวิชาการ โดยกำหนดรูปแบบการสมัครแบบทีม หรือบุคคลต่อรายการ |
| FR-ACA-02 | Event Admin สร้างรุ่น แนบระเบียบ กำหนดโควตาและสถานที่ ใช้ทีมเดิมลงสมัครประเภททีม และเลือกผู้เข้าแข่งขันจากรายชื่อของทีมนั้นสำหรับประเภทบุคคล |
| FR-ACA-03 | Event Admin ใช้ตัวจัดตารางสร้างรอบจัดอันดับของรุ่นคะแนนหรือเวลา บันทึกผลรวมรายรายการสมัคร แล้วส่ง ตรวจรับรอง และประกาศผลด้วยกระบวนการเดิม |
| FR-ACA-04 | ผู้ชมค้นพบรายการทักษะวิชาการในหน้ารายการแข่งขัน ดูระเบียบ ตาราง และรายละเอียดผลพร้อมสถานะการรับรอง |

### 3.18 รายละเอียดเพิ่มเติมเพื่อการตรวจรับ

| รหัส | พฤติกรรมที่ต้องรองรับ | ขยายจาก |
| --- | --- | --- |
| FR-FAN-01 | ผู้ชมเลือกและถอนทีมโปรดได้หลายทีม แยกตามงานโดยไม่ต้องเข้าสู่ระบบ หากบันทึกถาวรไม่ได้ให้แจ้งว่าจำเฉพาะครั้งนี้ | FR-09.1 |
| FR-SYNC-01 | ผู้บันทึกส่งคิวคะแนนตามลำดับต่อแมตช์ แสดงผลแต่ละคำสั่งและเก็บรายการที่ยังไม่สำเร็จให้ตรวจสอบก่อนส่งใหม่ | FR-06.2, FR-06.3 |
| FR-SCOPE-01 | งานส่วนตัวให้ผู้บันทึกและผู้จัดการทีมอ่านข้อมูลผ่านบัญชีที่มีสิทธิ์ในงานเท่านั้น | FR-12.1, FR-13.3 |
| FR-OBS-01 | ผู้ดูแลงานเปลี่ยนโทเค็น OBS รายแมตช์ได้ แยกสิทธิ์ดูภาพซ้อนออกจากสิทธิ์บันทึกคะแนน | FR-07.2 |
| FR-TIME-01 | ระบบต้องสงวนเวลาทักท้วงให้ครบ 30 นาทีหลัง verified ก่อนประกาศ official สำหรับแมตช์ที่ผ่านการรับรอง | BR-008, FR-15.1, FR-15.3 |

## บทที่ 4 — ข้อกำหนดเชิงคุณภาพ 14 ข้อ

| รหัส NFR | หมวดหมู่ | รายละเอียดข้อกำหนด | เกณฑ์ชี้วัดที่ได้รับอนุมัติ | วิธีการตรวจสอบ | ลำดับความสำคัญ | หลักฐานอ้างอิง |
|---|---|---|---|---|---|---|
| `NFR-01` | ความง่ายในการใช้งาน | พัฒนาด้วย `Next.js` (`Tailwind CSS` + `shadcn/ui`) แบบ Mobile-First PWA (`Serwist`) สำหรับผู้ชมและผู้บันทึกคะแนน พร้อมหน้าหลังบ้านแบบ Responsive | มือถือ `360–430px`, แท็บเล็ต `768px`, เดสก์ท็อป `1280px+`; ปุ่มกด `>= 44px`; กรอกผลใน `<= 3` ขั้นตอน (เลือกแมตช์→กด +/-→บันทึก); อัตราทำสำเร็จ `>= 95%`; ติดตั้ง PWA ได้ | ทดสอบใช้งานจริง + Lighthouse PWA (`T04`, `AC-NFR-01`) | จำเป็นต้องมี | `DEC-BIZ-018` |
| `NFR-02` | ประสิทธิภาพ | ความเร็วโหลดหน้าเว็บ, การตอบสนอง API ของ `NestJS` Modular Monolith, คะแนนสด (Socket.IO + Redis) และการบีบอัดภาพ (`sharp`) | โหลดหน้าหลัก 4G `<= 2 วินาที`; REST API `p95 <= 500ms` (`p99 <= 1000ms`) ที่ `500` ผู้ใช้พร้อมกัน; WebSocket `<= 1 วินาที`; รูปแสดงผล WebP `<= 300KB` (รับต้นฉบับ `<= 2MB`) | Lighthouse 4G + k6 Load Test (`T04`, `T30`, `AC-NFR-02`) | จำเป็นต้องมี | `DEC-BIZ-016` |
| `NFR-03` | ความปลอดภัย | การป้องกันข้อมูล การยืนยันตัวตน และการแยกข้อมูลข้ามสถาบัน (`argon2`, `@nestjs/jwt`, `helmet`, `@nestjs/throttler`, `otplib`, `file-type`) | HTTPS (`Caddy`/`Nginx`); `Argon2id`; JWT Access `15 นาที` + Refresh Rotation `7 วัน` (`HttpOnly; Secure; SameSite=Lax`); NestJS Guards 4.5 ชั้น + `TenantPrismaService` PostgreSQL RLS; รหัสผ่าน `>= 10` ตัว; Rate Limit `5 ครั้ง/15 นาที` + Lockout `15 นาที`; ตรวจ Magic Bytes ไฟล์; Helmet Headers; MFA (TOTP) ทางเลือกสำหรับแอดมินกลาง; กรอง XSS | ชุดทดสอบความปลอดภัยอัตโนมัติ (`T06`, `AC-NFR-03`) | จำเป็นต้องมี | `DEC-SEC-001`–`006` |
| `NFR-04` | ความเชื่อถือได้ | การทำงานโหมดออฟไลน์ (`Serwist` + `Dexie.js`) และความสมบูรณ์ของ Transaction | คิวออฟไลน์ IndexedDB (`Dexie.js`, TTL `24 ชั่วโมง`, ลองซ้ำสูงสุด `5` ครั้งแบบ Exponential Backoff); Optimistic Locking `version` + `client_request_id` (Server-wins พร้อมแจ้ง Conflict); ACID Transaction สำหรับยืนยันผล/เลื่อนสาย/Cascade; `0` บันทึกซ้ำ / `0` ข้อมูลหาย | ทดสอบตัดเน็ตและจำลอง Error กลาง Transaction (`T05a`, `T07`, `T10`, `AC-NFR-04`) | จำเป็นต้องมี | `DEC-TECH-003`, `DEC-BIZ-009` |
| `NFR-05` | การเข้าถึงได้ | มาตรฐานการเข้าถึงเนื้อหาและความต่างสีอัตโนมัติ | **WCAG 2.1 Level AA**; ค่าความต่างสี `>= 4.5:1` อัตโนมัติทุกสีธีม; แสดงข้อความ/ไอคอนคู่สีเสมอ; รองรับ Keyboard Navigation และ Screen Reader บนหน้าสาธารณะและฟอร์มกรอกผล | Lighthouse Accessibility `>= 90` + `@axe-core/playwright` + WAVE + ทดสอบ Tab/ARIA (`T09`, `AC-NFR-05`) | จำเป็นต้องมี | `VERSPORT-NFR-05` |
| `NFR-06` | การรองรับการขยายตัว | รองรับหลายสถาบันและผู้ชมพร้อมกันบนฐานข้อมูลเดียว (ขยายแนวนอนด้วย `@socket.io/redis-adapter`) | รองรับ **`500` ผู้ใช้พร้อมกันทั้งแพลตฟอร์ม** (`100+` การเชื่อมต่อ WebSocket ต่อแมตช์), สูงสุด **`5` งานที่เปิดพร้อมกัน**, **`20` แมตช์สดพร้อมกัน**, และ **`32` ทีมต่อรุ่น** (ค่าเริ่มต้น `4–6` ทีม) | k6 Stress Test (`Error Rate < 1%`) + `EXPLAIN ANALYZE` (`T30`, `AC-NFR-06`) | จำเป็นต้องมี | `VERSPORT-NFR-06` |
| `NFR-07` | ความสะดวกในการติดตั้ง | ติดตั้งเครื่องใหม่ด้วย Docker Compose (`Caddy`/`Nginx` + `apps/web` + `apps/api` + `apps/worker` + `PostgreSQL 16` + `Redis 7+` + `MinIO` dev) ผ่าน `pnpm`/`Turborepo` | `.env` + Docker Compose (รวม `pull`/`build` โดยไม่ใช้ Puppeteer/Chromium) + Prisma Migration + Seed (1 งาน, 4–6 ทีม, 3 กีฬา, 10 แมตช์, 2 แอดมิน) + Smoke Test (`Login→หน้าแรก→/health`) เสร็จใน **`<= 15 นาที`** ทั้ง `2` รอบ บน `2 vCPU / 4 GB RAM / >= 50 Mbps` | ซ้อมติดตั้งบนเครื่องเปล่า 2 รอบ (`T08`, `AC-NFR-07`) | ควรจะมี | `NFRA-09` (8/8) |
| `NFR-08` | ความพร้อมใช้งาน | ความต่อเนื่องในการให้บริการช่วงวันแข่งขัน | **`>= 99.5%` uptime** ในช่วงวันจัดงาน (`07:00–21:00 น.`); ปิดปรับปรุงระบบได้เฉพาะช่วง `01:00–05:00 น.` เท่านั้น | ระบบเฝ้าระวัง Uptime + `@nestjs/terminus` `/health` (`T30`, `AC-NFR-08`) | จำเป็นต้องมี | `VERSPORT-NFR-08` |
| `NFR-09` | การสำรองและกู้คืน | ระบบสำรองข้อมูลและการกู้คืนเมื่อเกิดเหตุขัดข้อง | WAL Archiving รายวัน + **RPO `<= 15 นาที`**, **RTO `<= 60 นาที`**, เก็บ Off-site Backup `30 วัน`, ซ้อมกู้คืนลง Staging อย่างน้อย `1` ครั้งก่อนวันแข่งขัน | ซ้อมกู้คืนบน Staging จับเวลา `<= 60 นาที` (`T30`, `AC-NFR-09`) | จำเป็นต้องมี | `VERSPORT-NFR-09` |
| `NFR-10` | ความเป็นส่วนตัว (PDPA) | การคุ้มครองข้อมูลส่วนบุคคลตามกฎหมาย PDPA | เก็บข้อมูลส่วนบุคคล **`365 วัน`** หลังปิดงานแล้วทำ Anonymize ผ่าน `@nestjs/schedule` ใน `apps/worker` โดยไม่กระทบยอดเหรียญ; หน้าตรวจ E-Cert แสดงเฉพาะ Whitelist (`ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`) ห้ามแสดงรหัสนักศึกษาเต็ม; บังคับเก็บ Consent ก่อนบันทึกนักกีฬา | ตรวจรายการ PDPA และตรวจสอบ Payload ของ Public API (`T05b`, `T30`, `AC-NFR-10`) | จำเป็นต้องมี | `VERSPORT-NFR-10` |
| `NFR-11` | การเฝ้าระวังและบันทึก Log | บันทึก Log มาตรฐานและการแจ้งเตือนความผิดปกติ | Structured JSON Logs (`nestjs-pino` เก็บ `90 วัน`, ห้ามรั่ว Secret/PII), `/health` (`@nestjs/terminus`), Metrics (`prom-client`), แจ้งเตือนผ่าน Prometheus/`@sentry/nestjs` เมื่อ `5xx > 2%` หรือ `p95 > 1s` ต่อเนื่อง `5 นาที`, ตอบสนองใน `<= 15 นาที` วันแข่งขัน | จำลองเหตุขัดข้องและตรวจการตัดข้อมูลลับใน Log (`T30`, `AC-NFR-11`) | ควรจะมี | `DEC-TECH-006` |
| `NFR-12` | ความเข้ากันได้ | ความเข้ากันได้ของอุปกรณ์และเบราว์เซอร์ | iOS `16+` (Safari), Android `11+` (Chrome `110+`), เดสก์ท็อป Chrome/Edge/Firefox 2 เวอร์ชันล่าสุด, OBS Studio `29+` | ทดสอบบนอุปกรณ์จริงตามตาราง Device Matrix (`T04`, `T10`, `AC-NFR-12`) | ควรจะมี | `DEC-BIZ-018` |
| `NFR-13` | ความสามารถในการดูแลรักษา | คุณภาพโค้ด เอกสาร API และ CI Pipeline (`GitHub Actions`) | Unit/Integration Test Coverage **`>= 70%`** บน Core Logic (Bracket, RBAC, Tenant Isolation) ด้วย `Jest` + `@nestjs/testing` + `Supertest` และ E2E ด้วย `Playwright`; CI ผ่าน ESLint + Prettier + `tsc --noEmit` + Tests; สร้าง OpenAPI 3.1 อัตโนมัติผ่าน `@nestjs/swagger` | เกณฑ์คุณภาพ CI/CD Pipeline (`CI Gate`, `AC-NFR-13`) | ควรจะมี | `DEC-TECH-006`, `CR-001` |
| `NFR-14` | การเชื่อมต่อและภาษาไทย | การเชื่อมต่อบริการแจ้งเตือนและการแสดงผลภาษาไทย | Transactional Outbox (`@nestjs/bullmq` ใน `apps/worker`) ส่ง LINE Messaging API (`@line/bot-sdk`, ตัด LINE Notify) และ Web Push VAPID (`web-push`, Timeout `5 วินาที`, Retry `3` ครั้ง, ไม่ส่งซ้ำ); UI แสดงวันที่ พ.ศ. (`dayjs`) และจัดเก็บใน DB เป็น ISO-8601 UTC | ทดสอบความผิดพลาดของ Provider และตรวจรูปแบบวันเวลา (`T25`, `AC-NFR-14`) | เพิ่มเติมได้ | `DEC-TECH-004`, `DEC-BIZ-018` |

### 4.1 หลักฐานประกอบการตรวจรับ

ทดสอบ T04 และ T10 แยกช่วงออฟไลน์ออกจากเวลาส่งผลหลังเซิร์ฟเวอร์บันทึก เก็บเวลาที่บันทึกสำเร็จและเวลาที่ผู้ชมกับ OBS แสดงผลแยกกัน สำหรับ T30 ให้แนบจำนวนผู้ใช้พร้อมกัน ระยะเวลา ค่า latency อัตราผิดพลาด และผลกู้คืนเทียบเกณฑ์ NFR ที่เกี่ยวข้อง บันทึกสภาพแวดล้อมและรุ่นซอฟต์แวร์ทุกครั้ง ปิดบังโทเค็นและข้อมูลส่วนบุคคลในหลักฐาน

## บทที่ 5 — ส่วนเชื่อมต่อและข้อผิดพลาด

### 5.1 ข้อกำหนดส่วนเชื่อมต่อภายนอก 21 รายการ (`SRS-IF-*`)

| รหัสส่วนเชื่อมต่อ | หมวดหมู่ | รายละเอียดข้อกำหนด (`NestJS` + `Next.js`) | วิธีการตรวจสอบ |
|---|---|---|---|
| `SRS-IF-UI-01` | ส่วนติดต่อผู้ใช้ (`Next.js`) | หน้าสาธารณะสำหรับผู้ชมและ Fan Mode ต้องออกแบบแบบ Mobile-First (`Tailwind CSS` + `shadcn/ui`, Viewport `360px–430px` confirmed จาก `NFR-01`), รองรับ Dynamic CSS Theme Engine ตาม `events.theme_config`, Auto-Contrast `>= 4.5:1` (`NFR-05`), และติดตั้งเป็น PWA ได้ด้วย `Serwist` | Responsive Browser Test + Lighthouse PWA & `@axe-core/playwright` Accessibility Audit |
| `SRS-IF-UI-02` | ส่วนติดต่อผู้ใช้ (`Next.js`) | หน้าบันทึกคะแนนสำหรับ Scorekeeper ต้องมีปุ่มกด `+/-` ขนาด `>= 44px`, ออกแบบให้กรอกผลได้ใน `<= 3 ขั้นตอน`, มี High-Contrast ใช้งานกลางแจ้งได้, มีตัวบ่งชี้สถานะ Online/Offline Queue (`Zustand` + `Dexie.js`) และรองรับกล้องสแกน QR Check-in (`html5-qrcode` — `FR-06.1..06.3`) | Field Usability Test on Physical iOS/Android Devices (`T04`, `T10`) |
| `SRS-IF-UI-03` | ส่วนติดต่อผู้ใช้ (`Next.js`) | หน้าหลังบ้านสำหรับตั้งค่างาน/Theme Studio (พร้อม Live Mobile Preview), CMS, จัดการนักกีฬา, จัดตาราง/Bracket, ยืนยัน/ปลดล็อกผล, จัดการข้อพิพาท และดู Audit Log (`React Hook Form` + `Zod` + `TanStack Query`) ต้องรองรับ Desktop/Tablet Viewport *(Breakpoints ขั้นต่ำ = ตามเกณฑ์ Baseline)* | Cross-Browser Desktop UI Functional Test |
| `SRS-IF-UI-04` | ส่วนติดต่อผู้ใช้ (`Next.js`) | หน้าเว็บสำหรับ OBS Browser Source (`/obs/overlay/:token`) ต้องมีพื้นหลังโปร่งใส (Transparent Background), แสดงชื่อทีม โลโก้ สีประจำทีม เวลา และสกอร์สด, อนุญาต Framing เฉพาะ Route นี้ และอัปเดตคะแนน `<= 1 วินาที` ผ่าน `socket.io-client` (`FR-07.2`) | OBS Studio Browser Source Integration & Latency Test (`T04`) |
| `SRS-IF-UI-05` | ส่วนติดต่อผู้ใช้ (`Next.js`) | หน้า Landing สาธารณะจากการสแกน Venue QR (`FR-05.1`) และ QR ตรวจสอบ E-Certificate (`FR-08.4`, `FR-15.4`) ต้องเปิดใช้งานได้แบบ Zero-Login โดยแสดงเฉพาะข้อมูลที่ผ่าน PDPA Whitelist และระบุสถานะ `VALID` หรือ `REVOKED` ชัดเจน | Public QR Scan, Revocation & PII Redaction Audit (`T05b`, `T18`) |
| `SRS-IF-SW-01` | ส่วนเชื่อมต่อซอฟต์แวร์ (`NestJS`) | Backend (`apps/api` + `apps/worker`) เชื่อมต่อ PostgreSQL 16 (JSONB, ACID Transactions, Composite FKs และ PostgreSQL RLS ตาม `DEC-DB-001`) ผ่าน **Prisma ORM + `TenantPrismaService`** (`DEC-TECH-001`) โดยบังคับ Parameterized Queries 100% | DB Integration Test + Fault Injection + SQL Injection Security Check |
| `SRS-IF-SW-02` | ส่วนเชื่อมต่อซอฟต์แวร์ (`NestJS`) | Backend ใช้ **`Redis 7+` ตัวเดียวทำ 4 หน้าที่** ผ่าน `ioredis`: 1) Real-Time Score Pub/Sub (`@socket.io/redis-adapter`, `FR-07.1`) 2) Real-Time Medal/Standings Cache + Invalidation (`RULE-02`) 3) Rate Limiting Counters (`@nestjs/throttler`) + Token Revocation Cache (`DEC-SEC-003/004`) และ 4) Job Queue (`@nestjs/bullmq`) สำหรับ `apps/worker` | Redis Pub/Sub Latency, Queue & Cache Invalidation Integration Test |
| `SRS-IF-SW-03` | ส่วนเชื่อมต่อซอฟต์แวร์ (`NestJS`) | ระบบจัดเก็บโลโก้, Banner, รูปข่าว/แกลเลอรี (แปลง WebP `<= 300KB` ด้วย `sharp`, รับต้นฉบับ `<= 2MB`), ระเบียบการ PDF, รูปนักกีฬา, ไฟล์หลักฐาน Dispute และ E-Certificate PDF ผ่าน **`@aws-sdk/client-s3`** + Presigner บน **Cloudflare R2 / AWS S3** (Production) และ **MinIO** (Dev/Docker Compose) พร้อมตั้งค่า CORS Allowlist รองรับ `html-to-image`/`html2canvas` (`FR-09.2`) และจำกัดสิทธิ์เข้าถึง PII (`athletes.photo_url`) | Object Storage Upload Validation, CORS & Signed URL Security Test |
| `SRS-IF-SW-04` | ส่วนเชื่อมต่อซอฟต์แวร์ (`NestJS Worker`) | ระบบใช้ **`PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit`** *(งดใช้ Puppeteer/Chromium เพื่อประหยัด RAM บนเครื่อง `4 GB`)* ใน `apps/worker` สำหรับสร้าง Verified E-Certificate PDF (`FR-08.4`) พร้อมฝังฟอนต์ไทย (Sarabun/Prompt) และใช้ **`exceljs`** สำหรับ Official Export XLSX (`FR-12.2`) ตามรูปแบบวันที่ พ.ศ. (`dayjs` — `DEC-BIZ-018`) | Document Rendering & Data Reconciliation Test (`T05b`, `T27`) |
| `SRS-IF-API-01` | ส่วนเชื่อมต่อ API (`NestJS`) | แยก Namespace ชัดเจนระหว่าง Public Tenant API (`/api/v1/public/e/:slug/*`), Authenticated Tenant API (`/api/v1/e/:slug/*`), Platform Admin API (`/api/v1/admin/*`) และ Auth API (`/api/v1/auth/*`); **ห้ามรับ `event_id` จาก Request Body** (`RULE-01`); สร้าง OpenAPI 3.1 Contract อัตโนมัติด้วย `@nestjs/swagger` + `nestjs-zod` | API Contract & Cross-Tenant Parameter Tampering Test (`T06`) |
| `SRS-IF-API-02` | ส่วนเชื่อมต่อ API (`NestJS`) | รองรับ Login, Refresh (HttpOnly Cookie + CSRF Protection), Logout, Logout All Devices และ Change/Reset Password โดยออก Access Token (`15 นาที`) + Refresh Token Rotation (`7 วัน`) ด้วย `@nestjs/jwt` และ `argon2` (`DEC-SEC-003`, `DEC-SEC-004`) | Auth Session Security & CSRF Test (`T06`) |
| `SRS-IF-API-03` | ส่วนเชื่อมต่อ API (`NestJS`) | Endpoint บันทึก/ส่งคะแนน (`/api/v1/e/:slug/matches/:id/score`, `/submit`, `/verify`, `/unlock`) ต้องรองรับ `Idempotency-Key` / `client_request_id` (`RULE-04`) และ `version` / `If-Match` สำหรับ Optimistic Locking ทั้ง Online และ Offline (`DEC-TECH-003`) | Idempotency Replay & Concurrent 409 Conflict Test (`T10`) |
| `SRS-IF-API-04` | ส่วนเชื่อมต่อ API (`NestJS`) | API ทุก Endpoint ต้องคืน Error Response เป็น JSON รูปแบบมาตรฐาน (`code`, `message`, `details`, `request_id`) โดย **ห้ามเปิดเผย Stack Trace, SQL Error หรือข้อมูลภายใน** ใน Production (`RBA-17`) | Negative API Error Fuzzing & Security Review |
| `SRS-IF-API-05` | ส่วนเชื่อมต่อ API (`NestJS`) | จัดเตรียม Endpoint `/health` (`@nestjs/terminus`) ตรวจสอบสถานะแอปพลิเคชันและการเชื่อมต่อ PostgreSQL/Redis และ Metrics (`prom-client`) สำหรับ Container Orchestration และ Monitoring (`NFR-11`) | Health Probe & Fault Simulation Test |
| `SRS-IF-COM-01` | ส่วนเชื่อมต่อการสื่อสาร | การสื่อสารทุกช่องทางระหว่าง Client, OBS, Webhook และ Backend ต้องเข้ารหัสผ่าน HTTPS/TLS ผ่าน Reverse Proxy (`Caddy` Auto-HTTPS หรือ `Nginx` — `NFR-03`) พร้อม HSTS Header (`helmet` — `DEC-SEC-004`) | TLS/SSL Security Scan |
| `SRS-IF-COM-02` | ส่วนเชื่อมต่อการสื่อสาร | ช่องทางส่งคะแนนสดไปยัง Spectator PWA และ OBS Overlay ล็อกใช้ **WebSocket (`@nestjs/websockets` + Socket.IO + `@socket.io/redis-adapter`)** พร้อม Auto-Reconnect, Full State Resync และ **REST Polling Fallback** (`TanStack Query`) รองรับ `100+` concurrent connections ต่อแมตช์ (`DEC-TECH-002`, `NFR-06`) | Real-Time Latency & Reconnect Stress Test (`T04`, `T30`) |
| `SRS-IF-COM-03` | ส่วนเชื่อมต่อการสื่อสาร | สื่อสารระหว่าง UI, Service Worker (`Serwist`) และ IndexedDB (`Dexie.js`) สำหรับคิวส่งคะแนนออฟไลน์ (`FR-06.3`) พร้อมตรวจจับสถานะเครือข่าย (`online`/`offline`) และจัดการ Re-Auth เมื่อ `401` (`DEC-TECH-003`) | Offline Fault Injection & Browser Restart Persistence Test (`T10`) |
| `SRS-IF-INT-01` | การเชื่อมต่อบริการภายนอก | เชื่อมต่อ **LINE Messaging API** (`@line/bot-sdk`, LINE Official Account) ใน `apps/worker` สำหรับส่งแจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม และผลแข่งออก (`FR-10.1`) — **ห้ามใช้ LINE Notify** (`SRC-07`); รองรับ Feature Flag เปิด/ปิดต่อ Event ตามโควตาข้อความและควบคุมการส่งซ้ำผ่าน `notification_logs.dedup_key` (`DEC-TECH-004`) | LINE Messaging API Sandbox & Timeout/Dedup Integration Test (`T25`) |
| `SRS-IF-INT-02` | การเชื่อมต่อบริการภายนอก | ส่ง Web Push ผ่าน VAPID (`web-push`) ใน `apps/worker` โดยจัดเก็บ `web_push_endpoint`, `p256dh`, `auth` แยกคอลัมน์ใน `push_subscriptions` (`DBA-15`), จัดการ `410 Gone` อัตโนมัติ และระบุข้อจำกัด iOS Safari (ต้องติดตั้ง PWA ลง Home Screen ก่อน) | Web Push End-to-End & Subscription Expiry Test (`T25`) |
| `SRS-IF-INT-03` | การเชื่อมต่อบริการภายนอก | แสดงตำแหน่งสนามจากพิกัด `map_lat`/`map_lng` หรือภาพแผนที่สถาบัน (`venues.map_image_url`) พร้อมลิงก์นำทางภายนอก (เช่น Google Maps Deep Link) — ระยะที่ 1 ใช้ Venue Map และขยาย Campus Map ในระยะที่ 2 (`DEC-BIZ-015`) | Mobile Map Rendering & Deep-Link Test (`T18`) |
| `SRS-IF-INT-04` | การเชื่อมต่อบริการภายนอก | รองรับ `DEC-SEC-001 Option A` (Global `users` + Self-Activation) และ `FR-13.2` (Password Reset) โดยเชื่อมต่อ SMTP / Transactional Email Service (`nodemailer` หรือ `Resend`) ใน `apps/worker` สำหรับส่ง One-Time Token อายุไม่เกิน 24 ชั่วโมง | Email Delivery & One-Time Token Expiry Security Test (`T06`) |

#### 5.1.1 มาตรฐานการเชื่อมต่อของ `NestJS` และ `Next.js` (`CR-001`)
- **เส้นทาง REST API (`apps/api` — `NestJS` Controllers + `nestjs-zod` + `@nestjs/swagger`):** `/api/v1/auth/*`, `/api/v1/admin/*`, `/api/v1/e/:slug/public/*`, `/api/v1/e/:slug/*`, `/obs/overlay/:token`, `/verify/:verify_code`, `/health` (`@nestjs/terminus`)
- **ช่องทางเวลาจริง (`@nestjs/websockets` + Socket.IO + `@socket.io/redis-adapter`):** ส่งคะแนนสดจาก `apps/api` ไปยัง `apps/web` Live Scoreboard และ OBS Overlay ภายใน `<= 1 วินาที` พร้อม REST Polling Fallback (`TanStack Query`) และแสดงป้าย "ผลไม่เป็นทางการ" ก่อนถึงสถานะ `official`
- **การซิงค์ออฟไลน์และกันซ้ำ (`DEC-TECH-003`):** `apps/web` PWA (`Serwist` + `Dexie.js`) จัดเก็บคิวใน IndexedDB (TTL `24 ชั่วโมง`, Retry สูงสุด `5` ครั้งแบบ Exponential Backoff) และส่ง `client_request_id` + `version` มายัง `apps/api` (Server-wins เป็นค่าเริ่มต้นพร้อมแจ้งเตือน Conflict)
- **ระบบงานเบื้องหลังและแจ้งเตือน Transactional Outbox (`DEC-TECH-004`):** `apps/worker` (`@nestjs/bullmq` บน `Redis 7+` + `@nestjs/schedule`) ประมวลผล Outbox ส่งผ่าน `web-push` (VAPID) และ `@line/bot-sdk` (Timeout `5 วินาที`, Retry `3` ครั้ง, ใช้ `notification_logs.dedup_key` ป้องกันส่งซ้ำ — ไม่ใช้ LINE Notify) รวมถึงงานสร้าง PDF (`PDFKit`/`pdf-lib`) และบีบอัดภาพ (`sharp`)
- **การตรวจสอบ JSONB (`DEC-TECH-005`):** ใช้ `nestjs-zod` ร่วมกับ Schema ใน `packages/shared` ตรวจสอบ `schema_version` ทุกฟิลด์ JSONB ก่อนบันทึกผ่าน `TenantPrismaService`

### 5.2 ข้อกำหนดการจัดการข้อผิดพลาดและข้อยกเว้น 12 รายการ (`SRS-ERR-*`)

| รหัสข้อผิดพลาด | หมวดหมู่ | รายละเอียดข้อกำหนดการจัดการข้อผิดพลาด | วิธีการตรวจสอบ |
|---|---|---|---|
| `SRS-ERR-01` | ข้อผิดพลาดการตรวจสอบข้อมูล | เมื่อ Input ขาดฟิลด์บังคับ, รูปแบบไม่ถูกต้อง (`slug`, `color_hex`, `lat/lng`, JSONB Schema), คะแนนผิดกติกา `score_type`, หรือไฟล์อัปโหลดไม่ผ่าน MIME/Magic-Byte/Size ระบบต้องปฏิเสธด้วย `422 Unprocessable Entity` พร้อมระบุชื่อฟิลด์และรหัสข้อผิดพลาดใน Standard Error Envelope | API Negative Validation & File Upload Fuzz Test |
| `SRS-ERR-02` | ข้อผิดพลาดการตรวจสอบข้อมูล | เมื่อตรวจพบนักกีฬาซ้ำข้ามทีม, เกินโควตา, ชื่อทีม/รุ่นซ้ำ, หรือเวลา/สนามชนกัน (`FR-05.2`) ระบบต้องคืน `409 Conflict` พร้อมรายละเอียดระเบียนที่ชนกัน (และรองรับ Override พร้อม Audit เฉพาะกรณี Soft Warning ใน `DEC-BIZ-006`) | Duplicate & Schedule Overlap Negative Test (`T02`, `T03a`) |
| `SRS-ERR-03` | ข้อผิดพลาดการยืนยันตัวตนและสิทธิ์ | ไม่มี Token หรือ Token หมดอายุ/ไม่ถูกต้องคืน `401 Unauthorized`; บัญชีถูกระงับ (`users.is_active=false` หรือ `event_memberships.is_active=false`) หรือไม่มี Permission คืน `403 Forbidden` โดยห้ามเปิดเผยเหตุผลเชิงลึกที่ช่วยผู้โจมตีเดาข้อมูล | Auth/AuthZ Negative Security Suite (`T06`) |
| `SRS-ERR-04` | ข้อผิดพลาดการยืนยันตัวตนและสิทธิ์ | เมื่อผู้ใช้ส่ง Object ID ของ Tenant อื่นภายใต้ `/e/:slug`, พยายามแก้ไข Credential บัญชีข้ามงาน (`DEC-SEC-001`), หรือเรียกแมตช์นอก Sport/Team Scope ระบบต้องปฏิเสธ (`403` หรือ `404` เพื่อกัน Enumeration) และบันทึก Security Audit Event | Cross-Tenant IDOR & Account Escalation Suite (`T06`) |
| `SRS-ERR-05` | ความขัดแย้งจากการแก้ไขพร้อมกัน | เมื่อ Scorekeeper 2 คนแก้ไขแมตช์เดียวกันพร้อมกัน หรือ Offline Queue ซิงค์ `version` ที่เก่ากว่าบน Server ระบบต้องปฏิเสธการเขียนทับด้วย `409 Conflict` พร้อมแนบ Server State ล่าสุดให้ Client ตัดสินใจ (ไม่ใช้ Blind Last-Write-Wins — `DEC-TECH-003`) | Concurrent Update & Stale Offline Sync Test (`T10`) |
| `SRS-ERR-06` | ความขัดแย้งจากการแก้ไขพร้อมกัน | ป้องกัน Duplicate Submission ด้วย `idempotency_keys` (`RULE-04`) และป้องกัน Race Condition (ลงทะเบียนเต็มโควตาพร้อมกัน, 2 รอบรองจบพร้อมกันอัปเดต `next_match_id`, กด Verify พร้อม Dispute) ด้วย DB Row-Level Lock (`SELECT ... FOR UPDATE`) + Unique Constraints | Concurrency Stress & Idempotency Replay Test (`T10`, `T30`) |
| `SRS-ERR-07` | ความล้มเหลวของ Transaction | Operation ที่เปลี่ยนหลายตารางพร้อมกัน (ยืนยันผล + เลื่อนสาย + บันทึกอันดับ + Unlock Cascade + เพิกถอนเกียรติบัตร + Audit Log) ต้องหุ้มด้วย PostgreSQL ACID Transaction; หากขั้นตอนใดล้มเหลวต้อง Rollback ทั้งหมดและคืน `500` (Standard Envelope) โดยไม่ทิ้งข้อมูลค้างครึ่งกลาง (`NFR-04`) | DB Fault Injection & Atomicity Verification (`T05a`, `T07`) |
| `SRS-ERR-08` | ความล้มเหลวของ Transaction | การเปลี่ยนสถานะข้ามลำดับ (เช่น บันทึกผลให้แมตช์ `cancelled`, ตัดสิน Dispute ที่ปิดแล้ว) หรือพยายามลบระเบียนที่มีข้อมูลอ้างอิง (`ON DELETE RESTRICT`) ต้องคืน `409 Conflict` พร้อมสถานะปัจจุบันและเหตุผล | State Machine & FK Restrict Negative Test |
| `SRS-ERR-09` | ความล้มเหลวของบริการภายนอก | ความล้มเหลวของ LINE Messaging API (Timeout, 429 Quota, 5xx) หรือ Web Push (`410 Gone`) ต้องถูกแยกเป็น Asynchronous Worker (`apps/worker` บน `@nestjs/bullmq`) โดย **ห้ามทำให้ Transaction บันทึกผลแข่งล้มเหลว**; บันทึก Error ใน `notification_logs`, ใช้ Bounded Exponential Backoff Retry และปิด `is_active=false` เมื่อ `410` | External Provider Outage Fault Isolation Test (`T25`) |
| `SRS-ERR-10` | ความล้มเหลวของบริการภายนอก | หาก R2/S3/MinIO หรือตัวสร้างเอกสาร `PDFKit`/`pdf-lib` ล้มเหลวระหว่างอัปโหลดสื่อหรือสร้าง E-Certificate ระบบต้องไม่สร้างระเบียนที่ชี้ไปยัง URL เสีย (ใช้ Transactional Outbox หรือ Upload-before-Commit + Cleanup) และรองรับการสั่งสร้างซ้ำแบบ Idempotent | Storage Failure Rollback & Retry Test |
| `SRS-ERR-11` | พฤติกรรมการกู้คืนระบบ | เมื่อเน็ตหลุดระหว่าง Scorekeeper ส่งผล (`FR-06.3`) ข้อมูลต้องถูกเก็บใน IndexedDB (`Dexie.js`) อย่างถาวรจนกว่า Server ตอบรับสำเร็จ; หาก Access Token หมดอายุระหว่างออฟไลน์ (`401`) ห้ามลบคิว ให้แสดงหน้า Re-Login แล้วซิงค์ต่อตามลำดับ FIFO (`DEC-TECH-003`) | Offline + Expired JWT Recovery Test (`T10`) |
| `SRS-ERR-12` | พฤติกรรมการกู้คืนระบบ | เมื่อ WebSocket (`Socket.IO`) ขาดการเชื่อมต่อ Client ต้อง Reconnect อัตโนมัติพร้อมดึง Full State Resync (และสลับ REST Polling ผ่าน `TanStack Query`) เพื่อไม่ให้สกอร์/OBS ค้างค่าเก่า; และระดับระบบต้องกู้คืนฐานข้อมูลได้ตาม RPO/RTO ที่อนุมัติใน `NFR-09` (`DEC-BIZ-017`) | Stream Reconnect Resync Test (`T04`) + DB Restore Drill (`T30`) |

- **รูปแบบ JSON Error มาตรฐาน (`NestJS` Global Exception Filter):** ทุกข้อผิดพลาดต้องคืนโครงสร้างเดียวกัน (`error.code`, `error.message`, `error.details[]`, `request_id`, `timestamp`) โดยห้ามเปิดเผย Stack Trace หรือข้อความ SQL ใน Production

### 5.3 สัญญาการใช้งาน HTTP ที่ต้องตรวจรับ

ดูรายการทั้งหมดใน [ภาคผนวก จ](02_Appendices/E_API.md) ตารางนี้ใช้ E แทน `/api/v1/e/:slug` และ M แทน `/api/v1/e/:slug/matches/:matchId` ให้แทนพารามิเตอร์ด้วยค่าของงานและแมตช์เดียวกัน

| งาน | คำขอ | สิ่งที่ต้องตรวจ |
|---|---|---|
| สร้างรายการ | POST E/sports และ POST E/sports/:sportId/divisions | แยกหมวดการแข่งขันจากประเภททีมและบุคคล |
| วางตาราง | POST E/divisions/:divisionId/auto-schedule/preview แล้ว POST เส้นทางเดียวกันที่ลงท้ายด้วย commit แทน preview | การดูตัวอย่างไม่เปลี่ยนตารางจริง ตรวจข้อขัดแย้งอีกครั้งก่อนบันทึก |
| งานส่วนตัว | GET E/competition/scorekeeper หรือ GET E/competition/teams/:teamId | ต้องยืนยันตัวตนและจำกัดข้อมูลตามบท 8.5 |
| เช็กอิน | GET M/roster แล้ว POST M/check-in/verify-qr และ POST M/check-in/confirm | แยกการตรวจบัตรออกจากการยืนยันรายชื่อ |
| สดและออฟไลน์ | PATCH M/score, POST M/submit, POST M/score/sync-batch | ส่งเวอร์ชันและรหัสคำขอ ตรวจผลทีละรายการตาม 7.3 |
| พิจารณาผล | POST M/verify, POST M/disputes, PATCH E/disputes/:disputeId/review, POST M/officialize | ตรวจสถานะ เวลา และคำร้องก่อนเปลี่ยนผล |
| แก้ผล | GET M/unlock-impact แล้ว POST M/unlock | ต้องยืนยันผลกระทบเดิมและส่งเหตุผล หากข้อมูลเปลี่ยนให้โหลดใหม่ |
| เผยแพร่ | GET `/api/v1/public/e/:slug/matches/:matchId/live` และ GET `/api/v1/public/e/:slug/matches/:matchId/social-card.png` | ตรวจสิทธิ์เผยแพร่ทั้งข้อมูลสดและภาพ PNG |
| OBS | POST M/obs-token/rotate และ GET `/obs/overlay/:token` | เส้นทางอ่านภาพซ้อนและ `/verify/:verify_code` ยกเว้นคำนำหน้า /api/v1 ตาม main.ts |

## บทที่ 6 — ข้อกำหนดข้อมูลและฐานข้อมูล 25 ตาราง

> โครงสร้างเพิ่มเติมใช้ `sports.competition_track` ค่า `sport | academic` ค่าเริ่มต้น `sport` ดู [CR-002 การแข่งขันทักษะวิชาการ](00_Change_Control/CR-002_Academic_Competitions.md)

### 6.1 มาตรฐานสถาปัตยกรรมฐานข้อมูล (`PostgreSQL 16` + `Prisma ORM` บน `NestJS` Modular Monolith)
- **ระบบจัดการฐานข้อมูล:** `PostgreSQL 16` ร่วมกับ `Redis 7+` (ตัวเดียวทำ 4 หน้าที่: Cache / Socket.IO Pub-Sub / Rate Limit / `BullMQ`) และจัดการ Schema/Migration ผ่าน **Prisma ORM** ภายใน `apps/api` และ `apps/worker`
- **มาตรฐานคีย์หลัก (`DEC-DB-002`):** ใช้ **`UUID v7`** (`uuidv7`) ทุกตารางทั้ง 25 ตาราง
- **การแยกข้อมูลข้ามสถาบัน (`DEC-DB-001 Option A`):** เพิ่ม `event_id NOT NULL` ใน 7 ตารางลูก + Composite Tenant FK `(ref_id, event_id)` + **PostgreSQL RLS** โดยออกแบบ **`TenantPrismaService`** ตั้งแต่ระยะที่ 1 เพื่อหุ้ม Interactive `$transaction` และรัน `SET LOCAL app.current_event_id` อัตโนมัติทุกคำขอหลังผ่าน NestJS Guard ชั้นที่ 2 คู่กับชั้นที่ 4.5 (`resource.event_id === req.event.id`)
- **นโยบายการลบและคงความสมบูรณ์ (`DEC-DB-003`):** ใช้ `ON DELETE RESTRICT` สำหรับข้อมูลแข่งขัน คะแนน เหรียญ เกียรติบัตร และ Audit; ใช้ Soft Delete (`deleted_at`) สำหรับ `news`, `sports`, `media_assets`; ใช้ `archived` สำหรับ `events`
- **รหัสนักศึกษาหลายสถาบัน (`DEC-DB-004`):** บังคับ **`UNIQUE(event_id, team_id, student_code)`**
- **PDPA และ Audit (`DEC-BIZ-014`):** ทำ Anonymize ข้อมูลส่วนบุคคลหลังปิดงาน `365 วัน` ผ่าน `@nestjs/schedule` ใน `apps/worker` และจำกัดสิทธิ์ Application DB Role ให้เพิ่มแถวได้อย่างเดียวบน `audit_logs`

### 6.2 แผนภาพความสัมพันธ์ข้อมูล (25 ตาราง)

อ่านจากซ้ายไปขวา โดยตารางด้านขวาเก็บ Foreign Key (FK) ตามชื่อคอลัมน์บนเส้นเชื่อม เครื่องหมาย `||` หมายถึงต้องอ้างถึงหนึ่งแถว ส่วน `|o` หมายถึงอ้างถึงได้ศูนย์หรือหนึ่งแถว และ `o{` หมายถึงมีได้ตั้งแต่ศูนย์ถึงหลายแถว ตารางที่ปรากฏซ้ำข้ามภาพคือตารางเดียวกัน

ตาม CR-002 ตาราง `sports` ใช้ `competition_track` แยกกีฬา (`sport`) กับทักษะวิชาการ (`academic`) โดยทั้งสองหมวดใช้รุ่นแข่งขันและระบบสมัครร่วมกัน

**บัญชี สิทธิ์ และประวัติการใช้งาน**

```mermaid
erDiagram
    users |o--o{ events : "approved_by"
    events |o--o{ events : "cloned_from_event_id"
    users ||--o{ event_memberships : "user_id"
    events ||--o{ event_memberships : "event_id"
    teams |o--o{ event_memberships : "team_id, event_id"
    users ||--o{ refresh_tokens : "user_id"
    refresh_tokens |o--o{ refresh_tokens : "replaced_by_id"
    events ||--o{ scorekeeper_assignments : "event_id"
    event_memberships ||--o{ scorekeeper_assignments : "membership_id, event_id"
    sports ||--o{ scorekeeper_assignments : "sport_id, event_id"
    events |o--o{ audit_logs : "event_id"
    users |o--o{ audit_logs : "user_id"
    events |o--o{ idempotency_keys : "event_id"
    users ||--o{ idempotency_keys : "user_id"
```

**สนาม รายการแข่งขัน และการสมัคร**

```mermaid
erDiagram
    events ||--o{ venues : "event_id"
    events ||--o{ sports : "event_id"
    venues |o--o{ sports : "default_venue_id, event_id"
    events ||--o{ divisions : "event_id"
    sports ||--o{ divisions : "sport_id, event_id"
    events ||--o{ teams : "event_id"
    events ||--o{ athletes : "event_id"
    teams ||--o{ athletes : "team_id, event_id"
    events ||--o{ entries : "event_id"
    divisions ||--o{ entries : "division_id, event_id"
    teams ||--o{ entries : "team_id, event_id"
    athletes |o--o{ entries : "athlete_id, event_id"
    events ||--o{ entry_athletes : "event_id"
    entries ||--o{ entry_athletes : "entry_id, event_id"
    athletes ||--o{ entry_athletes : "athlete_id, event_id"
```

**สายการแข่งขัน คะแนน และการเช็กอิน**

```mermaid
erDiagram
    events ||--o{ matches : "event_id"
    divisions ||--o{ matches : "division_id, event_id"
    venues |o--o{ matches : "venue_id, event_id"
    matches |o--o{ matches : "next_match_id, event_id"
    matches |o--o{ matches : "loser_next_match_id, event_id"
    users |o--o{ matches : "reported_by"
    users |o--o{ matches : "verified_by"
    users |o--o{ matches : "unlocked_by"
    events ||--o{ match_entries : "event_id"
    matches ||--o{ match_entries : "match_id, event_id"
    entries ||--o{ match_entries : "entry_id, event_id"
    events ||--o{ match_rosters : "event_id"
    matches ||--o{ match_rosters : "match_id, event_id"
    athletes ||--o{ match_rosters : "athlete_id, event_id"
    entries ||--o{ match_rosters : "entry_id, event_id"
    users |o--o{ match_rosters : "checked_in_by"
```

**คำทักท้วง อันดับ และเกียรติบัตร**

```mermaid
erDiagram
    events ||--o{ disputes : "event_id"
    matches ||--o{ disputes : "match_id, event_id"
    teams ||--o{ disputes : "team_id, event_id"
    users ||--o{ disputes : "submitted_by"
    users |o--o{ disputes : "reviewed_by"
    events ||--o{ dispute_attachments : "event_id"
    disputes ||--o{ dispute_attachments : "dispute_id, event_id"
    users ||--o{ dispute_attachments : "uploaded_by"
    events ||--o{ placements : "event_id"
    divisions ||--o{ placements : "division_id, event_id"
    entries ||--o{ placements : "entry_id, event_id"
    events ||--o{ certificates : "event_id"
    placements ||--o{ certificates : "placement_id, event_id"
    athletes |o--o{ certificates : "athlete_id, event_id"
```

**ข่าว สื่อ และการแจ้งเตือน**

```mermaid
erDiagram
    events ||--o{ news : "event_id"
    users ||--o{ news : "author_id"
    events ||--o{ media_assets : "event_id"
    matches |o--o{ media_assets : "match_id, event_id"
    news |o--o{ media_assets : "news_id, event_id"
    users ||--o{ media_assets : "uploaded_by"
    events ||--o{ push_subscriptions : "event_id"
    teams |o--o{ push_subscriptions : "team_id, event_id"
    events ||--o{ notification_logs : "event_id"
    push_subscriptions ||--o{ notification_logs : "subscription_id, event_id"
    matches |o--o{ notification_logs : "match_id, event_id"
```

### 6.3 ตารางต้นฉบับ 20 ตาราง (รักษาครบ 162 คอลัมน์เดิม + ส่วนเพิ่มเติมที่อนุมัติ)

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

### 6.4 ตารางเพิ่มเติม 5 ตาราง (รวมทั้งหมด 25 ตาราง)

| ลำดับ | ชื่อตาราง | วัตถุประสงค์ | คอลัมน์และข้อจำกัดมาตรฐาน (`UUID v7`) |
|---:|---|---|---|
| 21 | `entry_athletes` | เชื่อมความสัมพันธ์ M:N ระหว่าง `entries` กับ `athletes` ตรวจโควตาและระบุผู้รับเกียรติบัตร | `id`, `event_id NOT NULL`, `entry_id`, `athlete_id`, `status`, `created_at` · `UNIQUE(entry_id, athlete_id)` + Composite FKs + RLS |
| 22 | `disputes` | จัดเก็บคำร้องทักท้วงผลแข่ง (ยื่นใน 30 นาทีหลัง `verified`) | `id`, `event_id NOT NULL`, `match_id`, `team_id`, `submitted_by`, `reason`, `status (open\|under_review\|upheld\|dismissed)`, `reviewed_by`, `decision_note`, `submitted_at`, `resolved_at`, `created_at`, `updated_at` + Composite FKs + RLS |
| 23 | `dispute_attachments` | จัดเก็บไฟล์หลักฐานประกอบคำร้องทักท้วง | `id`, `event_id NOT NULL`, `dispute_id`, `file_url`, `mime_type`, `file_size_bytes`, `uploaded_by`, `created_at` + Composite FK `ON DELETE CASCADE` + RLS |
| 24 | `idempotency_keys` | รองรับการป้องกันส่งผลซ้ำจากคิวออฟไลน์ (`RULE-04`) | `id`, `event_id NULL`, `user_id`, `client_request_id`, `endpoint`, `request_hash`, `response_status`, `response_body`, `expires_at` (24 ชม.), `created_at` · `UNIQUE(user_id, client_request_id)` |
| 25 | `notification_logs` | ตาราง Transactional Outbox และกันส่งแจ้งเตือนซ้ำ (`DEC-TECH-004`) | `id`, `event_id NOT NULL`, `subscription_id`, `match_id NULL`, `event_type`, `dedup_key (UNIQUE)`, `status (queued\|sent\|failed)`, `provider_error`, `sent_at`, `created_at` + Composite FK + RLS |

### 6.5 ข้อกำหนดด้านข้อมูล 6 รายการ (`SRS-DATA-01` – `SRS-DATA-06`)
- **`SRS-DATA-01`:** บังคับแยกข้อมูลข้ามสถาบันระดับ Database (`event_id NOT NULL` + Composite FK + PostgreSQL RLS `app.current_event_id`)
- **`SRS-DATA-02`:** คีย์หลัก `UUID v7`, ระบุชนิดข้อมูล/Nullability/Default, 6+ CHECK/UNIQUE และ 9+ FK B-Tree Indexes
- **`SRS-DATA-03`:** นโยบาย `ON DELETE RESTRICT` + Soft Delete (`deleted_at`) + Archive สำหรับงานกีฬา
- **`SRS-DATA-04`:** ตรวจสอบ `schema_version` ใน JSONB ด้วย Zod/DTO, `UNIQUE(event_id, team_id, student_code)` และตรวจ Magic Bytes ไฟล์อัปโหลด
- **`SRS-DATA-05`:** ทำ Anonymize ข้อมูลส่วนบุคคลหลังปิดงาน `365 วัน` และบังคับ `audit_logs` เพิ่มได้อย่างเดียว
- **`SRS-DATA-06`:** ควบคุม Schema ผ่าน Prisma Migration และ Seed Script ที่รันซ้ำได้ปลอดภัย (`<= 15 นาที` ตาม `NFRA-09`)

### 6.6 การอ่านข้อมูลตาม schema ปัจจุบัน

ใช้ [พจนานุกรมข้อมูล](02_Appendices/F_Data_Dictionary.md) เป็นรายการชื่อและชนิดคอลัมน์จริง ตาราง 6.3–6.4 เก็บบริบทจากข้อกำหนดเดิม หากชื่อต่างกันให้ยึดพจนานุกรมสำหรับการเชื่อมต่อ

| ข้อมูล | ข้อกำหนดที่ใช้ตรวจ |
|---|---|
| sports | competition_track เป็น sport โดยปริยาย หรือ academic แยกอิสระจาก sport_category ที่กำหนดทีม/บุคคล ต้องคงหมวดเมื่อโคลน |
| entries และ entry_athletes | ต้องอ้างถึงทีมในงานเดียวกัน ใช้ entries.athlete_id สำหรับการสมัครรายบุคคล ตรวจการสมัครซ้ำภายในรุ่น |
| match_entries | หนึ่งช่องต่อคู่ match_id และ slot ใช้ score_numeric ชนิด Decimal(12,3) คำนวณอันดับ เก็บ rank_position และใช้ score_display สำหรับแสดงผล |
| matches และ disputes | แยก status ของการแข่งขันจาก result_status ของผล ใช้ verified_at เป็นจุดเริ่มกรอบทักท้วง และ version ตรวจการเขียนทับ |
| idempotency_keys | คู่ user_id และ client_request_id ต้องไม่ซ้ำ ตรวจเจ้าของและขอบเขตงานก่อนนำผลเดิมกลับมาใช้ |
| ข้อมูลในเบราว์เซอร์ | ทีมโปรดเป็นรายการรหัสทีมแยกตาม eventId คิวคะแนนเป็นคำสั่งรอซิงก์ ห้ามใช้ข้อมูลทั้งสองอย่างแทนการตรวจสิทธิ์ฝั่ง API |

## บทที่ 7 — กฎธุรกิจและการรับรองผล

> ใช้ BR-002 และ BR-007 กับรอบจัดอันดับวิชาการ โดยยึดคะแนนรวมรายรายการสมัครและสถานะการรับรองเดิม ดู [CR-002 การแข่งขันทักษะวิชาการ](00_Change_Control/CR-002_Academic_Competitions.md)

### 7.1 กฎสถาปัตยกรรมและกฎธุรกิจการแข่งขันทั้ง 12 ข้อ (`RULE-01`–`04` และ `BR-001`–`008`)

| รหัสกฎ | ชื่อกฎ | รายละเอียดข้อกำหนดที่รับรอง | การตัดสินใจอ้างอิง | เกณฑ์ตรวจรับ / ทดสอบ |
|---|---|---|---|---|
| `RULE-01` | การแยกข้อมูลข้ามสถาบัน | ทุกคำสั่งค้นหาและแก้ไขข้อมูลระดับงานต้องผ่าน NestJS Guard ชั้น 4.5 (`resource.event_id === req.event.id`), `event_id NOT NULL` ใน 7 ตารางลูก, Composite Tenant FK และ PostgreSQL RLS (`app.current_event_id`) | `DEC-DB-001` (`Option A`), `DEC-SEC-006` | `AC-BR-01` (`T06`) |
| `RULE-02` | การคำนวณตารางเหรียญและคะแนนสด | คำนวณตารางเหรียญจาก `placements` (เรียงแบบ Olympic ทอง→เงิน→ทองแดง รองรับอันดับ 3 ร่วม) และตารางคะแนนจาก `match_entries` สดหรือผ่านแคช Redis ไม่เก็บยอดสะสมใน `teams` | `CONFIRMED`, `DEC-BIZ-004` | `AC-BR-02` (`T05a`, `T21`) |
| `RULE-03` | การล็อกสายการแข่งขันและป้องกันการแก้ผล | ห้ามผู้บันทึกคะแนนแก้ผลเมื่อ `next_match_id` อยู่ในสถานะ `live` หรือ `finished`; แอดมินสถาบันปลดล็อกได้ด้วย Double Confirmation + แสดง Impact Preview + บังคับ `audit_logs.reason` และรัน Controlled Cascade Reset + เพิกถอน E-Cert ใน ACID Transaction เดียว | `DEC-BIZ-009` (`Option A`) | `AC-BR-03` (`T07`) |
| `RULE-04` | การป้องกันซ้ำของคิวออฟไลน์และแก้ไขพร้อมกัน | ทุกคำขอส่งคะแนนต้องแนบ `client_request_id` (`idempotency_keys`) และ `version` (Optimistic Locking); ใช้ Server-wins พร้อมแจ้ง Conflict; คิวออฟไลน์มีอายุ `24 ชั่วโมง` ลองซ้ำสูงสุด `5` ครั้ง | `DEC-TECH-003` | `AC-BR-04` (`T10`) |
| `BR-001` | วงจรชีวิตงานกีฬาและขอบเขตการเข้าถึง | วงจรชีวิตงานคือ `draft → active → archived` (ใช้ Archive แทน Hard Delete); งาน `archived` เป็นอ่านอย่างเดียวสำหรับสิทธิ์ระดับงาน; แอดมินกลางอนุมัติสร้างงาน | `DEC-BIZ-010`, `DEC-DB-003` | `AC-BR-05` (`T11`) |
| `BR-002` | รูปแบบการแข่งขันและประเภทคะแนนหลายชนิดกีฬา | ระยะที่ 1 กีฬาทีม (1 Entry/ทีม) · ระยะที่ 2 กีฬาบุคคลและ `ranking` (หลาย Entry/ทีม); ประเภทคะแนนต่อรุ่น: `points` (มากชนะ), `sets` (ชนะเซตมากสุด), `time` (เวลาน้อยชนะ), `esports` (BO3/BO5) | `DEC-BIZ-001`, `DEC-BIZ-002` | `AC-BR-06` (`T16`, `T20`) |
| `BR-003` | แต้มพบกันหมดและเกณฑ์ตัดสินกรณีคะแนนเท่ากัน | ชนะ `3` / เสมอ `1` / แพ้ `0` (ตั้งค่าปรับได้ใน JSONB); ลำดับ Tie-Breaker: `คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก` | `DEC-BIZ-003` | `AC-BR-07` (`T21`) |
| `BR-004` | ข้อยกเว้นการแข่ง การวางบาย และลำดับเหรียญ | รองรับ `walkover`, `dq`, `cancelled`; ห้ามผลเสมอในสาย Knockout; วาง Bye ให้ทีมวางอันดับต้น; เรียงเหรียญแบบ Olympic (`ทอง→เงิน→ทองแดง`); รองรับอันดับ 3 เดี่ยว/ร่วม | `DEC-BIZ-004` | `AC-BR-08` (`T05a`, `T28`) |
| `BR-005` | การรับสมัคร โควตา การกันซ้ำ และคุณสมบัติ | ตรวจวันปิดรับสมัครใน `events`; ห้ามลงซ้ำข้ามทีมในงานเดียวกัน; ตรวจโควตาต่อชนิดกีฬาผ่าน `entry_athletes`; `UNIQUE(event_id, team_id, student_code)`; บังคับเก็บ PDPA Consent | `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014` | `AC-BR-09` (`T02`) |
| `BR-006` | สถานะแมตช์ 5 สถานะและการตรวจตารางชน | 5 สถานะแมตช์คือ **`scheduled \| live \| finished \| postponed \| cancelled`** ใช้คอลัมน์ `duration_minutes` คำนวณช่วงเวลาเตือนตารางชนทั้งสนามและทีม | `DEC-BIZ-006` | `AC-BR-10` (`T03a`, `T28`) |
| `BR-007` | กระบวนการรับรองผล 6 สถานะและการ Cascade | 6 สถานะผล **`pending → live_provisional → submitted → verified → official` (+ `disputed`)**; หน้าสาธารณะ/OBS แสดงป้าย 'ผลไม่เป็นทางการ' ก่อน `official`; แยกผู้กรอกและผู้ยืนยัน (แอดมินสถาบันกรอกและยืนยันเองได้พร้อม `audit_logs`); Cascade Reset + เพิกถอน E-Cert ใน ACID Transaction เดียว | `DEC-BIZ-007` (`Option A`), `DEC-BIZ-008`, `DEC-BIZ-009` (`Option A`) | `AC-BR-11` (`T04`, `T05b`, `T07`) |
| `BR-008` | กรอบเวลาทักท้วงผลและการระงับเกียรติบัตร | ผู้จัดการทีมยื่นคำร้องทักท้วงได้ภายใน **30 นาทีหลัง `verified`**; ระบบระงับการออก E-Certificate จนกว่าแอดมินสถาบันจะบันทึกคำตัดสินพร้อม `decision_note` | `DEC-BIZ-011` | `AC-BR-12` (`T26`) |

### 7.2 แผนภาพกระบวนการรับรองผลและปลดล็อกสายการแข่งขัน (ฉบับทบทวน)

```mermaid
flowchart TD
    A{"ได้ผ่านรอบโดยไม่ต้องแข่ง (Bye) หรือไม่?"}
    A -->|ใช่| BYE["official และส่งผู้เข้าแข่งขันไปยังรอบถัดไปถ้ามี"]
    A -->|ไม่| P["pending รอแข่งขัน"]
    P --> L["live_provisional แสดงคะแนนสดบน Live และ OBS"]
    L --> S["ผู้บันทึกส่งผลออนไลน์หรือซิงก์คิวออฟไลน์สำเร็จ"]
    P --> S
    S --> B["submitted ผลยังไม่เป็นทางการ"]
    B --> C["แอดมินตรวจและยืนยันผล FR-15.1 บันทึก audit_logs หากยืนยันเอง"]
    C --> D["verified เลื่อนผู้ชนะในธุรกรรมเดียวและเริ่มนับ 30 นาที"]
    D --> E{"มีคำทักท้วงใหม่ก่อนหมดเวลา 30 นาทีหรือไม่?"}
    E -->|มี| F["disputed ระงับการออกเกียรติบัตร FR-15.3"]
    F --> R{"ผลพิจารณาคำร้อง"}
    R -->|under_review| F
    R -->|dismissed| Q{"ยังมีคำร้องเปิดอยู่หรือไม่?"}
    Q -->|มี| F
    Q -->|ไม่มี| V["กลับเป็น verified ใช้เวลายืนยันเดิม"]
    V --> E
    E -->|ครบเวลาและไม่มีคำร้องค้าง| G["แอดมินประกาศ official คำนวณเหรียญตาม RULE-02 และเปิดออกเกียรติบัตร"]
    G --> H{"ต้องแก้ผู้ชนะย้อนหลังหรือไม่?"}
    H -->|ไม่| K["คงผลทางการ"]
    H -->|ใช่| I["ดูผลกระทบ ยืนยันสองชั้น และระบุเหตุผลใน audit_logs"]
    R -->|upheld ต้องแก้ผล| I
    I --> T{"เวอร์ชันและผลกระทบยังตรงกันหรือไม่?"}
    T -->|ไม่| I
    T -->|ใช่| J["ธุรกรรมเดียว รีเซ็ตแมตช์ปลายทาง เพิกถอนใบเดิมที่ได้รับผลกระทบ และล้างอันดับเพื่อคำนวณเหรียญใหม่"]
    J --> L
```

> **ข้อสังเกตจากการตรวจโค้ด** กติกากำหนดให้เปิดรับคำทักท้วง 30 นาทีหลังยืนยันผล โดย `DisputesService` ตรวจเวลาตอนยื่นคำร้อง แต่ `officializeMatchResult` ใน `MatchesScoringService` ตรวจสถานะ verified และคำร้องค้างโดยไม่ได้ตรวจว่าครบ 30 นาทีแล้ว การรับคำร้อง (upheld) ต้องให้แอดมินดำเนินการแก้ผลแยกต่างหาก

### 7.3 กฎสำหรับกรณีที่ต้องตรวจเพิ่ม

1. **รอบจัดอันดับ** ใช้คะแนนรวมหรือเวลาตามรุ่น ทศนิยมไม่เกินสามตำแหน่ง ตัวอย่างคะแนน 90, 90, 85 ให้อันดับ 1, 1, 3 ต้องมีผลครบทุกช่องและไม่มีรายการสมัครซ้ำก่อนส่งผลจบ ผู้ดูแลกำหนดรางวัลตามระเบียบแยกจากการจัดอันดับ
2. **ซิงก์คะแนน** ประมวลผลตามลำดับ เก็บรายการที่สำเร็จ (applied) ไว้ เมื่อเกิด conflict หรือ failed ให้ข้ามรายการที่เหลือ (skipped) แสดงข้อมูลล่าสุดก่อนแก้ไขและส่งต่อ ห้ามถือว่าทั้งชุดสำเร็จจาก HTTP เพียงอย่างเดียว
3. **ทักท้วง** ใช้เวลาฝั่งเซิร์ฟเวอร์ การยกคำร้องสุดท้ายคืนสถานะ verified โดยไม่เริ่มนับเวลาใหม่ การรับคำร้องให้แก้ผลผ่านขั้นตอนตรวจผลกระทบ ระหว่าง disputed ต้องระงับเกียรติบัตร
4. **จุดรอตัดสินใจ** ต้องกำหนดลำดับการยื่นคำร้องและประกาศผลที่เวลา 30:00 พอดี รวมถึงกรณีคำขอพร้อมกัน ระหว่างนี้ใช้กรณีทดสอบก่อนและหลังขอบเขตตาม AC-TIME-01 แยกจากการตรวจจุดขอบเขต

## บทที่ 8 — สิทธิ์และความปลอดภัย

### 8.1 บทบาทผู้ใช้งานทั้ง 5 ระดับและกลุ่มผู้ใช้เฉพาะ (`DEC-BIZ-012`, `DEC-SEC-001`, `DEC-SEC-002`)

| รหัสบทบาท | ชื่อบทบาท | ขอบเขตสิทธิ์ | ข้อกำหนดการควบคุมที่รับรอง |
|---|---|---|---|
| `ROLE-01` | ผู้ชมทั่วไป (Public / Fan) | สาธารณะ (`is_public=true`) | อ่านข้อมูลสาธารณะ ใช้โหมดติดตามทีมโปรด และตรวจ E-Cert ภายใต้ PDPA Whitelist (กลุ่ม PR และผู้บริหารเข้าถึงและดาวน์โหลด Social Card ผ่านหน้าสาธารณะตาม `DEC-BIZ-012`) |
| `ROLE-02` | ผู้บันทึกคะแนน (Scorekeeper) | เฉพาะงาน + ชนิดกีฬาที่มอบหมาย (`sport_id`) | สแกน Signed JWT E-ID เช็กอิน (แสดงรูปถ่ายเทียบใบหน้าจริง), บันทึกผลแมตช์ที่ยังไม่ถูกล็อก (`!is_locked`), ใช้งานคิวออฟไลน์ |
| `ROLE-03` | ผู้จัดการทีม (Team Manager) | เฉพาะงาน + ทีมตนเอง (`team_id`) | ลงทะเบียนนักกีฬาก่อนวันปิดรับ, ดูตัวอย่างธีมแบบอ่านอย่างเดียว (`DEC-BIZ-013`), ยื่นคำร้องทักท้วงภายใน 30 นาทีหลัง `verified` (`PERM-DSP-01`), ดาวน์โหลดเกียรติบัตรทีม (`PERM-CRT-01`) |
| `ROLE-04` | แอดมินสถาบัน (Event Admin) | เฉพาะ 1 งาน (`event_id` ตนเอง) | บริหารจัดการงานแข่งขันทั้งหมดในสถาบันตน, จัดการเฉพาะ `event_memberships` งานตน (**ห้ามแก้ไขบัญชีกลางของผู้อื่น — `DEC-SEC-001 Option A`**), รับรอง/ปลดล็อกผลพร้อม Cascade, รีเซ็ต `obs_overlay_token` ให้ทีม OBS |
| `ROLE-05` | แอดมินกลาง (Super Admin) | ทั้งแพลตฟอร์ม (`users.is_super_admin`) | สร้าง/อนุมัติ/โคลน/จัดเก็บงานกีฬา, จัดการบัญชีระดับแพลตฟอร์ม, ดูรายงานรวมข้ามสถาบัน; **แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมบันทึกเหตุผลใน `audit_logs` และแจ้งเตือนแอดมินสถาบัน (`DEC-SEC-002`)** |

### 8.2 รายการสิทธิ์แบบละเอียด 23 รายการ (`PERM-*`)
- **สิทธิ์ระดับแพลตฟอร์ม / ตนเอง (5 รายการ):** `PERM-EVT-01` (R5), `PERM-PLT-01` (R5), `PERM-ACC-03` (R5), `PERM-ACC-01` (ตนเอง R2–R5), `PERM-AUD-01` (แพลตฟอร์ม R5 / งานตน R4)
- **สิทธิ์ระดับงานแข่งขัน (12 รายการ):** `PERM-PUB-01` (ทุกบทบาท), `PERM-EVT-02` (R4 แก้ไข / R3 ดูตัวอย่างอ่านอย่างเดียว), `PERM-CMS-01` (R4), `PERM-TEAM-01` (R4), `PERM-ATH-02` (R4), `PERM-EID-01` (R4), `PERM-SCH-01` (R4), `PERM-OBS-01` (R4 สร้าง/รีเซ็ต / ทีม OBS อ่านอย่างเดียว), `PERM-MAT-03` (R4), `PERM-DSP-02` (R4), `PERM-PLC-01` (R4), `PERM-ACC-02` (R4 เฉพาะสมาชิกงานตน)
- **สิทธิ์ระดับทรัพยากรเฉพาะรายการ (6 รายการ):** `PERM-ATH-01` (R3 ทีมตนก่อนปิดรับ / R4), `PERM-MAT-01` (R2 กีฬาที่มอบหมาย / R4), `PERM-MAT-02` (R2 กีฬาที่มอบหมายและ `!is_locked` / R4), `PERM-DSP-01` (R3 ทีมตนในแมตช์ / R4), `PERM-CRT-01` (R3 ทีมตน / R4), `PERM-CRT-02` (สาธารณะด้วย `verify_code` ภายใต้ PDPA Whitelist)

### 8.3 สถาปัตยกรรม NestJS Guards 4.5 ชั้น (`CR-001` + `DEC-SEC-006`)
1. **ชั้นที่ 1 (`JwtAuthGuard` + `ActiveUserGuard`):** ตรวจ JWT Access Token (`15 นาที`), Refresh Token Rotation (`7 วัน`, `HttpOnly; Secure; SameSite=Lax`), ตรวจ `users.is_active` และเพิกถอนทันทีเมื่อบัญชีถูกระงับ (`DEC-SEC-003`)
2. **ชั้นที่ 2 (`EventSlugGuard` + `EventLifecycleGuard` + `TenantPrismaService` RLS Context):** แปลง `:slug → resolved_event_id`, ตรวจวงจรชีวิต `draft → active → archived`, และตั้งค่า PostgreSQL Session `SET LOCAL app.current_event_id` อัตโนมัติในทุก Interactive `$transaction` ผ่าน **`TenantPrismaService`** (`DEC-DB-001 Option A`)
3. **ชั้นที่ 3 (`EventRoleGuard`):** ตรวจ `event_memberships(user_id, event_id, role, is_active=true)` และบังคับโหมด Break-Glass + Audit Reason สำหรับแอดมินกลาง (`DEC-SEC-002`)
4. **ชั้นที่ 4 (`SportScopeGuard` / `TeamScopeGuard`):** ตรวจสิทธิ์ระดับชนิดกีฬา (`scorekeeper_assignments`) หรือทีม (`team_id`)
5. **ชั้นที่ 4.5 (`ObjectTenantGuard` ใน Service/Repository):** ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository ควบคู่ PostgreSQL RLS (`DEC-SEC-006`)

### 8.4 มาตรฐานการยืนยันตัวตน โทเค็น และ PDPA (`SRS-AUTH-01`–`04`, `SRS-AUTHZ-01`–`05`)
- **รหัสผ่านและการป้องกันการเดารหัส (`DEC-TECH-001`, `DEC-SEC-004`):** เข้ารหัสด้วย **`Argon2id`** (`argon2`), ความยาวขั้นต่ำ `10` ตัวอักษร, Rate Limit `5` ครั้ง / `15` นาที (`@nestjs/throttler` + Redis Store) + Lockout `15` นาที, `helmet` Headers, ตรวจ Magic Bytes ของไฟล์อัปโหลดด้วย `file-type`, MFA (TOTP ผ่าน `otplib`) ทางเลือกสำหรับแอดมินกลาง
- **มาตรฐานโทเค็นสาธารณะ (`DEC-SEC-005`):** `obs_overlay_token` และ `qr_code_token` = **256-bit Random Base64URL**; `e_id_qr_token` = **Signed JWT**; `verify_code` = **12 ตัวอักษรสุ่ม**
- **ลิงก์เปิดใช้งาน/รีเซ็ตรหัสผ่าน (`DEC-SEC-001 Option A`):** ใช้ One-Time Token อายุไม่เกิน `24 ชั่วโมง`
- **การคุ้มครองข้อมูลส่วนบุคคล (`DEC-BIZ-014`, `NFR-10`):** เก็บข้อมูลส่วนบุคคล `365 วัน` หลังปิดงานแล้วทำ Anonymize; หน้าตรวจ E-Cert แสดงเฉพาะ `ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`; บังคับเก็บ Consent ก่อนลงทะเบียนนักกีฬา

### 8.5 การตรวจสิทธิ์รายคำขอ

| ผู้เรียก | ขอบเขตที่อนุญาต | กรณีปฏิเสธที่ต้องทดสอบ |
|---|---|---|
| ผู้ชม | อ่านตารางสาธารณะเมื่อ is_public เป็นจริงและสถานะ active หรือ archived | งานส่วนตัวหรืองานที่ยังไม่เผยแพร่ต้องไม่คืนตารางผ่าน URL โดยตรง |
| ผู้จัดการทีม | อ่านรายการของทีมที่ดูแลและยื่นคำร้องในแมตช์ที่ทีมเกี่ยวข้อง | เปลี่ยน teamId เป็นทีมอื่นหรือพิจารณาคำร้องเอง |
| ผู้บันทึกคะแนน | อ่านกีฬาที่ได้รับมอบหมาย ตรวจ QR ยืนยันเช็กอิน บันทึก ซิงก์ และส่งผล | เปลี่ยน matchId ไปกีฬาที่ไม่ได้รับมอบหมาย รับรองผลเอง หรือเปลี่ยนโทเค็น OBS |
| ผู้ดูแลงาน | จัดตาราง เช็กอิน บันทึกและรับรองผล พิจารณาคำร้อง ปลดล็อก และหมุนโทเค็นในงานตน | ใช้สิทธิ์เดิมกับ slug ของงานที่ไม่มีสมาชิกภาพ |
| ผู้ดูแลกลาง | จัดการแพลตฟอร์มและวงจรงานตามสิทธิ์ใน 8.2 | ห้ามอนุมานสิทธิ์บันทึกผลจากการเห็นรายงานรวม |
| ทีมถ่ายทอด | อ่านภาพซ้อนเฉพาะแมตช์ผ่านโทเค็นที่ใช้งานได้ | ใช้โทเค็นที่ถูกเปลี่ยนแล้ว หรือใช้เป็นสิทธิ์เขียนข้อมูล |

ตัวควบคุมการยื่นคำร้องรับทั้ง Event Admin และ Team Manager ต้องตรวจเงื่อนไขทีมและแมตช์ในบริการก่อนสรุปสิทธิ์จริง ทดสอบทั้งหน้าเว็บและการเรียก API โดยตรง รวมถึงหลังรีโหลดและหลังถอนสิทธิ์

## บทที่ 9 — เกณฑ์ตรวจรับ 106 ข้อและกรณีทดสอบ T01–T39

> บท 9.1–9.4 เก็บเกณฑ์เดิม 97 ข้อ บท 9.7 เพิ่มอีก 9 ข้อ รวม 106 ข้อ เกณฑ์ที่แก้ไขและเพิ่มใหม่ยังรอรับรอง

> เกณฑ์ตรวจรับเพิ่มเติม AC-ACA-01 ถึง AC-ACA-04 ครอบคลุมตั้งแต่สร้างรายการจนถึงประกาศผล ดู [CR-002 การแข่งขันทักษะวิชาการ](00_Change_Control/CR-002_Academic_Competitions.md)

### 9.1 เกณฑ์ตรวจรับข้อกำหนดเชิงหน้าที่ (`AC-FR-01` – `AC-FR-43`)

| รหัสเกณฑ์ตรวจรับ | รหัสข้อกำหนด | เงื่อนไขก่อนทดสอบ | ขั้นตอนทดสอบ | ผลลัพธ์ที่คาดหวัง | วิธีการตรวจสอบ | เกณฑ์ผ่าน | รหัสกรณีทดสอบ |
|---|---|---|---|---|---|---|---|
| `AC-FR-01` | `FR-01.1` | Super Admin ผ่าน Layer 1 (`authenticateJWT` + `requireActiveUser`) และมี `is_super_admin=true` | Super Admin สั่งสร้างงานใหม่หรือโคลนโครงสร้างจากงานเดิม → 1) กรอกข้อมูลงาน (`slug`, `institution_name`, `name`, `team_label`) หรือเลือกงานต้นแบบ 2) ระบบตรวจ `slug` ไม่ซ้ำ 3) สร้างระเบียน `events` (และคัดลอกโครงสร้างตาม Clone Scope ที่อนุมัติ) 4) แต่งตั้ง Event Admin เริ่มต้น | สร้างงานใหม่ `/e/:slug` สำเร็จพร้อม Audit Log และ Event Admin เริ่มต้น | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope | Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น | `T11` |
| `AC-FR-02` | `FR-01.2` | Event Admin ผ่าน Layer 1–3 ใน `event_id` ของตนเอง | Event Admin แก้ไขข้อมูลงาน, อัปโหลดโลโก้/Banner/Favicon หรือปรับธีมสี/ฟอนต์/`team_label` → 1) เลือกค่าธีมและอัปโหลดสื่อ 2) ระบบตรวจไฟล์อัปโหลดและแสดง Live Mobile Preview 3) กดบันทึก 4) อัปเดต `events` และ `theme_config` JSONB | หน้า `/e/:slug` แสดงอัตลักษณ์และคำเรียกทีมใหม่ทันทีโดยไม่กระทบ Tenant อื่น | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test | Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) | `T01` |
| `AC-FR-03` | `FR-01.3` | มีการเลือกสีธีมใน `events.theme_config` (และ `teams.color_hex` ตามข้อเสนอ `FRA-09`) | Event Admin เปลี่ยนค่าสีธีมหรือระบบเรนเดอร์องค์ประกอบ UI → 1) ระบบแปลงค่าสีเป็น Relative Luminance ตามสูตร WCAG 2) คำนวณ Contrast เทียบขาว/ดำ 3) เลือกสีตัวอักษรที่มี Contrast `>= 4.5:1` อัตโนมัติ | ทุกปุ่มและแถบหัวข้อมี Contrast `>= 4.5:1` | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) | Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) | `T09` |
| `AC-FR-04` | `FR-02.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin สร้าง/แก้ไขข่าวสารหรือตั้งเวลาเผยแพร่ → 1) กรอกหัวข้อ, หมวดหมู่, Rich-Text, รูปปก, สถานะ (`draft\|scheduled\|published`) และปักหมุด 2) ระบบ Sanitize HTML กัน XSS (`NFR-03`) 3) บันทึก `news` 4) หากเป็น `scheduled` ตัวตั้งเวลาจะเปลี่ยนเป็น `published` เมื่อถึง `published_at` | ข่าวถูกจัดเก็บอย่างปลอดภัยและแสดงตามสถานะที่กำหนด | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) | Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา | `T12` |
| `AC-FR-05` | `FR-02.2` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin เปิดประกาศด่วน (Live Ticker) หรืออัปโหลดภาพเข้า Match/Event Gallery → 1) สำหรับ Ticker: กรอกข้อความประกาศด่วนและเวลาหมดอายุ (PROPOSED) แล้วเปิด `is_ticker=true` 2) สำหรับ Gallery: อัปโหลดภาพ, ระบบบีบอัด WebP (`<= 2MB`) และบันทึก `media_assets` | แถบ Ticker และแกลเลอรีพร้อมแสดงผลบนหน้าสาธารณะ | UI Ticker Display/Expiry Test + Image Compression Verification (T13) | Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` | `T13` |
| `AC-FR-06` | `FR-02.3` | งานมี `events.is_public = true` และสถานะอ่านสาธารณะได้ (`active\|archived`) | ผู้ชมทั่วไปเปิดหน้าข่าวสารหรือแกลเลอรีของ `/e/:slug` โดยไม่ล็อกอิน → 1) Middleware `resolveEventFromSlug` ยืนยันงานเปิดสาธารณะ 2) Query เฉพาะ `news.status = 'published'` ของ `event_id` นั้น 3) เรียงข่าวปักหมุดขึ้นก่อนและรองรับกรองหมวดหมู่ 4) แสดงแกลเลอรีภาพ | ผู้ชมอ่านข่าวและดูภาพได้โดยไม่มีข้อมูล Draft หรือข้อมูลข้ามงานรั่วไหล | Public Access Positive + Draft Leakage Negative Test (T14) | Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` | `T14` |
| `AC-FR-07` | `FR-03.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin เพิ่ม แก้ไข หรือปรับสถานะการแสดงผลชนิดกีฬา → 1) กรอกชื่อกีฬา, `slug`, รูปปก, รายละเอียด, ระเบียบการ PDF, `default_venue_id`, ผู้ประสานงาน, `max_athletes_per_team` 2) ตรวจ PDF Validation 3) บันทึก `sports` | ชนิดกีฬาถูกจัดเก็บและปรับแสดงผลได้โดยไม่ต้องแก้โค้ด | Sport CRUD + PDF Validation + Visibility Impact Test (T15) | Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` | `T15` |
| `AC-FR-08` | `FR-03.2` | Event Admin ผ่าน Layer 1–3 และมีชนิดกีฬา (`sports`) ในงานแล้ว | Event Admin สร้างหรือแก้ไขรุ่น/ประเภทการแข่งขัน (`divisions`) → 1) ระบุชื่อรุ่น, รูปแบบแข่ง, `third_place_rule` (`single\|shared`), `score_type`, `tie_breaker_rules` 2) ระบบตรวจสอบพารามิเตอร์ตาม Format 3) บันทึก `divisions` | รุ่นกีฬาพร้อมรับการส่งทีมเข้าแข่งขัน (`entries`) | Division Validation & Format Config Test (T16) | Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ | `T16` |
| `AC-FR-09` | `FR-04.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin สร้าง/แก้ไขข้อมูลทีมและส่งทีมลงแข่งในรุ่นกีฬา → 1) กรอกชื่อทีม, ชื่อย่อ, `color_hex`, โลโก้ 2) ตรวจชื่อทีมไม่ซ้ำในงานและรูปแบบ Hex 3) บันทึก `teams` 4) สร้างความสัมพันธ์ M:N ใน `entries` | ข้อมูลทีมและรายการลงแข่งพร้อมสำหรับลงทะเบียนนักกีฬาและจัดตาราง | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) | Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง | `T17` |
| `AC-FR-10` | `FR-04.2` | Team Manager ผ่าน Layer 1–4 (`checkTeamScope`) และอยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย และรหัสนักศึกษาเข้าทีมและรุ่น → 1) กรอกข้อมูลนักกีฬา + อัปโหลดรูป + บันทึก PDPA Consent (`DEC-BIZ-014`) 2) ผูกนักกีฬาเข้า `entry_athletes` (PROPOSED) 3) ระบบตรวจโควตา `max_athletes_per_team`, Eligibility และกันซ้ำข้ามทีม 4) บันทึก `athletes` (`is_verified=false` รออนุมัติ) | รายชื่อนักกีฬาถูกบันทึกพร้อมเข้าสู่ขั้นตอนตรวจสอบอนุมัติ (`FR-14.1`) | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) | Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม | `T02` |
| `AC-FR-11` | `FR-04.3` | นักกีฬาอยู่ในระบบและผ่านเงื่อนไขออกบัตร (`is_verified=true` ตาม FR-14.1) | Event Admin (หรือระบบหลังอนุมัติ) สั่งออกหรือออกใหม่บัตร Digital Athlete E-ID → 1) สร้าง `e_id_qr_token` แบบ CSPRNG ≥128-bit ไม่ซ้ำ 2) แสดงบัตรออนไลน์พร้อมรูป ชื่อ สังกัด และ QR Code 3) รองรับการเพิกถอนและสร้าง Token ใหม่เมื่อบัตรรั่วไหล | นักกีฬามีบัตร E-ID QR ประจำตัวพร้อมใช้เช็กอินหน้าสนาม | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) | Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` ตาม FR-14.1) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ | `T02` |
| `AC-FR-12` | `FR-05.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin สร้าง/แก้ไขข้อมูลสนามแข่งและสร้าง Venue QR → 1) กรอกชื่อสนาม, หมายเหตุ, `map_lat`/`map_lng` (หรืออัปโหลดภาพแผนที่) 2) ตรวจช่วงพิกัด Lat(-90..90)/Lng(-180..180) 3) สร้าง `qr_code_token` ไม่ซ้ำ 4) บันทึก `venues` | สนามและแผนที่พร้อมใช้งานในตารางแข่งและหน้าสาธารณะ | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) | Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ | `T18` |
| `AC-FR-13` | `FR-05.2` | Event Admin ผ่าน Layer 1–3 และมี `divisions`, `entries`, `venues` พร้อมแล้ว | Event Admin สร้างหรือแก้ไขตารางการแข่งขัน → 1) เลือกรุ่น คู่แข่ง สนาม `start_at` และ `duration_minutes` (หรือคำนวณจาก duration) และสถานะ (5 สถานะตาม `DEC-BIZ-006`) 2) ระบบตรวจช่วงเวลาทับซ้อนของสนามและทีม 3) แจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ 4) บันทึก `matches` และ `match_entries` | ตารางแข่งถูกบันทึกพร้อมสถานะที่ถูกต้องและตรวจสอบการชนเวลาแล้ว | Schedule Overlap Positive/Negative + Status Transition Test (T03a) | Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `duration_minutes` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน | `T03a` |
| `AC-FR-14` | `FR-05.3` | Event Admin ผ่าน Layer 1–3, มี `entries` และสนามพร้อมกำหนด Constraints | Event Admin สั่ง Auto-Schedule สำหรับ 1 `division` → 1) ระบุช่วงเวลาสนาม, ระยะเวลาแมตช์, เวลาพักทีม และวิธีวาง Seed/Bye (`DEC-BIZ-004/006`) 2) ระบบสร้างสาย Knockout (วาง Bye อัตโนมัติ) หรือ Round Robin/Group Stage 3) ตรวจไม่มีเวลาชน 4) แสดง Preview ให้ยืนยันแล้วบันทึกใน Transaction เดียว | ได้ตารางแข่งครบทั้งรุ่นโดยไม่มีการชนเวลา/สนาม | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) | Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา | `T03b` |
| `AC-FR-15` | `FR-05.4` | งานเปิดสาธารณะ (`is_public=true`) | ผู้ชมเปิดหน้าตารางแข่งและเลือกตัวกรองบนมือถือ → 1) เลือกตัวกรองอย่างน้อย 1 อย่าง (กีฬา, ทีม, วันที่, สนาม, สถานะ) 2) ระบบ Query เฉพาะ `event_id` ของ `/e/:slug` 3) แสดงรายการแมตช์แบบ Mobile-first พร้อมสถานะที่มีข้อความและไอคอนคู่สี (`NFR-05`) | ผู้ชมค้นหาตารางแข่งที่ต้องการได้ภายในเกณฑ์เวลาของ `NFR-02` | Mobile Filter Combination & Query Performance Test (T19) | Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` | `T19` |
| `AC-FR-16` | `FR-06.1` | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์อยู่ในช่วงเปิดเช็กอิน | Scorekeeper ใช้กล้องมือถือสแกน QR บนบัตร E-ID ของนักกีฬาหน้าสนาม → 1) อ่าน `e_id_qr_token` 2) Server ตรวจว่านักกีฬาอยู่ `event_id` เดียวกัน, `is_verified=true`, อยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ และยังไม่เคยเช็กอินแมตช์นี้ 3) แสดงรูปถ่ายนักกีฬาขนาดใหญ่ให้กรรมการเทียบตัวจริง 4) ยืนยันบันทึก `match_rosters` | บันทึกการลงสนามจริงของนักกีฬาใน `match_rosters` สำเร็จ | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) | Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ | `T04` |
| `AC-FR-17` | `FR-06.2` | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์ไม่ถูกล็อก (`RULE-03`) | Scorekeeper เปิดหน้าบันทึกคะแนนแมตช์ในกีฬาที่รับผิดชอบและกดปุ่ม +/- หรือกรอกสกอร์ → 1) แสดงรายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย 2) บันทึกคะแนนตาม `score_type` ด้วยปุ่มใหญ่ `>= 44px` ใน `<= 3 ขั้นตอน` (`NFR-01`) 3) ตรวจสอบคะแนนตามกติกาประเภทกีฬา (`DEC-BIZ-002`) 4) อัปเดต `matches`/`match_entries` พร้อม `version` | คะแนนถูกบันทึกและพร้อม Broadcast ไปยัง Live Scoreboard | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) | Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล | `T04`, `T20` |
| `AC-FR-18` | `FR-06.3` | PWA Service Worker และ IndexedDB พร้อมทำงานบนอุปกรณ์ Scorekeeper | อินเทอร์เน็ตหน้าสนามหลุดระหว่าง Scorekeeper บันทึกหรือส่งคะแนน → 1) PWA เก็บ Payload ลง IndexedDB Queue พร้อม `client_request_id` (UUID) และ `version` 2) แสดงสถานะ 'รอซิงค์' 3) เมื่อเชื่อมต่อเน็ตอีกครั้ง ซิงค์ขึ้น Server ตามลำดับ FIFO 4) Server ตรวจ `idempotency_keys` (`RULE-04`) และ `version` | ไม่มีข้อมูลคะแนนสูญหายหรือบันทึกซ้ำซ้อนหลังกลับมาออนไลน์ | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) | Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ | `T10` |
| `AC-FR-19` | `FR-07.1` | งานเปิดสาธารณะและมีระบบ Real-Time (`@nestjs/websockets` + Socket.IO + `@socket.io/redis-adapter` ตาม `DEC-TECH-002`) + Redis Pub/Sub | Server Commit การอัปเดตคะแนนของแมตช์สำเร็จ → 1) Backend Publish Event ผ่าน Redis Pub/Sub เฉพาะ Channel ของ `event_id`/`match_id` 2) Push ข้อมูลไปยังผู้ชมที่เชื่อมต่อ 3) หน้าจอมือถืออัปเดตคะแนนทันที `<= 1 วินาที` (`NFR-02`) โดยไม่ Refresh พร้อมป้าย Provisional/Official (`DEC-BIZ-007`) | ผู้ชมเห็นสกอร์ล่าสุดสอดคล้องกับฐานข้อมูลภายใน `<= 1 วินาที` | End-to-End Real-Time Latency & Reconnect Test (T04) | Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด | `T04` |
| `AC-FR-20` | `FR-07.2` | แมตช์มี `obs_overlay_token` ที่ยังไม่ถูกเพิกถอน | ทีมไลฟ์สดโหลด URL `/obs/overlay/:token` ใน OBS Browser Source → 1) ตรวจ `obs_overlay_token` (CSPRNG ≥128-bit) 2) เรนเดอร์พื้นหลังโปร่งใสพร้อมชื่อทีม โลโก้ สี เวลา และสกอร์ 3) รับอัปเดตสดผ่าน Real-Time Channel เดียวกับ `FR-07.1` | OBS Overlay แสดงผลโปร่งใสและอัปเดตคะแนนสด `<= 1 วินาที` | OBS Browser Source Render, Latency & Token Rotation Test (T04) | Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ | `T04` |
| `AC-FR-21` | `FR-08.1` | รุ่นแข่งเป็น `knockout` หรือช่วง Knockout ของ `group_knockout` และมี `next_match_id` เชื่อมสายแล้ว | แมตช์จบและเข้าเงื่อนไข Trigger เลื่อนสาย (`DEC-BIZ-007`) หรือ Event Admin สั่งปลดล็อก (`RULE-03`) → 1) แสดงแผนผังสายการแข่งขัน (Bracket) 2) เมื่อแมตช์ผ่าน Trigger ใน ACID Transaction ระบบนำผู้ชนะใส่ `next_match_id`/`next_slot` (และผู้แพ้ใส่ `loser_next_match_id` หาก `third_place_rule='single'`) 3) ล็อกไม่ให้ Scorekeeper แก้เมื่อแมตช์ถัดไปเริ่ม/จบ 4) Event Admin ปลดล็อกพร้อมระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) | สายการแข่งขันและประวัติการปลดล็อกถูกต้องสอดคล้องใน ACID Transaction | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) | Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` | `T05a`, `T07` |
| `AC-FR-22` | `FR-08.2` | รุ่นแข่งเป็น `round_robin` หรือรอบแบ่งกลุ่มของ `group_knockout` | ผู้ชมเปิดตารางคะแนน หรือมีผลแมตช์ในกลุ่มได้รับการยืนยัน → 1) คำนวณตารางคะแนนสด/แคชจาก `match_entries` ตาม `RULE-02` 2) ใช้ตารางแต้มและลำดับ Tie-breaker ที่ตั้งค่าใน `divisions.scoring_config` / `tie_breaker_rules` (`DEC-BIZ-003`) 3) แสดงคะแนน ผลต่าง และอันดับกลุ่ม | ตารางคะแนนตรงกับ `match_entries` 100% | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) | Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` | `T21` |
| `AC-FR-23` | `FR-08.3` | รุ่นแข่งขันสิ้นสุดและผลเป็นทางการ (`official`) | Event Admin บันทึก/ยืนยันอันดับ 1–3 หรือผู้ชมเปิดตารางสรุปเหรียญรวม → 1) บันทึก `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) 2) ตรวจความสอดคล้อง `rank`↔`medal_type` 3) คำนวณตารางสรุปเหรียญรวมสด/แคชจาก `placements` โดยไม่เก็บยอดใน `teams` (`RULE-02`) เรียงตาม Medal Ordering Rule (`DEC-BIZ-004`) | อันดับรางวัลและตารางสรุปเหรียญรวมอัปเดตถูกต้องสอดคล้องทุกกีฬา | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) | Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` | `T05a` |
| `AC-FR-24` | `FR-08.4` | มี `placements` ที่ได้รับการรับรอง (`official`) และมีรายชื่อนักกีฬาใน `entry_athletes` | Event Admin สั่งออกเกียรติบัตรออนไลน์ หรือ Team Manager/ผู้มีสิทธิ์ดาวน์โหลด → 1) สร้างระเบียน `certificates` พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำด้วย Partial Unique) 2) สร้างไฟล์ PDF (`PDFKit` หรือ `pdf-lib` + `@pdf-lib/fontkit` ใน `apps/worker` — งดใช้ Puppeteer) พร้อม QR Code ชี้ไปยังหน้าตรวจสอบ (`FR-15.4`) และเก็บใน Object Storage 3) อนุญาตดาวน์โหลดตามสิทธิ์ `PERM-CRT-01/02` (`DEC-BIZ-014`) | ออก E-Certificate PDF พร้อม QR ตรวจสอบได้ครบถ้วนและเพิกถอนได้เมื่อผลเปลี่ยน | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) | Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` | `T05b` |
| `AC-FR-25` | `FR-09.1` | เบราว์เซอร์ผู้ชมรองรับ `localStorage` และงานเปิดสาธารณะ | ผู้ชมกดปุ่ม 'ติดตามทีมโปรด' บนหน้าเว็บ `/e/:slug` → 1) บันทึก `team_id` โปรดลง `localStorage` แยกตาม `eventId` 2) เมื่อเปิดหน้าแรก ระบบปักหมุดส่วน 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามของทีมนั้นโดยไม่ต้องล็อกอิน | ผู้ชมติดตามแมตช์ถัดไปของทีมโปรดได้ทันทีแบบ Zero-Login | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) | Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การสมัครแจ้งเตือนแยกตาม FR-10.1)* | `T22` |
| `AC-FR-26` | `FR-09.2` | ผู้ใช้งานมีสิทธิ์ตาม Role ที่อนุมัติ (`DEC-BIZ-012`) และ Object Storage ตั้งค่า CORS ถูกต้อง | ผู้ใช้เลือกแมตช์ที่จบแล้วหรือตารางเหรียญแล้วกดสร้าง Social Card → 1) โหลดชื่อทีม โลโก้ สีทีม และคะแนน/เหรียญ 2) เรนเดอร์ด้วย HTML5 Canvas (`html-to-image` หรือ `html2canvas`) ตามธีมงาน 3) ดาวน์โหลดเป็นไฟล์ PNG สำหรับแชร์ Facebook/LINE | ได้ไฟล์ภาพ PNG ครบถ้วนพร้อมใช้งานประชาสัมพันธ์ | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) | Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ | `T23` |
| `AC-FR-27` | `FR-09.3` | งานเปิดสาธารณะ | ผู้ชมกดปุ่มแชร์ลิงก์/QR ของงานหรือแมตช์ หรือเปิดหน้าเกี่ยวกับผู้พัฒนา → 1) สร้าง Deep Link URL และ QR Code ของงาน/แมตช์ปัจจุบันให้คัดลอกหรือดาวน์โหลด 2) หน้าเกี่ยวกับผู้พัฒนาแสดงข้อมูล Static (ชื่อ บทบาท หน้าที่) *[หน้าผู้พัฒนาตาม `DEC-BIZ-013`]* | ผู้ชมแชร์ลิงก์/QR ได้ถูกต้องแม่นยำ | Share Link/QR Validity + Static Page Render Test (T24) | Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง | `T24` |
| `AC-FR-28` | `FR-10.1` | ผู้ใช้สมัครรับแจ้งเตือนใน `push_subscriptions` (Web Push keys หรือเป็นเพื่อน LINE OA แล้ว) | ถึงเวลา 15 นาทีก่อน `matches.start_at`, มีการเลื่อนสนาม/เวลา หรือผลแมตช์ผ่านเกณฑ์แจ้งเตือน (`DEC-BIZ-007`) → 1) Scheduler/Event Worker สร้าง `dedup_key` ใน `notification_logs` กันส่งซ้ำ 2) ส่งผ่าน Web Push (RFC 8291) และ/หรือ LINE Messaging API *(ไม่ใช้ LINE Notify)* 3) บันทึกสถานะการส่งและจัดการ Retry | ผู้ติดตามได้รับแจ้งเตือนตรงเวลาโดยไม่เกิดการส่งซ้ำซ้อน | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) | Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ | `T25` |
| `AC-FR-29` | `FR-11.1` | เกิด Mutating Action สำคัญ (คะแนน, ปลดล็อก, สิทธิ์, อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน) | Backend ทำ Transaction ของ Action ที่ต้องตรวจสอบเสร็จสิ้น หรือ Admin เปิดหน้าดูประวัติ → 1) บันทึก `audit_logs` (ผู้ทำ, `event_id` หรือ NULL สำหรับ Platform, `action`, `target_table`, `target_id`, `old_value`/`new_value` JSONB, `reason`, `ip_address` INET, เวลา) แบบ Append-only 2) Event Admin ดูได้เฉพาะงานตน, Super Admin ดูได้ทั้งระบบ | มีหลักฐานตรวจสอบย้อนหลังที่แก้ไขไม่ได้ครบทุกเหตุการณ์สำคัญ | Append-Only DB Privilege Check + Audit Coverage Test (T07) | Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant | `T07` |
| `AC-FR-30` | `FR-11.2` | Team Manager ผ่าน `PERM-DSP-01` (`checkTeamScope`), ทีมเป็นคู่แข่งในแมตช์ และอยู่ในช่วง Dispute Window (`DEC-BIZ-011`) | Team Manager กดส่งคำร้องทักท้วงผลพร้อมเหตุผลและไฟล์หลักฐาน → 1) ตรวจสิทธิ์และช่วงเวลาทักท้วง 2) ตรวจ File Validation ของหลักฐาน 3) บันทึกลงตาราง `disputes` (`status='open'`) และ `dispute_attachments` 4) เปลี่ยน `matches.result_status='disputed'` และระงับ Auto-Advance/E-Cert ตาม `DEC-BIZ-011` | คำร้องทักท้วงเข้าสู่คิวตรวจสอบของ Event Admin (`FR-15.3`) พร้อมหลักฐานครบ | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) | Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin | `T26` |
| `AC-FR-31` | `FR-12.1` | บัญชีผู้ใช้มี `users.is_active = true` และรหัสผ่านตรงกับ `password_hash` | ผู้ใช้ส่งคำขอ Login, Refresh Token หรือ Logout/Revoke → 1) ตรวจ Credential + Rate Limit/Lockout (`DEC-SEC-004`) 2) ออก JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) บันทึก Hash ใน `refresh_tokens` 3) ทุก API ผ่าน Middleware 4.5 ชั้นแยกสิทธิ์ข้ามงาน 4) เมื่อ Logout/Revoke ตั้งค่า `revoked_at` ทันที | ยืนยันตัวตนและแยกสิทธิ์ข้ามสถาบันได้ปลอดภัยพร้อมเพิกถอนสิทธิ์ทันที | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) | Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที | `T06` |
| `AC-FR-32` | `FR-12.2` | Event Admin ผ่าน `PERM-PLC-01` ในงานตนเอง | Event Admin สั่ง Export รายงานสรุปผลการแข่งขันและตารางเหรียญเป็น PDF หรือ Excel → 1) ตรวจสถานะการรับรองผล (แสดงป้าย Draft หากยังมีแมตช์ยังไม่ `official` ตาม `DEC-BIZ-011`) 2) ดึงข้อมูลจาก `placements`/`matches`/`match_entries` 3) สร้างไฟล์ตาม Official Template (`FR-12.2` / `FRA-37`) และส่งให้ดาวน์โหลด | ได้ไฟล์ PDF/Excel ฉบับทางการที่มีตัวเลขตรงกับฐานข้อมูล 100% | PDF/Excel Data Reconciliation vs DB Query Test (T27) | Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` | `T27` |
| `AC-FR-33` | `FR-13.1` | Super Admin (`PERM-ACC-03`) หรือ Event Admin (`PERM-ACC-02` ในงานตนเอง) | สร้าง/เชิญ/แก้ไข/ปิดใช้งานสิทธิ์ผู้ใช้ในงาน → 1) Super Admin สร้างบัญชี/แต่งตั้ง `event_admin` หรือระงับ `users.is_active` 2) Event Admin เชิญหรือสร้าง Membership (`scorekeeper`/`team_manager`) ในงานตนและปิดสิทธิ์ผ่าน `event_memberships.is_active=false` โดยห้ามแก้ Credential บัญชีที่มี Membership งานอื่น (`DEC-SEC-001`) | จัดการสิทธิ์ในงานได้โดยไม่เกิด Cross-Tenant Account Takeover | Cross-Tenant Account Escalation Negative Test (T06) | Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A | `T06` |
| `AC-FR-34` | `FR-13.2` | ผู้ใช้ที่มีบัญชีล็อกอิน (`PERM-ACC-01`) หรือร้องขอลืมรหัสผ่าน | ผู้ใช้เปลี่ยนรหัสผ่านตนเองหรือกดลืมรหัสผ่าน → 1) เปลี่ยนรหัส: ยืนยันรหัสเดิม + ตรวจ Password Policy (`DEC-SEC-004`) + อัปเดต `password_hash` + Revoke `refresh_tokens` เดิมทั้งหมด 2) ลืมรหัส: ส่ง One-Time Token อายุจำกัดให้ตั้งรหัสใหม่ | รหัสผ่านได้รับการอัปเดตอย่างปลอดภัยและ Session เดิมถูกเพิกถอน | Password Policy + Token Expiry + Session Revocation Test (T06) | Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ | `T06` |
| `AC-FR-35` | `FR-13.3` | Event Admin ผ่าน `PERM-ACC-02`, มี Membership ที่ `role='scorekeeper'` และ `sport_id` ในงานเดียวกัน | Event Admin มอบหมายหรือถอนชนิดกีฬาให้ Scorekeeper → 1) ตรวจว่า `membership_id` มี `role='scorekeeper'` และ `sport_id` อยู่ `event_id` เดียวกัน 2) บันทึก/ลบใน `scorekeeper_assignments` 3) บันทึก Audit Log | Layer 4 `checkSportScope` บังคับสิทธิ์ได้ทันทีตามตารางมอบหมาย | Sport Scope Assignment & Cross-Sport Rejection Test (T06) | Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 | `T06` |
| `AC-FR-36` | `FR-13.4` | Super Admin ผ่าน `PERM-EVT-01` | Super Admin เปลี่ยนสถานะงาน (`draft\|pending\|active\|suspended\|archived`) → 1) ตรวจความถูกต้องของ State Transition (`DEC-BIZ-010`) 2) อัปเดต `events.status` และบันทึก Audit Log 3) Layer 2 บังคับ Read-only (`archived`) หรือปิดการเข้าถึง (`suspended`) ทันที | วงจรชีวิตงานถูกควบคุมอย่างเป็นระบบทุก Endpoint | Event State Transition & Layer 2 Access Enforcement Test (T11) | Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ | `T11` |
| `AC-FR-37` | `FR-14.1` | Event Admin ผ่าน `PERM-ATH-02` ในงานตนเอง | Event Admin ตั้งช่วงเวลาเปิด-ปิดรับสมัคร หรือตรวจสอบอนุมัติ/ปฏิเสธรายชื่อนักกีฬา → 1) กำหนด `registration_open_at`/`registration_close_at` 2) ตรวจเอกสาร/รูปถ่ายนักกีฬา 3) กดอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลและแจ้ง Team Manager (`DEC-BIZ-005`) | เฉพาะนักกีฬาที่ผ่านอนุมัติเท่านั้นที่ออก E-ID และลงสนามได้ | Registration Window Boundary & Approval/Rejection Flow Test (T02) | Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ | `T02` |
| `AC-FR-38` | `FR-14.2` | Event Admin ผ่าน `PERM-TEAM-01` และมี `divisions`/`teams` ในงานแล้ว | Event Admin จัดกลุ่ม, วาง Seed หรือสร้างสายแข่ง Knockout + Bye แบบ Manual (Phase 1) → 1) กำหนด `entries.group_name` และ `seed_number` 2) สร้าง `matches` พร้อมผูก `next_match_id`, `loser_next_match_id` และ `is_bye` 3) ระบบตรวจป้องกัน Cycle และการเชื่อมข้าม Division (`DBA-29`) | Phase 1 สามารถสร้างสายแข่งและวาง Bye ใช้งานได้จริงโดยไม่ต้องรอ Phase 3 | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) | Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` | `T03a` |
| `AC-FR-39` | `FR-15.1` | Scorekeeper (`PERM-MAT-02`) ส่งผลแล้ว และ Event Admin (`PERM-MAT-03`) ตรวจสอบ | Scorekeeper กดส่งผล (`submitted`) และ Event Admin กดยืนยัน (`verified`) / รับรอง (`official`) → 1) บันทึก `reported_by` ตอนส่งผล 2) ตรวจกฎ Maker-Checker (`DEC-BIZ-008`) 3) บันทึก `verified_by` และเปลี่ยน `result_status` ตาม State Machine (`DEC-BIZ-007`) 4) Trigger Auto-Advance และ Notification ตามสถานะที่อนุมัติ | ผลการแข่งขันผ่านการรับรองอย่างโปร่งใสพร้อมหลักฐานผู้ส่งและผู้ยืนยัน | Result State Machine + Unauthorized Verify Negative Test (T04, T07) | Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log | `T04`, `T07` |
| `AC-FR-40` | `FR-15.2` | Event Admin ผ่าน `PERM-SCH-01` / `PERM-MAT-03` | เกิดเหตุไม่ปกติหน้าสนาม (ทีมไม่มาแข่ง, ถูกตัดสิทธิ์, ยกเลิก, ฝนตกเลื่อนสนาม) → 1) เลือกประเภทข้อยกเว้น (`walkover\|forfeit\|disqualified\|cancelled\|postponed`) พร้อมระบุเหตุผล 2) หาก Walkover/DQ ใช้ Default Score/ผลต่อ Standings ตามกติการุ่น (`DEC-BIZ-004`) 3) หากเลื่อนแข่งให้ตรวจเวลาชนใหม่และส่งแจ้งเตือน (`FR-10.1`) 4) บันทึก Audit Log | เหตุการณ์พิเศษหน้าสนามถูกบันทึกและคำนวณผลต่อเนื่องอย่างถูกต้อง | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) | Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ | `T28` |
| `AC-FR-41` | `FR-15.3` | Event Admin ผ่าน `PERM-DSP-02` และมีคำร้อง `disputes.status='open'` | Event Admin ตรวจสอบคำร้องทักท้วงผลและบันทึกคำตัดสิน → 1) ตรวจเหตุผลและ `dispute_attachments` 2) เลือกตัดสิน `upheld` (รับคำร้อง → เปิดทางปลดล็อกแก้ผล) หรือ `dismissed` (ยกคำร้อง → ปลดระงับเดินหน้าต่อ) พร้อม `decision_note` 3) บันทึก `reviewed_by`/`resolved_at` และแจ้ง Team Manager | คำร้องทักท้วงปิดกระบวนการพร้อมบันทึกหลักฐานครบถ้วน | Dispute End-to-End Resolution & Freeze Release Test (T26) | Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน | `T26` |
| `AC-FR-42` | `FR-15.4` | มี `certificates.verify_code` ที่ออกโดยระบบ | บุคคลทั่วไปสแกน QR บน E-Certificate หรือ Event Admin สั่งเพิกถอนเกียรติบัตร → 1) หน้าสาธารณะตรวจ `verify_code` ภายใต้ Rate Limit แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อมวันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist (`DEC-BIZ-014`) 2) Event Admin เพิกถอนได้เมื่อผลเปลี่ยน (`DEC-BIZ-009`) | ตรวจสอบความถูกต้องและสถานะการเพิกถอนเกียรติบัตรได้แบบ Real-Time | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) | Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม | `T05b` |
| `AC-FR-43` | `FR-16.1` | Super Admin ผ่าน `PERM-PLT-01` (Platform Endpoint ไม่ผูก `event_id` เดียว) | Super Admin เปิดหน้าแดชบอร์ดสรุประดับแพลตฟอร์มหรือสั่ง Export → 1) รวบรวมสถิติทุกสถาบัน (จำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์) 2) แสดงผลและรองรับ Export ตามข้อกำหนด (`DEC-BIZ-013`) | Super Admin เห็นภาพรวมทั้งแพลตฟอร์มโดยไม่เปิดเผย PII เกินจำเป็น | Platform Report Aggregation & Role Isolation Test (T29) | Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 | `T29` |

### 9.2 เกณฑ์ตรวจรับข้อกำหนดเชิงคุณภาพ (`AC-NFR-01` – `AC-NFR-14`)

| รหัสเกณฑ์ตรวจรับ | รหัสข้อกำหนด | เงื่อนไขก่อนทดสอบ | ขั้นตอนทดสอบ | ผลลัพธ์ที่คาดหวัง | วิธีการตรวจสอบ | เกณฑ์ผ่าน | รหัสกรณีทดสอบ |
|---|---|---|---|---|---|---|---|
| `AC-NFR-01` | `NFR-01` | PWA ติดตั้งบนอุปกรณ์ iOS/Android ขนาดจอ 360px–430px | 1) เปิดหน้าผู้ชมและหน้า Scorekeeper 2) วัดขนาดปุ่ม +/- 3) ทดสอบขั้นตอนกรอกผลและติดตั้ง PWA | หน้าจอไม่ล้นแนวนอน ปุ่ม >= 44px กรอกผล <= 3 ขั้นตอน และติดตั้ง PWA ได้ | Field Usability Test + Lighthouse PWA Audit | Viewport 360–430px ผ่าน, ปุ่ม >= 44px, <= 3 ขั้นตอน (3 ขั้นตอน: เลือกแมตช์→กด +/-→บันทึก; Task Success >= 95%; Breakpoints 360–430/768/1280+) | `T04` |
| `AC-NFR-02` | `NFR-02` | ระบบรันบน Staging ภายใต้ Workload และ 4G Throttling Profile | 1) วัดเวลาโหลดหน้าหลัก 4G 2) ยิง REST API 3) ส่งผลคะแนนและวัด Latency ถึงหน้าผู้ชม 4) อัปโหลดรูป WebP | เวลาโหลด <= 2s, API <= 500ms, Real-Time <= 1s, WebP <= 2MB | Chrome DevTools/Lighthouse 4G + Automated Load Test | ผ่านเกณฑ์ Confirmed ทั้ง 4 ค่า (REST API p95 <= 500ms, p99 <= 1000ms ที่ 500 concurrent users; Display WebP <= 300KB) | `T04`, `T30` |
| `AC-NFR-03` | `NFR-03` | มีผู้ใช้งานครบ 5 บทบาทและอย่างน้อย 2 งานกีฬา (Event A, Event B) | 1) ทดสอบ Cross-Tenant IDOR, Cross-Sport, Account Escalation 2) ทดสอบ XSS บน CMS 3) ทดสอบ Brute-Force/Token | ปฏิเสธการเข้าถึงผิดสิทธิ์ 100% และ Sanitize XSS สมบูรณ์ | Automated Security Suite + OWASP ASVS Check | 0 Cross-Tenant/Unauthorized Success; Security Controls ผ่านตาม `DEC-SEC-001..006` | `T06` |
| `AC-NFR-04` | `NFR-04` | Scorekeeper ล็อกอินและโหลดรายการแมตช์ใน PWA แล้ว | 1) ปิดอินเทอร์เน็ตและส่งผลซ้ำ 2) เปิดเน็ตให้ Sync 3) จำลอง DB Error กลาง Transaction ยืนยันผล | ข้อมูลซิงค์ครบไม่ซ้ำและ Transaction ที่ล้มเหลว Rollback 100% | Offline Fault Injection + ACID Rollback Drill | 0 Duplicate / 0 Lost Score; 100% Rollback เมื่อ Error กลาง Transaction | `T05a`, `T07`, `T10` |
| `AC-NFR-05` | `NFR-05` | Event Admin ตั้งค่าสีธีมหลายเฉด (อ่อน/เข้ม) ใน Theme Studio | 1) เปลี่ยนสีธีมหลัก/รอง/สีทีม 2) ตรวจ Contrast Ratio ด้วย WAVE/Lighthouse 3) ตรวจสถานะแมตช์ | Auto-Contrast ปรับสีตัวอักษรขาว/ดำอัตโนมัติและมีข้อความ/ไอคอนคู่สีทุกสถานะ | Lighthouse Accessibility Audit + WAVE | Contrast >= 4.5:1 ทุกปุ่ม/ป้ายสถานะ (WCAG 2.1 Level AA + Lighthouse Accessibility >= 90 + Keyboard/Screen Reader) | `T09` |
| `AC-NFR-06` | `NFR-06` | Staging รองรับ Load Generator (`k6`) จำลองผู้ใช้หลายสถาบันพร้อมกัน | 1) เปิด >= 100 concurrent WebSocket (Socket.IO) ต่อแมตช์ 2) ตรวจ Latency และ PostgreSQL Query Plan | การสื่อสารเสถียรไม่มี Connection Drop และ Query ไม่ทำ Full Table Scan | WebSocket Stress Test (`k6`) + `EXPLAIN ANALYZE` | >= 100 concurrent connections/แมตช์ ภายใต้ Latency <= 1s (500 concurrent users, <= 5 active events, <= 20 live matches, Error Rate < 1%) | `T30` |
| `AC-NFR-07` | `NFR-07` | เครื่องเปล่าตาม Baseline Environment Spec (ตามเกณฑ์ Baseline v1.0.0 — `NFRA-09`) | 1) ตั้งค่า `.env` 2) รัน Docker Compose 3) รัน Migration + Seed Script และจับเวลาจนระบบพร้อมใช้ | ระบบทำงานครบและเข้าใช้งานได้ตาม Smoke Test | Clean-Machine Deployment Drill | ติดตั้งเสร็จสมบูรณ์ใน <= 15 นาที (2 vCPU, 4 GB RAM, >= 50 Mbps, รวม docker pull/build + Seed + Smoke Test, 2 รอบ <= 15 นาที) | `T08` |
| `AC-NFR-08` | `NFR-08` | ระบบเชื่อมต่อ Monitoring และ Synthetic Health Checks | 1) เฝ้าระวัง Uptime ตลอดช่วงเวลาแข่งขันจำลอง 2) ตรวจ Policy ห้าม Maintenance ระหว่างแข่ง | ระบบตอบสนอง `/healthz` และ `/readyz` 200 OK ต่อเนื่อง | Uptime Monitoring Report + Health Probe Check | Uptime >= ค่าเป้าหมายที่อนุมัติ (ตามเกณฑ์ Baseline v1.0.0 — `DEC-BIZ-017`) และ 0 Planned Downtime ระหว่างแข่ง | `T30` |
| `AC-NFR-09` | `NFR-09` | มี Automated Daily Backup ทำงานและมี Staging Server เปล่า | 1) จำลองข้อมูลเสียหาย 2) กู้คืน Backup บน Staging 3) ตรวจความครบถ้วนผลแข่งและ `audit_logs` | กู้คืนระบบสำเร็จข้อมูลผลแข่งและ Audit Log ครบ 100% | Scheduled Restore Drill + Integrity Reconciliation | มี Backup รายวัน (Confirmed) และกู้คืนผ่านค่า RPO/RTO ที่อนุมัติ (ตามเกณฑ์ Baseline v1.0.0 — `DEC-BIZ-017`) | `T30` |
| `AC-NFR-10` | `NFR-10` | มีข้อมูลนักกีฬาและเกียรติบัตรพร้อมกำหนด Retention Policy (`DEC-BIZ-014`) | 1) ตรวจ JSON Payload ของทุก Public API 2) ตรวจหน้า Verify E-Cert 3) รัน Purge/Anonymize Job | Public API ไม่คืน `student_code`; Purge Job ล้าง PII โดยไม่กระทบยอดเหรียญ | Public Payload Audit + Retention Purge Job Test | 0 PII Leakage นอก Whitelist และยอดเหรียญหลัง Anonymize ตรงเดิม 100% | `T05b`, `T30` |
| `AC-NFR-11` | `NFR-11` | Monitoring Stack และ Alerting Channel เชื่อมต่อแล้ว | 1) จำลอง DB Disconnect และ 5xx Error Spike 2) ตรวจสอบ JSON Logs และ Alert Notification | ระบบส่ง Alert ภายในเวลาที่กำหนด และไม่มี Secret/Password/PII ใน Log | Alert Simulation Drill + Log Redaction Inspection | Alert ทำงานภายใน SLA (ตามเกณฑ์ Baseline v1.0.0 — `DEC-TECH-006`) และ 0 Secret/PII Leak ใน Log | `T30` |
| `AC-NFR-12` | `NFR-12` | เตรียมชุดอุปกรณ์ทดสอบตาม Supported OS/Browser Matrix (`DEC-BIZ-018`) | 1) ทดสอบ QR Scan, Offline Queue, Live Score และ OBS Overlay บนทุกเครื่อง/เบราว์เซอร์ | ฟังก์ชันหลักทำงานครบถ้วนไม่มี Blocking UI Defect | Physical Device & Cross-Browser Matrix Testing | ผ่าน 100% บนอุปกรณ์/เบราว์เซอร์ที่อนุมัติใน Device Matrix (ตามเกณฑ์ Baseline v1.0.0) | `T04`, `T10` |
| `AC-NFR-13` | `NFR-13` | Repository เชื่อมต่อ CI/CD Pipeline และมี OpenAPI 3.1 Spec | 1) รัน CI Lint/Typecheck/Unit/Integration Test 2) ตรวจสอบ OpenAPI ตรงกับ Route จริง | CI ผ่านทั้งหมด 0 Errors และ Coverage ถึงเกณฑ์ | CI/CD Pipeline Gate & OpenAPI Review | 0 Lint/Typecheck Error, OpenAPI ครบทุก Endpoint, Core Logic Coverage >= 70% | `CI Gate` |
| `AC-NFR-14` | `NFR-14` | เชื่อมต่อ Sandbox LINE Messaging API & Web Push + ตั้งค่า Timezone | 1) จำลอง API Timeout/Retry 2) ตรวจสอบการแสดงวันเวลาและ พ.ศ./ค.ศ. บนตาราง/เกียรติบัตร | ระบบไม่ส่งข้อความซ้ำเมื่อ Retry และแสดงวันเวลาตรงเขตเวลาที่อนุมัติ | External Integration Fault Test & Localization Check | 0 Duplicate Push/LINE (`dedup_key`) และวันเวลาตรงตาม `DEC-BIZ-018`/`DEC-TECH-004` | `T25` |

### 9.3 เกณฑ์ตรวจรับกฎทางธุรกิจและความสมบูรณ์ของข้อมูล (`AC-BR-01` – `AC-BR-12`)

| รหัสเกณฑ์ตรวจรับ | รหัสข้อกำหนด | เงื่อนไขก่อนทดสอบ | ขั้นตอนทดสอบ | ผลลัพธ์ที่คาดหวัง | วิธีการตรวจสอบ | เกณฑ์ผ่าน | รหัสกรณีทดสอบ |
|---|---|---|---|---|---|---|---|
| `AC-BR-01` | `RULE-01` | มีงาน Event A และ Event B ในฐานข้อมูลเดียวกัน | 1) ส่ง Object ID ของ Event B ใต้ `/api/v1/e/event-a/...` 2) ทดลอง INSERT FK ข้าม `event_id` ใน DB | API ปฏิเสธ 403/404 และ DB ปฏิเสธด้วย Composite FK/RLS Violation | Cross-Tenant IDOR & DB Constraint Test | ปฏิเสธข้าม Tenant 100% ทั้ง API และ DB (ตาม Option ที่อนุมัติใน `DEC-DB-001`) | `T06` |
| `AC-BR-02` | `RULE-02` | มีผลแมตช์ใน `match_entries` และอันดับใน `placements` (รวมอันดับ 3 ร่วม) | 1) แก้ไขผลแมตช์และอันดับ 2) เปรียบเทียบตารางเหรียญ/ตารางคะแนนที่แสดงกับ SQL Aggregate ตรงจาก DB | ตัวเลขตรงกับ `placements` และ `match_entries` ทันที ไม่มีคอลัมน์ยอดรวมค้างใน `teams` | Aggregate Reconciliation & Cache Invalidation Test | ตรงกับ DB 100% (0 Discrepancy) — **CONFIRMED** | `T05a`, `T21` |
| `AC-BR-03` | `RULE-03` | แมตช์รอบรองมี `next_match_id` (รอบชิง) สถานะ `live` หรือ `finished` | 1) Scorekeeper พยายามแก้ผลรอบรอง 2) Event Admin ปลดล็อกโดยไม่ใส่ `reason` 3) Event Admin ปลดล็อกพร้อม `reason` | Scorekeeper ได้ 403; ไม่มี `reason` ได้ 422; ปลดล็อกสำเร็จบันทึก `audit_logs` และทำตาม Cascade Policy | Bracket Lock/Unlock & Cascade ACID Test | บล็อก Scorekeeper 100% และปฏิบัติตาม `DEC-BIZ-009` ใน Transaction เดียว | `T07` |
| `AC-BR-04` | `RULE-04` | Scorekeeper ออฟไลน์และมี Scorekeeper คนที่ 2 แก้แมตช์เดียวกันออนไลน์ | 1) ส่ง `client_request_id` เดิมซ้ำ 2 ครั้ง 2) ส่ง PATCH ด้วย `version` เก่ากว่าบน Server | Request ซ้ำคืนผลเดิมไม่สร้างแถวเบิ้ล; `version` เก่าคืน `409 Conflict` พร้อม Server State ล่าสุด | Offline Replay & Concurrent Patch Test | 0 Duplicate Score และ 0 Lost Update (`DEC-TECH-003`) | `T10` |
| `AC-BR-05` | `BR-001` | งานกีฬาเปลี่ยนสถานะเป็น `archived` และอีกงานเป็น `suspended` | 1) Event Admin/Scorekeeper พยายามแก้ข้อมูลในงาน `archived` 2) Public เข้าชมงาน `suspended` | ปฏิเสธการเขียน 403/409 ในงาน `archived` และปิดหน้าสาธารณะงาน `suspended` | Event State Transition & Access Matrix Test | สอดคล้อง Access Matrix §3.5.2 100% (`DEC-BIZ-010`) | `T11` |
| `AC-BR-06` | `BR-002` | มีรุ่นวอลเลย์บอล (`sets_bo5`) และรุ่นวิ่ง 100 ม. (`time_low`) ในงานเดียวกัน | 1) กรอกผลเซตและเวลาแข่ง 2) ทดลองกรอกค่าผิดรูปแบบ (เช่น คะแนนติดลบ) | ตัดสินผู้ชนะถูกตามทิศทางของแต่ละรุ่น และคืน 422 เมื่อสกอร์ผิดกติการุ่น | Multi-Sport Score Validation & Winner Test | ตัดสินผู้ชนะถูก 100% ทั้งสองชนิดกีฬา (`DEC-BIZ-001`, `DEC-BIZ-002`) | `T16`, `T20` |
| `AC-BR-07` | `BR-003` | รุ่น Round Robin / Group มี 3 ทีมคะแนนเท่ากันในกลุ่ม A | 1) บันทึกผลครบทุกคู่ในกลุ่ม 2) ตรวจลำดับตารางคะแนนและทีมที่เลื่อนเข้าไขว้สาย Knockout | เรียงอันดับตามลำดับ Tie-Breaker ของรุ่นและส่งทีมเข้าไขว้สายถูกคู่ (หรือแจ้ง `TIE_RESOLUTION_REQUIRED`) | Multi-Way Tie-Breaker & Qualification Test | ลำดับอันดับและการไขว้สายตรงกติกาที่อนุมัติ (`DEC-BIZ-003`) | `T21` |
| `AC-BR-08` | `BR-004` | มีแมตช์ Knockout เสมอเวลาปกติ, เคส Walkover, และรุ่นที่ใช้ `third_place_rule='shared'` | 1) พยายามส่ง `outcome='draw'` ใน KO 2) บันทึก Walkover 3) สรุปเหรียญอันดับ 3 ร่วม | ปฏิเสธ `draw` (422), บันทึก Default Score สำหรับ Walkover และออกเหรียญทองแดง 2 ทีมได้ | Exception Handling, KO Draw & Medal Test | ผ่านครบทั้ง KO Draw, Walkover/DQ และ Medal Ordering (`DEC-BIZ-004`) | `T05a`, `T28` |
| `AC-BR-09` | `BR-005` | กำหนด `registration_close_at` และ `max_athletes_per_team` เรียบร้อยแล้ว | 1) ลงทะเบียนเกินโควตา 2) ลงชื่อซ้ำข้ามทีม 3) ลงทะเบียนหลังปิดรับ 4) เช็กอินนักกีฬา `is_verified=false` | ระบบปฏิเสธทั้ง 4 เคสด้วยรหัส 403/409 พร้อมเหตุผลชัดเจน | Registration Boundary, Quota & Eligibility Test | ปฏิเสธเงื่อนไขผิดกฎ 100% (`DEC-BIZ-005`, `DEC-DB-004`) | `T02` |
| `AC-BR-10` | `BR-006` | มีสนาม 1 และทีม A ที่มีแมตช์เวลา 10:00–11:00 อยู่แล้ว | 1) สร้างหรือเลื่อนแมตช์อื่นให้ทับเวลา 10:30–11:30 บนสนาม 1 หรือทีม A 2) ทดลองเปลี่ยนสถานะข้ามขั้นตอน | ตรวจจับการชนและคืน 409 Conflict พร้อมระบุแมตช์ที่ชน | Schedule Overlap & State Transition Test | จับชนเวลาสนามและทีมได้ 100% (`DEC-BIZ-006`) | `T03a`, `T28` |
| `AC-BR-11` | `BR-007` | รอบรองและรอบชิงจบแล้วและออก E-Certificate สถานะ `active` แล้ว | 1) Event Admin ปลดล็อกแก้ผู้ชนะรอบรองพร้อม `reason` 2) ตรวจแมตช์รอบชิง เหรียญ เกียรติบัตร และ `audit_logs` | Cascade ปรับสาย/เหรียญสอดคล้อง เกียรติบัตรเดิมเปลี่ยนเป็น `revoked` และบันทึก `reason` ใน Transaction เดียว | Bracket Unlock Cascade & Cert Revocation ACID Test | 0 Data Inconsistency หลัง Unlock Cascade (`DEC-BIZ-007`, `DEC-BIZ-009`) | `T05b`, `T07` |
| `AC-BR-12` | `BR-008` | แมตช์สถานะ `submitted` และ Team Manager เป็นคู่แข่งในแมตช์ | 1) Team Manager ยื่น Dispute 2) พยายาม Auto-Advance/ออก E-Cert ระหว่าง `open` 3) Event Admin ตัดสิน | ระบบระงับ Auto-Advance/E-Cert ระหว่าง `open` และปลดระงับเมื่อบันทึกคำตัดสินพร้อม `decision_note` | Dispute Freeze & Resolution Test | ระงับได้ 100% ระหว่างข้อพิพาทและบันทึก `reviewed_by`/`resolved_at` ครบ (`DEC-BIZ-011`) | `T26` |

### 9.4 เกณฑ์ตรวจรับความปลอดภัย ข้อมูล ส่วนเชื่อมต่อ และข้อผิดพลาด (28 รายการ)

| รหัสเกณฑ์ตรวจรับ | รหัสข้อกำหนด | เงื่อนไขก่อนทดสอบ | ขั้นตอนทดสอบ | ผลลัพธ์ที่คาดหวัง | วิธีการตรวจสอบ | เกณฑ์ผ่าน | รหัสกรณีทดสอบ |
|---|---|---|---|---|---|---|---|
| `AC-SEC-01` | `SRS-AUTH-01` | ผู้ใช้ล็อกอินได้รับ Access Token และ Refresh Cookie | 1) รอ Access Token หมดอายุ 2) สั่ง Logout 3) ทดลองนำ Refresh Token เก่าที่ถูก Rotate แล้วมาใช้ซ้ำ | Token หมดอายุคืน 401; Logout บล็อก Refresh ทันที; Reuse เพิกถอนทั้ง Family | Auth Token Lifecycle & Reuse Security Test | ผ่านครบทั้ง 3 เคส (`DEC-SEC-003`) | `T06` |
| `AC-SEC-02` | `SRS-AUTH-02` | ผู้ใช้ถือ Access Token ที่ยังไม่หมดอายุ | 1) ปิด `users.is_active=false` หรือ `event_memberships.is_active=false` 2) ส่ง API Request ทันที | Request ถัดไปถูกปฏิเสธ 401/403 ทันทีโดยไม่รอ JWT หมดอายุ | Immediate Account Revocation Negative Test | ตัดสิทธิ์ทันที 100% (`DEC-SEC-003`) | `T06` |
| `AC-SEC-03` | `SRS-AUTH-03` | มีบัญชีผู้ใช้ทั่วไปและบัญชี Super Admin | 1) ยิง Login รหัสผิดเกินเกณฑ์ 2) Super Admin ล็อกอินโดยไม่กรอก MFA TOTP | คืน 429/423 เมื่อเดารหัสเกินเกณฑ์; ปฏิเสธ Super Admin ที่ไม่ผ่าน MFA | Brute-Force Lockout & MFA Negative Test | Lockout และ MFA ทำงาน 100% (`DEC-SEC-004`) | `T06` |
| `AC-SEC-04` | `SRS-AUTH-04` | สร้าง OBS Token, E-ID Token, Venue QR และ Verify Code | 1) ตรวจความสุ่ม/UNIQUE 2) สั่ง Rotate Token 3) ยิง Public Verify เกิน Rate Limit | Token เดิมใช้ไม่ได้หลัง Rotate; เกิน Rate Limit คืน 429 | Token Entropy, Rotation & Rate Limit Test | UNIQUE 100%, Rotate มีผลทันที, Rate Limit คืน 429 (`DEC-SEC-005`) | `T04`, `T05b` |
| `AC-SEC-05` | `SRS-AUTHZ-01` | ผู้ใช้ X มี Membership ทั้งใน Event A และ Event B | Event Admin งาน A ส่ง Request แก้รหัสผ่าน/อีเมล หรือปิด `users.is_active` ของผู้ใช้ X | ปฏิเสธ 403 100% และอนุญาตเฉพาะปิด `event_memberships.is_active` ในงาน A | Cross-Tenant Account Escalation Negative Test | 0 Cross-Tenant Account Impact (`DEC-SEC-001` CRITICAL) | `T06` |
| `AC-SEC-06` | `SRS-AUTHZ-02` | Super Admin เข้าถึงข้อมูลผลแข่งใน Event A | Super Admin พยายามแก้ไขผลแข่งโดยไม่ระบุ Break-Glass Reason (ตามนโยบายที่อนุมัติ) | ปฏิเสธหรือบังคับระบุ `reason` + บันทึก `audit_logs` + แจ้ง Event Admin | Super Admin Scope & Break-Glass Audit Test | ปฏิบัติตาม Option ที่อนุมัติใน `DEC-SEC-002` 100% | `T06` |
| `AC-SEC-07` | `SRS-AUTHZ-03` | มี Match ID ของ Event B อยู่ในระบบ | ส่ง `PATCH /api/v1/e/event-a/matches/{match_b_id}` ด้วย Token Event Admin งาน A | Layer 4.5 `verifyObjectTenant` ปฏิเสธ 403/404 และบันทึก Security Event | Object-Level Cross-Tenant IDOR Test | ปฏิเสธ Cross-Tenant IDOR 100% (`DEC-SEC-006`, `DEC-DB-001`) | `T06` |
| `AC-SEC-08` | `SRS-AUTHZ-04` | Team Manager ถือสิทธิ์ `PERM-DSP-01`, `PERM-CRT-01` และผู้ใช้ทั่วไปถือ `PERM-ACC-01` | 1) Team Manager ยื่น Dispute ทีมตนและโหลด E-Cert ทีมตน 2) ทดลอง Approve นักกีฬาหรือยื่น Dispute ทีมอื่น | อนุญาตเฉพาะรายการใน Scope ทีมตน และปฏิเสธ 403 เมื่อออกนอกขอบเขต | RBAC Guard Conflict Resolution Test | ปิด Conflict `RBA-02`, `RBA-03`, `RBA-04` 100% | `T06`, `T26` |
| `AC-SEC-09` | `SRS-AUTHZ-05` | Event อยู่ในสถานะ `draft`, `suspended` และ `archived` | ทดสอบการอ่าน/เขียนของทุก Role 5 บทบาทในแต่ละสถานะงาน | สิทธิ์อ่าน/เขียนตรงตามตาราง §3.5.2 ทุกช่อง | Event Lifecycle Access Matrix Test | 100% Matrix Compliance (`DEC-BIZ-010`) | `T11` |
| `AC-DAT-01` | `SRS-DATA-01` | Schema ฐานข้อมูลถูก Migrate ตาม Option ที่อนุมัติใน `DEC-DB-001` | รัน SQL INSERT/UPDATE ผูก `division_id`/`entry_id`/`match_id` ข้าม `event_id` โดยตรง | PostgreSQL Engine ปฏิเสธด้วย FK/RLS Violation 100% | Direct SQL Cross-Tenant Constraint Test | 0 Cross-Tenant Row Accepted (`DEC-DB-001` CRITICAL) | `T06` |
| `AC-DAT-02` | `SRS-DATA-02` | DDL Migrations ทั้ง 25 ตารางรันเสร็จบน PostgreSQL 16 | 1) ตรวจ Data Types/Nullability/Defaults 2) รัน `EXPLAIN ANALYZE` บน Join หลัก 3) ใส่ `color_hex`/`lat` ผิด | ไม่มี Sequential Scan บน FK Join หลัก และ CHECK ปฏิเสธค่าผิดรูปแบบ | DDL Lint, Constraint Negative & Query Plan Audit | ผ่านครบ PK Standard, 6+ CHECK/UNIQUE และ 9+ FK Indexes (`DEC-DB-002`) | `T30` |
| `AC-DAT-03` | `SRS-DATA-03` | มี Team/Sport/Venue ที่มีประวัติแมตช์และการบันทึกผลแล้ว | พยายามสั่ง Hard `DELETE` บนระเบียน Master Data ที่มีประวัติแมตช์ | PostgreSQL ปฏิเสธด้วย `ON DELETE RESTRICT` ไม่ทำให้ประวัติผลแข่งหรือ Audit Log หาย | Referential Integrity Delete Negative Test | 0 Orphaned/Lost Historical Records (`DEC-DB-003`) | `T30` |
| `AC-DAT-04` | `SRS-DATA-04` | งานกีฬาสัมพันธ์มี 2 มหาวิทยาลัยที่มี `student_code` ตรงกัน | 1) ลงทะเบียนนักศึกษา 2 สถาบันที่รหัสตรงกัน 2) ส่ง JSONB ผิด Schema 3) อัปโหลดไฟล์ SVG ปลอมเป็น PNG | ลงทะเบียนต่างสถาบันได้ไม่ชนกัน; JSONB และไฟล์ปลอมถูกปฏิเสธ 422 | Multi-Institution Registration & Validation Fuzz Test | ผ่านครบ JSONB Schema, Multi-Institution ID และ Upload Magic Bytes (`DEC-DB-004`, `DEC-TECH-005`) | `T02` |
| `AC-DAT-05` | `SRS-DATA-05` | Application DB Role เชื่อมต่อ PostgreSQL และมี Job Anonymize PII | 1) พยายามรัน `UPDATE`/`DELETE` บน `audit_logs` ด้วย App Role 2) รัน Anonymize Job แล้วตรวจตารางเหรียญ | DB ปฏิเสธ `UPDATE`/`DELETE` บน `audit_logs` และยอดเหรียญหลัง Anonymize คงเดิม 100% | Append-Only DB Privilege & Privacy Purge Test | 0 Audit Mutation และ 0 Medal Discrepancy (`DEC-BIZ-014`) | `T07`, `T30` |
| `AC-DAT-06` | `SRS-DATA-06` | เครื่องเปล่าพร้อม Docker และ Migration/Seed Scripts | รัน Migration + Seed Script 2 รอบต่อเนื่องกัน (Idempotency) และจับเวลาการติดตั้ง | รันซ้ำไม่ Error ไม่มี Seed ซ้ำ และติดตั้งเสร็จภายใน <= 15 นาที | Clean-Machine Migration Idempotency Drill | 0 Migration Error และผ่านเกณฑ์ `<= 15 นาที` (`NFR-07`) | `T08` |
| `AC-IF-01` | `SRS-IF-UI-01..05` | ตั้งค่าธีมงานกีฬา, OBS Token, Venue QR และ Verify Code แล้ว | ทดสอบหน้า Mobile Spectator, Scorekeeper PWA, Admin Back-Office, OBS Overlay และ QR Landing | Mobile 360–430px ผ่าน, ปุ่ม >= 44px, OBS โปร่งใส <= 1s, Verify แสดง VALID/REVOKED ตาม PDPA | UI Responsive, OBS & Public QR Integration Test | ผ่านครบทั้ง 5 UI Surfaces (`T01`, `T04`, `T05b`, `T09`, `T18`) | `T01`, `T04`, `T05b`, `T09`, `T18` |
| `AC-IF-02` | `SRS-IF-SW-01..04` | เชื่อมต่อ PostgreSQL 16, Redis 7+, R2/S3 และ PDF/Excel Engine | ทดสอบ Query/Cache Invalidation, Upload/Download WebP และสร้าง PDF/Excel ภาษาไทย | Cache Invalidate ทันที, รูปบีบอัด WebP <= 2MB, PDF ภาษาไทยไม่เพี้ยน | Software Component Integration Suite | ผ่านครบ 4 Software Interfaces (`T04`, `T05b`, `T27`) | `T04`, `T05b`, `T27` |
| `AC-IF-03` | `SRS-IF-API-01..05` | Backend API และ `/healthz`, `/readyz` ทำงานบน Staging | ทดสอบ REST Route Prefix, Auth Endpoints, Idempotent Score API, Error Envelope และ Health Probes | Standard Error Envelope 0 Stack Trace, `/readyz` คืน 503 เมื่อ DB ล่ม | API Contract & OpenAPI Conformance Test | ผ่าน OpenAPI Contract 100% (`T06`, `T10`) | `T06`, `T10` |
| `AC-IF-04` | `SRS-IF-COM-01..03` | เปิด HTTPS/TLS (`Caddy`/`Nginx`), Real-Time Stream (Socket.IO) และ PWA Offline Storage (`Serwist` + `Dexie.js`) | 1) ทดสอบ Redirect HTTP→HTTPS 2) จำลองเน็ตหลุดแล้ว Reconnect 3) Sync คิว IndexedDB | HTTPS บังคับ 100%, Reconnect ทำ State Resync ครบ, คิวออฟไลน์ซิงค์ไม่ซ้ำ | Transport Security, Stream Reconnect & Offline Sync Test | Latency <= 1s และ 0 Dropped State (`DEC-TECH-002/003`) | `T04`, `T10`, `T30` |
| `AC-IF-05` | `SRS-IF-INT-01..02` | เชื่อมต่อ LINE Messaging API Sandbox และ Web Push VAPID | ส่งแจ้งเตือนก่อนแข่ง 15 นาทีและจำลอง Provider Timeout/Retry | ส่งถึงปลายทางและไม่มีข้อความซ้ำ (`notification_logs.dedup_key`); ไม่มีการเรียก LINE Notify | Notification Delivery & Dedup Integration Test | 0 Duplicate Notification และ 0 LINE Notify Call (`DEC-TECH-004`) | `T25` |
| `AC-IF-06` | `SRS-IF-INT-03` | บันทึกพิกัด `map_lat`/`map_lng` หรือภาพแผนที่สนามใน `venues` | เปิดหน้าแผนที่สนามสาธารณะและสแกน Venue QR บนมือถือ | แสดงตำแหน่ง/แผนที่สนามและตารางแมตช์ของสนามนั้นถูกต้อง | Venue Map & QR Integration Test | แสดงพิกัด/แผนที่ถูกต้องไม่ Error (`DEC-BIZ-013`, `DEC-BIZ-015`) | `T18` |
| `AC-IF-07` | `SRS-IF-INT-04` | ตั้งค่า Email/SMTP Provider สำหรับส่ง One-Time Activation/Reset Link | เชิญเจ้าหน้าที่ใหม่หรือกดลืมรหัสผ่านแล้วใช้ลิงก์ตั้งรหัสผ่านใหม่ | ได้รับลิงก์แบบใช้ครั้งเดียว หมดอายุตามกำหนด และลิงก์เดิมใช้ซ้ำไม่ได้ | Email Activation & Password Reset E2E Test | 100% Single-Use Token Enforcement (`DEC-SEC-001`, `DEC-SEC-004`) | `T06` |
| `AC-ERR-01` | `SRS-ERR-01..02` | API เปิดใช้งาน Validation และ Overlap/Duplicate Detection | ส่ง Input ผิด Schema/ไฟล์ปลอม (422) และส่งลงทะเบียนซ้ำ/ตารางชนเวลา (409) | คืน 422/409 พร้อม Standard Error Envelope ระบุฟิลด์และระเบียนที่ชนชัดเจน | API Negative Validation & Conflict Suite | 0 Partial Write และ Error Code ตรงมาตรฐาน | `T02`, `T03a` |
| `AC-ERR-02` | `SRS-ERR-03..04` | มี Token หมดอายุ, บัญชีถูกระงับ และ Object ID ข้าม Tenant | ยิง Request ผิดสิทธิ์ทั้ง 401 และ 403/404 | ปฏิเสธตรง Status Code โดยไม่รั่วข้อมูลภายในและบันทึก Security Audit Event | Auth/AuthZ & IDOR Error Handling Test | 100% Safe Rejection + Audit Event Logged | `T06` |
| `AC-ERR-03` | `SRS-ERR-05..06` | ยิง Concurrent Score Update และ Quota Registration พร้อมกัน 2 Threads | ส่งคำขอพร้อมกันด้วย `version` เดียวกันและโควตาที่เหลือ 1 ที่นั่ง | สำเร็จ 1 คำขอ อีกคำขอคืน `409 Conflict` ไม่เกิด Oversubscription หรือ Lost Update | Concurrency & Race Condition Stress Test | 0 Race Condition Anomaly (`DEC-TECH-003`) | `T10` |
| `AC-ERR-04` | `SRS-ERR-07..08` | จำลอง DB Fault ระหว่าง Cascade Transaction และส่ง State Transition ข้ามขั้น | 1) Trigger Error กลาง Transaction 2) ส่งคำขอเปลี่ยนสถานะผิดกฎหรือลบ Master Data | Rollback 100% ไม่มีข้อมูลค้างครึ่งกลาง และคืน 409 สำหรับ Invalid Transition | Fault Injection & State Machine Negative Test | 100% ACID Atomicity (`DEC-BIZ-009`, `DEC-DB-003`) | `T05a`, `T07` |
| `AC-ERR-05` | `SRS-ERR-09..10` | จำลอง LINE API 500/429, R2/S3 Timeout และ PDF Generation Error | สั่งส่งแจ้งเตือน, อัปโหลดรูป และออก E-Cert ขณะ External Provider ขัดข้อง | ไม่บล็อกการบันทึกผลแข่งหลัก, บันทึก `provider_error`, รองรับ Retry ไม่ซ้ำ | External Dependency Fault Injection Test | Core Match Flow ไม่ล่ม และ Retry ทำงานปลอดภัย | `T25` |
| `AC-ERR-06` | `SRS-ERR-11..12` | Scorekeeper ออฟไลน์จน Access Token หมดอายุ และจำลอง WS Disconnect | 1) ต่อเน็ตกลับเมื่อ Token หมดอายุ 2) ตัด WS แล้วต่อใหม่ระหว่างคะแนนเปลี่ยน | แจ้ง Re-Auth โดยไม่ลบคิว IndexedDB; WS Reconnect ดึง State Snapshot ล่าสุดครบ | Offline Auth Recovery & Stream Resync Test | 0 Lost Offline Queue และ 100% State Consistency | `T04`, `T10`, `T30` |

### 9.5 กรณีทดสอบชุดเดิม (`T01` – `T30`)

#### 9.5.1 กรณีทดสอบหลักต้นฉบับ 10 รายการ (`T01` – `T10` คงเดิม 100%)

| รหัสทดสอบ | แหล่งที่มา | สถานการณ์ทดสอบต้นฉบับ (`NFR!B`) | ผลลัพธ์ที่คาดหวังต้นฉบับ (`NFR!C`) | อ้างอิงเดิม (`NFR!D`) |
|---|---|---|---|---|
| `T01` | Original (`NFR!A14`) | เปลี่ยนธีมสี โลโก้ และคำเรียกทีม พร้อมสลับดู 2 สถาบัน (/e/npru vs /e/pcnk) | แสดงผลแยกสีและข้อมูลถูกต้องทันทีโดยไม่แก้โค้ด | `FR-01.2` |
| `T02` | Original (`NFR!A15`) | Team Manager ลงทะเบียนนักกีฬาและส่งทีมลงหลายกีฬา | กันชื่อซ้ำข้ามทีม/เกินโควตา และออกบัตร E-ID QR สำเร็จ | `FR-04.2, FR-04.3` |
| `T03` | Original (`NFR!A16`) | จัดตารางอัตโนมัติ (4–6 ทีม) และตรวจชนตารางเวลา/สนาม | ไม่มีคู่ชนเวลาและวาง Bye ถูกต้อง | `FR-05.2, FR-05.3` |
| `T04` | Original (`NFR!A17`) | Scorekeeper สแกน QR เช็กอินนักกีฬาและกรอกผลผ่านมือถือ | อัปเดตหน้าเว็บผู้ชมและ OBS Overlay แบบ Real-Time <= 1 วินาที | `FR-06.1, FR-07.1, FR-07.2` |
| `T05` | Original (`NFR!A18`) | ยืนยันผล Knockout และบันทึกอันดับ 3 ร่วม | เลื่อนผู้ชนะอัตโนมัติและคำนวณตารางเหรียญ + E-Certificate ถูกต้อง | `FR-08.1, FR-08.3, FR-08.4` |
| `T06` | Original (`NFR!A19`) | ทดสอบความปลอดภัยข้ามบทบาทและข้ามสถาบัน (Cross-Tenant IDOR) | Event Admin งาน A แก้งาน B ไม่ได้, Scorekeeper แก้ข้ามกีฬาไม่ได้ | `NFR-03` |
| `T07` | Original (`NFR!A20`) | แก้ผลย้อนหลังหลังรอบถัดไปเริ่มแข่งแล้ว + ตรวจ Audit Log | บล็อก Scorekeeper และบันทึกประวัติการแก้เมื่อ Event Admin ปลดล็อก | `FR-08.1, FR-11.1` |
| `T08` | Original (`NFR!A21`) | ทดลองติดตั้งระบบบนเครื่องเปล่าตามคู่มือติดตั้ง (Docker/Manual) | ใช้งานได้ครบใน <= 15 นาที | `NFR-07, A-D04` |
| `T09` | Original (`NFR!A22`) | สมัครเปิดงานสถาบันใหม่และทดสอบ Auto-Contrast สีธีม | ตัวอักษรอ่านออกชัดเจนทุกปุ่มผ่าน Contrast >= 4.5:1 | `FR-01.3, NFR-05` |
| `T10` | Original (`NFR!A23`) | จำลองปิดอินเทอร์เน็ตขณะ Scorekeeper กดส่งผล แล้วเปิดเน็ตใหม่ | ข้อมูลเก็บใน Offline Queue และซิงค์อัปเดตสำเร็จเมื่อต่อเน็ต | `FR-06.3, NFR-04` |

#### 9.5.2 กรณีย่อยเดิมและ T30 (ดู T11–T29 ใน 9.6)

| รหัสทดสอบ | ขอบเขตการทดสอบ | ข้อกำหนดเป้าหมาย | สถานะ |
|---|---|---|---|
| `T03a` / `T03b` | แยก `T03` ออกเป็น (a) Conflict Detection & Manual Bracket (Phase 1) และ (b) Auto-Scheduler (Phase 3) เพื่อแก้ Phase Dependency (`XDA-01`) | `FR-05.2`, `FR-14.2` / `FR-05.3` | **`APPROVED`** |
| `T05a` / `T05b` | แยก `T05` ออกเป็น (a) Knockout + Shared 3rd + Medal Tally (Phase 1) และ (b) E-Certificate + Revocation + PDPA Verify (Phase 3) | `FR-08.1`, `FR-08.3` / `FR-08.4`, `FR-15.4`, `NFR-10` | **`APPROVED`** |
| `T30` | Scalability, Capacity, Availability, Backup Restore Drill, PDPA Retention Purge & Observability Suite | `NFR-02`, `NFR-06`, `NFR-08`–`NFR-11`, `SRS-DATA-02/03/05` | **`APPROVED`** |


### 9.6 ขั้นตอนและผลที่คาดหวังรายกรณี T11–T29

| กรณี | การทดสอบและผลที่คาดหวัง | เกณฑ์เดิม |
| --- | --- | --- |
| T11 | โคลนงานที่มีสองหมวดและเปลี่ยนสถานะงานใหม่ ตรวจว่าคัดลอกโครงสร้างและหมวดครบโดยไม่คัดลอกผลเดิม | AC-FR-01, AC-FR-36 |
| T12 | ตั้งข่าวให้เผยแพร่ในอนาคต ตรวจหน้าเว็บก่อนและหลังเวลาที่กำหนด ต้องปรากฏเฉพาะเมื่อถึงเวลา | AC-FR-04 |
| T13 | เปิดแล้วปิดประกาศด่วนในงาน A ตรวจว่าข้อความเปลี่ยนเฉพาะงาน A และหายเมื่อปิด | AC-FR-05 |
| T14 | เปิดข่าวและแกลเลอรีด้วยบัญชีผู้ชม ตรวจว่าพบเฉพาะสื่อที่เผยแพร่ในงานนั้น | AC-FR-06 |
| T15 | เพิ่มรายการสองหมวด แก้ไขและกรองประเภท ตรวจว่าผลลัพธ์ตรงทั้งหมวดและประเภท | AC-FR-07 |
| T16 | สร้างรุ่นทีมและบุคคล กำหนดโควตาแล้วอ่านกลับ ตรวจค่าตามรุ่นและปฏิเสธข้อมูลไม่ถูกต้อง | AC-FR-08 |
| T17 | ส่งทีมลงรุ่นเดิมสองครั้งและลองส่งข้ามงาน ต้องเหลือรายการถูกต้องเพียงรายการเดียว | AC-FR-09 |
| T18 | สร้างสนามพร้อมพิกัด สแกน QR ประจำสนาม ตรวจชื่อและตำแหน่งให้ตรงกับสนามที่เลือก | AC-FR-12 |
| T19 | กรองตารางบนมือถือด้วยวันและกีฬา ตรวจทุกแมตช์ที่คืนมาและสถานะเมื่อไม่พบรายการ | AC-FR-15 |
| T20 | แก้คะแนนด้วยสองอุปกรณ์ที่ใช้เวอร์ชันเดียวกัน ต้องไม่เขียนทับผลที่บันทึกสำเร็จก่อน | AC-FR-17 |
| T21 | สร้างกลุ่มที่คะแนนเท่ากัน ใช้เกณฑ์ตัดสินของรุ่นและตรวจอันดับกับชุดข้อมูลที่คำนวณไว้ | AC-FR-22 |
| T22 | เลือกทีมโปรด โหลดหน้าใหม่แล้วถอนทีม ตรวจรายการปักหมุดและการแยกงานตาม AC-FAN-01 | AC-FR-25 |
| T23 | สร้างการ์ด PNG หลังจบแมตช์ ตรวจชื่อทีม คะแนน และภาพที่เปิดได้โดยไม่เผยโทเค็น | AC-FR-26 |
| T24 | คัดลอกลิงก์และสแกน QR จากอีกอุปกรณ์ ตรวจว่าถึงงานหรือแมตช์เดิมและเปิดข้อมูลผู้พัฒนาได้ | AC-FR-27 |
| T25 | ตั้งนัดหมายที่มีผู้ติดตาม เรียกงานแจ้งเตือนซ้ำ ตรวจว่าผู้รับและช่องทางเดิมไม่ถูกส่งซ้ำ | AC-FR-28 |
| T26 | ยื่นคำร้องพร้อมหลักฐานก่อนหมดเวลา ตรวจการระงับผล ทดลองยกและรับคำร้องแยกชุดข้อมูล แล้วลองยื่นเกินเวลา | AC-FR-30, AC-FR-41 |
| T27 | ส่งออก PDF และ XLSX ตรวจจำนวนรายการและยอดเหรียญเทียบกับงานต้นทาง ต้องไม่มีข้อมูลข้ามงาน | AC-FR-32 |
| T28 | จำลองทีมไม่มาแข่งขัน บันทึกเหตุผล ตรวจผลตามกฎของรุ่น การเลื่อนสาย และประวัติการเปลี่ยนแปลง | AC-FR-40 |
| T29 | เปิดรายงานรวมด้วยผู้ดูแลกลาง เทียบยอดจากสองงานและตรวจการปฏิเสธผู้ไม่มีสิทธิ์ | AC-FR-43 |

### 9.7 เกณฑ์เพิ่มเติม 9 ข้อที่รอตรวจรับ

| กรณี | เกณฑ์ | วิธีตรวจและผลที่ต้องได้ |
| --- | --- | --- |
| T31 | AC-ACA-01 | สร้างทั้งสองหมวดในงานเดียว อ่านค่าเดิมเป็นกีฬา กรองหมวดร่วมกับตัวเลือกทีม/บุคคลผ่าน API และตรวจว่าการโคลนโครงสร้างคงหมวดเดิม |
| T32 | AC-ACA-02 | ลงสมัครแบบทีม 1 รายการต่อทีมต่อรุ่น และแบบบุคคลหลายคนในทีมเดียวกันได้ เมื่อสมัครคนเดิมซ้ำหรือเลือกจากทีม/งานอื่น API ต้องปฏิเสธ |
| T33 | AC-ACA-03 | จัดตารางรอบที่มีอย่างน้อย 3 รายการสมัคร ส่งคะแนนครบทุกช่อง จัดอันดับคะแนนมากไปน้อย หรือเวลาตามค่าของรุ่น ใช้อันดับร่วมเมื่อคะแนนเท่ากัน และปฏิเสธผลจบที่ขาดคะแนนหรือมีรายการสมัครซ้ำ |
| T34 | AC-ACA-04 | เว็บสาธารณะแยกหมวดในงานเดียวกัน แสดงผู้เข้าแข่งขันด้วยทีมและลำดับช่องแข่งขันในรอบจัดอันดับ และแสดงอันดับที่เซิร์ฟเวอร์บันทึกตามสถานะผล โดยคงกติกาการเปิดเผยข้อมูลงานเดิม |
| T35 | AC-FAN-01 | เลือกสองทีมที่แข่งกัน เปิดหน้าใหม่แล้วต้องเห็นแมตช์เดียว ให้รายการสดมาก่อนรายการตามเวลา ข้าม Bye และรวมรอบจัดอันดับ สลับงานแล้วไม่พบทีมเดิม ปิดพื้นที่จัดเก็บแล้วยังเลือกได้ในหน้าปัจจุบัน |
| T36 | AC-SYNC-01 | ส่งสามรายการโดยให้รายการที่สองใช้เวอร์ชันเก่า ต้องได้ applied, conflict, skipped ตามลำดับ ส่งรายการแรกซ้ำด้วยรหัสเดิมแล้วคะแนนและเวอร์ชันต้องไม่เพิ่มซ้ำ |
| T37 | AC-SCOPE-01 | เปิดตารางงานส่วนตัวแบบไม่เข้าสู่ระบบต้องได้ 404 แล้วเข้าสู่ระบบและโหลดซ้ำ ผู้บันทึกเห็นเฉพาะกีฬาที่รับผิดชอบ ผู้จัดการเห็นข้อมูลทีมที่ดูแล การเปลี่ยนรหัสทีมต้องไม่เปิดข้อมูลทีมอื่น |
| T38 | AC-OBS-01 | เปลี่ยนโทเค็นแล้วตรวจว่าลิงก์เก่าอ่านผลไม่ได้ ลิงก์ใหม่แสดงแมตช์เดิม ตรวจว่า API สาธารณะไม่คืนโทเค็น และใช้โทเค็นอย่างเดียวแก้คะแนนไม่ได้ |
| T39 | AC-TIME-01 | ตั้งเวลาทดสอบที่ 29:59 นาที ต้องปฏิเสธการประกาศผล ที่ 30:01 นาทีให้ผ่านเฉพาะเมื่อยัง verified และไม่มีคำร้องค้าง ตรวจว่าการปฏิเสธไม่เปลี่ยนสถานะหรือออกใบรับรอง |

ทุกกรณีให้บันทึกรุ่นระบบ ชุดข้อมูล บทบาท ผลจริง และหลักฐานก่อนระบุผ่านหรือไม่ผ่าน สำหรับ T32 และ T34 ให้เริ่มจากงานที่สร้างใน T31 สำหรับ T33 ให้ใช้รายการสมัครอย่างน้อยสามรายการจาก T32

## บทที่ 10 — ตารางตรวจสอบย้อนกลับ

> FR-ACA-01 ถึง FR-ACA-04 เชื่อมกับ AC-ACA-01 ถึง AC-ACA-04 ผ่านข้อกำหนดที่อ้างอิงใน CR ดู [CR-002 การแข่งขันทักษะวิชาการ](00_Change_Control/CR-002_Academic_Competitions.md)

### 10.1 ตารางตรวจสอบย้อนกลับข้อกำหนดเชิงหน้าที่ (43 ข้อ)


| รหัสเดิม / แหล่งอ้างอิง | รหัสข้อกำหนดและสถานะ | รหัสแก้ไข | กฎธุรกิจ | สิทธิ์ RBAC | ตารางฐานข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---|---|---|---|---|---|---|---|---|
| `FR-01.1` (`FR!E4` · Ext Ref `A-F01` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-01.1` (**`APPROVED`**) | `CHG-001` | `BR-001` | `PERM-EVT-01` | `events`, `event_memberships` | `DEC-BIZ-010`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` | `AC-FR-01` | `T11` |
| `FR-01.2` (`FR!E5` · Ext Ref `A-F01` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-01.2` (**`APPROVED`**) | `CHG-002` | — | `PERM-EVT-02` | `events` | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` | `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` | `AC-FR-02` | `T01` |
| `FR-01.3` (`FR!E6` · Ext Ref `NFR-05` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-01.3` (**`APPROVED`**) | `CHG-003` | — | — | `events`, `teams` | `DEC-BIZ-018` | `FRA-06`, `FRA-09`, `NFRA-07` | `AC-FR-03` | `T09` |
| `FR-02.1` (`FR!E7` · Ext Ref `A-F02` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-02.1` (**`APPROVED`**) | `CHG-004` | — | `PERM-CMS-01` | `news` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` | `AC-FR-04` | `T12` |
| `FR-02.2` (`FR!E8` · Ext Ref `CMS` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-02.2` (**`APPROVED`**) | `CHG-005` | — | `PERM-CMS-01` | `news`, `media_assets` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` | `AC-FR-05` | `T13` |
| `FR-02.3` (`FR!E9` · Ext Ref `A-F02` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-02.3` (**`APPROVED`**) | `CHG-006` | — | `PERM-PUB-01` | `news`, `media_assets` | — | `FRA-12` | `AC-FR-06` | `T14` |
| `FR-03.1` (`FR!E10` · Ext Ref `A-F03` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-03.1` (**`APPROVED`**) | `CHG-007` | — | `PERM-CMS-01` | `venues`, `sports` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` | `AC-FR-07` | `T15` |
| `FR-03.2` (`FR!E11` · Ext Ref `A-F03, A-F07` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-03.2` (**`APPROVED`**) | `CHG-008` | `BR-002`, `BR-003` | `PERM-CMS-01` | `divisions` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` | `AC-FR-08` | `T16` |
| `FR-04.1` (`FR!E12` · Ext Ref `A-F04` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-04.1` (**`APPROVED`**) | `CHG-009` | — | `PERM-TEAM-01` | `teams`, `entries` | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` | `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` | `AC-FR-09` | `T17` |
| `FR-04.2` (`FR!E13` · Ext Ref `B-Scope` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-04.2` (**`APPROVED`**) | `CHG-010` | `BR-005` | `PERM-ATH-01` | `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-04`, `FRA-16`, `XDA-05` | `AC-FR-10` | `T02` |
| `FR-04.3` (`FR!E14` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-04.3` (**`APPROVED`**) | `CHG-011` | — | `PERM-EID-01` | `athletes` | `DEC-SEC-005` | `FRA-05`, `FRA-17` | `AC-FR-11` | `T02` |
| `FR-05.1` (`FR!E15` · Ext Ref `A-F05` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.1` (**`APPROVED`**) | `CHG-012` | — | `PERM-SCH-01` | `venues` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` | `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` | `AC-FR-12` | `T18` |
| `FR-05.2` (`FR!E16` · Ext Ref `A-F05, B-F04` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.2` (**`APPROVED`**) | `CHG-013` | `BR-006` | `PERM-SCH-01` | `venues`, `matches` | `DEC-BIZ-006`, `DEC-BIZ-012` | `BRA-13`, `DBA-10`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` | `AC-FR-13` | `T03a` |
| `FR-05.3` (`FR!E17` · Ext Ref `C06` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.3` (**`APPROVED`**) | `CHG-014` | `BR-004` | `PERM-SCH-01` | `venues`, `entries`, `matches` | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` | `AC-FR-14` | `T03b` |
| `FR-05.4` (`FR!E18` · Ext Ref `B-F01` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.4` (**`APPROVED`**) | `CHG-015` | — | `PERM-PUB-01` | `venues`, `sports`, `teams`, `matches` | `DEC-BIZ-015` | `SRC-05`, `XDA-03` | `AC-FR-15` | `T19` |
| `FR-06.1` (`FR!E19` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-06.1` (**`APPROVED`**) | `CHG-016` | — | `PERM-MAT-01` | `athletes`, `match_rosters`, `entry_athletes` | `DEC-BIZ-004`, `DEC-BIZ-005` | `BRA-03`, `FRA-21` | `AC-FR-16` | `T04` |
| `FR-06.2` (`FR!E20` · Ext Ref `A-F06` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-06.2` (**`APPROVED`**) | `CHG-017` | `BR-002`, `RULE-03` | `PERM-MAT-02` | `matches`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` | `AC-FR-17` | `T04`, `T20` |
| `FR-06.3` (`FR!E21` · Ext Ref `NFR-02` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-06.3` (**`APPROVED`**) | `CHG-018` | `RULE-04` | `PERM-MAT-02` | `matches`, `match_entries`, `idempotency_keys` | `DEC-BIZ-019`, `DEC-TECH-003` | `DBA-09`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` | `AC-FR-18` | `T10` |
| `FR-07.1` (`FR!E22` · Ext Ref `B-F09` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-07.1` (**`APPROVED`**) | `CHG-019` | — | `PERM-PUB-01` | `matches`, `match_entries` | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` | `BRA-17`, `FRA-06`, `FRA-24`, `SRC-10` | `AC-FR-19` | `T04` |
| `FR-07.2` (`FR!E23` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-07.2` (**`APPROVED`**) | `CHG-020` | — | `PERM-OBS-01` | `teams`, `matches` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` | `FRA-25`, `RBA-13`, `XDA-04` | `AC-FR-20` | `T04` |
| `FR-08.1` (`FR!E24` · Ext Ref `A-F07, B-F05` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.1` (**`APPROVED`**) | `CHG-021` | `BR-007`, `RULE-03` | `PERM-MAT-03` | `matches`, `audit_logs` | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` | `AC-FR-21` | `T05a`, `T07` |
| `FR-08.2` (`FR!E25` · Ext Ref `Tournament` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.2` (**`APPROVED`**) | `CHG-022` | `BR-003`, `RULE-02` | — | `divisions`, `entries`, `match_entries` | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-04`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` | `AC-FR-22` | `T21` |
| `FR-08.3` (`FR!E26` · Ext Ref `A-F07, B-F06` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.3` (**`APPROVED`**) | `CHG-023` | `BR-004`, `RULE-02` | `PERM-PLC-01` | `teams`, `placements` | `DEC-BIZ-004`, `DEC-BIZ-012` | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` | `AC-FR-23` | `T05a` |
| `FR-08.4` (`FR!E27` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.4` (**`APPROVED`**) | `CHG-024` | — | `PERM-CRT-01`, `PERM-CRT-02`, `PERM-PLC-01` | `placements`, `certificates`, `entry_athletes` | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` | `DBA-08`, `DBA-16`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` | `AC-FR-24` | `T05b` |
| `FR-09.1` (`FR!E28` · Ext Ref `B-F08` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-09.1` (**`APPROVED`**) | `CHG-025` | — | `PERM-PUB-01` | — (Client) | `DEC-BIZ-013`, `DEC-BIZ-015` | `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` | `AC-FR-25` | `T22` |
| `FR-09.2` (`FR!E29` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-09.2` (**`APPROVED`**) | `CHG-026` | — | `PERM-CMS-01`, `PERM-PUB-01` | `matches`, `placements` | `DEC-BIZ-012`, `DEC-BIZ-013` | `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` | `AC-FR-26` | `T23` |
| `FR-09.3` (`FR!E30` · Ext Ref `A-F08, B-F07` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-09.3` (**`APPROVED`**) | `CHG-027` | — | `PERM-PUB-01` | `events`, `matches` | `DEC-BIZ-013` | `FRA-04`, `FRA-32` | `AC-FR-27` | `T24` |
| `FR-10.1` (`FR!E31` · Ext Ref `B-F09` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-10.1` (**`APPROVED`**) | `CHG-028` | — | — | `matches`, `push_subscriptions`, `notification_logs` | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` | `AC-FR-28` | `T25` |
| `FR-11.1` (`FR!E32` · Ext Ref `Integrity` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-11.1` (**`APPROVED`**) | `CHG-029` | `RULE-03` | `PERM-AUD-01` | `audit_logs` | `DEC-BIZ-012`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` | `AC-FR-29` | `T07` |
| `FR-11.2` (`FR!E33` · Ext Ref `Integrity` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-11.2` (**`APPROVED`**) | `CHG-030` | `BR-008` | `PERM-DSP-01` | `disputes`, `dispute_attachments` | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` | `AC-FR-30` | `T26` |
| `FR-12.1` (`FR!E34` · Ext Ref `B-F03, A-D07` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-12.1` (**`APPROVED`**) | `CHG-031` | `RULE-01` | `PERM-ACC-01` | `users`, `event_memberships`, `refresh_tokens` | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` | `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` | `AC-FR-31` | `T06` |
| `FR-12.2` (`FR!E35` · Ext Ref `B-F10` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-12.2` (**`APPROVED`**) | `CHG-032` | — | `PERM-PLC-01` | `matches`, `match_entries`, `placements` | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` | `AC-FR-32` | `T27` |
| *(New — Audit Gap)* | `FR-13.1` (**`APPROVED`**) | `CHG-033` | — | `PERM-ACC-02`, `PERM-ACC-03` | `users`, `event_memberships` | — | RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`) | `AC-FR-33` | `T06` |
| *(New — Audit Gap)* | `FR-13.2` (**`APPROVED`**) | `CHG-034` | — | `PERM-ACC-01` | `users`, `refresh_tokens` | — | RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`) | `AC-FR-34` | `T06` |
| *(New — Audit Gap)* | `FR-13.3` (**`APPROVED`**) | `CHG-035` | — | `PERM-ACC-02` | `sports`, `scorekeeper_assignments` | — | Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`) | `AC-FR-35` | `T06` |
| *(New — Audit Gap)* | `FR-13.4` (**`APPROVED`**) | `CHG-036` | — | `PERM-EVT-01` | `events` | — | RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`) | `AC-FR-36` | `T11` |
| *(New — Audit Gap)* | `FR-14.1` (**`APPROVED`**) | `CHG-037` | — | `PERM-ATH-01`, `PERM-ATH-02` | `events`, `athletes` | — | RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`) | `AC-FR-37` | `T02` |
| *(New — Audit Gap)* | `FR-14.2` (**`APPROVED`**) | `CHG-038` | — | `PERM-TEAM-01` | `entries`, `matches` | — | Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`) | `AC-FR-38` | `T03a` |
| *(New — Audit Gap)* | `FR-15.1` (**`APPROVED`**) | `CHG-039` | `BR-007` | `PERM-MAT-02`, `PERM-MAT-03` | `matches`, `match_entries` | — | matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`) | `AC-FR-39` | `T04`, `T07` |
| *(New — Audit Gap)* | `FR-15.2` (**`APPROVED`**) | `CHG-040` | `BR-004` | `PERM-MAT-03`, `PERM-SCH-01` | `entries`, `matches`, `match_entries` | — | FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`) | `AC-FR-40` | `T28` |
| *(New — Audit Gap)* | `FR-15.3` (**`APPROVED`**) | `CHG-041` | `BR-008` | `PERM-DSP-02` | `audit_logs`, `disputes` | — | FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`) | `AC-FR-41` | `T26` |
| *(New — Audit Gap)* | `FR-15.4` (**`APPROVED`**) | `CHG-042` | — | `PERM-CRT-02`, `PERM-PLC-01` | `certificates` | — | FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`) | `AC-FR-42` | `T05b` |
| *(New — Audit Gap)* | `FR-16.1` (**`APPROVED`**) | `CHG-043` | — | `PERM-PLT-01` | `events`, `athletes`, `matches` | — | RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`) | `AC-FR-43` | `T29` |

### 10.2 ตารางตรวจสอบย้อนกลับข้อกำหนดเชิงคุณภาพ (14 ข้อ)

| รหัส NFR เดิม / ที่มา | รหัส NFR และสถานะ | รหัสแก้ไข | กฎธุรกิจ | สิทธิ์ RBAC | ตารางฐานข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---|---|---|---|---|---|---|---|---|
| `NFR-01` (`NFR!C3`) | `NFR-01` (**`APPROVED`**) | `CHG-044` | — | `PERM-PUB-01`, `PERM-MAT-02` | — | `DEC-BIZ-018` | `NFRA-01`, `NFRA-03`, `XDA-02` | `AC-NFR-01` | `T04` |
| `NFR-02` (`NFR!C4`) | `NFR-02` (**`APPROVED`**) | `CHG-045` | — | — | `matches`, `media_assets` | `DEC-BIZ-016`, `DEC-TECH-002` | `NFRA-01`, `NFRA-04` | `AC-NFR-02` | `T04`, `T30` |
| `NFR-03` (`NFR!C5`) | `NFR-03` (**`APPROVED`**) | `CHG-046` | `RULE-01` | `L1`–`L4.5`, All `PERM-*` | `users`, `refresh_tokens`, `event_memberships` | `DEC-SEC-001..006`, `DEC-TECH-001` | `NFRA-05`, `RBA-17`, `XDA-02` | `AC-NFR-03` | `T06` |
| `NFR-04` (`NFR!C6`) | `NFR-04` (**`APPROVED`**) | `CHG-047` | `RULE-02..04`, `BR-007` | `PERM-MAT-02/03` | `matches`, `match_entries`, `idempotency_keys`, `audit_logs` | `DEC-TECH-003`, `DEC-BIZ-009` | `NFRA-06`, `DBA-09` | `AC-NFR-04` | `T05a`, `T07`, `T10` |
| `NFR-05` (`NFR!C7`) | `NFR-05` (**`APPROVED`**) | `CHG-048` | — | `PERM-EVT-02` | `events`, `teams` | `DEC-BIZ-018` | `NFRA-07`, `FRA-09`, `XDA-02` | `AC-NFR-05` | `T09` |
| `NFR-06` (`NFR!C8`) | `NFR-06` (**`APPROVED`**) | `CHG-049` | `RULE-01` | — | All 25 Tables | `DEC-BIZ-016` | `NFRA-08` | `AC-NFR-06` | `T30` |
| `NFR-07` (`NFR!C9`) | `NFR-07` (**`APPROVED`**) | `CHG-050` | — | — | All 25 Tables | `DEC-BIZ-019` *(A-D04)* | `NFRA-09` *(OPEN)*, `SRC-09` | `AC-NFR-07` | `T08` |
| *(New — `GAP-31`)* | `NFR-08` (**`APPROVED`**) | `CHG-051` | — | — | — | `DEC-BIZ-017` | `NFRA-02` | `AC-NFR-08` | `T30` |
| *(Split `NFR-04`)* | `NFR-09` (**`APPROVED`**) | `CHG-052` | — | — | All 25 Tables | `DEC-BIZ-017` | `NFRA-06` | `AC-NFR-09` | `T30` |
| *(New — `GAP-27`)* | `NFR-10` (**`APPROVED`**) | `CHG-053` | `BR-005` | `PERM-CRT-02` | `athletes`, `certificates`, `media_assets` | `DEC-BIZ-014` | `NFRA-02`, `RBA-16`, `DBA-25` | `AC-NFR-10` | `T05b`, `T30` |
| *(New — `GAP-33`)* | `NFR-11` (**`APPROVED`**) | `CHG-054` | — | — | `audit_logs` | `DEC-TECH-006` | `NFRA-02` | `AC-NFR-11` | `T30` |
| *(New — `GAP-34`)* | `NFR-12` (**`APPROVED`**) | `CHG-055` | — | — | — | `DEC-BIZ-018`, `DEC-TECH-004` | `NFRA-02` | `AC-NFR-12` | `T04`, `T10` |
| *(New — `GAP-35`)* | `NFR-13` (**`APPROVED`**) | `CHG-056` | — | — | — | `DEC-TECH-006` | `NFRA-02` | `AC-NFR-13` | `CI Gate` |
| *(New — `GAP-37/38`)* | `NFR-14` (**`APPROVED`**) | `CHG-057` | — | — | `push_subscriptions`, `notification_logs` | `DEC-TECH-004`, `DEC-BIZ-018` | `SRC-07`, `FRA-33` | `AC-NFR-14` | `T25` |

### 10.3 ตารางตรวจสอบย้อนกลับกฎทางธุรกิจและสถาปัตยกรรม (12 ข้อ)

| รหัสกฎเดิม / ที่มา | รหัสกฎและสถานะ | รหัสแก้ไข | FR/NFR ที่เกี่ยวข้อง | สิทธิ์ RBAC | ตารางฐานข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---|---|---|---|---|---|---|---|---|
| `RULE-01` (`Database!A27`) | `RULE-01` (**`APPROVED`**) | `CHG-095` | `FR-01.1`, `FR-12.1`, `NFR-03` | `L2`, `L4.5` | All Tenant Tables (20+5) | **`DEC-DB-001`**, `DEC-SEC-006` | **`DBA-03`**, `XDA-06`, `XDA-07` | `AC-BR-01` | `T06` |
| `RULE-02` (`Database!A28`) | `RULE-02` (**CONFIRMED**) | `CHG-096` | `FR-08.2`, `FR-08.3`, `NFR-04` | `PERM-PLC-01` | `placements`, `match_entries`, `teams` | None *(Ordering `DEC-BIZ-004`)* | `DBA-27`, `BRA-15` | `AC-BR-02` | `T05a`, `T21` |
| `RULE-03` (`Database!A29`) | `RULE-03` (**`APPROVED`**) | `CHG-097` | `FR-08.1`, `FR-11.1`, `FR-15.1` | `PERM-MAT-02/03` | `matches`, `audit_logs`, `certificates` | **`DEC-BIZ-009`**, **`DEC-BIZ-007`** | **`BRA-02`**, `DBA-13`, `BRA-15` | `AC-BR-03` | `T07` |
| `RULE-04` (`Database!A30`) | `RULE-04` (**`APPROVED`**) | `CHG-098` | `FR-06.3`, `NFR-04` | `PERM-MAT-02` | `matches`, `match_entries`, `idempotency_keys` | `DEC-TECH-003` | `DBA-09`, `BRA-16`, `FRA-23` | `AC-BR-04` | `T10` |
| *(New — `BRA-18`)* | `BR-001` (**`APPROVED`**) | `CHG-099` | `FR-01.1`, `FR-13.4` | `PERM-EVT-01` | `events` | `DEC-BIZ-010` | `BRA-18`, `RBA-15` | `AC-BR-05` | `T11` |
| *(New — `BRA-08/12`)* | `BR-002` (**`APPROVED`**) | `CHG-100` | `FR-03.2`, `FR-06.2` | `PERM-CMS-01`, `PERM-MAT-02` | `sports`, `divisions`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002` | `BRA-08`, `BRA-12`, `FRA-14` | `AC-BR-06` | `T16`, `T20` |
| *(New — `BRA-04/11`)* | `BR-003` (**`APPROVED`**) | `CHG-101` | `FR-03.2`, `FR-08.2` | `PERM-CMS-01` | `divisions`, `entries`, `match_entries` | `DEC-BIZ-003` | `BRA-04`, `BRA-11` | `AC-BR-07` | `T21` |
| *(New — `BRA-03..09`)* | `BR-004` (**`APPROVED`**) | `CHG-102` | `FR-05.3`, `FR-08.1/08.3`, `FR-14.2/15.2` | `PERM-SCH-01`, `PERM-PLC-01` | `matches`, `match_entries`, `placements` | `DEC-BIZ-004` | `BRA-03/05/06/07/09` | `AC-BR-08` | `T05a`, `T28` |
| *(New — `BRA-10`)* | `BR-005` (**`APPROVED`**) | `CHG-103` | `FR-04.2`, `FR-14.1` | `PERM-ATH-01/02` | `events`, `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014` | `BRA-10`, `FRA-16`, `DBA-14` | `AC-BR-09` | `T02` |
| *(New — `BRA-13`)* | `BR-006` (**`APPROVED`**) | `CHG-104` | `FR-05.2`, `FR-05.3`, `FR-15.2` | `PERM-SCH-01` | `matches`, `venues` | `DEC-BIZ-006` | `BRA-13`, `DBA-10`, `FRA-19` | `AC-BR-10` | `T03a`, `T28` |
| *(New — `BRA-02`)* | `BR-007` (**`APPROVED`**) | `CHG-105` | `FR-06.2`, `FR-07.1`, `FR-08.1/08.4`, `FR-15.1/15.4` | `PERM-MAT-02/03`, `PERM-PLC-01` | `matches`, `placements`, `certificates`, `audit_logs` | **`DEC-BIZ-007`**, `DEC-BIZ-008`, **`DEC-BIZ-009`** | **`BRA-02`**, `BRA-17`, `RBA-12`, `DBA-16` | `AC-BR-11` | `T04`, `T05b`, `T07` |
| *(New — `BRA-14`)* | `BR-008` (**`APPROVED`**) | `CHG-106` | `FR-11.2`, `FR-15.3` | `PERM-DSP-01/02` | `disputes`, `dispute_attachments`, `audit_logs` | `DEC-BIZ-011` | `BRA-14`, `FRA-35`, `DBA-07` | `AC-BR-12` | `T26` |

### 10.4 ตารางตรวจสอบย้อนกลับข้อกำหนดเฉพาะระบบ (`SRS-*` 48 ข้อ)

| กลุ่มข้อกำหนด SRS | จำนวน | แหล่งอ้างอิง | กฎ / สิทธิ์ / ตารางข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---:|---|---|---|---|---|---|
| `SRS-IF-UI-01..05` | 5 | `FR-01..09`, `NFR-01/05` | `PERM-PUB-01`, `PERM-OBS-01`, `PERM-CRT-02` | `DEC-BIZ-012/014/018`, `DEC-SEC-005` | `NFRA-03`, `FRA-25`, `RBA-07/16` | `AC-IF-01` | `T01`, `T04`, `T05b`, `T09`, `T18` |
| `SRS-IF-SW-01..04` | 4 | `Overview!C26:F29`, `NFR-04` | `RULE-01`, `RULE-02`, PostgreSQL/Redis/R2-S3 | `DEC-TECH-001/002`, `DEC-DB-001`, `DEC-BIZ-014/018` | `SRC-08`, `DBA-03`, `FRA-31` | `AC-IF-02` | `T04`, `T05b`, `T06`, `T27` |
| `SRS-IF-API-01..05` | 5 | `FR-06/12`, `RULE-01/04`, `RBA-17` | `L1`–`L4.5`, `idempotency_keys` | `DEC-DB-001`, `DEC-SEC-003/004/006`, `DEC-TECH-003/006` | `DBA-03/09`, `XDA-06`, `RBA-17` | `AC-IF-03` | `T06`, `T10` |
| `SRS-IF-COM-01..03` | 3 | `FR-06.3/07.1`, `NFR-02/03/04/06` | `RULE-04`, WebSocket (Socket.IO), IndexedDB (`Dexie.js`) | `DEC-TECH-002/003`, `DEC-BIZ-016` | `FRA-23/24`, `NFRA-04/08` | `AC-IF-04` | `T04`, `T10`, `T30` |
| `SRS-IF-INT-01..04` | 4 | `FR-05.1/10.1/13.1/13.2` | `push_subscriptions`, `notification_logs`, `venues` | `DEC-TECH-004`, `DEC-SEC-001/004`, `DEC-BIZ-015` | `SRC-06/07`, `FRA-33`, `DBA-15`, `RBA-08` | `AC-IF-05`–`07` | `T06`, `T18`, `T25` |
| `SRS-AUTH-01..04` | 4 | `FR-12.1/13.2`, `NFR-03`, `RBAC!C16` | `users`, `refresh_tokens`, `L1` | `DEC-SEC-003/004/005`, `DEC-TECH-001` | `FRA-36`, `RBA-09/17/18`, `DBA-24` | `AC-SEC-01`–`04` | `T04`, `T05b`, `T06` |
| `SRS-AUTHZ-01..05` | 5 | `RBAC!A3:D20`, `RULE-01` | `L2`–`L4.5`, 23 `PERM-*`, `event_memberships` | `DEC-SEC-001/002/006`, `DEC-DB-001`, `DEC-BIZ-005/010` | `RBA-01..08`, `RBA-15`, `DBA-03`, `XDA-06` | `AC-SEC-05`–`09` | `T02`, `T06`, `T11`, `T26` |
| `SRS-DATA-01..06` | 6 | `Database!A4:F30`, `NFR-07/10` | `RULE-01..04`, All 25 Tables | `DEC-DB-001..005`, `DEC-BIZ-014`, `DEC-TECH-005` | `DBA-01..29`, `NFRA-09` | `AC-DAT-01`–`06` | `T02`, `T06`, `T07`, `T08`, `T30` |
| `SRS-ERR-01..12` | 12 | Audit `06_...` (15 Edge Cases), `NFR-04` | `RULE-01/03/04`, `BR-006/007`, ACID | `DEC-DB-001/003`, `DEC-SEC-001/003/004/006`, `DEC-BIZ-002/006/007/009/017`, `DEC-TECH-002..005` | `DBA-02/03/05/09`, `RBA-08/09/17`, `BRA-02/16`, `FRA-16/19/23` | `AC-ERR-01`–`06` | `T02`, `T03a`, `T04`, `T05a`, `T06`, `T07`, `T10`, `T25`, `T30` |

### 10.5 ตารางเชื่อมโยงฉบับทบทวน

| ข้อกำหนด | เชื่อมกับ | เกณฑ์ | ทดสอบ | จุดตรวจในโค้ด |
| --- | --- | --- | --- | --- |
| FR-ACA-01 | FR-03.1, FR-03.2 | AC-ACA-01 | T31 | sports-divisions, events |
| FR-ACA-02 | FR-04.1, BR-002 | AC-ACA-02 | T32 | entries, teams-athletes |
| FR-ACA-03 | FR-05.2, FR-15.1, BR-007 | AC-ACA-03 | T33 | matches-scoring |
| FR-ACA-04 | FR-05.4 | AC-ACA-04 | T34 | public-sports-divisions, public-matches |
| FR-FAN-01 | FR-09.1 | AC-FAN-01 | T35 | fan-mode.tsx |
| FR-SYNC-01 | FR-06.2, FR-06.3 | AC-SYNC-01 | T36 | matches-scoring.service.ts |
| FR-SCOPE-01 | FR-12.1, FR-13.3 | AC-SCOPE-01 | T37 | competition.controller.ts |
| FR-OBS-01 | FR-07.2 | AC-OBS-01 | T38 | obs-overlay, tenant-matches |
| FR-TIME-01 | BR-008, FR-15.1, FR-15.3 | AC-TIME-01 | T39 | matches-scoring, disputes |

### 10.6 สรุปสถานะหลักฐาน

ข้อกำหนดเชิงหน้าที่ 43 เดิม + 9 เพิ่มเติม รวม 52 ข้อ เกณฑ์ตรวจรับ 97 เดิม + 9 เพิ่มเติม รวม 106 ข้อ กรณีหลัก T01–T39 โดย T03 และ T05 มีกรณีย่อย ตัวเลขนี้วัดรายการในเอกสารเท่านั้น สถานะ APPROVED ในตารางเดิมเป็นประวัติข้อกำหนดต้นทาง

- T36 ตรวจการซิงก์ใน matches-scoring.service.ts และทดสอบการตัดเครือข่ายร่วมกับ T10
- T37 ใช้ tests/e2e/specs/private-competition-real.spec.ts ร่วมกับการตรวจสิทธิ์ข้ามทีมโดยตรง
- T38 ตรวจการอ่านและเปลี่ยนโทเค็นร่วมกับ realtime-obs-gallery.http.spec.ts
- T39 ยังพบช่องว่างตามบท 7.2 ให้เก็บผลทดสอบก่อนและหลังครบเวลา รวมทั้งกรณีมีคำร้องค้างก่อนปิดประเด็น

ยังไม่สรุปว่าผ่านการตรวจรับทั้งระบบหรือได้รับอนุมัติรุ่นใหม่

## ภาคผนวก ก — อภิธานศัพท์ (เวอร์ชัน 1.1.0)

### ก.1 คำศัพท์สำคัญของระบบ

| คำศัพท์ / คำย่อ | คำจำกัดความ |
|---|---|
| **ACID Transaction** | คุณสมบัติของ Database Transaction (Atomicity, Consistency, Isolation, Durability) ที่บังคับใช้กับการยืนยันผล การเลื่อนสาย และ Unlock Cascade (`NFR-04`, `RULE-03`) |
| **Append-Only Audit Log** | ตาราง `audit_logs` ที่อนุญาตให้ Application เพิ่มแถวใหม่ (`INSERT`) เท่านั้น และเพิกถอนสิทธิ์ `UPDATE`/`DELETE` (`DBA-22`, `SRS-DATA-05`) |
| **Auto-Advance** | กลไกเลื่อนผู้ชนะไปยัง `matches.next_match_id` และผู้แพ้ไปยัง `matches.loser_next_match_id` (กรณี `third_place_rule='single'`) อัตโนมัติหลังรับรองผล (`FR-08.1`) |
| **Auto-Contrast** | การคำนวณ WCAG Luminance จากสีธีม/สีทีม เพื่อเลือกสีตัวอักษรขาวหรือดำที่มี Contrast Ratio `>= 4.5:1` อัตโนมัติ (`FR-01.3`, `NFR-05`) |
| **Bracket Lock (`RULE-03`)** | การล็อกไม่ให้ Scorekeeper แก้ผลแมตช์ที่รอบถัดไปเริ่มแข่งหรือจบแล้ว เพื่อป้องกันสายการแข่งขันผิดเพี้ยน |
| **Break-Glass Access** | โหมดการเข้าถึงฉุกเฉินของ Super Admin ที่มี Audit Reason และการแจ้งเตือน Event Admin (`DEC-SEC-002`) |
| **Bye (`is_bye`)** | การผ่านเข้ารอบอัตโนมัติในสาย Knockout เมื่อจำนวนทีมไม่เป็นกำลังของ 2 |
| **Composite Tenant FK** | Foreign Key แบบ 2 คอลัมน์ `(parent_id, event_id)` ที่บังคับให้แถวลูกอ้างอิงเฉพาะแถวแม่ใน `event_id` เดียวกัน (`DEC-DB-001`) |
| **Digital E-ID** | บัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code (`e_id_qr_token`) สำหรับสแกนยืนยันตัวตนหน้าสนาม (`FR-04.3`, `FR-06.1`) |
| **Dispute Freeze (`BR-008`)** | การระงับ Auto-Advance และการออก E-Certificate ชั่วคราวระหว่างที่มีคำร้องทักท้วงผลสถานะ `open`/`under_review` (`DEC-BIZ-011`) |
| **Division (`divisions`)** | รุ่นการแข่งขันภายใต้ชนิดกีฬา เช่น ฟุตบอลชาย วอลเลย์บอลหญิง ที่มี Format, Score Type และ Tie-Breaker เฉพาะรุ่น |
| **Entry (`entries`)** | ระเบียนการลงทะเบียนทีม (หรือตัวแทนนักกีฬา) เข้าแข่งขันใน 1 รุ่น (`division`) |
| **Final Review Candidate** | สถานะเอกสาร SRS ฉบับรวมเล่มที่สมบูรณ์ด้านโครงสร้างและพร้อมส่งตรวจอนุมัติอย่างเป็นทางการ แต่ยังไม่ได้รับการลงนามเป็น `APPROVED SRS BASELINE` |
| **Idempotency (`RULE-04`)** | คุณสมบัติที่การส่ง Request เดิมซ้ำด้วย `client_request_id` เดียวกันให้ผลลัพธ์เดิมโดยไม่สร้างข้อมูลซ้ำ (`idempotency_keys`) |
| **Modular Monolith** | สถาปัตยกรรม Backend (`apps/api` บน `NestJS`) ที่ Deploy เป็นบริการเดียวแต่แบ่งขอบเขต Domain Modules ชัดเจน ห้ามเรียกข้าม Repository เพื่อรักษา PostgreSQL ACID Transaction/RLS และคุมการใช้ทรัพยากรบนเครื่อง `4 GB RAM` (`CR-001`) |
| **Monorepo (`pnpm` + `Turborepo`)** | โครงสร้างคลังโค้ดเดียวที่รวม `apps/web`, `apps/api`, `apps/worker` และ `packages/shared` เพื่อแชร์ Zod Schemas, Types, Error Codes และฟังก์ชันวันที่ พ.ศ. ร่วมกัน (`CR-001`) |
| **OBS Overlay** | หน้าเว็บพื้นหลังโปร่งใส (`/obs/overlay/:token`) สำหรับโหลดเข้า OBS Studio Browser Source เพื่อแสดงสกอร์สด (`FR-07.2`) |
| **Optimistic Locking** | การควบคุมการแก้ไขพร้อมกันด้วยคอลัมน์ `version` บน `matches` และ `match_entries` หาก `version` ไม่ตรงให้คืน `409 Conflict` (`DEC-TECH-003`) |
| **Path-Based Multi-Tenancy** | การแยกงานแข่งขันของแต่ละสถาบันผ่าน URL `/e/:slug` และแปลงเป็น `resolved_event_id` ใน Middleware Layer 2 (`RULE-01`) |
| **PDPA** | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (`NFR-10`, `DEC-BIZ-014`) |
| **Provisional vs Official** | สถานะผลคะแนนชั่วคราวที่แสดงระหว่างแข่ง/รอตรวจ เทียบกับผลทางการที่ผ่านการรับรองแล้ว (`DEC-BIZ-007`) |
| **Shared 3rd Place** | อันดับ 3 ร่วม (`third_place_rule='shared'`) — ผู้แพ้รอบรองชนะเลิศทั้ง 2 ทีมได้เหรียญทองแดงร่วมกัน (`placements.rank` ไม่ตั้ง UNIQUE) |
| **Standalone Background Worker** | Process แยก (`apps/worker` บน `NestJS` + `@nestjs/bullmq`) สำหรับงานเบื้องหลังที่ใช้เวลานานหรือกิน CPU (Outbox Notification, `PDFKit`/`pdf-lib`, `sharp`, PDPA Cron) เพื่อไม่ให้บล็อก Event Loop ของคะแนนสดและ WebSocket (`CR-001`) |
| **TenantPrismaService** | บริการกลางใน `NestJS` ที่หุ้ม Prisma Interactive `$transaction` เพื่อรัน `SET LOCAL app.current_event_id` อัตโนมัติทุกคำขอระดับ Tenant ควบคู่กับ PostgreSQL RLS (`DEC-DB-001`, `CR-001`) |
| **Unlock Cascade (`DEC-BIZ-009`)** | กระบวนการรีเซ็ตแมตช์ปลายทาง คำนวณเหรียญใหม่ และเพิกถอน E-Certificate เดิมใน ACID Transaction เมื่อ Event Admin ปลดล็อกเปลี่ยนผู้ชนะ |

## ภาคผนวก ข — คำย่อและสัญลักษณ์ (เวอร์ชัน 1.1.0)

| คำย่อ | ชื่อเต็ม | คำอธิบาย |
|---|---|---|
| **AC** | Acceptance Criteria | เกณฑ์ตรวจรับข้อกำหนดที่ทดสอบได้จริง (`AC-*`) |
| **ACID** | Atomicity, Consistency, Isolation, Durability | คุณสมบัติความสมบูรณ์ของ Database Transaction |
| **ADR** | Architecture Decision Record | บันทึกการตัดสินใจทางสถาปัตยกรรม |
| **API** | Application Programming Interface | ส่วนเชื่อมต่อระบบผ่าน REST/HTTP หรือ Real-Time |
| **BR** | Business Rule | กฎทางธุรกิจการแข่งขันกีฬา (`BR-001`–`BR-008`) |
| **CHG** | Change ID | รหัสติดตามการเปลี่ยนแปลงใน `CHANGELOG.md` (`CHG-001`–`CHG-108`) |
| **CMS** | Content Management System | ระบบจัดการข่าวสาร สื่อ ชนิดกีฬา และกติกา |
| **CSPRNG** | Cryptographically Secure Pseudo-Random Number Generator | ตัวสร้างค่าสุ่มปลอดภัยสำหรับ Token สาธารณะ |
| **DEC** | Decision ID | รหัสการตัดสินใจใน Decision Register (`DEC-BIZ/TECH/SEC/DB-*`) |
| **DPO** | Data Protection Officer | เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล |
| **DQ** | Disqualification | การตัดสิทธิ์การแข่งขัน |
| **FR / NFR** | Functional / Non-Functional Requirement | ข้อกำหนดเชิงหน้าที่ / ข้อกำหนดเชิงคุณภาพ |
| **H2H** | Head-to-Head | ผลการพบกันเองระหว่างทีมที่คะแนนเท่ากัน |
| **IDOR** | Insecure Direct Object Reference | ช่องโหว่การเข้าถึงข้อมูลข้ามสิทธิ์/ข้าม Tenant ด้วยการเปลี่ยน ID |
| **JWT** | JSON Web Token | โทเค็นยืนยันตัวตนสำหรับ Access Token |
| **MFA / TOTP** | Multi-Factor Authentication / Time-Based One-Time Password | การยืนยันตัวตนหลายปัจจัย |
| **OBS** | Open Broadcaster Software | ซอฟต์แวร์ถ่ายทอดสดที่ใช้โหลด Overlay |
| **PDPA** | Personal Data Protection Act (Thailand, B.E. 2562) | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 |
| **PWA** | Progressive Web Application | เว็บแอปพลิเคชันติดตั้งบนมือถือและทำงานแบบ Offline Queue ได้ |
| **RBAC** | Role-Based Access Control | การควบคุมสิทธิ์ตามบทบาทและขอบเขตทรัพยากร |
| **RLS** | Row-Level Security | การควบคุมสิทธิ์ระดับแถวใน PostgreSQL |
| **RPO / RTO** | Recovery Point Objective / Recovery Time Objective | เป้าหมายจุดกู้คืนข้อมูล / ระยะเวลากู้คืนระบบ |
| **RTM** | Requirements Traceability Matrix | ตารางตรวจสอบย้อนกลับข้อกำหนด |
| **SLA** | Service Level Agreement | ข้อตกลงระดับการให้บริการ |
| **SSE / WS** | Server-Sent Events / WebSocket | โปรโตคอลส่งข้อมูลแบบ Real-Time (`DEC-TECH-002` ล็อกใช้ WebSocket ผ่าน Socket.IO + `@socket.io/redis-adapter`) |
| **TBD / TBC** | To Be Determined / To Be Confirmed | รอการกำหนดค่า/ตัดสินใจ / รอการยืนยันหลักฐาน |
| **VAPID** | Voluntary Application Server Identification | มาตรฐานกุญแจยืนยันตัวตนเซิร์ฟเวอร์สำหรับการส่ง Web Push (`web-push`) |
| **WCAG** | Web Content Accessibility Guidelines | มาตรฐานการเข้าถึงเนื้อหาเว็บ (Contrast `>= 4.5:1`) |

## ภาคผนวก ค — เอกสารอ้างอิงทั้งหมด (เวอร์ชัน 1.1.0)

| รหัสอ้างอิง | ชื่อเอกสาร / ชุดไฟล์ | แหล่งที่มา / สถานะ |
|---|---|---|
| `REF-01` | `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` | ต้นฉบับเดิม (ไม่ถูกแก้ไข — SHA-256 คงเดิม) |
| `REF-02` | `audit/core-specification/00..12` (13 รายงาน Audit) | รายงานตรวจสอบต้นฉบับ (ไม่ถูกแก้ไข) |
| `REF-03` | `remediation/` (48 ไฟล์: Phase 0–5.1, 108 `CHG-*`, 36 Decisions) | เอกสารแก้ไขและทบทวน (ลงนามรับรองใน `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07`) |
| `REF-04` | `SRS_BASELINE/` (`v1.0.0` — 30 ไฟล์พร้อม `SHA256_MANIFEST.txt`) | **Baseline `v1.0.0` แช่แข็ง (ไม่ถูกแก้ไขทับ)** |
| `REF-05` | `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` | หลักฐานการลงนามอนุมัติ `v1.0.0` ครบทุก Gate |
| `REF-06` | `SRS_BASELINE_v1.1.0/00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` | คำขอเปลี่ยนแปลง `CR-001` (ล็อก `NestJS + Next.js` และปรับภาษาไทยทั้งชุด) |
| `REF-EXT` | เอกสารย่อยภายนอก 23 รหัส (`A-F01..08`, `B-F01..10`, `A-D02/04/07`, `C06`, `B-Scope`) | ได้รับอนุมัติยกเว้นอย่างเป็นทางการ (`VERSPORT-WAIVER-2026-12-07`) |

## ภาคผนวก ง — บันทึกสรุปการตัดสินใจทั้ง 36 ข้อ (เวอร์ชัน 1.1.0 · อัปเดตตาม CR-001)

> Snapshot แช่แข็งจากหลักฐานอนุมัติลงนามจริง `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b6019935b0e8902395a483d8aac046b827fcb4fb53b263127cee53f`)

### ง.1 การตัดสินใจระดับวิกฤต 4 ข้อ (อนุมัติแล้ว)
— 4 Critical Decisions Formal Approval (`BLK-01`–`BLK-04` · Unblocks GATE 1)

#### B.1 `DEC-DB-001` — Database-Level Multi-Tenant Isolation (`DBA-03` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/01_DEC-DB-001_Tenant_Isolation.md`
- **Selected Option:** `Option A` (`event_id NOT NULL` in 7 child tables + Composite Tenant FK + PostgreSQL RLS + Layer 4.5)
- **Decision Rationale:** ป้องกันข้อมูลรั่วหรือปนข้ามสถาบันแบบ Defense-in-Depth ทั้งระดับฐานข้อมูล (Composite FK + RLS) และระดับ Application (Layer 4.5) สอดคล้องกับ `RULE-01`
- **Conditions / Limitations:** ต้องตั้งค่า `app.current_event_id` ใน DB session ทุก Request ที่ผ่าน Middleware ชั้นที่ 2
- **Approver Name:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ
- **Approver Position:** Full-Stack Developer / Acting Database & Security Architect
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B1`
- **Approval Status:** `APPROVED`

#### B.2 `DEC-SEC-001` — Event Admin Permissions on Shared User Accounts (`RBA-08` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/02_DEC-SEC-001_Event_Admin_Permissions.md`
- **Selected Option:** `Option A` (Keep Global `users` + Enforce Tenant Membership Boundary + Self-Service One-Time Activation/Reset Link)
- **Decision Rationale:** รองรับให้ 1 บัญชีเข้าร่วมได้หลายงานกีฬา (เช่น มรน. และ พ.จ.น.ก.) โดยจำกัดสิทธิ์ Event Admin ไว้เฉพาะ `event_memberships` ของงานตนเอง ห้ามแก้ไขบัญชีกลางของผู้อื่น
- **Conditions / Limitations:** ลิงก์ Activation/Reset ต้องเป็น One-Time Token อายุไม่เกิน 24 ชั่วโมง
- **Approver Name:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ
- **Approver Position:** Full-Stack Developer / Acting Security Architect
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B2`
- **Approval Status:** `APPROVED`

#### B.3 `DEC-BIZ-007` — Result Approval Workflow & Provisional Display (`BRA-02` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/04_DEC-BIZ-007_Result_Approval.md`
- **Selected Option:** `Option A` (6-State Admin Verify: `pending → live_provisional → submitted → verified → official` + `disputed`)
- **Decision Rationale:** แสดงผลสดกลางสนาม (`live_provisional`) ได้ทันทีพร้อมป้าย "ผลไม่เป็นทางการ" และต้องผ่านการยืนยัน (`verified`/`official`) ก่อนคำนวณเหรียญและออกเกียรติบัตร
- **Conditions / Limitations:** หน้าสาธารณะและ OBS Overlay ต้องแสดงสถานะผลไม่เป็นทางการอย่างชัดเจนก่อนถึงสถานะ `official`
- **Approver Name:** นายสมหมาย สุภาวงศ์
- **Approver Position:** Full-Stack Developer / Acting Business Owner & Sports Director
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B3`
- **Approval Status:** `APPROVED`

#### B.4 `DEC-BIZ-009` — Unlock Cascade Policy & Certificate Revocation (`BRA-02` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/03_DEC-BIZ-009_Unlock_Cascade.md`
- **Selected Option:** `Option A` (Controlled Cascade Reset + Revoke Issued Certificates in Single ACID Transaction + Mandatory `audit_logs.reason`)
- **Decision Rationale:** รักษาความสอดคล้องของสาย Bracket, ตารางเหรียญ และเกียรติบัตร 100% เมื่อปลดล็อกแก้ผลย้อนหลัง โดยเพิกถอน E-Certificate เดิมอัตโนมัติใน ACID Transaction เดียวกันพร้อมบันทึกเหตุผล
- **Conditions / Limitations:** ต้องยืนยันสองชั้น (Double Confirmation) พร้อมแสดงรายการแมตช์และเกียรติบัตรที่จะได้รับผลกระทบก่อนรัน Cascade Reset
- **Approver Name:** นายสมหมาย สุภาวงศ์
- **Approver Position:** Full-Stack Developer / Acting Business Owner & Sports Director
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B4`
- **Approval Status:** `APPROVED`

### ง.2 การตัดสินใจเพิ่มเติม 31 ข้อ (อนุมัติแล้ว + อัปเดต `DEC-TECH-001` ตาม `CR-001`)
— 31 Remaining Decisions Closure (`BLK-06`–`BLK-10` · Unblocks GATE 2)

| # | Decision ID | Subject | Required Owner Role | Selected Option / Resolution | Disposition | Approver Name & Position | Approval Date | Evidence Ref | Conditions / Milestone |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | `DEC-BIZ-001` | Individual Sports, Multi-Entry per Team & Ranking Format Scope | Business Owner / Sports Director | รองรับทั้งกีฬาทีม (1 entry/team) และกีฬาบุคคล/ranking (multi-entry/team ผ่าน `entries`) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C01` | Phase 1 (Team), Phase 2 (Individual) |
| 2 | `DEC-BIZ-002` | Multi-Sport Score Types & Winner Determination Rules | Sports Director | รองรับ `points` (มากชนะ), `sets` (ชนะเซตมากสุด), `time` (เวลาน้อยชนะ), `esports` (BO3/BO5) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C02` | กำหนดต่อรุ่นใน `divisions` |
| 3 | `DEC-BIZ-003` | Round Robin Points, Tie-Breaker Rules & Group Qualification | Sports Director | ชนะ 3 / เสมอ 1 / แพ้ 0 (ปรับได้ใน JSONB); Tie-breaker: คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C03` | Phase 3 Auto-Standings |
| 4 | `DEC-BIZ-004` | Competition Exceptions, Knockout Draw, Seeding/Bye & Medal Ordering | Business Owner / Sports Director | รองรับ `walkover`, `dq`, `cancelled`; Bye วางให้ Seed ต้น; เรียงเหรียญแบบ Olympic (ทอง→เงิน→ทองแดง) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C04` | Phase 1 |
| 5 | `DEC-BIZ-005` | Registration Window, Eligibility, Multi-Role & Duplicate Athlete Rules | Business Owner | กำหนดวันปิดรับสมัครใน `events`; ห้ามลงซ้ำข้ามทีมในงานเดียวกัน; เช็กโควตานักกีฬาต่อชนิดกีฬา | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C05` | Phase 2 |
| 6 | `DEC-BIZ-006` | Match 5-Status Lifecycle, Schedule Duration & Conflict Policy | Sports Director | 5 สถานะ (`scheduled`, `live`, `finished`, `postponed`, `cancelled`); เพิ่ม `duration_minutes` เพื่อเตือนตารางชน | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C06` | Phase 1 |
| 7 | `DEC-BIZ-008` | Segregation of Duties (Maker-Checker) for Result Verification | Business Owner | แยกผู้กรอก (`Scorekeeper`) กับผู้ยืนยัน (`Event Admin`); Event Admin กรอกและยืนยันเองได้พร้อมบันทึก `audit_logs` | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C07` | Phase 1 |
| 8 | `DEC-BIZ-010` | Event Onboarding Model, Event Lifecycle & Scorekeeper Scope | Product Owner | Super Admin อนุมัติสร้างงาน `/e/:slug`; สถานะ `draft→active→archived`; มอบหมาย Scorekeeper ระดับ `sport_id` | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C08` | Phase 1 |
| 9 | `DEC-BIZ-011` | Dispute Workflow, SLA Window, Freeze Policy & Official Report | Business Owner / Sports Director | Team Manager ยื่น Dispute ใน 30 นาทีหลัง `verified`; ระงับออก E-Cert จนกว่าจะตัดสิน; Export PDF/XLSX | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C09` | Phase 3 |
| 10 | `DEC-BIZ-012` | Undefined User Groups (PR, OBS Crew, Executives) & Token Authority | Product Owner / Business Owner | PR/ผู้บริหารใช้หน้าสาธารณะและโหลด Social Card; OBS Crew ใช้ Read-Only `obs_overlay_token` ที่ Event Admin รีเซ็ตได้ | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C10` | Phase 2 |
| 11 | `DEC-BIZ-013` | Secondary Feature Scope: Theme Preview, Deletion, Venue QR & Dev Page | Product Owner | Team Manager ดูตัวอย่างธีมแบบ Read-Only; ลบข่าว/สื่อ/กีฬาแบบ Soft Delete; เปิดใช้ Venue QR และหน้าผู้พัฒนา | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C11` | Phase 1–2 |
| 12 | `DEC-BIZ-014` | PDPA Privacy Policy, Data Retention, Public E-Cert & Media Consent | Business Owner / DPO | เก็บข้อมูลส่วนบุคคล 365 วันหลังปิดงานแล้ว Anonymize; หน้าตรวจ E-Cert ไม่แสดงรหัสนักศึกษาเต็ม; บังคับ Consent | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C12` | Phase 2–3 |
| 13 | `DEC-BIZ-015` | Phase Re-Alignment, Roadmap Correction & MoSCoW Priority | Product Owner / PM | ยึด 3 Phases (Phase 1 Core = Must, Phase 2 Live/PWA/E-ID = Should, Phase 3 Auto-Schedule/PR/E-Cert = Could) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C13` | ตรงตาม Roadmap |
| 14 | `DEC-BIZ-016` | Performance Workload Model, Capacity Targets & Max Team Limits | Business Owner / Infra Lead | รองรับ 500 concurrent users/แพลตฟอร์ม, สูงสุด 5 active events, สูงสุด 32 ทีมต่อรุ่น (ค่าเริ่มต้น 4–6 ทีม) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C14` | สอดคล้อง `NFR-06` |
| 15 | `DEC-BIZ-017` | Availability SLA, Backup RPO/RTO & Disaster Recovery Policy | Business Owner / Infra Lead | Uptime วันแข่ง >= 99.5%; WAL Backup RPO <= 15 นาที / RTO <= 60 นาที | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C15` | สอดคล้อง `NFR-08`, `NFR-09` |
| 16 | `DEC-BIZ-018` | Usability Acceptance Criteria, WCAG, Browser & Localization | Product Owner / QA Lead | WCAG 2.1 AA; iOS Safari 16+, Android Chrome 110+, Desktop/OBS ล่าสุด; ภาษาไทย (พ.ศ.) เป็นหลัก | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` | `VERSPORT-DEC-C16` | สอดคล้อง `NFR-05`, `NFR-12` |
| 17 | `DEC-TECH-001` | Backend Runtime, Architecture, ORM & Password Hashing Standardization | Solution Architect | **Node.js 20 LTS (TypeScript + `NestJS` Modular Monolith + Standalone Worker ใน `pnpm`/`Turborepo` Monorepo)** *(ล็อกตัด Express และไม่แยก Microservices ตาม `CR-001`)*, Prisma ORM (`TenantPrismaService` RLS), `PDFKit`/`pdf-lib` (ตัด Puppeteer), `sharp`, `exceljs`, และ `Argon2id` (`argon2`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C17` | Phase 1 |
| 18 | `DEC-TECH-002` | Real-Time Transport Protocol (WebSocket vs SSE) | Solution Architect | ล็อกใช้ **WebSocket (`@nestjs/websockets` + Socket.IO + `@socket.io/redis-adapter`)** + `socket.io-client` สำหรับ Live Scoreboard & OBS Overlay พร้อม REST Polling Fallback (`TanStack Query`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C18` | Phase 2 |
| 19 | `DEC-TECH-003` | Offline Sync Conflict Resolution, Re-Auth & Optimistic Locking | Solution / DB Architect | ใช้ `Serwist` + `Dexie.js` (IndexedDB Queue), `version` (Optimistic Locking) + `client_request_id` (Idempotency Key); Server-wins default พร้อมแจ้ง Conflict | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C19` | Phase 2 |
| 20 | `DEC-TECH-004` | Notification Channel Architecture (LINE & Web Push Outbox) | Solution Architect / PO | ใช้ Transactional Outbox Pattern ผ่าน **`@nestjs/bullmq` บน `Redis 7+`** ใน `apps/worker` ส่งผ่าน `web-push` (VAPID) และ `@line/bot-sdk` (LINE Messaging API) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C20` | Phase 3 |
| 21 | `DEC-TECH-005` | JSONB Schema Versioning & API Validation Standard | Solution / DB Architect | ใส่ `schema_version` ในทุก JSONB (`theme_config`, `score_detail`, `tie_breaker_rules`) และ Validate ด้วย **`nestjs-zod` + `Zod` Schema ร่วมใน `packages/shared`** | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C21` | Phase 1 |
| 22 | `DEC-TECH-006` | Monitoring, Alerting & Maintainability Engineering Standards | Solution Architect | `nestjs-pino`, `@nestjs/terminus` (`/health`), `prom-client`, `@sentry/nestjs`, `Jest` + `@nestjs/testing` + `Supertest`, `Playwright` + `@axe-core/playwright`, `k6`, ESLint + Prettier + `GitHub Actions` CI | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C22` | Phase 1–2 |
| 23 | `DEC-SEC-002` | Super Admin Scope & Break-Glass Policy on Results | Business Owner / Security Architect | Super Admin แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมกรอกเหตุผลลง `audit_logs` และแจ้งเตือน Event Admin | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C23` | Phase 1 |
| 24 | `DEC-SEC-003` | Suspended Account Enforcement & Refresh Token Policy | Security Architect | Access Token 15 นาที + Refresh Token Rotation 7 วัน (`HttpOnly; Secure; SameSite=Lax`); Revoke ทันทีเมื่อระงับบัญชี | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C24` | Phase 1 |
| 25 | `DEC-SEC-004` | Security Controls Baseline (Password, Rate Limit, MFA, Upload) | Security Architect | รหัสผ่าน >= 10 ตัว; Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที; ตรวจ Magic Bytes ไฟล์; Helmet Headers; MFA Optional | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C25` | Phase 1 |
| 26 | `DEC-SEC-005` | Public Bearer Token Standard (OBS, E-ID, Verify Code, QR) | Security Architect | 256-bit Random Base64URL (`obs_overlay_token`, `qr_code_token`); Signed JWT (`e_id_qr_token`); 12-char Random (`verify_code`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C26` | Phase 2 |
| 27 | `DEC-SEC-006` | Object-Level Tenant Guard Architecture (Layer 4.5) | Security Architect | ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository คู่กับ PostgreSQL RLS | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C27` | คู่กับ `DEC-DB-001` |
| 28 | `DEC-DB-002` | Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`) | Database Architect | ใช้ **`UUID v7`** (Time-ordered UUID) ทุกตาราง เพื่อกัน ID Enumeration และรักษาประสิทธิภาพ Index | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C28` | Phase 1 |
| 29 | `DEC-DB-003` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy | Database Architect / Business Owner | `ON DELETE RESTRICT` สำหรับข้อมูลการแข่ง/คะแนน/เหรียญ; Soft Delete (`deleted_at`) สำหรับข่าว/กีฬา/สื่อ; Archive สำหรับงาน | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C29` | Phase 1 |
| 30 | `DEC-DB-004` | Multi-Institution Athlete Identifier Uniqueness (`athletes`) | Business Owner / Database Architect | ใช้ `UNIQUE(event_id, team_id, student_code)` เพื่อรองรับรหัสนักศึกษาซ้ำข้ามสถาบันในงาน พ.จ.น.ก. | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C30` | ปิดความเสี่ยง `RISK-17` |
| 31 | `DEC-DB-005` | Denormalization Controls & `institutions` Table | Database Architect / Product Owner | คง `score_display` (สร้างอัตโนมัติฝั่ง Backend); คุม `match_rosters.entry_id` ด้วย Composite FK; เก็บ `institution_name` ใน `events` | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C31` | Phase 1–2 |

### ง.3 ข้อยกเว้นเอกสารภายนอก `DEC-BIZ-019` (อนุมัติแล้ว)
— `DEC-BIZ-019` External Source Documents Disposition (`BLK-05` · Unblocks GATE 0, GATE 2, GATE 7)

- **Chosen Disposition:** `AUTHORIZED_WAIVER_NEW_SOURCE_OF_TRUTH`
- **If Files Attached — File Paths in Workspace:** `N/A (Authorized Waiver Applied)`
- **If Waiver Authorized — Explicit Scope of Exclusion & Duplicate `B-F09` Resolution:** ยกเว้นการแนบเอกสารต้นทางย่อย 23 ไฟล์ภายนอก และอนุมัติให้ใช้ชุดเอกสาร `Final Core Spec (FR / NFR / RBAC / Database)` ร่วมกับ `npru Sport mini project.pdf` เป็น New Source of Truth ฉบับสมบูรณ์ พร้อมแยกรหัส `B-F09` ที่ซ้ำกันเป็น `FR-07.1` (Real-Time Live Scoreboard) และ `FR-10.1` (Multi-Channel Notification) อย่างชัดเจน
- **Authorized Approver Name & Position:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Co-Project Owner) และ นายสมหมาย สุภาวงศ์ (Acting Business Owner)
- **Approval Date:** `2026-12-07`
- **Evidence / Waiver Reference:** `VERSPORT-WAIVER-2026-12-07`
- **Status:** `APPROVED`

## ภาคผนวก จ — เส้นทาง HTTP ของโมดูลธุรกิจ

อ่านจากตัวกำกับเส้นทางของ NestJS ใน [modules](../../apps/api/src/modules) และคำนำหน้าใน [main.ts](../../apps/api/src/main.ts) รวม 166 รายการ ณ a562d24 ไม่รวม health, metrics และ Socket.IO คอลัมน์สุดท้ายใช้ค้นหา DTO, guard และเงื่อนไขการตอบกลับในโค้ด การมีเส้นทางไม่ได้หมายความว่าทุกบทบาทเรียกได้

| วิธี | เส้นทาง | Controller |
| --- | --- | --- |
| GET | `/api/v1/admin/audit-logs` | platform-audit.controller.ts |
| POST | `/api/v1/admin/events/:eventId/clone` | platform-events.controller.ts |
| PATCH | `/api/v1/admin/events/:eventId/memberships/:membershipId` | platform-event-memberships.controller.ts |
| DELETE | `/api/v1/admin/events/:eventId/memberships/:membershipId` | platform-event-memberships.controller.ts |
| GET | `/api/v1/admin/events/:eventId/memberships` | platform-event-memberships.controller.ts |
| POST | `/api/v1/admin/events/:eventId/memberships` | platform-event-memberships.controller.ts |
| PATCH | `/api/v1/admin/events/:eventId/status` | platform-events.controller.ts |
| GET | `/api/v1/admin/events/:eventId` | platform-events.controller.ts |
| GET | `/api/v1/admin/events` | platform-events.controller.ts |
| POST | `/api/v1/admin/events` | platform-events.controller.ts |
| POST | `/api/v1/admin/reports/export` | platform-reports.controller.ts |
| GET | `/api/v1/admin/reports/overview` | platform-reports.controller.ts |
| POST | `/api/v1/admin/users/:userId/resend-activation` | platform-users.controller.ts |
| POST | `/api/v1/admin/users/:userId/revoke-sessions` | platform-users.controller.ts |
| POST | `/api/v1/admin/users/:userId/send-password-reset` | platform-users.controller.ts |
| PATCH | `/api/v1/admin/users/:userId/status` | platform-users.controller.ts |
| POST | `/api/v1/admin/users/:userId/unlock` | platform-users.controller.ts |
| GET | `/api/v1/admin/users/:userId` | platform-users.controller.ts |
| PATCH | `/api/v1/admin/users/:userId` | platform-users.controller.ts |
| GET | `/api/v1/admin/users` | platform-users.controller.ts |
| POST | `/api/v1/admin/users` | platform-users.controller.ts |
| POST | `/api/v1/auth/activate` | auth.controller.ts |
| POST | `/api/v1/auth/change-password` | auth.controller.ts |
| POST | `/api/v1/auth/forgot-password` | auth.controller.ts |
| POST | `/api/v1/auth/login` | auth.controller.ts |
| POST | `/api/v1/auth/logout-all` | auth.controller.ts |
| POST | `/api/v1/auth/logout` | auth.controller.ts |
| GET | `/api/v1/auth/me` | auth.controller.ts |
| POST | `/api/v1/auth/mfa/disable` | auth.controller.ts |
| POST | `/api/v1/auth/mfa/enable` | auth.controller.ts |
| POST | `/api/v1/auth/mfa/setup` | auth.controller.ts |
| POST | `/api/v1/auth/mfa/verify` | auth.controller.ts |
| POST | `/api/v1/auth/refresh` | auth.controller.ts |
| POST | `/api/v1/auth/reset-password` | auth.controller.ts |
| POST | `/api/v1/e/:slug/assets/:assetType` | tenant-events.controller.ts |
| POST | `/api/v1/e/:slug/athletes/:athleteId/e-id/reissue` | admin-athletes.controller.ts |
| PATCH | `/api/v1/e/:slug/athletes/:athleteId/reject` | admin-athletes.controller.ts |
| PATCH | `/api/v1/e/:slug/athletes/:athleteId/verify` | admin-athletes.controller.ts |
| GET | `/api/v1/e/:slug/athletes/:athleteId` | admin-athletes.controller.ts |
| POST | `/api/v1/e/:slug/athletes/bulk-verify` | admin-athletes.controller.ts |
| GET | `/api/v1/e/:slug/athletes` | admin-athletes.controller.ts |
| GET | `/api/v1/e/:slug/audit-logs` | tenant-audit.controller.ts |
| GET | `/api/v1/e/:slug/certificates/:certificateId/download` | tenant-certificates.controller.ts |
| POST | `/api/v1/e/:slug/certificates/:certificateId/revoke` | tenant-certificates.controller.ts |
| GET | `/api/v1/e/:slug/certificates` | tenant-certificates.controller.ts |
| GET | `/api/v1/e/:slug/competition/scorekeeper` | competition.controller.ts |
| GET | `/api/v1/e/:slug/competition/teams/:teamId` | competition.controller.ts |
| POST | `/api/v1/e/:slug/disputes/:disputeId/attachments` | tenant-disputes.controller.ts |
| PATCH | `/api/v1/e/:slug/disputes/:disputeId/review` | tenant-disputes.controller.ts |
| GET | `/api/v1/e/:slug/disputes/:disputeId` | tenant-disputes.controller.ts |
| GET | `/api/v1/e/:slug/disputes` | tenant-disputes.controller.ts |
| POST | `/api/v1/e/:slug/divisions/:divisionId/auto-schedule/commit` | auto-scheduler.controller.ts |
| POST | `/api/v1/e/:slug/divisions/:divisionId/auto-schedule/preview` | auto-scheduler.controller.ts |
| POST | `/api/v1/e/:slug/divisions/:divisionId/certificates/issue` | tenant-certificates.controller.ts |
| PATCH | `/api/v1/e/:slug/divisions/:divisionId/entries/:entryId` | tenant-entries.controller.ts |
| DELETE | `/api/v1/e/:slug/divisions/:divisionId/entries/:entryId` | tenant-entries.controller.ts |
| GET | `/api/v1/e/:slug/divisions/:divisionId/entries` | tenant-entries.controller.ts |
| POST | `/api/v1/e/:slug/divisions/:divisionId/entries` | tenant-entries.controller.ts |
| GET | `/api/v1/e/:slug/divisions/:divisionId/placements` | tenant-placements.controller.ts |
| PUT | `/api/v1/e/:slug/divisions/:divisionId/placements` | tenant-placements.controller.ts |
| GET | `/api/v1/e/:slug/divisions/:divisionId/standings` | auto-scheduler.controller.ts |
| PATCH | `/api/v1/e/:slug/entries/:entryId/athletes/:athleteId` | entry-athletes.controller.ts |
| DELETE | `/api/v1/e/:slug/entries/:entryId/athletes/:athleteId` | entry-athletes.controller.ts |
| GET | `/api/v1/e/:slug/entries/:entryId/athletes` | entry-athletes.controller.ts |
| POST | `/api/v1/e/:slug/entries/:entryId/athletes` | entry-athletes.controller.ts |
| GET | `/api/v1/e/:slug/exports/:jobId` | tenant-exports.controller.ts |
| POST | `/api/v1/e/:slug/exports` | tenant-exports.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/check-in/confirm` | match-checkin.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/check-in/verify-qr` | match-checkin.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/disputes` | match-disputes.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/exception` | tenant-matches.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/obs-token/rotate` | tenant-matches.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/officialize` | tenant-matches.controller.ts |
| GET | `/api/v1/e/:slug/matches/:matchId/roster` | match-checkin.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/score/sync-batch` | tenant-matches.controller.ts |
| PATCH | `/api/v1/e/:slug/matches/:matchId/score` | tenant-matches.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/submit` | tenant-matches.controller.ts |
| GET | `/api/v1/e/:slug/matches/:matchId/unlock-impact` | tenant-matches.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/unlock` | tenant-matches.controller.ts |
| POST | `/api/v1/e/:slug/matches/:matchId/verify` | tenant-matches.controller.ts |
| GET | `/api/v1/e/:slug/matches/:matchId` | tenant-matches.controller.ts |
| PATCH | `/api/v1/e/:slug/matches/:matchId` | tenant-matches.controller.ts |
| GET | `/api/v1/e/:slug/matches` | tenant-matches.controller.ts |
| POST | `/api/v1/e/:slug/matches` | tenant-matches.controller.ts |
| GET | `/api/v1/e/:slug/medals` | tenant-placements.controller.ts |
| PATCH | `/api/v1/e/:slug/media/:mediaId/category` | tenant-media.controller.ts |
| DELETE | `/api/v1/e/:slug/media/:mediaId` | tenant-media.controller.ts |
| GET | `/api/v1/e/:slug/media/categories` | tenant-media.controller.ts |
| GET | `/api/v1/e/:slug/media` | tenant-media.controller.ts |
| POST | `/api/v1/e/:slug/media` | tenant-media.controller.ts |
| DELETE | `/api/v1/e/:slug/memberships/:membershipId/sports/:sportId` | event-memberships.controller.ts |
| GET | `/api/v1/e/:slug/memberships/:membershipId/sports` | event-memberships.controller.ts |
| POST | `/api/v1/e/:slug/memberships/:membershipId/sports` | event-memberships.controller.ts |
| PUT | `/api/v1/e/:slug/memberships/:membershipId/sports` | event-memberships.controller.ts |
| GET | `/api/v1/e/:slug/memberships/:membershipId` | event-memberships.controller.ts |
| PATCH | `/api/v1/e/:slug/memberships/:membershipId` | event-memberships.controller.ts |
| DELETE | `/api/v1/e/:slug/memberships/:membershipId` | event-memberships.controller.ts |
| POST | `/api/v1/e/:slug/memberships/lookup` | event-memberships.controller.ts |
| GET | `/api/v1/e/:slug/memberships` | event-memberships.controller.ts |
| POST | `/api/v1/e/:slug/memberships` | event-memberships.controller.ts |
| POST | `/api/v1/e/:slug/news/:newsId/cover` | tenant-news.controller.ts |
| GET | `/api/v1/e/:slug/news/:newsId` | tenant-news.controller.ts |
| PATCH | `/api/v1/e/:slug/news/:newsId` | tenant-news.controller.ts |
| DELETE | `/api/v1/e/:slug/news/:newsId` | tenant-news.controller.ts |
| GET | `/api/v1/e/:slug/news` | tenant-news.controller.ts |
| POST | `/api/v1/e/:slug/news` | tenant-news.controller.ts |
| GET | `/api/v1/e/:slug/settings` | tenant-events.controller.ts |
| PATCH | `/api/v1/e/:slug/settings` | tenant-events.controller.ts |
| POST | `/api/v1/e/:slug/sports/:sportId/cover` | tenant-sports-divisions.controller.ts |
| PATCH | `/api/v1/e/:slug/sports/:sportId/divisions/:divisionId` | tenant-sports-divisions.controller.ts |
| DELETE | `/api/v1/e/:slug/sports/:sportId/divisions/:divisionId` | tenant-sports-divisions.controller.ts |
| GET | `/api/v1/e/:slug/sports/:sportId/divisions` | tenant-sports-divisions.controller.ts |
| POST | `/api/v1/e/:slug/sports/:sportId/divisions` | tenant-sports-divisions.controller.ts |
| POST | `/api/v1/e/:slug/sports/:sportId/rulebook` | tenant-sports-divisions.controller.ts |
| GET | `/api/v1/e/:slug/sports/:sportId` | tenant-sports-divisions.controller.ts |
| PATCH | `/api/v1/e/:slug/sports/:sportId` | tenant-sports-divisions.controller.ts |
| DELETE | `/api/v1/e/:slug/sports/:sportId` | tenant-sports-divisions.controller.ts |
| GET | `/api/v1/e/:slug/sports` | tenant-sports-divisions.controller.ts |
| POST | `/api/v1/e/:slug/sports` | tenant-sports-divisions.controller.ts |
| GET | `/api/v1/e/:slug/teams/:teamId/athletes/:athleteId/e-id` | team-athletes.controller.ts |
| POST | `/api/v1/e/:slug/teams/:teamId/athletes/:athleteId/photo` | team-athletes.controller.ts |
| GET | `/api/v1/e/:slug/teams/:teamId/athletes/:athleteId` | team-athletes.controller.ts |
| PATCH | `/api/v1/e/:slug/teams/:teamId/athletes/:athleteId` | team-athletes.controller.ts |
| POST | `/api/v1/e/:slug/teams/:teamId/athletes/bulk-import` | team-athletes.controller.ts |
| GET | `/api/v1/e/:slug/teams/:teamId/athletes` | team-athletes.controller.ts |
| POST | `/api/v1/e/:slug/teams/:teamId/athletes` | team-athletes.controller.ts |
| POST | `/api/v1/e/:slug/teams/:teamId/logo` | tenant-teams.controller.ts |
| GET | `/api/v1/e/:slug/teams/:teamId` | tenant-teams.controller.ts |
| PATCH | `/api/v1/e/:slug/teams/:teamId` | tenant-teams.controller.ts |
| DELETE | `/api/v1/e/:slug/teams/:teamId` | tenant-teams.controller.ts |
| GET | `/api/v1/e/:slug/teams` | tenant-teams.controller.ts |
| POST | `/api/v1/e/:slug/teams` | tenant-teams.controller.ts |
| POST | `/api/v1/e/:slug/venues/:venueId/map-image` | tenant-venues.controller.ts |
| POST | `/api/v1/e/:slug/venues/:venueId/rotate-qr` | tenant-venues.controller.ts |
| GET | `/api/v1/e/:slug/venues/:venueId` | tenant-venues.controller.ts |
| PATCH | `/api/v1/e/:slug/venues/:venueId` | tenant-venues.controller.ts |
| DELETE | `/api/v1/e/:slug/venues/:venueId` | tenant-venues.controller.ts |
| GET | `/api/v1/e/:slug/venues` | tenant-venues.controller.ts |
| POST | `/api/v1/e/:slug/venues` | tenant-venues.controller.ts |
| GET | `/api/v1/public/e/:slug/divisions/:divisionId/bracket` | public-matches.controller.ts |
| GET | `/api/v1/public/e/:slug/divisions/:divisionId/entries` | public-entries.controller.ts |
| GET | `/api/v1/public/e/:slug/divisions/:divisionId/placements` | public-placements.controller.ts |
| GET | `/api/v1/public/e/:slug/divisions/:divisionId/standings` | public-matches.controller.ts |
| GET | `/api/v1/public/e/:slug/matches/:matchId/live` | public-live-match.controller.ts |
| GET | `/api/v1/public/e/:slug/matches/:matchId/social-card.png` | public-live-match.controller.ts |
| GET | `/api/v1/public/e/:slug/matches` | public-matches.controller.ts |
| GET | `/api/v1/public/e/:slug/medals` | public-placements.controller.ts |
| GET | `/api/v1/public/e/:slug/media` | public-media.controller.ts |
| GET | `/api/v1/public/e/:slug/news/:newsSlug` | public-news.controller.ts |
| GET | `/api/v1/public/e/:slug/news` | public-news.controller.ts |
| GET | `/api/v1/public/e/:slug/sports/:sportSlug` | public-sports-divisions.controller.ts |
| GET | `/api/v1/public/e/:slug/sports` | public-sports-divisions.controller.ts |
| POST | `/api/v1/public/e/:slug/subscriptions` | public-subscriptions.controller.ts |
| DELETE | `/api/v1/public/e/:slug/subscriptions` | public-subscriptions.controller.ts |
| GET | `/api/v1/public/e/:slug/teams` | public-teams.controller.ts |
| GET | `/api/v1/public/e/:slug/tickers` | public-news.controller.ts |
| GET | `/api/v1/public/e/:slug/venues` | public-venues.controller.ts |
| GET | `/api/v1/public/e/:slug` | public-events.controller.ts |
| GET | `/api/v1/public/events` | public-events.controller.ts |
| GET | `/api/v1/public/venues/qr/:qrCodeToken` | public-venues.controller.ts |
| GET | `/api/v1/users/me/memberships` | self-account.controller.ts |
| GET | `/api/v1/users/me` | self-account.controller.ts |
| PATCH | `/api/v1/users/me` | self-account.controller.ts |
| POST | `/api/v1/webhooks/line` | line-webhook.controller.ts |
| GET | `/obs/overlay/:token` | obs-overlay.controller.ts |
| GET | `/verify/:verify_code` | public-verify-certificate.controller.ts |


## ภาคผนวก ฉ — พจนานุกรมข้อมูล

[Prisma schema](../../packages/database/prisma/schema.prisma) ที่ a562d24 มี 25 ตาราง 306 คอลัมน์ แสดงชนิดที่กำหนดด้วย @db หรือชนิด Prisma เมื่อไม่มี @db ช่องที่ห้าม NULL อาจมีค่าเริ่มต้นจากระบบ ดูความสัมพันธ์ในบท 6.2 และข้อจำกัด unique ใน schema

| ตาราง | คอลัมน์ | ฟิลด์ Prisma | ชนิด | รับ NULL |
| --- | --- | --- | --- | --- |
| `events` | `id` | `id` | `Uuid` | ไม่ได้ |
| `events` | `slug` | `slug` | `VarChar(100)` | ไม่ได้ |
| `events` | `institution_name` | `institutionName` | `VarChar(255)` | ไม่ได้ |
| `events` | `name` | `name` | `VarChar(255)` | ไม่ได้ |
| `events` | `description` | `description` | `Text` | ได้ |
| `events` | `team_label` | `teamLabel` | `VarChar(100)` | ไม่ได้ |
| `events` | `logo_url` | `logoUrl` | `VarChar(512)` | ได้ |
| `events` | `hero_banner_url` | `heroBannerUrl` | `VarChar(512)` | ได้ |
| `events` | `favicon_url` | `faviconUrl` | `VarChar(512)` | ได้ |
| `events` | `theme_config` | `themeConfig` | `JsonB` | ไม่ได้ |
| `events` | `status` | `status` | `EventStatus` | ไม่ได้ |
| `events` | `is_public` | `isPublic` | `Boolean` | ไม่ได้ |
| `events` | `start_date` | `startDate` | `Date` | ได้ |
| `events` | `end_date` | `endDate` | `Date` | ได้ |
| `events` | `timezone` | `timezone` | `VarChar(64)` | ไม่ได้ |
| `events` | `registration_open_at` | `registrationOpenAt` | `Timestamptz(6)` | ได้ |
| `events` | `registration_close_at` | `registrationCloseAt` | `Timestamptz(6)` | ได้ |
| `events` | `approved_by` | `approvedBy` | `Uuid` | ได้ |
| `events` | `approved_at` | `approvedAt` | `Timestamptz(6)` | ได้ |
| `events` | `cloned_from_event_id` | `clonedFromEventId` | `Uuid` | ได้ |
| `events` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `events` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `users` | `id` | `id` | `Uuid` | ไม่ได้ |
| `users` | `username` | `username` | `Citext` | ไม่ได้ |
| `users` | `email` | `email` | `Citext` | ไม่ได้ |
| `users` | `password_hash` | `passwordHash` | `VarChar(255)` | ไม่ได้ |
| `users` | `full_name` | `fullName` | `VarChar(255)` | ไม่ได้ |
| `users` | `is_super_admin` | `isSuperAdmin` | `Boolean` | ไม่ได้ |
| `users` | `is_active` | `isActive` | `Boolean` | ไม่ได้ |
| `users` | `failed_login_count` | `failedLoginCount` | `Int` | ไม่ได้ |
| `users` | `locked_until` | `lockedUntil` | `Timestamptz(6)` | ได้ |
| `users` | `password_changed_at` | `passwordChangedAt` | `Timestamptz(6)` | ได้ |
| `users` | `last_login_at` | `lastLoginAt` | `Timestamptz(6)` | ได้ |
| `users` | `must_change_password` | `mustChangePassword` | `Boolean` | ไม่ได้ |
| `users` | `mfa_secret` | `mfaSecret` | `VarChar(255)` | ได้ |
| `users` | `mfa_enabled` | `mfaEnabled` | `Boolean` | ไม่ได้ |
| `users` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `users` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `event_memberships` | `id` | `id` | `Uuid` | ไม่ได้ |
| `event_memberships` | `user_id` | `userId` | `Uuid` | ไม่ได้ |
| `event_memberships` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `event_memberships` | `role` | `role` | `EventRole` | ไม่ได้ |
| `event_memberships` | `team_id` | `teamId` | `Uuid` | ได้ |
| `event_memberships` | `is_active` | `isActive` | `Boolean` | ไม่ได้ |
| `event_memberships` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `event_memberships` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `refresh_tokens` | `id` | `id` | `Uuid` | ไม่ได้ |
| `refresh_tokens` | `user_id` | `userId` | `Uuid` | ไม่ได้ |
| `refresh_tokens` | `token_hash` | `tokenHash` | `VarChar(255)` | ไม่ได้ |
| `refresh_tokens` | `token_family_id` | `tokenFamilyId` | `Uuid` | ไม่ได้ |
| `refresh_tokens` | `replaced_by_id` | `replacedById` | `Uuid` | ได้ |
| `refresh_tokens` | `expires_at` | `expiresAt` | `Timestamptz(6)` | ไม่ได้ |
| `refresh_tokens` | `revoked_at` | `revokedAt` | `Timestamptz(6)` | ได้ |
| `refresh_tokens` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `venues` | `id` | `id` | `Uuid` | ไม่ได้ |
| `venues` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `venues` | `name` | `name` | `VarChar(255)` | ไม่ได้ |
| `venues` | `location_note` | `locationNote` | `Text` | ได้ |
| `venues` | `map_lat` | `mapLat` | `Decimal(9, 6)` | ได้ |
| `venues` | `map_lng` | `mapLng` | `Decimal(9, 6)` | ได้ |
| `venues` | `map_image_url` | `mapImageUrl` | `VarChar(512)` | ได้ |
| `venues` | `qr_code_token` | `qrCodeToken` | `VarChar(128)` | ไม่ได้ |
| `venues` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `venues` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `sports` | `id` | `id` | `Uuid` | ไม่ได้ |
| `sports` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `sports` | `name` | `name` | `VarChar(255)` | ไม่ได้ |
| `sports` | `slug` | `slug` | `VarChar(100)` | ไม่ได้ |
| `sports` | `sport_category` | `sportCategory` | `SportCategory` | ไม่ได้ |
| `sports` | `competition_track` | `competitionTrack` | `CompetitionTrack` | ไม่ได้ |
| `sports` | `icon_url` | `iconUrl` | `VarChar(512)` | ได้ |
| `sports` | `cover_image` | `coverImage` | `VarChar(512)` | ได้ |
| `sports` | `description` | `description` | `Text` | ได้ |
| `sports` | `rules_content` | `rulesContent` | `Text` | ได้ |
| `sports` | `rulebook_url` | `rulebookUrl` | `VarChar(512)` | ได้ |
| `sports` | `default_venue_id` | `defaultVenueId` | `Uuid` | ได้ |
| `sports` | `contact_info` | `contactInfo` | `VarChar(255)` | ได้ |
| `sports` | `min_athletes_per_team` | `minAthletesPerTeam` | `Int` | ได้ |
| `sports` | `max_athletes_per_team` | `maxAthletesPerTeam` | `Int` | ได้ |
| `sports` | `default_match_duration_min` | `defaultMatchDurationMin` | `Int` | ไม่ได้ |
| `sports` | `is_active` | `isActive` | `Boolean` | ไม่ได้ |
| `sports` | `deleted_at` | `deletedAt` | `Timestamptz(6)` | ได้ |
| `sports` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `sports` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `divisions` | `id` | `id` | `Uuid` | ไม่ได้ |
| `divisions` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `divisions` | `sport_id` | `sportId` | `Uuid` | ไม่ได้ |
| `divisions` | `name` | `name` | `VarChar(255)` | ไม่ได้ |
| `divisions` | `format` | `format` | `DivisionFormat` | ไม่ได้ |
| `divisions` | `third_place_rule` | `thirdPlaceRule` | `ThirdPlaceRule` | ไม่ได้ |
| `divisions` | `score_type` | `scoreType` | `ScoreType` | ไม่ได้ |
| `divisions` | `tie_breaker_rules` | `tieBreakerRules` | `JsonB` | ไม่ได้ |
| `divisions` | `scoring_config` | `scoringConfig` | `JsonB` | ได้ |
| `divisions` | `qualification_config` | `qualificationConfig` | `JsonB` | ได้ |
| `divisions` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `divisions` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `teams` | `id` | `id` | `Uuid` | ไม่ได้ |
| `teams` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `teams` | `name` | `name` | `VarChar(255)` | ไม่ได้ |
| `teams` | `short_name` | `shortName` | `VarChar(50)` | ได้ |
| `teams` | `color_hex` | `colorHex` | `Char(7)` | ได้ |
| `teams` | `logo_url` | `logoUrl` | `VarChar(512)` | ได้ |
| `teams` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `teams` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `athletes` | `id` | `id` | `Uuid` | ไม่ได้ |
| `athletes` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `athletes` | `team_id` | `teamId` | `Uuid` | ไม่ได้ |
| `athletes` | `identifier_type` | `identifierType` | `VarChar(32)` | ไม่ได้ |
| `athletes` | `student_code` | `studentCode` | `VarChar(64)` | ไม่ได้ |
| `athletes` | `full_name` | `fullName` | `VarChar(255)` | ไม่ได้ |
| `athletes` | `photo_url` | `photoUrl` | `VarChar(512)` | ได้ |
| `athletes` | `e_id_qr_token` | `eIdQrToken` | `Text` | ไม่ได้ |
| `athletes` | `is_verified` | `isVerified` | `Boolean` | ไม่ได้ |
| `athletes` | `rejection_reason` | `rejectionReason` | `Text` | ได้ |
| `athletes` | `consent_at` | `consentAt` | `Timestamptz(6)` | ได้ |
| `athletes` | `anonymized_at` | `anonymizedAt` | `Timestamptz(6)` | ได้ |
| `athletes` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `athletes` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `entries` | `id` | `id` | `Uuid` | ไม่ได้ |
| `entries` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `entries` | `division_id` | `divisionId` | `Uuid` | ไม่ได้ |
| `entries` | `team_id` | `teamId` | `Uuid` | ไม่ได้ |
| `entries` | `athlete_id` | `athleteId` | `Uuid` | ได้ |
| `entries` | `group_name` | `groupName` | `VarChar(64)` | ได้ |
| `entries` | `seed_number` | `seedNumber` | `Int` | ได้ |
| `entries` | `status` | `status` | `EntryStatus` | ไม่ได้ |
| `entries` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `entries` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `entry_athletes` | `id` | `id` | `Uuid` | ไม่ได้ |
| `entry_athletes` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `entry_athletes` | `entry_id` | `entryId` | `Uuid` | ไม่ได้ |
| `entry_athletes` | `athlete_id` | `athleteId` | `Uuid` | ไม่ได้ |
| `entry_athletes` | `role_in_entry` | `roleInEntry` | `VarChar(64)` | ได้ |
| `entry_athletes` | `status` | `status` | `EntryAthleteStatus` | ไม่ได้ |
| `entry_athletes` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `matches` | `id` | `id` | `Uuid` | ไม่ได้ |
| `matches` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `matches` | `division_id` | `divisionId` | `Uuid` | ไม่ได้ |
| `matches` | `venue_id` | `venueId` | `Uuid` | ได้ |
| `matches` | `round_number` | `roundNumber` | `Int` | ไม่ได้ |
| `matches` | `match_number` | `matchNumber` | `Int` | ไม่ได้ |
| `matches` | `stage` | `stage` | `VarChar(64)` | ได้ |
| `matches` | `group_name` | `groupName` | `VarChar(64)` | ได้ |
| `matches` | `start_at` | `startAt` | `Timestamptz(6)` | ได้ |
| `matches` | `duration_minutes` | `durationMinutes` | `Int` | ไม่ได้ |
| `matches` | `scheduled_end_at` | `scheduledEndAt` | `Timestamptz(6)` | ได้ |
| `matches` | `status` | `status` | `MatchStatus` | ไม่ได้ |
| `matches` | `is_bye` | `isBye` | `Boolean` | ไม่ได้ |
| `matches` | `next_match_id` | `nextMatchId` | `Uuid` | ได้ |
| `matches` | `next_slot` | `nextSlot` | `Int` | ได้ |
| `matches` | `loser_next_match_id` | `loserNextMatchId` | `Uuid` | ได้ |
| `matches` | `loser_next_slot` | `loserNextSlot` | `Int` | ได้ |
| `matches` | `result_status` | `resultStatus` | `ResultStatus` | ไม่ได้ |
| `matches` | `obs_overlay_token` | `obsOverlayToken` | `VarChar(128)` | ไม่ได้ |
| `matches` | `reported_by` | `reportedBy` | `Uuid` | ได้ |
| `matches` | `verified_by` | `verifiedBy` | `Uuid` | ได้ |
| `matches` | `verified_at` | `verifiedAt` | `Timestamptz(6)` | ได้ |
| `matches` | `officialized_at` | `officializedAt` | `Timestamptz(6)` | ได้ |
| `matches` | `is_unlocked` | `isUnlocked` | `Boolean` | ไม่ได้ |
| `matches` | `unlocked_by` | `unlockedBy` | `Uuid` | ได้ |
| `matches` | `unlocked_at` | `unlockedAt` | `Timestamptz(6)` | ได้ |
| `matches` | `version` | `version` | `Int` | ไม่ได้ |
| `matches` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `matches` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `match_entries` | `id` | `id` | `Uuid` | ไม่ได้ |
| `match_entries` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `match_entries` | `match_id` | `matchId` | `Uuid` | ไม่ได้ |
| `match_entries` | `entry_id` | `entryId` | `Uuid` | ไม่ได้ |
| `match_entries` | `slot` | `slot` | `Int` | ไม่ได้ |
| `match_entries` | `score_numeric` | `scoreNumeric` | `Decimal(12, 3)` | ได้ |
| `match_entries` | `score_display` | `scoreDisplay` | `VarChar(64)` | ได้ |
| `match_entries` | `score_detail` | `scoreDetail` | `JsonB` | ได้ |
| `match_entries` | `outcome` | `outcome` | `MatchOutcome` | ได้ |
| `match_entries` | `rank_position` | `rankPosition` | `Int` | ได้ |
| `match_entries` | `version` | `version` | `Int` | ไม่ได้ |
| `match_entries` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `match_entries` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `match_rosters` | `id` | `id` | `Uuid` | ไม่ได้ |
| `match_rosters` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `match_rosters` | `match_id` | `matchId` | `Uuid` | ไม่ได้ |
| `match_rosters` | `athlete_id` | `athleteId` | `Uuid` | ไม่ได้ |
| `match_rosters` | `entry_id` | `entryId` | `Uuid` | ไม่ได้ |
| `match_rosters` | `checked_in_at` | `checkedInAt` | `Timestamptz(6)` | ได้ |
| `match_rosters` | `checked_in_by` | `checkedInBy` | `Uuid` | ได้ |
| `match_rosters` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `disputes` | `id` | `id` | `Uuid` | ไม่ได้ |
| `disputes` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `disputes` | `match_id` | `matchId` | `Uuid` | ไม่ได้ |
| `disputes` | `team_id` | `teamId` | `Uuid` | ไม่ได้ |
| `disputes` | `submitted_by` | `submittedBy` | `Uuid` | ไม่ได้ |
| `disputes` | `reason` | `reason` | `Text` | ไม่ได้ |
| `disputes` | `status` | `status` | `DisputeStatus` | ไม่ได้ |
| `disputes` | `reviewed_by` | `reviewedBy` | `Uuid` | ได้ |
| `disputes` | `decision_note` | `decisionNote` | `Text` | ได้ |
| `disputes` | `submitted_at` | `submittedAt` | `Timestamptz(6)` | ไม่ได้ |
| `disputes` | `resolved_at` | `resolvedAt` | `Timestamptz(6)` | ได้ |
| `disputes` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `disputes` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `dispute_attachments` | `id` | `id` | `Uuid` | ไม่ได้ |
| `dispute_attachments` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `dispute_attachments` | `dispute_id` | `disputeId` | `Uuid` | ไม่ได้ |
| `dispute_attachments` | `file_url` | `fileUrl` | `VarChar(512)` | ไม่ได้ |
| `dispute_attachments` | `mime_type` | `mimeType` | `VarChar(128)` | ไม่ได้ |
| `dispute_attachments` | `file_size_bytes` | `fileSizeBytes` | `Int` | ไม่ได้ |
| `dispute_attachments` | `uploaded_by` | `uploadedBy` | `Uuid` | ไม่ได้ |
| `dispute_attachments` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `placements` | `id` | `id` | `Uuid` | ไม่ได้ |
| `placements` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `placements` | `division_id` | `divisionId` | `Uuid` | ไม่ได้ |
| `placements` | `entry_id` | `entryId` | `Uuid` | ไม่ได้ |
| `placements` | `rank` | `rank` | `Int` | ไม่ได้ |
| `placements` | `medal_type` | `medalType` | `MedalType` | ไม่ได้ |
| `placements` | `points` | `points` | `Int` | ไม่ได้ |
| `placements` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `placements` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `certificates` | `id` | `id` | `Uuid` | ไม่ได้ |
| `certificates` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `certificates` | `placement_id` | `placementId` | `Uuid` | ไม่ได้ |
| `certificates` | `athlete_id` | `athleteId` | `Uuid` | ได้ |
| `certificates` | `verify_code` | `verifyCode` | `VarChar(32)` | ไม่ได้ |
| `certificates` | `pdf_url` | `pdfUrl` | `VarChar(512)` | ได้ |
| `certificates` | `status` | `status` | `CertificateStatus` | ไม่ได้ |
| `certificates` | `issued_at` | `issuedAt` | `Timestamptz(6)` | ไม่ได้ |
| `certificates` | `revoked_at` | `revokedAt` | `Timestamptz(6)` | ได้ |
| `certificates` | `revoked_reason` | `revokedReason` | `Text` | ได้ |
| `certificates` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `news` | `id` | `id` | `Uuid` | ไม่ได้ |
| `news` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `news` | `author_id` | `authorId` | `Uuid` | ไม่ได้ |
| `news` | `title` | `title` | `VarChar(255)` | ไม่ได้ |
| `news` | `slug` | `slug` | `VarChar(120)` | ไม่ได้ |
| `news` | `category` | `category` | `VarChar(64)` | ไม่ได้ |
| `news` | `content` | `content` | `Text` | ไม่ได้ |
| `news` | `cover_image` | `coverImage` | `VarChar(512)` | ได้ |
| `news` | `is_pinned` | `isPinned` | `Boolean` | ไม่ได้ |
| `news` | `is_ticker` | `isTicker` | `Boolean` | ไม่ได้ |
| `news` | `ticker_expires_at` | `tickerExpiresAt` | `Timestamptz(6)` | ได้ |
| `news` | `status` | `status` | `NewsStatus` | ไม่ได้ |
| `news` | `published_at` | `publishedAt` | `Timestamptz(6)` | ได้ |
| `news` | `deleted_at` | `deletedAt` | `Timestamptz(6)` | ได้ |
| `news` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `news` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `media_assets` | `id` | `id` | `Uuid` | ไม่ได้ |
| `media_assets` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `media_assets` | `match_id` | `matchId` | `Uuid` | ได้ |
| `media_assets` | `news_id` | `newsId` | `Uuid` | ได้ |
| `media_assets` | `file_url` | `fileUrl` | `VarChar(512)` | ไม่ได้ |
| `media_assets` | `caption` | `caption` | `VarChar(500)` | ได้ |
| `media_assets` | `category` | `category` | `VarChar(80)` | ได้ |
| `media_assets` | `mime_type` | `mimeType` | `VarChar(128)` | ได้ |
| `media_assets` | `file_size_bytes` | `fileSizeBytes` | `Int` | ได้ |
| `media_assets` | `uploaded_by` | `uploadedBy` | `Uuid` | ไม่ได้ |
| `media_assets` | `deleted_at` | `deletedAt` | `Timestamptz(6)` | ได้ |
| `media_assets` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `scorekeeper_assignments` | `id` | `id` | `Uuid` | ไม่ได้ |
| `scorekeeper_assignments` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `scorekeeper_assignments` | `membership_id` | `membershipId` | `Uuid` | ไม่ได้ |
| `scorekeeper_assignments` | `sport_id` | `sportId` | `Uuid` | ไม่ได้ |
| `scorekeeper_assignments` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `audit_logs` | `id` | `id` | `Uuid` | ไม่ได้ |
| `audit_logs` | `event_id` | `eventId` | `Uuid` | ได้ |
| `audit_logs` | `user_id` | `userId` | `Uuid` | ได้ |
| `audit_logs` | `action` | `action` | `VarChar(128)` | ไม่ได้ |
| `audit_logs` | `target_table` | `targetTable` | `VarChar(64)` | ไม่ได้ |
| `audit_logs` | `target_id` | `targetId` | `Uuid` | ได้ |
| `audit_logs` | `old_value` | `oldValue` | `JsonB` | ได้ |
| `audit_logs` | `new_value` | `newValue` | `JsonB` | ได้ |
| `audit_logs` | `dispute_note` | `disputeNote` | `Text` | ได้ |
| `audit_logs` | `reason` | `reason` | `Text` | ได้ |
| `audit_logs` | `ip_address` | `ipAddress` | `Inet` | ได้ |
| `audit_logs` | `user_agent` | `userAgent` | `VarChar(512)` | ได้ |
| `audit_logs` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `push_subscriptions` | `id` | `id` | `Uuid` | ไม่ได้ |
| `push_subscriptions` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `push_subscriptions` | `team_id` | `teamId` | `Uuid` | ได้ |
| `push_subscriptions` | `channel` | `channel` | `NotificationChannel` | ไม่ได้ |
| `push_subscriptions` | `endpoint_or_line_id` | `endpointOrLineId` | `Text` | ได้ |
| `push_subscriptions` | `web_push_endpoint` | `webPushEndpoint` | `Text` | ได้ |
| `push_subscriptions` | `p256dh` | `p256dh` | `VarChar(255)` | ได้ |
| `push_subscriptions` | `auth` | `auth` | `VarChar(255)` | ได้ |
| `push_subscriptions` | `line_user_id` | `lineUserId` | `VarChar(128)` | ได้ |
| `push_subscriptions` | `notification_types` | `notificationTypes` | `JsonB` | ไม่ได้ |
| `push_subscriptions` | `is_active` | `isActive` | `Boolean` | ไม่ได้ |
| `push_subscriptions` | `last_error_at` | `lastErrorAt` | `Timestamptz(6)` | ได้ |
| `push_subscriptions` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `push_subscriptions` | `updated_at` | `updatedAt` | `Timestamptz(6)` | ไม่ได้ |
| `idempotency_keys` | `id` | `id` | `Uuid` | ไม่ได้ |
| `idempotency_keys` | `event_id` | `eventId` | `Uuid` | ได้ |
| `idempotency_keys` | `user_id` | `userId` | `Uuid` | ไม่ได้ |
| `idempotency_keys` | `client_request_id` | `clientRequestId` | `VarChar(128)` | ไม่ได้ |
| `idempotency_keys` | `endpoint` | `endpoint` | `VarChar(255)` | ไม่ได้ |
| `idempotency_keys` | `request_hash` | `requestHash` | `VarChar(128)` | ไม่ได้ |
| `idempotency_keys` | `response_status` | `responseStatus` | `Int` | ได้ |
| `idempotency_keys` | `response_body` | `responseBody` | `JsonB` | ได้ |
| `idempotency_keys` | `expires_at` | `expiresAt` | `Timestamptz(6)` | ไม่ได้ |
| `idempotency_keys` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
| `notification_logs` | `id` | `id` | `Uuid` | ไม่ได้ |
| `notification_logs` | `event_id` | `eventId` | `Uuid` | ไม่ได้ |
| `notification_logs` | `subscription_id` | `subscriptionId` | `Uuid` | ไม่ได้ |
| `notification_logs` | `match_id` | `matchId` | `Uuid` | ได้ |
| `notification_logs` | `event_type` | `eventType` | `VarChar(64)` | ไม่ได้ |
| `notification_logs` | `dedup_key` | `dedupKey` | `VarChar(255)` | ไม่ได้ |
| `notification_logs` | `status` | `status` | `NotificationStatus` | ไม่ได้ |
| `notification_logs` | `provider_error` | `providerError` | `Text` | ได้ |
| `notification_logs` | `sent_at` | `sentAt` | `Timestamptz(6)` | ได้ |
| `notification_logs` | `created_at` | `createdAt` | `Timestamptz(6)` | ไม่ได้ |
