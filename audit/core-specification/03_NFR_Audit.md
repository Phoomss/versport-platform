# 03 — Non-Functional Requirements Audit

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. ขอบเขต

ตรวจ NFR ครบ 7 ข้อ (NFR!A3:E9) และ Test Case ครบ 10 ข้อ (NFR!A14:D23) · Finding: **10 รายการ** (CRITICAL 0 / HIGH 6 / MEDIUM 2 / LOW 2 / INFO 0)

## 2. NFR Structure Check

| NFR | Category | Metric | Target | Measurement Condition | Verification Method | Acceptance Criteria | Related Feature |
|---|---|---|---|---|---|---|---|
| NFR-01 | Usability & PWA | △ viewport, px, step | ✓ 360–430px, ≥44px, ≤3 ขั้น | ✗ | △ 'ทดสอบบนมือถือกลางแจ้ง' | ✗ | △ A-D02, T03(ผิด), T04 |
| NFR-02 | Performance | △ | ✓ 2s / 500ms / 1s / 2MB | ✗ ไม่มี Load, Percentile | △ DevTools + Load Test | ✗ | △ T04 |
| NFR-03 | Security | ✗ (รายการกลไก) | ✗ | ✗ | △ ยิง API ข้าม Tenant | ✗ | △ T06, T09(ผิด) |
| NFR-04 | Reliability | ✗ | △ 'รายวัน' | ✗ | △ ปิดเน็ต/DB Error | ✗ | ✓ T05, T07, T10 |
| NFR-05 | Accessibility | ✓ Contrast ratio | ✓ ≥4.5:1 | △ | ✓ Lighthouse/WAVE | △ | △ FR-01.3 (ไม่อ้าง T09) |
| NFR-06 | Scalability | △ | △ '100+ ต่อแมตช์', 'หลายสถาบัน' | ✗ | △ Stress test | ✗ | ✗ ไม่มี Test |
| NFR-07 | Deployability | ✓ เวลาติดตั้ง | ✓ ≤15 นาที | ✗ สเปกเครื่อง | ✓ ติดตั้งเครื่องเปล่า | △ T08 | ✓ T08 |

## 3. NFR-by-NFR Audit

| NFR | Original (ต้นฉบับ) | ทดสอบได้? | ปัญหา | Finding |
|---|---|---|---|---|
| NFR-01 (Row 3) | Mobile-first (360px–430px), ปุ่มกด >= 44px, Scorekeeper กรอกผลใน <= 3 ขั้นตอน, ติดตั้งเป็น PWA บนหน้าจอมือถือได้ | △ | นิยามขั้นตอน/เกณฑ์ผ่านไม่ชัด; ไม่ครอบคลุม Desktop admin | NFRA-03 |
| NFR-02 (Row 4) | โหลดหน้าหลักผ่าน 4G <= 2 วินาที, REST API <= 500ms, WebSocket Latency <= 1 วินาที, บีบอัดรูป WebP <= 2MB | △ | ไม่มี Workload/Percentile; WebP 2MB อาจขัดเป้า 2s | NFRA-04 |
| NFR-03 (Row 5) | HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS | ✗ | เป็นรายการกลไก ไม่มีเกณฑ์; ขาด Control สำคัญ | NFRA-05, RBA-17 |
| NFR-04 (Row 6) | Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน | △ | Backup ไม่มี RPO/RTO; ซ้ำ FR | NFRA-06 |
| NFR-05 (Row 7) | Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ | ✓ | ไม่ระบุระดับ WCAG | NFRA-07 |
| NFR-06 (Row 8) | รองรับหลายสถาบันพร้อมกันบนฐานข้อมูลเดียว (Scoped by event_id) และรองรับ 100+ concurrent WebSocket connections ต่อแมตช์ | ✗ | ไม่ระบุจำนวนสถาบัน/ยอดรวม; ไม่มี Test | NFRA-08 |
| NFR-07 (Row 9) | แยก Config ใน .env, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน <= 15 นาที | ✓ | ไม่ระบุ Baseline env | NFRA-09 |

