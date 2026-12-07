# Appendix B — Abbreviations & Acronyms (SRS Baseline v1.0.0)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---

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
| **SSE / WS** | Server-Sent Events / WebSocket | โปรโตคอลส่งข้อมูลแบบ Real-Time (`DEC-TECH-002`) |
| **TBD / TBC** | To Be Determined / To Be Confirmed | รอการกำหนดค่า/ตัดสินใจ / รอการยืนยันหลักฐาน |
| **WCAG** | Web Content Accessibility Guidelines | มาตรฐานการเข้าถึงเนื้อหาเว็บ (Contrast `>= 4.5:1`) |