## 4. NFR Category Coverage (15 หมวด)

| # | Category | Coverage | NFR ที่เกี่ยวข้อง | หมายเหตุ |
|---|---|---|---|---|
| 1 | Performance | ✓ บางส่วนดี | NFR-02 | ต้องเพิ่ม Workload/Percentile |
| 2 | Scalability | △ | NFR-06 | ไม่มีตัวเลขรวม |
| 3 | Availability | ✗ MISSING | — | GAP-31 |
| 4 | Reliability | △ | NFR-04 | Offline/ACID |
| 5 | Security | △ | NFR-03 | GAP-36, GAP-40, RBA-17 |
| 6 | Privacy | ✗ MISSING | — | GAP-27 (PDPA) |
| 7 | Usability | ✓ | NFR-01 | |
| 8 | Accessibility | ✓ | NFR-05 | ระดับ WCAG |
| 9 | Maintainability | ✗ MISSING | — | GAP-35 |
| 10 | Compatibility | ✗ MISSING | (กล่าวถึง iOS/Android ใน NFR!D3 เท่านั้น) | GAP-34 |
| 11 | Portability | △ | NFR-07 | Docker/.env |
| 12 | Data Integrity | △ | NFR-04, RULE-01..04 | |
| 13 | Backup & Recovery | △ | NFR-04 'Backup รายวัน' | GAP-32 |
| 14 | Monitoring & Logging | ✗ MISSING | (Audit log เป็น FR) | GAP-33 |
| 15 | Interoperability | △ | — (LINE/OBS อยู่ใน FR) | GAP-37 |

**สรุป:** ✓ 3 · △ 7 · ✗ 5

## 5. ค่าเป้าหมายที่เสนอ (PROPOSED — ไม่ใช่ข้อกำหนดเดิม ต้องยืนยันกับเจ้าของระบบ)

| ID (เสนอ) | หมวด | ค่าที่เสนอ | เหตุผล | สิ่งที่ต้องยืนยัน |
|---|---|---|---|---|
| PROPOSED-PERF-01 | Performance | REST API p95 ≤ 500ms ที่ N concurrent users (N = TBD) | NFR-02 มี 500ms แต่ไม่มี Percentile/Load | จำนวนผู้ใช้พร้อมกันช่วง Peak |
| PROPOSED-PERF-02 | Performance | หน้าหลัก LCP ≤ 2.5s (p75) บนโปรไฟล์ 'Slow 4G' ของ Lighthouse | ทำให้ '≤ 2 วินาที' วัดผลซ้ำได้ | ยืนยันว่าใช้ LCP หรือ Full load และ 2s เดิมหรือไม่ |
| PROPOSED-PERF-03 | Real-time | p95 ≤ 1s นับจาก Server commit ถึงแสดงบน Client | NFR-02 ไม่ระบุจุดวัด | จุดเริ่ม-สิ้นสุดการวัด |
| PROPOSED-SCAL-01 | Scalability | X งานพร้อมกัน × Y แมตช์สด × Z ผู้ชม/แมตช์ | NFR-06 ไม่มียอดรวม | ข้อมูลผู้ชมจริงของงานที่อ้างใน Overview |
| PROPOSED-AVL-01 | Availability | ≥ 99.5% ในช่วงวันแข่ง (ไม่รวม Maintenance ที่ประกาศล่วงหน้า) | ไม่มีเป้า Availability | ช่วงเวลาให้บริการ, งบ Infra |
| PROPOSED-BCK-01 | Backup | RPO ≤ 24h (สอดคล้องกับ Backup รายวัน), RTO ≤ 4h, เก็บ 30 วัน, ทดสอบ Restore รายเดือน | NFR-04 มีเพียง 'รายวัน' | ความเสี่ยงที่ยอมรับได้ระหว่างวันแข่ง (อาจต้อง RPO ต่ำกว่านี้) |
| PROPOSED-SEC-01 | Security | Login rate-limit 5 ครั้ง/15 นาที/บัญชี+IP, MFA สำหรับ Super Admin | ไม่มี Brute-force control | นโยบายองค์กร |
| PROPOSED-ACC-01 | Accessibility | WCAG 2.1 Level AA สำหรับหน้า Public | NFR-05 มีเพียง Contrast | ระดับที่สถาบันต้องการ |
| PROPOSED-PRV-01 | Privacy | ลบ/ทำให้ไม่ระบุตัวตนของรูป/รหัสนักกีฬาภายใน N วันหลังจบงาน | PDPA | นโยบายสถาบัน |
| PROPOSED-OBS-01 | Monitoring | Health check + Error tracking + Alert เมื่อ Error rate > X% | ไม่มี Monitoring | เครื่องมือ |

## 6. Core Test Case Audit (T01–T10)

| Test | Related (ต้นฉบับ) | Phase ของ FR | Preconditions | Steps | Measurable pass criteria | ปัญหา |
|---|---|---|---|---|---|---|
| T01 | FR-01.2 | 1 | ✗ | △ (ประโยคเดียว) | ✗ | ไม่ระบุ Pass criteria เชิงปริมาณ ('ทันที') |
| T02 | FR-04.2, FR-04.3 | 2 | ✗ | △ (ประโยคเดียว) | ✗ | รวม 2 FR (P2) — OK; ไม่มีข้อมูลทดสอบโควตา |
| T03 | FR-05.2, FR-05.3 | 1, 3 | ✗ | △ (ประโยคเดียว) | ✗ | 'วาง Bye ถูกต้อง' ไม่มีเกณฑ์ (BRA-07); FR-05.3 อยู่ P3 แต่ FR-05.2 อยู่ P1 |
| T04 | FR-06.1, FR-07.1, FR-07.2 | 2 | ✗ | △ (ประโยคเดียว) | ✓ | ✓ มีเป้า ≤1s; ไม่อ้าง FR-06.2 แม้จะทดสอบการกรอกผล |
| T05 | FR-08.1, FR-08.3, FR-08.4 | 1, 3 | ✗ | △ (ประโยคเดียว) | ✗ | รวม P1 + P3 (FR-08.4) |
| T06 | NFR-03 | n/a | ✗ | △ (ประโยคเดียว) | ✗ | ไม่ครอบคลุม Team Manager ข้ามทีม, Object-level IDOR, บัญชีที่ถูกระงับ |
| T07 | FR-08.1, FR-11.1 | 1, 3 | ✗ | △ (ประโยคเดียว) | ✗ | ✓ สอดคล้อง RULE-03; ไม่ครอบคลุม Cascade |
| T08 | NFR-07, A-D04 | n/a | ✗ | △ (ประโยคเดียว) | ✓ | ✓ วัดผลได้ |
| T09 | FR-01.3, NFR-05 | 1 | ✗ | △ (ประโยคเดียว) | ✓ | ทดสอบ 'สมัครเปิดงาน' ซึ่งไม่มี FR (SRC-11) |
| T10 | FR-06.3, NFR-04 | 2 | ✗ | △ (ประโยคเดียว) | ✗ | ไม่ครอบคลุมการชนกันของข้อมูลและ Token หมดอายุ |

NFR ที่ไม่มี Test Case: **NFR-06** · NFR-01 ถูกอ้างจาก T03/T04 แต่ทั้งสองไม่ได้ทดสอบ Usability โดยตรง

## 7. NFR Gap Analysis Summary

| ประเภท | รายการ |
|---|---|
| Missing NFR | Availability, Privacy, Maintainability, Compatibility, Monitoring, Capacity, Localization (GAP-27, 31–39) |
| Unmeasurable NFR | NFR-03 (ทั้งหมด), NFR-06 ('หลายสถาบัน'), NFR-04 ('Backup รายวัน' ไม่มีเกณฑ์ Restore) |
| Contradictory NFR | NFR-02: รูป ≤2MB vs หน้าหลัก ≤2s บน 4G (ความเสี่ยง ไม่ใช่ข้อขัดแย้งโดยตรง — Auditor opinion) |
| Unrealistic Targets | ไม่พบค่าที่ไม่สมจริงชัดเจน; '100% ป้องกัน Data Leakage' (Database!D27, RBAC!D18) เป็นข้อความที่พิสูจน์ไม่ได้ |
| Missing Verification | Pass criteria ของ NFR-01, 03, 04, 06; Test Case สำหรับ NFR-06 |
| Missing Security | Rate limit, Lockout, MFA, CSRF, CORS, Headers, Upload validation, Secrets, Session policy |
| Missing Operational | Monitoring, Alerting, Log retention, Runbook, Restore drill, Maintenance window |

## 8. Findings Register — NFR

| ID | Status | Severity | Priority | Ref | Summary |
|---|---|---|---|---|---|
| NFRA-01 | MISSING | HIGH | P1-Must | NFR ทั้ง 7 ข้อ | โครงสร้าง NFR มี ID, Category, Spec, Verification, Traceability แต่ไม่แยก Metric/Target/Measurement Condition/Acceptance Criteria และไม่ระบุ… |
| NFRA-02 | MISSING | HIGH | P1-Must | NFR coverage | จาก 15 หมวดมาตรฐาน: ครอบคลุมพอใช้ 3 หมวด (Usability, Accessibility, Performance), บางส่วน 7 หมวด, ไม่มีเลย 5 หมวด (Availability, Privacy/PDP… |
| NFRA-04 | AMBIGUOUS | HIGH | P1-Must | NFR-02 | ไม่ระบุ Percentile (p95/p99), จำนวนผู้ใช้พร้อมกัน และนิยาม 'โหลดหน้าหลัก' (LCP? Full load? Cold/Warm cache?), WebSocket Latency ไม่ระบุจุดเร… |
| NFRA-05 | ISSUE | HIGH | P1-Must | NFR-03 | เป็นรายการกลไก ไม่ใช่ข้อกำหนดที่วัดผลได้, ยังเลือก Argon2/bcrypt ไม่ได้, ไม่มี Rate limiting/Lockout, Password policy, CSRF (Refresh Token อ… |
| NFRA-06 | ISSUE | HIGH | P1-Must | NFR-04 | 'Backup รายวัน' ไม่มี RPO/RTO, ระยะเก็บรักษา, Off-site และการทดสอบ Restore, ไม่มีเป้า Availability ช่วงวันแข่ง, ซ้ำกับ FR-06.3/FR-11.1 และเก… |
| NFRA-08 | AMBIGUOUS | HIGH | P1-Must | NFR-06 | 'หลายสถาบันพร้อมกัน' ไม่ระบุจำนวน, '100+ concurrent WebSocket ต่อแมตช์' ไม่ระบุจำนวนแมตช์พร้อมกันหรือยอดรวมทั้งระบบ ซึ่งอาจต่ำเกินไปเทียบกับ… |
| NFRA-03 | AMBIGUOUS | MEDIUM | P2-Should | NFR-01 | '≤3 ขั้นตอน' ไม่นิยามว่าขั้นตอนนับอย่างไร, 'ทดสอบกลางแจ้งจริง' ไม่มีเกณฑ์ผ่าน, ไม่ครอบคลุมหน้าจอ Admin บน Desktop และอ้าง T03 (จัดตารางอัตโน… |
| NFRA-10 | ISSUE | MEDIUM | P2-Should | T01–T10 | Test Case ไม่มี Preconditions/Test data/Steps แยกรายขั้น/Pass-fail criteria ที่วัดได้ บางข้อรวมหลาย FR ข้าม Phase (T05: FR-08.1/08.3 อยู่ Ph… |
| NFRA-07 | ISSUE | LOW | P2-Should | NFR-05 | CONFIRMED ว่าวัดผลได้ (4.5:1, มีข้อความ/ไอคอนคู่สี) แต่ไม่ระบุระดับ WCAG (เช่น 2.1 AA), Keyboard/Screen reader/Alt text และ Traceability ไม่… |
| NFRA-09 | CONFIRMED | LOW | P3-Could | NFR-07 | วัดผลได้ (≤15 นาที, มี Docker Compose/Migration/Seed) แต่ไม่ระบุสภาพเครื่องและเครือข่าย (เวลา Pull image) ที่ใช้วัด |

### 8.1 รายละเอียดพร้อมหลักฐาน

#### NFRA-01 — NFR ทั้ง 7 ข้อ

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 2 · Col A · ID/Entity: รหัส (NFR ID)<br>“รหัส (NFR ID)”<br><br>`NFR` · Row 2 · Col B · ID/Entity: รหัส (NFR ID)<br>“หมวดหมู่คุณภาพ (Category)”<br><br>`NFR` · Row 2 · Col C · ID/Entity: รหัส (NFR ID)<br>“ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement Specification)”<br><br>`NFR` · Row 2 · Col D · ID/Entity: รหัส (NFR ID)<br>“วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method)”<br><br>`NFR` · Row 2 · Col E · ID/Entity: รหัส (NFR ID)<br>“ความเชื่อมโยง (Traceability Ref)” |
| Audit Finding / Explanation | โครงสร้าง NFR มี ID, Category, Spec, Verification, Traceability แต่ไม่แยก Metric/Target/Measurement Condition/Acceptance Criteria และไม่ระบุ Workload, Percentile หรือสภาพแวดล้อมที่ใช้วัดในทุกข้อ |
| Recommendation | ใช้แม่แบบ: Metric \| Target \| Condition (Load/Env) \| Method \| Pass Criteria |

#### NFRA-02 — NFR coverage

| Field | Value |
|---|---|
| Status | **MISSING** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 3 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-01<br>“Usability & PWA”<br><br>`NFR` · Row 4 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-02<br>“Performance & Real-Time”<br><br>`NFR` · Row 5 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-03<br>“Security & Tenant Isolation”<br><br>`NFR` · Row 6 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-04<br>“Offline Reliability & Integrity”<br><br>`NFR` · Row 7 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-05<br>“Accessibility”<br><br>`NFR` · Row 8 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-06<br>“Scalability & Multi-Tenancy”<br><br>`NFR` · Row 9 · Col B — หมวดหมู่คุณภาพ (Category) · ID/Entity: NFR-07<br>“Deployability (A-D04)” |
| Audit Finding / Explanation | จาก 15 หมวดมาตรฐาน: ครอบคลุมพอใช้ 3 หมวด (Usability, Accessibility, Performance), บางส่วน 7 หมวด, ไม่มีเลย 5 หมวด (Availability, Privacy/PDPA, Maintainability, Compatibility, Monitoring & Logging) แม้ระบบเก็บรหัสนักศึกษาและรูปถ่าย |
| Recommendation | เพิ่ม NFR ตาม GAP-27, GAP-31..GAP-39 |

#### NFRA-03 — NFR-01

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 3 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-01<br>“Mobile-first (360px–430px), ปุ่มกด >= 44px, Scorekeeper กรอกผลใน <= 3 ขั้นตอน, ติดตั้งเป็น PWA บนหน้าจอมือถือได้”<br><br>`NFR` · Row 3 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: NFR-01<br>“ทดสอบบนมือถือ iOS/Android กลางแจ้งจริง”<br><br>`NFR` · Row 3 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-01<br>“A-D02, T03, T04” |
| Audit Finding / Explanation | '≤3 ขั้นตอน' ไม่นิยามว่าขั้นตอนนับอย่างไร, 'ทดสอบกลางแจ้งจริง' ไม่มีเกณฑ์ผ่าน, ไม่ครอบคลุมหน้าจอ Admin บน Desktop และอ้าง T03 (จัดตารางอัตโนมัติ) ซึ่งไม่เกี่ยวกับ Usability |
| Recommendation | นิยามการนับ Tap/Step, เกณฑ์ผ่าน (เช่น อัตราสำเร็จของผู้ทดสอบ) และแก้ Traceability |

#### NFRA-04 — NFR-02

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 4 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-02<br>“โหลดหน้าหลักผ่าน 4G <= 2 วินาที, REST API <= 500ms, WebSocket Latency <= 1 วินาที, บีบอัดรูป WebP <= 2MB”<br><br>`NFR` · Row 4 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: NFR-02<br>“Chrome DevTools (4G Throttling) + Load Test” |
| Audit Finding / Explanation | ไม่ระบุ Percentile (p95/p99), จำนวนผู้ใช้พร้อมกัน และนิยาม 'โหลดหน้าหลัก' (LCP? Full load? Cold/Warm cache?), WebSocket Latency ไม่ระบุจุดเริ่ม-สิ้นสุดการวัด และ 'บีบอัดรูป WebP ≤2MB' เป็นข้อจำกัดด้านข้อมูลไม่ใช่ Performance — รูปขนาด 2MB อาจขัดกับเป้า ≤2 วินาทีบน 4G (ข้อคิดเห็นผู้ตรวจ) |
| Recommendation | กำหนด Workload Model และ Percentile (ดูค่า PROPOSED ใน 03_NFR_Audit) และลดขนาดรูปที่แสดงผลแยกจากไฟล์ต้นฉบับ |

#### NFRA-05 — NFR-03

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 5 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-03<br>“HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS”<br><br>`NFR` · Row 5 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: NFR-03<br>“ยิง API ข้าม Tenant / ข้ามกีฬา / ไม่มี Token”<br><br>`NFR` · Row 5 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-03<br>“T06, T09, A-D07” |
| Audit Finding / Explanation | เป็นรายการกลไก ไม่ใช่ข้อกำหนดที่วัดผลได้, ยังเลือก Argon2/bcrypt ไม่ได้, ไม่มี Rate limiting/Lockout, Password policy, CSRF (Refresh Token อยู่ใน Cookie), CORS, Security headers/CSP, การตรวจไฟล์อัปโหลด, MFA สำหรับ Super Admin และอ้าง T09 (Auto-Contrast) ซึ่งไม่เกี่ยวกับความปลอดภัย |
| Recommendation | เขียน Security NFR แยกรายข้อพร้อมเกณฑ์ทดสอบ (อ้างอิง OWASP ASVS) |

#### NFRA-06 — NFR-04

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 6 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-04<br>“Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน”<br><br>`NFR` · Row 6 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: NFR-04<br>“จำลองปิดเน็ตขณะส่งผล + จำลอง DB Error” |
| Audit Finding / Explanation | 'Backup รายวัน' ไม่มี RPO/RTO, ระยะเก็บรักษา, Off-site และการทดสอบ Restore, ไม่มีเป้า Availability ช่วงวันแข่ง, ซ้ำกับ FR-06.3/FR-11.1 และเกณฑ์ 'จำลอง DB Error' ไม่ระบุผลที่คาดหวัง |
| Recommendation | เพิ่ม RPO/RTO, Restore drill และ Availability target |

#### NFRA-07 — NFR-05

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **LOW** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 7 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-05<br>“Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ”<br><br>`NFR` · Row 7 · Col E — ความเชื่อมโยง (Traceability Ref) · ID/Entity: NFR-05<br>“FR-01.3, B-F02”<br><br>`NFR` · Row 22 · Col D — ข้อกำหนดที่เกี่ยวข้อง (Related FR / NFR) · ID/Entity: T09<br>“FR-01.3, NFR-05” |
| Audit Finding / Explanation | CONFIRMED ว่าวัดผลได้ (4.5:1, มีข้อความ/ไอคอนคู่สี) แต่ไม่ระบุระดับ WCAG (เช่น 2.1 AA), Keyboard/Screen reader/Alt text และ Traceability ไม่สอดคล้องสองทาง (T09 อ้าง NFR-05 แต่ E7 ไม่อ้าง T09) |
| Recommendation | ระบุ WCAG 2.1 AA (PROPOSED) และแก้ Traceability |

#### NFRA-08 — NFR-06

| Field | Value |
|---|---|
| Status | **AMBIGUOUS** |
| Severity | **HIGH** |
| Fix Priority | P1-Must |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 8 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-06<br>“รองรับหลายสถาบันพร้อมกันบนฐานข้อมูลเดียว (Scoped by event_id) และรองรับ 100+ concurrent WebSocket connections ต่อแมตช์”<br><br>`NFR` · Row 8 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: NFR-06<br>“Stress Test WebSocket & DB Query Plan”<br><br>`Overview & Architecture` · Row 7 · Col B · ID/Entity: 2) กีฬาสีโรงเรียน/หน่วยงาน:<br>“การแข่งขันกีฬาสี 4–6 สี พร้อมระบบ Digital E-ID ตรวจสอบสิทธิ์นักกีฬา และ Live Scoreboard รองรับผู้ชมจำนวนมาก” |
| Audit Finding / Explanation | 'หลายสถาบันพร้อมกัน' ไม่ระบุจำนวน, '100+ concurrent WebSocket ต่อแมตช์' ไม่ระบุจำนวนแมตช์พร้อมกันหรือยอดรวมทั้งระบบ ซึ่งอาจต่ำเกินไปเทียบกับ 'ผู้ชมจำนวนมาก' (Overview B7) และไม่มี Test Case รองรับ |
| Recommendation | ระบุ Capacity target (จำนวนงาน × แมตช์พร้อมกัน × ผู้ชม) และเพิ่ม Test Case |

#### NFRA-09 — NFR-07

| Field | Value |
|---|---|
| Status | **CONFIRMED** |
| Severity | **LOW** |
| Fix Priority | P3-Could |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 9 · Col C — ข้อกำหนดคุณสมบัติและเกณฑ์มาตรฐาน (Non-Functional Requirement… · ID/Entity: NFR-07<br>“แยก Config ใน .env, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน <= 15 นาที”<br><br>`NFR` · Row 9 · Col D — วิธีการทดสอบและเกณฑ์ประเมิน (Verification Method) · ID/Entity: NFR-07<br>“ทดลองติดตั้งบนเครื่องเปล่าตามคู่มือ” |
| Audit Finding / Explanation | วัดผลได้ (≤15 นาที, มี Docker Compose/Migration/Seed) แต่ไม่ระบุสภาพเครื่องและเครือข่าย (เวลา Pull image) ที่ใช้วัด |
| Recommendation | ระบุ Baseline environment |

#### NFRA-10 — T01–T10

| Field | Value |
|---|---|
| Status | **ISSUE** |
| Severity | **MEDIUM** |
| Fix Priority | P2-Should |
| Evidence (Sheet · Row · Column · ID · Original Value) | `NFR` · Row 14 · Col B — สถานการณ์และขั้นตอนการทดสอบ (Test Scenario & Steps) · ID/Entity: T01<br>“เปลี่ยนธีมสี โลโก้ และคำเรียกทีม พร้อมสลับดู 2 สถาบัน (/e/npru vs /e/pcnk)”<br><br>`NFR` · Row 18 · Col B — สถานการณ์และขั้นตอนการทดสอบ (Test Scenario & Steps) · ID/Entity: T05<br>“ยืนยันผล Knockout และบันทึกอันดับ 3 ร่วม”<br><br>`NFR` · Row 18 · Col C — ผลลัพธ์ที่คาดหวัง (Expected Outcome) · ID/Entity: T05<br>“เลื่อนผู้ชนะอัตโนมัติและคำนวณตารางเหรียญ + E-Certificate ถูกต้อง” |
| Audit Finding / Explanation | Test Case ไม่มี Preconditions/Test data/Steps แยกรายขั้น/Pass-fail criteria ที่วัดได้ บางข้อรวมหลาย FR ข้าม Phase (T05: FR-08.1/08.3 อยู่ Phase 1 + FR-08.4 อยู่ Phase 3) และ NFR-06 ไม่มี Test Case |
| Recommendation | ขยาย Test Case ให้มีโครงสร้างมาตรฐานและแยกตาม Phase |
