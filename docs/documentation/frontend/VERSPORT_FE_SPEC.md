# VERSPORT — Frontend Technical Specification

> **Every Sport. Every Scale.**  
> Mobile-first · Multi-tenant · Requirement-driven · Next.js App Router

## 0. Document control

| รายการ | ค่า |
|---|---|
| Document ID | FE-VERSPORT-001 (เสนอ) |
| Version | v0.2.0-RC — Integration audit / conditional technical acceptance |
| วันที่ | 2026-12-07 |
| Owner | UX/UI Designer & Frontend Developer |
| Reviewers | Backend / Solution Architect / Security / Product Owner / QA ตามบทบาททีม |
| Repository path | `documentation/frontend/VERSPORT_FE_SPEC.md` |
| Scope | Phase 1 ตาม FR รายข้อ (23 ข้อ); Phase 2–3 เฉพาะ extension boundaries |
| Status | Technical design: conditionally accepted by document reviewer; FE/BE team sign-off PENDING; CR-001, API contract, implementation และ production ยังไม่อนุมัติ |

**แหล่งอ้างอิงที่เปิดอ่านจริง**

- [S1] [Versport SRS v1.1.0-RC](../../SRS_BASELINE_v1.1.0/Versport_SRS_Final_v1.1.0_TH.md) — §2 stack; §3 FR; §4 NFR; §5 API/errors; §7 rules; §8 RBAC; §9 AC/T; Appendix ง DEC. v1.0.0 approved; CR-001 pending sign-off ตาม SRS.
- [S2] `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` — FR, NFR, RBAC ต้นฉบับ; ตรวจส่วนที่สัมพันธ์กับ frontend ไม่ใช่ full cell audit. FR เดิม 32 ข้อ; SRS เพิ่มเป็น 43 ข้อ.
- [S3] [UX Spec](../design/VERSPORT_UX_SPEC.md) v0.2.0-DRAFT (ไฟล์ต้นทางที่อ่านชื่อ `VERSPORT_UX_SPEC_v0.2.0.md`) — §4 routing/navigation, §5 screen inventory, §6 flow, §7 states, §10 traceability, §11 gates, §12 open decisions.
- [S4] [Design System](../design/VERSPORT_DESIGN_SYSTEM.md) v0.2.0 — §3–7 token/component contracts, §13 synchronization acceptance; conditional approval เฉพาะ Design Foundation/Home reference. [Figma](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform).
- [S5] OpenAPI 3.1 จาก NestJS + shared Zod schemas — ยังไม่พบ Backend Spec, OpenAPI, shared package หรือ repository source ในไฟล์ที่เข้าถึงได้จากการค้น Project/Library; ใช้ Backend constraints ใน SRS เท่านั้น ไม่มีการประชุม/ลงนามแทน Backend. ต้องรับ artifact จริงก่อน G2 ของ integration slice.

**ป้ายกำกับ:** [SRS] ข้อกำหนดต้นทาง; [UX]/[DS] ข้อตกลงการออกแบบ; [FE] ข้อเสนอ implementation สำหรับ review; [OPEN] รอ contract/decision; [TEST] การตรวจที่ทำจริงกับเอกสารเท่านั้น. ไม่ยกระดับข้อเสนอเป็น requirement โดยอัตโนมัติ.

### 0.1 Document ownership — ไม่เขียนเอกสารซ้ำ

| สิ่งที่ต้องการทราบ | Source of truth |
|---|---|
| Requirement, Phase, Business Rules, RBAC, AC/T | SRS + Core Spec; หากขัดกันใช้ change control |
| Screen content, UX states, copy, User Flow | UX Spec; อ้าง UX-ID เดิม |
| Palette, Typography, Component, Figma, Contrast algorithm | Design System; อ้าง DS-ID ไม่คัดลอก palette ทั้งชุด |
| DTO, endpoints, headers, pagination, error details | OpenAPI + packages/shared; ไม่สร้าง API Spec คู่ขนาน |
| Frontend code architecture, ownership, cache, integration | เอกสารนี้ |
| Test procedures/results, defect | `VERSPORT_FE_QA.md` (planned), CI artifacts, GitHub Issues |
| Progress, assignee, milestones | GitHub Issues/Project; ไม่ใช้เอกสารนี้เป็น task board |

## 1. Scope & engineering decisions

- P1: core event setup, theme, news, sports/divisions, teams/entries, venues, manual schedule, public pages, online scoring (conditional UX OPEN-01 / FE-OPEN-05), verification/lock/cascade, manual bracket, placements/medals, share/about, auth/accounts/membership/assignment/lifecycle.
- P2: athlete registration/approval, E-ID, check-in, offline score queue, live scoreboard/OBS, ticker/gallery manager, individual sports, fan mode. P3: auto-scheduler/standings, certificates, social cards, notifications, audit viewer, dispute, export, analytics. ใช้ phase ตามรายละเอียดราย FR; ไม่เปิด UI ที่ยังไม่อนุมัติ; NFR/dependencies ที่คร่อม phase ต้อง review.
- หน้าจอ 32 กลุ่มตาม UX §5; ไม่ได้หมายความว่ามี route หรือ Figma frame เท่ากับ 32. หน้า Home 10 แบบเป็น visual reference; build เพียง base component/route เดียวที่เปลี่ยน tokens.
- [FE] Vertical slice: shared contract → UI shell + feature → API integration → tests → review. ทำ mock เฉพาะ dev/test, ใช้ schema จริงเมื่อพร้อม; ไม่มี mock fallback ใน production.
- [FE] ห้าม direct DB/Prisma จาก web, duplicate business rules เป็น authoritative client logic, bypass RBAC/RLS, คำนวณ official result/medals/cascade ใน browser. Next.js เป็น presentation/integration layer ไม่ใช่ backend ธุรกิจตัวที่สอง.

## 2. Technology baseline & dependency governance

| Area | ตาม SRS §2.2 | FE usage / phase |
|---|---|---|
| Workspace | pnpm + Turborepo | P1 monorepo; lockfile เดียว |
| Framework | Next.js 14+ App Router, React 18+, TypeScript | P1; strict TypeScript; exact compatible patched versions รอ FE/BE review |
| UI | Tailwind CSS + shadcn/ui | P1; semantic CSS variables; DS component wrappers |
| Server state | TanStack Query | P1 query/mutation; P2 polling fallback |
| Client state | Zustand | P1 เฉพาะ UI workflow/draft ที่จำเป็น; P2 fan/offline status |
| Forms | React Hook Form + Zod | P1; shared DTO and field validation |
| Shared | TypeScript + Zod + dayjs | P1 DTO, errors, JSONB schemas, date utilities |
| QR | qrcode | P1 share/venue QR จาก URL/token ที่ server อนุญาต |
| Camera | html5-qrcode | P2 check-in; request permission only on action |
| PWA / queue | Serwist + Dexie.js | PWA installability gate รอยืนยัน OPEN-11; durable offline scoring P2 |
| Real-time | socket.io-client | P2; ไม่เปิด live push ใน P1 |
| Social PNG | html-to-image หรือ html2canvas | P3; ยังไม่เลือก library |
| Test | Jest, Playwright, @axe-core/playwright | P1; integration with BE Supertest/k6 |
| CI/deploy | GitHub Actions, Docker Compose, Caddy หรือ Nginx | shared team; no new proxy service |

[FE] ไม่ล็อกเลข package version จากการคาดเดา: ตรวจ supported/security-patched release, Node compatibility, Next/React/Tailwind/shadcn/Serwist peer deps และ browser baseline ก่อนเลือก; record exact versions in package.json + pnpm-lock.yaml + decision log. Node.js 20 LTS เป็นข้อกำหนด SRS §2.2.3 ฝั่ง BE; runtime lifecycle/support ต้องทบทวนร่วมกันก่อน deploy โดยใช้ CR หากเปลี่ยน baseline. ห้ามใช้คำว่า latest เป็น dependency policy. ยังไม่ได้ตรวจ registry/package audit หรือ install ในรอบนี้.

## 3. Frontend architecture & repository

### 3.1 Layering [FE]

```mermaid
flowchart TD
    U[Browser / Public and Management] --> R[Next.js App Router layouts and pages]
    R --> F[Feature UI and hooks]
    F --> C[Shared UI and domain components]
    F --> Q[TanStack Query / forms / scoped UI state]
    Q --> A[Typed API transport and error adapter]
    R --> A
    A --> N[NestJS API: authority for auth, RBAC, tenant and business rules]
    S[packages/shared: Zod, DTO, enums, date and errors] --> A
    S --> F
    S --> N
    D[Design System tokens] --> C
```

Dependency direction: `app → features → components/lib/shared`; `components/ui` ไม่ import feature; feature อื่นเข้าผ่าน public exports หรือ shared domain UI; ห้าม cyclic import และ import BE internals. `packages/shared` ไม่มี Node-only secrets/ORM types/DB access ใน browser bundle. DTO ≠ Prisma model. Use `server-only` boundary สำหรับ server transport/session/env; no secret in client imports. `use client` ที่ interactive leaf, form, Query provider; ไม่ใส่ทั่ว layout โดยอัตโนมัติ.

### 3.2 Folder layout (proposed; create only when needed)

```text
versport-platform/
├── apps/
│   └── web/
│       ├── public/                 # static brand assets only
│       ├── src/
│       │   ├── app/
│       │   │   ├── (platform)/page.tsx
│       │   │   ├── (auth)/login/page.tsx
│       │   │   ├── (auth)/...       # activate, reset
│       │   │   ├── (account)/...    # account, workspace
│       │   │   ├── e/[slug]/
│       │   │   │   ├── layout.tsx   # safe scope shell; no privileged payload
│       │   │   │   ├── (public)/    # public layout + page, schedule, etc.
│       │   │   │   ├── manage/      # Event Admin layout + pages
│       │   │   │   ├── scorekeeper/ # task-focused layout
│       │   │   │   └── team-manager/
│       │   │   ├── super-admin/
│       │   │   ├── layout.tsx
│       │   │   ├── error.tsx
│       │   │   └── not-found.tsx
│       │   ├── components/
│       │   │   ├── ui/              # shadcn-based primitives
│       │   │   ├── layouts/         # shells, navigation, context switcher
│       │   │   └── domain/          # MatchCard, StatusChip, TeamIdentity, etc.
│       │   ├── features/            # auth, events, theme, news, sports, teams,
│       │   │                        # venues, schedule, scoring, bracket,
│       │   │                        # results, placements, memberships
│       │   ├── lib/                 # api/, auth/, tenant/, dates/, security/
│       │   ├── providers/           # scoped Query, Session, Theme providers
│       │   ├── stores/              # scoped non-server UI state only
│       │   ├── styles/              # globals, tokens, theme adapter
│       │   └── config/              # validated runtime/public config
│       └── tests/                   # unit, fixtures, e2e
├── packages/shared/                # team-owned schemas/types/errors/dates
├── apps/api/                       # NestJS; BE owner
├── apps/worker/                    # NestJS worker; BE owner
└── documentation/frontend/VERSPORT_FE_SPEC.md
```

Route groups ไม่เปลี่ยน URL; `manage`, `scorekeeper`, `team-manager` ต้องเป็น path segments จริง ไม่ใช่ `(manage)` ที่ทำให้ path ชนกัน. shared app layout ไม่ fetch private session เพื่อแสดง public route โดยไม่จำเป็น. public/authenticated cache separation. App Router special files `loading.tsx`, `error.tsx`, `not-found.tsx` per boundary when needed; use error boundary only for unexpected errors; API validation inline.

### 3.3 Rendering strategy [FE]

| Route family | Rendering / cache policy |
|---|---|
| Platform directory | Server-render public allowlisted listing when API confirmed; no-store initially |
| Public event home/news/sports/teams/venues | Server-render public data and validated published theme; client interactive filters/QR; no-store until visibility/cache invalidation contract approved |
| Schedule/results/bracket/medals | Server initial snapshot where useful, TanStack Query client refresh; cache freshness by event; P1 manual refresh + approved bounded REST refetch; no pretend live push |
| Auth/account/workspace | Dynamic private, no-store, no PII in HTML caches, callback return path checked |
| Event Admin/Scorekeeper/Team Manager/Super Admin | Non-sensitive shell until auth contract approved; authorized Server Component layout only if approved server session bridge exists; otherwise client auth gate before private fetch; no-store for private API/RSC; recheck scope on each API request |
| Theme preview | Client draft scoped root, never persisted to published cache until save succeeds |
| OBS/verify | P2/P3 only, per approved token route and access contract |

Use request-scoped server QueryClient if prefetch/hydrate; never module-global SSR cache shared across users. Dehydrate only authorized data for current scope; no access/refresh token in hydration. Default use explicit cache directives; future public revalidation must tag per event and content, purge on visibility/lifecycle change, and prove no stale private data leaks. No service-worker caching of private/API auth response. Backend/proxy must supply and preserve `Cache-Control: private, no-store` for protected/auth responses and prevent shared CDN caches; Next fetch no-store alone does not configure proxies or browser history. Revalidate on BFCache restore (`pageshow` persisted) and after visibility/session epoch changes before revealing private content; no security claim from frontend cache clearing alone.

## 4. Routing & screen implementation registry

Routes copied from UX §4.3/§5 as proposal (not API endpoints). `E=/e/:slug`, `A=E/manage`, `K=E/scorekeeper`, `TM=E/team-manager`, `SA=/super-admin`; expand `:param` to `[param]` in Next.js. Route names validated with BE before freeze. Unqualified `OPEN-xx` references in this document denote UX §12 only; `FE-OPEN-xx` denotes §16. For closure use FE-OPEN as primary integration gate, with UX references retained for traceability. Auth guard per route + resource authorization on API. See UX §5 for data, interactions, AC/T; do not duplicate screen spec here.

| Screen / UI route (UX) | Feature owner | Render / access | Implementation note |
|---|---|---|---|
| UX-PUB-01 `/` | `events` | Public SSR + interactive client | Public allowlist + event scope; directory API FE-OPEN-04 (UX OPEN-13) |
| UX-PUB-02 `E` | `events/theme` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-03 `E/news` + `/:newsSlug` | `news` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-04 `E/schedule` | `schedule` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-05 `E/matches/:matchId` | `schedule` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-06 `E/sports` + `/:sportSlug` | `sports` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-07 `E/teams` + `/:teamId` | `teams` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-08 `E/venues` + `/:venueId` | `venues` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-09 `E/results` | `results` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-10 `E/bracket/:divisionId` | `bracket` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-11 `E/medals` | `placements` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-PUB-12 `E/about` | `events/about` | Public SSR + interactive client | Public allowlist + event scope; published/current data |
| UX-AUT-01 `/login` | `auth` | Auth form / private account | Session, return path, policy; FE-OPEN-02 (UX OPEN-05/15) |
| UX-AUT-02 `/activate`, `/forgot-password`, `/reset-password` | `auth` | Auth form / private account | Session, return path, policy; FE-OPEN-02 (UX OPEN-05/15) |
| UX-AUT-03 `/account`, `/workspace` | `auth/events` | Auth form / private account | Session, return path, policy; FE-OPEN-02 (UX OPEN-05/15) |
| UX-SK-01 `K` | `scoring` | R2 assigned sport | Online only P1*; FE-OPEN-05/06 (UX OPEN-01/12); version + idempotency for write |
| UX-SK-02 `K/matches/:matchId` | `scoring` | R2 assigned sport | Online only P1*; FE-OPEN-05/06 (UX OPEN-01/12); version + idempotency for write |
| UX-TM-01 `TM` | `teams/theme` | R3 own team / read-only preview | Workspace scope FE-OPEN-04 (UX OPEN-13); no P2/P3 actions |
| UX-EA-01 `A` | `events` | R4 authorized event | Overview from approved data |
| UX-EA-02 `A/theme` | `theme` | R4 authorized event | Draft preview isolated; shared theme schema |
| UX-EA-03 `A/news` + `/new`/`/:id/edit` | `news` | R4 authorized event | Sanitize; soft delete |
| UX-EA-04 `A/sports` + form | `sports` | R4 authorized event | Soft delete; PDF |
| UX-EA-05 `A/sports/:id/divisions` + form | `sports` | R4 authorized event | Format schema; FE-OPEN-08 (UX OPEN-07) |
| UX-EA-06 `A/teams` + form/entries | `teams` | R4 authorized event | One entry/team P1 |
| UX-EA-07 `A/venues` + form | `venues` | R4 authorized event | Map/QR contract |
| UX-EA-08 `A/schedule` + match form | `schedule` | R4 authorized event | Collision/version contract |
| UX-EA-09 `A/bracket/:divisionId` | `bracket` | R4 authorized event | Manual seeds/Bye; server validation |
| UX-EA-10 `A/results` + `/:matchId` | `results` | R4 authorized event | Verify/lock/cascade; FE-OPEN-07 (UX OPEN-06) |
| UX-EA-11 `A/placements` | `placements` | R4 authorized event | Server placement/medal aggregate |
| UX-EA-12 `A/members` + assign dialog | `memberships` | R4 authorized event | Membership only; sport assignment |
| UX-SA-01 `SA/events` + `/new`/`/:id` | `events` | R5 platform | Lifecycle/clone |
| UX-SA-02 `SA/accounts` | `memberships` | R5 platform | Global accounts; no tenant score override |

### 4.1 Navigation and deep link

- Public: 4 links Home/Schedule/Results/More; native links, `aria-current`, use path for active state. More exposes existing public modules, not new feature. Liquid Glass according DS §6; solid fallback. Admin sidebar/drawer; Scorekeeper direct match list. Team Manager view restricted. Do not duplicate every portal per theme.
- Query params [FE] schedule example `?date=2027-01-10&sport=<id>&team=<id>&venue=<id>&status=scheduled`; validate via shared contract, canonicalize sorted params; invalid filters show safe default or message. Date ISO for exchange; UI display BE. Query string names are proposal, not actual API fields. Back/forward restores safe filters for same event; debounce free text, not every keystroke network flood. Never place tokens, PII or score drafts in search params.
- Public deep links from QR work without login if allowed; for private deep link preserve internal allowlisted return path after successful login and authorization; reject absolute/protocol-relative URLs, encoded tricks and cross-event unauthorized targets. Activation/reset/token routes: avoid external referrer and analytics; scrub token URL when flow permits; no logs/cache.
- Context switch: resolve destination on server; confirm unsaved changes; cancel previous queries/mutations UI, clear draft and protected data, mount new scope keyed by event + auth generation. In-flight writes already accepted by server may finish on original event; never replay to new event. Reconcile original request when returning. On 403 stop actions and clear denied resources, preserve only safe local fields if authorized.

## 5. Multi-tenant data isolation & authorization

[SRS] RULE-01, DEC-DB-001, DEC-SEC-006, PERM-*; browser route slug and UI state are untrusted. The backend resolves event ID, checks lifecycle, active account, membership, sport/team/object scope and RLS on each request. No `event_id` from request body; do not use client-supplied roles to authorize. Event id returned by server can be used for cache identity only.

### 5.1 Scope contract [FE]

- Resolve slug and public visibility for public; management obtains verified session + event membership/capabilities via BE contract. User may belong to many events; derive role per membership; global Super Admin is not a wildcard scorekeeper. Distinguish anonymous/public and authenticated private payloads; even same slug can have different access.
- On navigation or permission change: invalidate scope; query keys include event ID and audience/actor/membership/auth generation; clear stale protected caches/stores. On logout/revocation clear browser private state, QueryClient, SSR/router cache as needed (refresh or redirect to safe route), and private persisted stores; multiple tabs signal invalidation without sending credentials. Never show stale data from previous actor.
- Lifecycle from server: draft no public; active public only when permitted; archived read-only for event roles (public if allowed); suspended/pending access matrix OPEN-08. No actions not declared by API. Public 403/404 use generic copy. No fallback to previous theme or private event metadata.
- Permission-aware UI: forbidden action hidden; authorized but temporarily blocked action disabled with reason (locked, read-only, invalid transition). Server authorization still required; backend may reject despite visible button. `allowedActions` or equivalent capability response is proposed contract, not a new permission ID.

| Role | Frontend enforcement UX | Authoritative permission references |
|---|---|---|
| R1 Public/Fan | anonymous read; no login forced | PERM-PUB-01 |
| R2 Scorekeeper | assigned sports, match scope, unlocked write only | PERM-MAT-01, PERM-MAT-02; RULE-03 |
| R3 Team Manager | own event/team; theme preview read-only P1 | PERM-EVT-02; athlete/dispute/cert later per SRS |
| R4 Event Admin | event-scoped management; membership not global user credentials | PERM-EVT-02, PERM-CMS-01, PERM-TEAM-01, PERM-SCH-01, PERM-MAT-01, PERM-MAT-02, PERM-MAT-03, PERM-PLC-01, PERM-ACC-02 |
| R5 Super Admin | platform lifecycle/accounts; Break-Glass only under authorized policy | PERM-EVT-01, PERM-ACC-03; DEC-SEC-002; OPEN-16 |

For account actions R2–R5 use PERM-ACC-01 (self); `PERM-PUB-01` applies to every role. Full mapping in SRS §8.2. Break-Glass must require server-confirmed authorization, explicit reason, impact and audit/notification policy; no default admin mutation button. Test direct URL, tampered slug/ID, revoked membership, assigned sport changes, stale SSR/CSR cache and multi-tab logout (T06).

## 6. Authentication & session design

[SRS] FR-12.1, FR-13.1–13.3, NFR-03, SRS-IF-API-02, DEC-SEC-001/003/004. Access 15 min per NFR-03/DEC-SEC-003; FR-12.1 text/AC says 15–30 min; working target 15, confirm. Refresh rotation 7 days, HttpOnly; Secure; SameSite=Lax, CSRF protection. Server revokes immediately; client timers are not security controls. 403 from suspended user or membership must invalidate affected protected context; locked-resource 403 may preserve the authorized session only when the server exposes a safe, distinguishable error code. Do not treat every 403 as global logout. Password min 10, lockout 15 min after 5 attempts/15 min; server owns limits. MFA policy conflict OPEN-15 (conditional UI only until agreement).

### 6.1 Transport/session proposal — FE/BE must approve [OPEN]

- Same-origin reverse proxy serves web and `/api/v1/*` to NestJS (no CORS credentials across arbitrary domains). Use HTTPS. NestJS issues refresh cookie and validates CSRF per agreed policy. Prefer access token in memory only (if API issues bearer in JSON), never localStorage, sessionStorage, IndexedDB, query cache, URL or logs. Token delivery and SSR protected-session bridge must be agreed before G2; default mock/contract-only implementation has no privileged SSR or production login flow. Proposed transport alternatives: either backend cookie-based access with CSRF on unsafe requests, or server-only Next.js session adapter/BFF forwarding scoped auth through approved cookie flow; do not use both ad hoc. No extra identity provider or session DB introduced by this spec. No copying HttpOnly refresh into JS. For SSR-only auth forwarding, pass only necessary cookies/headers to fixed trusted API origin, not user-supplied target, preserve Set-Cookie correctly; Next page/route check is UX guard, not authorization. If memory-only bearer cannot be restored server-side, use a non-sensitive shell and authenticate client before protected data; do not claim server authorization until bridge contract settled.
- Auth client state: `unknown → authenticated/anonymous → refreshing → authenticated or expired/revoked`; forbidden membership separate from expired global session. No flash of protected content. Public API remains anonymous even when logged in unless separate approved endpoint used.
- Single-flight refresh per browser context: concurrent 401 share one refresh promise; retry each eligible request at most once; no recursion for login/refresh/logout; refresh failure clears session, redirects with safe return path. For mutation uncertain outcome, preserve original idempotency key/version or reconcile before retry. Do not auto retry non-idempotent mutation. 403 does not trigger refresh. Multi-tab rotation coordination needs BE contract (e.g. browser lock where supported + safe recheck); FE cannot guarantee serialization across tabs/devices or undo server reuse detection. A tab waking after expiry must revalidate before private content. If refresh outcome is unknown, do not blindly replay a rotated cookie or weaken family revocation; follow agreed re-auth/recovery policy. No token in BroadcastChannel.
- Logout/revoke: call server, clear private state, stop network tasks, reset theme preview; if server cannot confirm revocation report failure and block local private access, retry according security policy. Logout all/password change invalidates sessions according SRS. Account activation and reset are one-time tokens ≤24h; generic request responses, no account enumeration. No self-signup feature.
- CSRF: use agreed server-issued proof and origin validation for refresh and cookie-authenticated state-changing operations; SameSite is defense-in-depth not sole CSRF control. Backend handles rate limit, password hash, MFA, revocation; client never stores password, TOTP secret, or raw credentials outside form submission. Mask field; accessible toggle; no telemetry.

## 7. API integration & shared contract

### 7.1 Namespace and adapter

| Interface | SRS §5.1 | FE action |
|---|---|---|
| Public event | `/api/v1/public/e/:slug/*` (SRS-IF-API-01) vs `/api/v1/e/:slug/public/*` (§5.1.1) | **FE-OPEN-01**: choose with BE/OpenAPI; central path builder; never probe both in production |
| Authenticated event | `/api/v1/e/:slug/*` | resolve path, attach session proof; no body event_id |
| Platform admin | `/api/v1/admin/*` | separate cache and permission scope |
| Auth | `/api/v1/auth/*` | login/refresh/logout/reset contract; no retry loop |
| Score writes | `/api/v1/e/:slug/matches/:id/score`, `/submit`, `/verify`, `/unlock` per SRS-IF-API-03 | confirm methods/full paths/header/body via OpenAPI |
| Infra health | `/health` (SRS-IF-API-05) vs `/healthz`, `/readyz` (AC-NFR-08/AC-IF-03) | FE-OPEN-10 + Infra: choose explicit liveness/readiness contract, including dependency failure 503; no browser dependence on internal metrics |
| Public token endpoints | `/obs/overlay/:token`, `/verify/:verify_code` | P2/P3; explicit privacy/headers; no secret logs |

[FE] Prefer native `fetch` wrapper (not adding Axios dependency without need) for server/client adapter with explicit `cache`/abort signal and response validation. `fetch` not assumed to throw on HTTP failure; check `response.ok`, parse validated response/error, map 204/no body, unexpected MIME, offline/timeout/abort. Do not catch and return empty success. Upload/download separate typed transport; credentials and CSRF only on relevant trusted origin; do not attach credentials to third-party media URLs. Browser API uses relative origin; internal server URL from server-only env. Validate config at startup; avoid arbitrary external URL fetch/SSRF. Abort on scope change/read cancellation; aborting client does not roll back server mutation.

### 7.2 Contract readiness checklist (shared with Backend; one source OpenAPI)

| Contract area | What must be defined before integration |
|---|---|
| Auth/context | login/refresh/logout/reset/activation, CSRF headers, cookies, capability & lifecycle DTO, membership/sport scope, MFA policy, return codes |
| Events/theme | public directory/resolve, create/clone/lifecycle, theme_config schema_version, theme fields/preview/save & asset URLs |
| News/sports/divisions/teams/venues | public vs private DTO, list cursor/page + sort, create/edit/soft delete, entry constraints, PDF/media upload, map/QR |
| Schedule | filters/date range/timezone, conflict details & hard/soft policy, version if provided, allowed actions, list pagination |
| Scoring/results | score_type + score_detail discriminated schema, score_display, match/result status, lock, version, client_request_id, If-Match convention, dedupe/timeout/reconciliation |
| Bracket/placement | next slots/Bye/third place, manual editor payload, impact preview revision, verify/unlock command, official medals aggregate |
| Membership/accounts | own vs global actions, invite/activation, assignment/removal, revocation, allowed role values |
| All | schema_version for applicable JSONB schemas (not arbitrary mandatory field for every DTO), nullability, enums, error `code/message/details/request_id`, request IDs, rate limits, upload MIME/size, sample fixtures, contract version |

Use shared Zod for DTO/forms/JSONB; parse at boundary (server and FE). Unknown enum/schema version fails closed for actions; show compatible read fallback if safe, record request_id, no forced coercion. Do not invent DTO properties or use DB fields in public response unless whitelisted. Do not hand-write duplicate validation schema for same DTO; form-specific presentation transforms compose shared schema. Generated client from OpenAPI optional after team review; no generator assumed. Contract change requires both sides + tests; CI verify shared schema compatibility and OpenAPI diff when contract becomes available.

### 7.3 Error/recovery mapping

| HTTP/condition | UI handling | Retry behavior / refs |
|---|---|---|
| 422 | inline field errors + focus first invalid field; retain safe input | fix before submit; SRS-ERR-01 |
| 409 duplicate/schedule collision | display permitted conflict detail, offer edit; override only server-authorized soft warning with reason | no blind retry; ERR-02/08 |
| 409 idempotency key reused with different payload | do not treat as successful replay; preserve safe draft; require explicit review and a new logical command only if allowed | code/status agreed with BE; RULE-04, ERR-06 |
| 409 invalid transition/FK restrict | show safe current state/reason; refetch affected resource, disable invalid action | ERR-08 |
| 409 stale version | show server state latest vs draft, no overwrite, explicit reload/reapply if allowed | new logical command only after review; ERR-05 |
| 401 | one refresh attempt if eligible; otherwise re-login | max once; ERR-03/11 |
| 403/404 | generic denied/not found, remove protected stale data; locked state with authorized detail | no retry; ERR-03/04, FR-06.2 |
| 429/423 | rate limit/lockout UX, honor server Retry-After where available | no automated repeated login |
| 5xx | error boundary or form message, request_id, no stack trace; server rollback for defined transactional failure ERR-07 only; generic 5xx is not proof of rollback | read bounded retry; uncertain mutation reconcile; ERR-07 |
| network/timeout | distinguish unsent from unknown outcome; show offline/stale; keep P1 draft in memory only | do not claim saved; P2 queue only per policy |
| upload/worker failure | keep draft, show retryable state, no fake URL/notification delivery | use idempotent recovery per ERR-09/10 |
| WS failure (P2) | reconnecting/stale + last updated; REST fallback | full snapshot resync; ERR-12 |

Error mapper should use `code` and allowlisted field details, not raw server `message` as HTML. Separate expected API errors from React error boundaries; redacted logs only. Unknown errors use generic copy + request_id. Map UX §7.4 and use shared errors, not duplicate full SRS error catalog.

## 8. State, caching & mutation strategy

| Data | Owner | Persistence |
|---|---|---|
| API lists, match results, permissions, event theme | TanStack Query / authorized SSR snapshot | memory per scope, not global persisted cache |
| UI filters | URL for shareable public filters; local state otherwise | URL without PII |
| Dialog, tab, draft UI | React local; Zustand if cross-component necessary | scope-keyed memory |
| Form | React Hook Form + Zod | memory; clear after successful submit/context change |
| Session tokens | auth transport, not query/store persisted state | per approved §6 |
| Theme preference | validated event-scoped non-sensitive preference | cookie/localStorage per SSR policy; no private theme draft |
| Favorite team | P2 | event-scoped localStorage if authorized scope; no login |
| Offline score queue | P2 Dexie/IndexedDB | dedicated policy §12, never general cache persistence |

### 8.1 Query key factory [FE example, not deployed]

```ts
type ReadScope =
  | { audience: 'public'; eventId: string }
  | { audience: 'private'; eventId: string; actorId: string; membershipId: string; authEpoch: number };
const eventKey = (scope: ReadScope) => scope.audience === 'public'
  ? ['event', scope.eventId, 'public'] as const
  : ['event', scope.eventId, 'private', scope.actorId, scope.membershipId, scope.authEpoch] as const;
const scheduleKey = (scope: ReadScope, filters: Record<string, unknown>) =>
  [...eventKey(scope), 'schedule', filters] as const;
```

Platform admin keys independent (`platform`, actor, auth epoch, resource); membership/role/assignment change must advance a scope generation or invalidate equivalent protected data. For event admin and scorekeeper, capability response is server authority, never derived only from route. Do not include raw token in key. Slug resolution key separate from resolved event key. Normalize filters before key creation; `enabled` only after authorized context resolved. Avoid previous-data placeholder across scope boundary; within same scope may retain data on pagination with clear loading indicator. Request-scoped server QueryClient, client QueryClient reset on auth/context changes; private data removed on loss of access. Query key is cache identity not permission proof.

### 8.2 Freshness / mutation

[FE] Initial tunable defaults for review: reads retry at most 1–2 times for transient transport/5xx, do not auto-retry 429 or other 4xx auth/validation/conflict; honor Retry-After for next explicit eligible read. Reference data staleTime 60s; schedule/results 15s with explicit refresh/on focus; permissions revalidate on entry/context change/action rejection; no time-based auth guarantee. Polling P1 interval only when BE/QA agrees capacity budget; hidden tabs pause; no push/real-time claim. Tune by k6 and actual network; not NFR metrics.

- After mutation success, invalidate exact event-specific resources and dependent aggregates (e.g., schedule + match detail + bracket/medals when response indicates change). Use server response/version for cache update; no cross-event invalidation except platform listing/lifecycle legitimately affected. On uncertain outcome refetch authoritative state. Avoid optimistic official results, schedule conflict overrides, destructive actions, verification/cascade; local draft may be optimistic but not public authoritative state. Disable duplicate submit while pending and use backend idempotency.
- In-flight response captured with scope generation; if changed, do not patch current view. Invalidate server result in original scope only if still authorized. Do not let automatic refresh apply old token after logout (auth generation check). Avoid manual duplicate server state in Zustand.

## 9. Theme engine & Design System implementation

[SRS] FR-01.2/01.3, NFR-05; [DS] §3–7, §13. Figma confirmed 137 variables (77 primitive, 43 semantic, 17 dimensions), 10 modes, 28 main components; 90/90 selected contrast pairs pass, min 4.6909:1; conditional acceptance only. No runtime proof. Five presets are reference, custom raw color supported.

- Build pure resolver using validated `events.theme_config` + `schema_version` from shared schema. Preserve raw brand, derive `--primary-foreground` black/white and separate readable accent/hero ink; use DS §4 algorithm and test unrounded ratio. For transparent/glass composite actual background; unknown image/gradient use opaque fallback or validated scrim; never claim all pairs pass from raw brand test. Team colors auto-contrast as appropriate. Invalid config fallback + visible admin validation; do not silently save invalid data.
- One canonical token mapping in `styles/`/theme resolver; Figma `color/brand` → `--primary`, `color/onBrand` → `--primary-foreground`, `color/accent` → `--accent-foreground`/`--versport-link`, `color/accentSurface` → `--accent`, `color/heroAccent` → `--versport-hero-accent`. DS §3.3 controls complete mapping. Do not hardcode hex in feature components except design tokens/assets. Full color values vs channel-based Tailwind adapter decided once based on pinned version; never wrap rgb/hsl twice.
- Server renders validated published theme on event root (avoid initial flash); preview root independent. Resolve light/dark preference using agreed DS §4.2 precedence, not override event policy. Use same resolved config/mode for initial hydration; if OS preference resolved client-side use stable initial mode then deliberate update. Platform/auth root uses product theme independent of last event. Dynamic favicon/title/banner from safe published event metadata. Portals (Dialog/Popover) must inherit correct theme through scoped container. Unmount preview on exit; saving updates public theme only after server success + scoped invalidation. No arbitrary CSS injection, font URLs or HTML from theme fields; allowlisted font identifiers/validated colors/asset sources.
- Liquid Glass public only, `--versport-nav-glass`, active opaque pill, solid fallback, max blur 24, min height 73, fluid 328/358/398px reference, safe-area bottom padding + measured nav height content reserve. Use `@supports` and WebKit fallback, reduced motion/forced colors, visible focus and non-color active marker. Don't obscure last list item/keyboard/CTA; admin/scorekeeper solid. DS §6 owns visual rules. Measure actual rendered hit targets ≥44, default primary 48, score controls recommended 64.
- Figma-to-code: use DS-C01 (Button), DS-C14 (navigation), DS-C18 (MatchCard), DS-C20 (ScoreInput) and rest DS registry; use primitive shadcn wrappers for controls, domain components in `components/domain`. Build only slice-required states; link PR to Figma node and DS/UX ID. Existing Home reference does not imply other 29 groups implemented; 4 nav masters not unified variant set. No need to generate all Figma themes/screens repeatedly.
- MatchStatus/ResultStatus separate props and semantic token families per DS §3.4; label/icon not color only; dark/light tested separately. `official` must come from server. Use actual server score_display, not mock 2:1. Render missing as dash; true zero distinct. Support long Thai names/no image/32-team bracket/touch/zoom/keyboard as UX §7.7.

## 10. Feature implementation & high-risk flows

| Slice | Frontend output and API boundary | Gate / source |
|---|---|---|
| Platform/event | create/clone/lifecycle form; no copying athletes/results; event directory only public allowlist | FR-01.1/13.4, T11; OPEN-08/13 |
| Theme | Event Admin editable preview, Team Manager read-only; publish/save version contract, fallback and validation | FR-01.2/01.3, T01/T09 |
| CMS | draft/scheduled/published, pin, safe rich text preview/renderer; soft delete news/media | FR-02.1/02.3, T12/T14; gallery OPEN-04 |
| Sports/divisions | active state, rules PDF, quota, conditional format and score schema; soft delete; entries via shared constraints | FR-03.1/03.2, T15/T16; OPEN-07 |
| Teams | team_label, logo, color, entries; one entry/team per division P1 per BR-002; server duplicate check | FR-04.1, T17 |
| Venues | map/pin/image, external directions safe link, server-approved venue QR, map fallback | FR-05.1, T18 |
| Schedule | manual dates/time/duration, filter, match detail, hard/soft collision, server-authorized override | FR-05.2/05.4, T03a/T19; OPEN-12 |
| Scoring | online form with four score types, 3 steps, pending/locked/error/unknown save | FR-06.2, T04/T20; OPEN-01 |
| Bracket | manual seed/Bye/slots + accessible round list, no client authority for winner/lock/advance | FR-14.2/08.1, T03a/T05a/T07 |
| Results | review/verify/official as server allows, exception/reason, impact preview/double confirmation/cascade | FR-15.1/15.2/08.1, T04/T07/T28; OPEN-06 |
| Placements | rank/medal inputs, shared third place, server aggregate in public view | FR-08.3, T05a; RULE-02 |
| Sharing/About | share/copy/QR fallback; approved static developer content, no private contacts | FR-09.3, T24 |
| Accounts/membership | login/change/reset/activate, manage own memberships, sport assignment, platform accounts separate | FR-12.1/13.1–13.3, T06 |

### 10.1 Score write protocol — P1 online baseline (conditional)

`match.status` = scheduled/live/finished/postponed/cancelled; `result_status` = pending/live_provisional/submitted/verified/official/disputed. Independent `is_locked`, permission, stale flags. Render server state; phase 3 dispute UI disabled in P1. Result before official labeled “ผลไม่เป็นทางการ” when score is visible. `finished` is not official. P1 shows server-fetched live status, not live streaming/push.

1. Select match from assigned sport, GET latest version + allowed score schema/lock/action; server scope validated.
2. Edit local draft (points/sets/time/esports); RHF+shared Zod, controls ≥44px. Server validates no knockout draw, sets/BO3/BO5/units and limits; UI does not hardcode sports rules. Keep 3-step score entry target; high-risk confirmation for unlock separate flow.
3. Save or submit according to API: generate unique `client_request_id` for logical command, retain same key and version for identical replay; send `Idempotency-Key`/`client_request_id` and `version`/`If-Match` as agreed in OpenAPI (RULE-04/SRS-IF-API-03); disable repeated submit. Never generate a new key for same uncertain operation. Bind key to actor/event/resource/operation + normalized request fingerprint on BE; replay requires current authorization, same payload and same scope, with atomic durable response recording. Server must define retention (cover retry window), duplicate-in-flight response and replay order relative to version check. This is a proposed contract for FE-OPEN-06, not an existing API. Use cryptographically strong ID generator supported by browser (exact format agreed with BE). No event_id body.
4. On confirmed success, update from response or refetch, show correct server result status; invalidate dependencies. On 409 compare server state, preserve safe draft for manual decision, no blind last-write-wins. On 403/locked remove edit affordance; on 422 inline errors; on unknown network outcome display “ยังไม่สามารถยืนยันการบันทึก” and reconcile by idempotency/read before resubmission. P1 memory draft only; reload may lose unsent draft or unresolved command metadata; warn before leaving. On reload, re-enter authorized match and read canonical state; if outcome cannot be proved, do not offer a blind resubmit or infer success from matching score. Require reconciliation with authorized server operation status/audit or Event Admin review. No automatic replay until contract is accepted; do not pretend offline durability. Acknowledged server data never replaced by draft.

### 10.2 Verify, unlock, exceptions, medal

- Maker-Checker per BR-007: Scorekeeper submits; Event Admin verifies; Event Admin may enter and verify own result with audit. No UI option to bypass. Official timing/trigger and fast-track not assumed; OPEN-06. Display separate timestamps/user data only when authorized; no frontend countdown deciding official.
- Unlock: Request impact preview from server (method/path pending OpenAPI) (affected matches/placements/certificates when applicable), reason required; two explicit confirmations, revalidate revision/version with server at execute; if impact changed invalidate confirmations. On cancel/error no partial client reset; server ACID transaction handles cascade and audit; refetch on success. Phase 3 E-Cert dependency cannot be declared delivered in P1; business owner must confirm phase applicability without removing mandatory cascade.
- Exception/reschedule: supported reason/type from API (`walkover`, `forfeit`, `disqualified`/`dq`, `cancelled`, `postponed` nomenclature requires shared enum); show new time/venue and collision response; apply only server-calculated default score/standings. Notifications P3, no success claim that messages were sent in P1. Show updated timestamp when available.
- Bracket: server owns links and slots, render Bye/TBD and current lock. Manual editor has keyboard list alternative, no drag-only; validate cycles/foreign division server-side. Medal tally based on placements, Olympic ordering, third place shared; render API aggregates, never derive official ranking from UI sample scores. Round Robin P1 format vs P3 auto standings OPEN-07.

## 11. Forms, media, localization & accessibility

- RHF+Zod at form boundary; server errors map to field path, form summary and accessible focus. Distinguish create/update/reset from submit result. Use `isDirty` guard per UX-DLG-07; confirm before scope switch or leaving form; no unsaved private data in localStorage. Disable only relevant controls while awaiting response. For date/time, use ISO UTC round-trip and dayjs buddhistEra/timezone; Thai BE display, `Asia/Bangkok` as proposed event display default subject to API timezone policy; never add 543 to stored timestamps or parse BE as Gregorian. Explicit date/time for schedule conflicts and changed venue. Test midnight/year rollover.
- File upload: client preliminary size/type validation; source image ≤2MB, processed WebP ≤300KB per NFR-02; backend MIME/magic-byte/size validation authoritative. PDF limits/allowed MIME from API; SVG not implicitly allowed. No unrestricted remote URLs or data URI injection. Preview local object URLs revoked on unmount. Upload progress/cancel/fail/retry; remove/replace only according to API response and soft-delete rules. Signed private links expire and not persisted in cache/log. Media alt text, reserved aspect ratio, lazy loading; allowlisted remote images; verify exact image domains/config with BE. Rich text: render sanitized allowlisted markup, no raw unsanitized HTML; server sanitization mandatory; avoid unsafe links/event handlers, validate protocol, external target rel. Do not expose original private PII in public data or logs.
- Accessibility: use DS §8 and UX §8. Native elements first, associated labels/errors, live region only for meaningful state change (no flooding on +/-), focus trap/restore in dialog, keyboard support, reduced motion, clear empty/loading/error states, preserve layout on skeleton, no color-only status; actual Thai content, zoom 200%, long names, 360/390/430/768/1280+, appropriate responsive list/table, horizontal overflow only within bracket/table with accessible alternate. Check computed contrast all interactions. Public score provisional label readable, no fake zero. Date/score format uses tabular digits. Browser matrix per NFR-12; do not substitute desktop emulation for physical outdoor usability test.

## 12. Phase 2/3 extension architecture — do not enable early

| Extension | Design seam | Required implementation when approved |
|---|---|---|
| PWA installability | app manifest, icon and scope strategy | NFR-01/OPEN-11 decide P1 installability vs P2; Serwist only after cache/privacy test; no private API/RSC/credentials in SW cache; scope/version/eviction test |
| P2 offline scoring | score command interface + pending/unknown state | Dexie FIFO per actor/event, TTL 24h, max 5 exponential retries, stable idempotency key + version; server-wins conflict; expired entries not silently applied; reauth 401 keeps authorized queue, lock out replay until same actor & scope verified; define retention/deletion on logout/revocation with Security; no PII extras |
| P2 live / OBS | query snapshot + freshness state | Socket.IO authorized room/slug, reconnect and full state resync, reject stale/out-of-order event by server sequence/version if contract supports; unsubscribe old rooms; bounded REST polling fallback; <=1s target test, OBS token/framing only route, no private data |
| P2 E-ID / QR / athletes | permission-aware routes & media adapter | consent, QR scan camera permission/fallback, Signed JWT vs other token wording OPEN-09, no QR secrets analytics; approval and quotas enforced BE |
| P2 fan/gallery/individual | scoped UI preferences, published media, polymorphic score UI | per-event favorite, no auth forced; gallery phase split; ranking/multiple entry per team only when approved |
| P3 standings/auto-scheduler | server aggregate adapter/editor preview | server computes tie-breakers and schedule, not frontend; preview/confirm from contract |
| P3 dispute/certificates/export | existing result/permission UI | 30-minute window server authority, certificate verify PDPA whitelist + revoke, job states only if API supported, download server-generated PDF/XLSX |
| P3 notifications/social/audit/analytics | extension components in registry | use LINE Messaging API/Web Push via worker (not LINE Notify); social PNG library choice later; audit viewer vs P1 audit writes; platform scope only |

Feature availability must come from approved phase and server capability, not just hidden navigation; no public endpoints for out-of-scope write. NFRs that reference later feature remain in SRS, test disposition per phase explicitly agreed (OPEN-11). No assertion that offline scoring/OBS are completed from design alone.

## 13. Quality, security & performance gates

| SRS target | Frontend engineering action | Evidence / responsibility |
|---|---|---|
| NFR-01 360–430, 768, 1280+, targets ≥44px, score ≤3 steps and ≥95% success; installable PWA | responsive QA, score flow, installability phase decision | T04; physical usability + Playwright; FE/QA |
| NFR-02 home 4G ≤2s; API p95 ≤500ms/p99 ≤1000ms at 500; WS ≤1s; images ≤300KB | SSR useful content; split by route, defer noncritical client code, use image optimization and limited glass, measure on staging; define load metric/profile with QA rather than invent definition | T04/T30 Lighthouse 4G + k6; FE+BE; WS P2 |
| NFR-03 security | no private data in storage/cache; XSS/CSRF/IDOR/auth/session tests | T06; FE+BE/Security |
| NFR-04 0 duplicate / 0 lost; ACID | stable keys/version; reconciliation; no client cascade; P2 durable queue | T05a/T07/T10; FE+BE |
| NFR-05 WCAG 2.1 AA, ≥4.5:1, Lighthouse accessibility ≥90 | axe + manual keyboard/screen reader/contrast; no certification claim from automation | T09; FE/UX/QA |
| NFR-06 500 users, 5 active events, 20 live matches, 100+ WS/match, 32 teams/division; error rate <1% | paginate, bounded requests, render large bracket with scoped viewport; no polling storm | T30 k6, FE+BE; live P2 |
| NFR-07 deployment ≤15m on 2 vCPU/4GB twice | reproducible web image/build/env/health smoke; compose run by team | T08, shared |
| NFR-08/09 uptime ≥99.5%, RPO ≤15m, RTO ≤60m | outage/stale states and recovery after reload; no claim FE guarantees uptime/backup | T30; Infra/BE + FE recovery |
| NFR-10 PII retention 365 days after closure, consent/whitelist | minimal public DTO, no private persistence, safe logs | T05b/T30, shared; cert P3 |
| NFR-11 logging/alert | correlation request_id; report sanitized failure; no raw request body/headers, token URLs or PII; BE metrics/alerts own SLA | T30; shared |
| NFR-12 browser support | iOS Safari 16+, Android 11+/Chrome 110+, desktop latest 2 Chrome/Edge/Firefox; OBS 29+ in P2 | T04/T10; actual devices |
| NFR-13 coverage ≥70% core logic, lint/type/test, OpenAPI 3.1 | CI + shared core test evidence; FE pure functions/interaction tests, do not redefine core coverage as line coverage for UI | CI, shared |
| NFR-14 Thai BE, UTC, provider integration | dayjs; provider status server-owned; P3 notifications | T25/date checks; shared |

[FE] Performance plan: establish baseline before tuning; collect bundle analysis, route waterfall and Lighthouse profile; minimize client JS (server-render noninteractive content), avoid loading P2/3 code in P1 routes, lazy load bracket/map/preview where beneficial; no artificial timeout/retry that hides performance failures. Keep CSS variables scoped, avoid rendering all theme variants; fonts loaded selectively and with fallback, no external client dependency without review. Do not prefetch protected routes outside allowed context. Browser test actual glass and no-blur performance, mobile keyboard, safe area. Security headers (CSP, framing, HSTS, referrer policy, content-type nosniff) coordinated with proxy/BE; OBS framing exception only approved route. No unsafe inline script or arbitrary theme CSS; coordinate CSP for controlled CSS variables and Next hydration. Error telemetry opt-in library choice remains proposed; do not add another monitoring service by default.

## 14. Development workflow, testing & delivery

### 14.1 Work waves — align UX §11; no fixed dates assumed

| Wave | Deliverable | Dependency / exit evidence |
|---|---|---|
| W0 | Scope, route/role/API/stack decisions; workspace and package baseline | open decisions assigned; contract for first slice |
| W1 | app shell, tokens, primitive components, auth/context, theme preview | G0–G2 per slice; T01/T06/T09 planned, no private cache leakage |
| W2 | event lifecycle, news, sport/division, team/entry, venue/membership | create/edit/soft delete, permission, upload, shared contract |
| W3 | schedule/manual bracket and public read screens | T03a/T18/T19, collision and accessible bracket |
| W4 | online scoring, verification, correction, placements | T04/T05a/T07/T20/T28; high-risk decisions closed |
| W5 | public home/results/medal/news/about/share, responsive/QA and handoff | T24 + cross-slice tests; actual backend + no critical defects |

Waves may overlap by dependency; public home shell can be built early using agreed fixture, but G3 requires real API. Do not mark all modules ready because Figma Home is ready.

### 14.2 Git / CI [FE proposal]

- One shared repository; `main` protected, small feature branches (`feat/web-schedule`), conventional commits, PR links Screen ID/FR/DS, screenshots, API contract and tests. Each member commits own work; no copying history through teammate. Review changes to shared package/API together. Record architecture decisions in §16; do not create separate ADR documents unless complex. Secrets in local ignored env / CI secrets; public env only non-secret values; `.env.example` placeholders. Pin dependencies after review. Do not commit tokens, private real athlete records, generated build output, or uncontrolled logs.
- Proposed pipeline: frozen pnpm install → lint + format check → `tsc --noEmit` → Jest shared/FE core tests → web build → integrated Playwright + axe (with seeded isolated BE) → Docker build/smoke. Commands and task names must be configured in repo; no claim they already exist. e2e use synthetic fixtures: event A/B, 5 roles, withdrawn membership, same slug/resource IDs edge conditions, 0:0, long Thai name, draft/private/archived, schedule collision, stale version, lost response, shared third place. No production secrets in CI.
- G0 Scope-ready (FR/phase/role/AC, decisions), G1 Design-ready (UX/DS/states/accessibility), G2 Dev-ready (approved schema/route/cookies/security/fixtures), G3 Implementation QA (integrated test/evidence). Link evidence in FE_QA (planned); no new duplicate test suite document here. Gate blockers stop affected module, not whole project.

### 14.3 Minimum FE QA handoff

| Test group (proposed FE ID) | Expected evidence | SRS IDs |
|---|---|---|
| FE-T01 Tenant/theme | A→B→A, same slug visibility change, SSR/hydration, preview isolation, custom color and glass contrast | T01/T06/T09 |
| FE-T02 Auth/access | refresh race, revoked role, direct route/API, logout across tabs, CSRF, reset expiry/MFA policy | T06 |
| FE-T03 Public read | zero-login, filters, no results, deep links/QR, stale/zero/provisional labels, public whitelist | T14/T18/T19/T24 |
| FE-T04 Setup/CMS | forms, upload invalid file, soft delete, duplicates, venue/sport/team constraints, lifecycle | T11/T12/T15/T16/T17/T18 |
| FE-T05 Score & conflict | four types, 3 steps, >=44px, version 409, duplicate submit/replay, lost response, no unauthorized edit | T04/T20/T10 (online subset) |
| FE-T06 Result transaction | verification denied R2, lock, impact changed, double confirm/audit reason, rollback, shared third | T05a/T07/T28 |
| FE-T07 A11y/responsive | all critical screens, mobile/tablet/desktop, focus, labels, zoom, screen reader, actual glass backgrounds, custom theme | T04/T09 |
| FE-T08 Performance/compat | 4G homepage, bundle & API timing with BE, device/browser and 32-team view, errors | T04/T30 |
| FE-T09 Delivery | clean compose + smoke with team, reproducible build, no env secrets | T08/NFR-13 |
| FE-T10 Extension | P2 queue/auth reconnect and OBS, P3 dispute/cert/export only when enabled | T10/T25/T26/T27/T30 |

All above PLANNED. Numeric Figma evidence in DS §13 is historical design audit only. FE QA will record exact setup, steps, expected/actual, pass/fail, issue links and build commit. Tests of backend guards/transactions require BE evidence; FE UI test alone not enough.

## 15. Requirement traceability — implementation index

Reference UX §10 and SRS §3/§9 (AC/T). Table below links phase-1 FR to FE implementation owner; every row planned; no implementation/test result claimed. IDs shortened in screen column follow UX convention (prefix `UX-`).

| FR | UX screen IDs | AC | Test | FE feature / code responsibility |
|---|---|---|---|---|
| FR-01.1 | SA-01 | AC-FR-01 | T11 | `events` — create/clone, slug, initial admin |
| FR-01.2 | EA-02, TM-01, PUB-02 | AC-FR-02 | T01 | `theme` — settings, preview, readonly |
| FR-01.3 | EA-02, global theme | AC-FR-03 | T09 | `theme` — contrast, fallback |
| FR-02.1 | EA-03 | AC-FR-04 | T12 | `news` — CMS statuses, fields, validation |
| FR-02.3 | PUB-03 | AC-FR-06 | T14 | `news` — published news; gallery OPEN-04 |
| FR-03.1 | EA-04, PUB-06 | AC-FR-07 | T15 | `sports` — sport form, active, PDF |
| FR-03.2 | EA-05 | AC-FR-08 | T16 | `sports` — format, score type, third place |
| FR-04.1 | EA-06, PUB-07 | AC-FR-09 | T17 | `teams` — teams + entries |
| FR-05.1 | EA-07, PUB-08 | AC-FR-12 | T18 | `venues` — venue, map, QR |
| FR-05.2 | EA-08, DLG-02 | AC-FR-13 | T03a | `schedule` — schedule, collision, status |
| FR-05.4 | PUB-04/05 | AC-FR-15 | T19 | `schedule` — search and filter |
| FR-06.2 | SK-01/02 | AC-FR-17 | T04,T20 | `scoring` — score entry P1* |
| FR-08.1 | PUB-10, EA-09/10, DLG-04 | AC-FR-21 | T05a,T07 | `bracket/results` — advance, lock, unlock |
| FR-08.3 | PUB-11, EA-11 | AC-FR-23 | T05a | `placements` — placements, medals |
| FR-09.3 | PUB-02/05/12, DLG-01 | AC-FR-27 | T24 | `events/share` + `events/about` — share QR, about |
| FR-12.1 | AUT-01/03 | AC-FR-31 | T06 | `auth` — login/session/logout |
| FR-13.1 | SA-02, EA-12, AUT-02 | AC-FR-33 | T06 | `memberships/auth` — accounts vs memberships |
| FR-13.2 | AUT-02/03 | AC-FR-34 | T06 | `auth` — password change/reset |
| FR-13.3 | EA-12, SK-01 | AC-FR-35 | T06 | `memberships/scoring` — sport assignment |
| FR-13.4 | SA-01, lifecycle states | AC-FR-36 | T11 | `events` — event lifecycle |
| FR-14.2 | EA-09 | AC-FR-38 | T03a,T05a | `bracket` — manual bracket, seeds, bye |
| FR-15.1 | SK-02, EA-10, PUB-05/09 | AC-FR-39 | T04,T07 | `results/scoring` — result state, verification |
| FR-15.2 | EA-08/10, DLG-03, PUB-05 | AC-FR-40 | T28 | `schedule/results` — exception / reschedule |

## 16. Frontend decision register & open gates

| ID | Proposed decision / issue | Status & reviewer |
|---|---|---|
| FE-DEC-01 | Feature-based modules with thin App Router, vertical slice | Proposed, FE/BE |
| FE-DEC-02 | Native fetch adapter; no Axios dependency without justified need | Proposed, FE/BE |
| FE-DEC-03 | Explicit no-store initially; tenant/audience/actor keys, no global persisted API data | Proposed, FE/Security |
| FE-DEC-04 | URL-based public filters, scoped local draft, no server data duplication in Zustand | Proposed, FE/UX |
| FE-DEC-05 | CSS variable adapter from DS, independent event/preview root | Conditional design baseline; runtime contract proposed |
| FE-DEC-06 | Non-optimistic official writes + version/idempotency/reconcile | Proposed implementation of RULE-04 |
| FE-DEC-07 | CI/test evidence and G0–G3 per module; FE QA separate | Proposed, team |
| FE-OPEN-01 | Public namespace conflicting SRS-IF-API-01 vs §5.1.1 | BE confirms OpenAPI before public integration |
| FE-OPEN-02 | Auth delivery (memory bearer vs server session adapter), SSR, CSRF, multi-tab rotation; 15 vs 15–30min, MFA optional vs AC-SEC-03 | Security/BE, UX OPEN-05/15; before W1 G2 |
| FE-OPEN-03 | CR-001 pending, exact version/runtime lifecycle and peer dependencies; verify registry/security before pin | Architect/owners, OPEN-05; before implementation freeze |
| FE-OPEN-04 | Published visibility/cache invalidation, lifecycle pending/suspended, R5 Break-Glass capability, workspace/directory API | BE/Security, OPEN-08/13/16 before W1 |
| FE-OPEN-05 | P1 online score vs Roadmap P2; fan P2; audit viewer P3 vs audit writes P1; gallery read vs manager; PWA installability/NFR phase gates | PO/QA, OPEN-01/02/03/04/11 before affected slice |
| FE-OPEN-06 | score_detail schema/types, conflict override, public score visibility/update timestamp, version/idempotency headers/reconcile | BE/Sports Director, OPEN-12 before W3/W4 |
| FE-OPEN-07 | official timing and advance trigger; cascade P3 certificates/notification/dispute dependencies; impact preview revision; exception enum naming | Sports Director/BE, OPEN-06 before W4 |
| FE-OPEN-08 | Round Robin P1 vs P3 auto standings; supported format config | Sports Director, OPEN-07 before W2/W3 |
| FE-OPEN-09 | Theme schema, supported fonts/mode precedence, full token adapter and portal scope | FE/BE/UX before Theme Studio G2 |
| FE-OPEN-10 | Pagination/error envelope fields, upload constraints, API path/methods, shared types and fixtures | BE before each G2 |
| FE-OPEN-11 | E-ID token contradiction, offline queue retention/revocation, WS sequencing/fallback, external tokens | Security/BE before P2; not P1 blocker except shared auth decisions |
| FE-OPEN-12 | DS-A03/05/07/08/09/10/11/12 remain partial/open; G1/G3 evidence per module, no Figma full approval | UX/QA/FE before each relevant release |

OPEN-10 and OPEN-14 of UX resolved only for source findings (About Developer and FR ID/phase cross-check); no need to re-decide approved About page. All other UX decisions remain governed by UX §12. FE open items are grouped implementation issues, not new requirements or change requests; use existing decision register for formal sign-off.

## 17. Verification record & approval

- [TEST] Static document audit only: read local SRS RC, Final Core Excel relevant tabs, UX v0.2.0 and DS v0.2.0; compare FR IDs/phase, screen registry and trace index. No code repository, API schema, real application, browser, security testing, build, dependency installation, or fresh Figma edits performed. The most recent Figma evidence is the previously recorded DS §13 audit, not a new runtime test.
- [FE] This document provides a working specification; G0/G1/G2/G3 independently tracked per slice. It cannot confer final approval to CR-001, resolve conflicting SRS policy, or certify deployed software. Team approval should record commit/date and decisions before implementation freeze. See §18 for current v0.2.0 review and scoped decision; §17 historical status is superseded by §18. Recommend proceed W0/W1 low-risk shell and contract preparation; no protected integration until auth and tenant contract accepted.

| Review | State |
|---|---|
| UX/UI & FE owner | Pending team review |
| Backend / API contract | Pending |
| Solution Architect / Security | Pending |
| Product Owner / QA phase scope | Pending |
| Release readiness | Not evaluated |

Revision v0.1.0: initial frontend architecture, routing mapping, state/auth/tenant/API strategy, DS integration, scoring and lifecycle boundaries, testing gates, traceability, open decisions. No original baseline changes.

### 17.1 Static audit evidence (historical v0.1.0)

| Check | Result |
|---|---|
| FR phase count extracted from SRS individual requirements | 43 = 23 P1 / 9 P2 / 11 P3 |
| Original Excel FR IDs and phase against SRS | 32/32 matched |
| FE phase-1 trace rows vs SRS P1 IDs | 23/23 matched; no missing/duplicate ID |
| FE route registry vs UX screen IDs | 32/32 matched; no missing/duplicate ID |
| Markdown fenced code delimiter parity | PASS |

ตรวจด้วย Python จากไฟล์จริงในรอบนี้; ไม่ใช่ test execution ของแอปหรือ audit ความถูกต้องเชิง semantics ทุก API/permission.


## 18. Frontend–Backend integration audit & acceptance (v0.2.0-RC)

**ผลตัดสินของผู้ตรวจเอกสาร: CONDITIONAL TECHNICAL ACCEPTANCE — อนุญาตใช้เป็น Working FE Baseline สำหรับงานที่ไม่ติด gate เท่านั้น**. ไม่ใช่ joint sign-off จริง: ยังไม่ได้รับ BE Spec/OpenAPI/shared source หรือผลทดสอบ API และยังไม่มีคำยืนยันจากผู้รับผิดชอบ Backend. ไม่มีการเปลี่ยน SRS, UX, DS, Excel หรือ repository ต้นฉบับ. FE-OPEN ทั้ง 12 รายการยังมี gate ที่ต้องปิดตาม slice; ไม่ถือว่าปิดเพราะเพิ่มข้อความใน FE Spec.

### 18.1 Audit findings & disposition

Severity: Critical = อาจผิดสิทธิ์/ผลการแข่งขัน; High = block integration/acceptance; Medium = ความชัดเจนหรือความพร้อม. `Remediated in document` หมายถึงปรับข้อกำหนดทางเทคนิคแล้ว ไม่ใช่แก้ Source Code. `Open contract` ต้องมีหลักฐานจาก BE/เจ้าของก่อน G2/G3 ตามตาราง.

| ID | Severity | Finding / source evidence | Remediation in this file / residual gate |
|---|---|---|---|
| FE-A01 | High | §4/10 อ้าง OPEN-01/06/07/12 ของ UX ซึ่งชนเลข FE-OPEN ใน §16 | ระบุ namespace ชัดเจน, คง UX IDs และใช้ FE-OPEN เป็น integration gate; remediated |
| FE-A02 | High | SRS-IF-API-01 vs §5.1.1 public prefix ไม่ตรงกัน | §7 central adapter; เสนอ `/api/v1/public/e/:slug/*` ตาม SRS-IF-API-01 ให้ BE ยืนยันหรือ CR; FE-OPEN-01 open |
| FE-A03 | Critical | FE §3 เดิมระบุ authorized SSR ขณะ §6 ยังไม่มี token bridge; FR-12.1/AC-FR-31 15–30 นาที vs NFR-03/DEC-SEC-003 15; MFA optional vs AC-SEC-03 | §3/6 safe shell, explicit transport decision; เสนอ access 15 นาที + refresh rotation 7 วันตาม NFR; ให้ Security ยืนยัน MFA, cookie/CSRF/SSR; FE-OPEN-02 open |
| FE-A04 | Critical | rotation หลายแท็บ/response หลัง logout อาจใช้ session เก่าหรือเกิด reuse; SRS FR-12.1 revokes family on reuse | §6/8 generation guard, no blind refresh retry, revoke handling; BE ต้องส่ง policy + tests; FE-OPEN-02 open |
| FE-A05 | Critical | Next fetch no-store และ query key ไม่รับประกัน proxy/browser back cache; RULE-01, NFR-03, §8.3 | §3/5/8 private no-store response, scope generation, BFCache review; deny by server + RLS; FE-OPEN-04 open |
| FE-A06 | Critical | RULE-04/ERR-05/06 ต้องกัน replay/การแข่งขันพร้อมกัน; FE เดิมไม่มี contract สำหรับ same key ต่าง payload, in-flight duplicate หรือ reload หลัง timeout | §7/10 command fingerprint, scope, durable outcome, no blind replay; BE ออกแบบ atomicity/retention/lookup; FE-OPEN-06 open |
| FE-A07 | Critical | RULE-03/BR-007/FR-15.1; official trigger และ cascade อ้าง E-Cert/dispute ระยะหลัง | §10 ห้าม FE เปลี่ยน official/advance เอง; require preview revision/transaction evidence; FE-OPEN-07 open |
| FE-A08 | High | SRS FR-13.4 มี pending/suspended แต่ BR-001 lifecycle สั้น; R5 ใน Excel RBAC กว้างกว่า DEC-SEC-002 | §5 least privilege, no wildcard, lifecycle access matrix; FE-OPEN-04 open |
| FE-A09 | High | Roadmap vs FR detail (Score Entry/Fan/Audit); NFR-01/04 ต้อง PWA/offline; gallery P1 read/P2 write; FR-03.2 vs FR-08.2 | §1/12/13 phase gate; ใช้ 23 FR รายข้อเป็น working plan เท่านั้น ไม่ลดเกณฑ์ NFR; FE-OPEN-05/08 open |
| FE-A10 | High | SRS-IF-API-05 `/health` vs AC-NFR-08/AC-IF-03 `/healthz`,`/readyz`; ไม่มี canonical API/DTO/error contract | §7 แยก infra contract, method/path/schema/examples; FE-OPEN-10 open |
| FE-A11 | High | DS §13 conditional approval; runtime theme/contrast/portal scoping ยังไม่ผ่าน | §9 same resolver/scope and DS mapping; runtime + shared theme schema required; FE-OPEN-09/12 open |
| FE-A12 | Medium | owner matches/about ไม่ตรง feature tree; abbreviated permission names, 5xx ถูกตีความ rollback ทุกกรณี | §4/5/7 ปรับ owner/permission/error distinction; remediated in document; actual negative tests pending |

### 18.2 Joint contract decision gates — ใช้รายการเดิม §16 ไม่สร้าง register ซ้ำ

Backend owner กรอกผล Accept / Reject / Revise พร้อม artifact path + commit hash; Security/PO/QA ให้ความเห็นเมื่อกระทบ policy. ข้อเสนอด้านล่างไม่ใช่ endpoint หรือ implementation ที่มีอยู่แล้ว. ทุกแถว PENDING TEAM.

| Gate | Recommended working decision / required evidence | Accountable reviewer | Blocks |
|---|---|---|---|
| FE-OPEN-01 | public prefix เดียว; เสนอ `/api/v1/public/e/:slug/*`; Swagger export + actual route match; ห้าม dual-probe | BE | public G2 |
| FE-OPEN-02 | same-origin proxy; refresh HttpOnly Secure Lax + CSRF; access memory bearer เป็น proposal สำหรับ client auth; private SSR ต้องมี approved server bridge; 15 นาที/7 วันและ MFA policy ยืนยันผ่าน CR/decision; cookie Path/Domain, login/refresh/logout/revoke, rotation race & cross-tab tests | BE + Security | auth/protected G2 |
| FE-OPEN-03 | CR-001 sign-off, exact patched Node/Next/Nest/React/etc versions + lockfile/peer compatibility and security scan; ไม่อัปเกรดเอง | owners + Architect | freeze/build baseline |
| FE-OPEN-04 | server-resolved event ID, membership/sport/team scope, capabilities, lifecycle/visibility matrix, private no-store proxy, Break-Glass reason/audit; directory/workspace allowed DTO; T06/T11. FE-08A verified that tenant match list and detail reads check the event role but do not apply the Scorekeeper membership's assigned sports. | BE + Security | event/private/public scope G2 |
| FE-OPEN-05 | phase FR-06.2 P1 online, FR-09.1 P2, FR-11.1 P3 viewer ตาม row-level + Excel; audit writes P1 ตาม rules; signed NFR/PWA/phase disposition including gallery read/media pipeline; do not waive acceptance | PO + QA + BE | affected P1 G0/G3 |
| FE-OPEN-06 | four score DTO schemas, statuses/version; idempotency scoped atomic record, fingerprint, replay/expiry/in-flight handling, authorized reconciliation route or alternative; collision hard/soft policy; 403/409/422 examples and T03a/T04/T10/T20 tests | BE + Sports owner | schedule/scoring G2 |
| FE-OPEN-07 | official/advance trigger, valid transition table, no P1 dispute UI, approved P3 cascade dependency policy, impact preview revision + double confirmation, atomic rollback and audit tests T05a/T07/T28 | BE + Sports owner | verification/unlock G2 |
| FE-OPEN-08 | Round Robin format vs automatic standings P3; approved display/placement input without FE ranking authority; score/format rules and T16/T21 disposition | Sports owner + BE | divisions/bracket G2 |
| FE-OPEN-09 | shared versioned theme schema + published/draft read-write DTO, allowlisted fonts/assets, mode precedence, resolved token mapping; runtime T01/T09 | BE + FE/UX | Theme Studio G2/G3 |
| FE-OPEN-10 | exported OpenAPI 3.1, DTO examples (success/204/error), pagination/filter/order, upload MIME/size, dates/tz, health endpoints incl readiness; exact methods/header/body; contract validation CI | BE + Infra | each slice G2 |
| FE-OPEN-11 | E-ID Signed JWT vs CSPRNG, offline queue TTL/replay/revocation, WS sequencing/reconnect, OBS token policy; phase 2 contract/negative tests | BE + Security | P2 only except shared auth |
| FE-OPEN-12 | DS audit residuals closed only by corresponding Figma/DOM/field tests; no need to finish all screens before independent slice | UX + FE + QA | relevant G1/G3 |

### 18.3 Interface ownership & minimum evidence before merge

| Boundary | Frontend owns | Backend owns | Joint acceptance evidence |
|---|---|---|---|
| Auth | UI, safe return path, session recovery, clearing scoped state | token delivery, CSRF, lockout, revoke, MFA, one-time token policy | OpenAPI+cookie/header capture; T06 positive/negative and two tabs |
| Tenant & lifecycle | scope-keyed UI/cache and theme, forbidden/readonly states | Guards 4.5, TenantPrismaService/RLS, published whitelist, audit | same resource foreign tenant rejected; A→B→A/withdrawal/BFCache; T06/T11 |
| Shared API | typed adapter, validate output, render safe errors | schemas, statuses, pagination, error code, DTO/contract source | OpenAPI validation + shared schema tests, no ad hoc fallback |
| Score | draft, accessibility, stable command ID, conflict recovery | score rules, version, idempotency, locks, transaction | simultaneous v12 commands: 1 success/1 conflict; identical replay no second effect; altered replay denied; lost response reconciled |
| Official/medals | render server status, preview/confirmation, refetch | Maker-Checker, advance, placements, audit and rollback | unauthorized verify fails; stale preview invalid; fault injection T05a/T07 |
| Theme/media | preview isolation, token resolver, accessible states | publish/validation, asset ACL, MIME/magic bytes, processed WebP | T01/T09 with actual theme config and uploads, no cross-tenant assets |
| Infra/quality | build, browser tests, UX/NFR measurement | API/database/worker load and availability | pinned commit, compose smoke, T08/T30, real endpoint contract |

### 18.4 Joint negative-test scenarios — PLANNED, not executed against application

| Scenario | Expected | Reference / gate |
|---|---|---|
| JIT-01 Anonymous public valid vs private/draft | only public allowlist, generic denied/not found; no private theme/PII | T06/T11, FE-OPEN-01/04 |
| JIT-02 actor A logs out/switches while response pending; browser back | old response dropped, no previous private content; current scope revalidated | T06, FE-OPEN-02/04 |
| JIT-03 simultaneous refresh incl two tabs; reuse/revocation | no uncontrolled retries; family policy honored; no token logs | T06, FE-OPEN-02 |
| JIT-04 R2 assigned sport vs different sport/object/event; R4 global account edit | BE denies 403/404; no leak; audit according to SRS | T06, FE-OPEN-04 |
| JIT-05 lifecycle suspended/archived during edit | deny writes as approved access matrix; clear stale protected UI | T11, FE-OPEN-04 |
| JIT-06 malformed DTO/unknown enum, invalid upload, 204 | safe no-action fallback, typed error, no false success | AC-IF-03/AC-ERR-01, FE-OPEN-10 |
| JIT-07 two score writers same version; identical replay; same key altered payload | one write, conflict/reconcile; no duplicate, no unauthorized replay | RULE-04, T10, FE-OPEN-06 |
| JIT-08 response dropped after commit, reload/refresh | no new command blindly; server lookup/read/review according contract | T10, FE-OPEN-06 |
| JIT-09 verify by R2 or ordinary R5; admin verify; stale preview; rollback | unauthorized denied; authorized transition with audit; stale impact blocks; atomic rollback | T06/T07/T05a, FE-OPEN-07 |
| JIT-10 published theme vs preview + A/B isolation | published data changes only after save; fallback safe; contrast tested on rendered surface | T01/T09, FE-OPEN-09/12 |
| JIT-11 readiness DB failure; API errors with request_id | approved readiness route returns 503; no stack/SQL/PII | AC-IF-03, FE-OPEN-10 |
| JIT-12 phase gates and performance | P2/3 unavailable until accepted, PWA/NFR disposition signed, actual 4G/500 user evidence | T04/T30, FE-OPEN-05/12 |

### 18.5 Acceptance rules / review record

| Item | Decision |
|---|---|
| Document-level architecture, routes and mapping | CONDITIONAL ACCEPTANCE (reviewer), no implementation claim |
| W0 contract prep, W1 independent UI/token/mock shell | GO, mock fixtures clearly dev/test only; dependency/runtime choice still gate FE-OPEN-03 |
| Production auth, protected API, public route integration | HOLD until affected G2 gates close |
| Score/result integration | HOLD until FE-OPEN-06/07 and dependent auth/scope/contract gates close |
| Complete MVP, WCAG/PDPA/security/performance release | NOT EVALUATED / HOLD G3; require actual evidence |
| Joint FE/BE approval | PENDING real team sign-off |

Reviewers record actual name/date/commit/evidence only after review. Blank fields intentionally not signed. No new duplicate document required.

| Reviewer | Decision | Name / date / commit / evidence |
|---|---|---|
| FE technical document reviewer (AI) | Conditional technical acceptance of document, §18.1–18.6 | 2026-12-07; not a human/team signature |
| UX/UI + FE owner | Pending | — |
| BE owner | Pending | — |
| Security / Architect (team role) | Pending | — |
| PO / Sports owner / QA (team role) | Pending | — |

To promote RC to approved FE baseline: review each applicable §16 gate with actual contract evidence; resolve SRS conflicts via existing CR register; obtain FE+BE owner sign-off and relevant security/business approval, update version/status and commit. G2 can close per slice; unresolved later phase gates remain explicitly deferred with owner, not falsely passed. G3 release requires implementation and measured tests; document approval alone never releases code.

### 18.6 Executed static re-audit (2026-12-07)

The reviewer reopened local FE v0.1.0, SRS RC, Core workbook FR!A4:C35 and sampled RBAC!A4:H8, UX v0.2.0, DS v0.2.0. File search for Backend Spec/OpenAPI returned no results; no source repository/runtime available in this review. The following checks were actually executed on document content, not application code.

| Check | Result | Scope |
|---|---|---|
| SRS individual FR phases | PASS 43 = 23/9/11 | row-level, not resolution of roadmap conflict |
| Excel FR ID & phase | PASS 32/32 | FR!A4:C35 against SRS |
| FE Phase 1 trace IDs | PASS 23/23 | exact ID set, unique rows |
| FE Phase 1 AC and primary T refs | PASS 23/23 | exact AC match and inclusion of all primary T refs in SRS FR detail (additional T refs permitted) |
| UX screen ID and route text | PASS 32/32 | exact route proposal strings vs UX §5 |
| Decision register IDs | PASS 12/12 | sequence FE-OPEN-01..12; not closed |
| Markdown fences | PASS | balanced delimiter count |
| OpenAPI/shared schema/runtime/security tests | NOT RUN | artifacts unavailable |

Input SHA-256 (for reproducibility; not a signature):

- `Versport_SRS_Final_v1.1.0_TH.md`: `fe721e85d145926f7d3bf76383aff3b28329f05ae1fc3068b20495468f539432`
- `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`: `c34559a50a239092a6e6e526762ffa69e49c007aba9167e5a128f854fd1f4228`
- `VERSPORT_UX_SPEC_v0.2.0.md`: `9b4d28377d56cc54f40c985fef1f174b504fee77f66f887a03767ce12d7432be`
- `VERSPORT_DESIGN_SYSTEM.md`: `db5fe056d8c977fd50b6741dea0ed279c5763bcd7d83114d4b6ceef920da4997`
- FE v0.1.0 input: `5df47aa238a01253d0d9a35b2c075f6a8c4cf9f74fe1c193dc67b6ad5d15260d`

Revision v0.2.0-RC: integration audit, scope-aware SSR/cache/session corrections, command replay/reconciliation contract, error mapping, health route conflict, joint gate and review record; no new FR, no change to phase baseline.

## DEV-03 Athletic Liquid public homepage

The root route shares one presentation in Real and Mock Mode. The hero and Event
Explorer share URL-backed search, status, sport, institution, year, view, and
pagination. Desktop navigation and the mobile dock link to the homepage sections.
Match cards link to the existing public match detail and open supported division
standings on demand. News cards link to the published article routes.

| Homepage surface | Real public source |
|---|---|
| Featured Events and Explorer | Paginated `GET /public/events` for visibility, dates, institution, logo, and banner. Featured cards prioritize live and upcoming events. Date buckets use the current day in the event timezone. |
| Sport tiles and competition metadata | `GET /public/e/:slug/sports` for published sports and division context. Public `/teams` and `/matches` supply available team and match counts. |
| Match Center | Public `/matches` and `/teams` for state, display scores, and team identity. Public `/divisions/:divisionId/standings` supplies eligible standings. |
| News and announcements | Public `/news` for category, pin, publish time, summary, and cover where supplied. The homepage reads six items per event and presents a three-card preview per filter. The event newsroom provides the full list. |

Real reads use TanStack Query and the existing public adapters. Changes published
in the Admin workspaces appear on reload or normal query revalidation. The Mock
adapter projects the existing School Sports and NPRU fixtures into the same
view model and operates offline. Event theme settings continue to apply on the
event's public pages. The root page uses the shared Athletic theme and Brand
Asset System.

Tailwind 3.4 utilities provide the responsive layouts, glass surfaces, typography,
hover depth, and reduced-motion and focus states. Shared homepage components use
scoped Athletic color and shadow variables with Tailwind's dark selector. The
homepage CSS defines those variables and the hero entrance keyframe.

Public uploaded assets take precedence. The optimized photos under
`apps/web/public/assets/public-homepage/{events,sports,news,fallbacks}/` supply
matching event covers, sport illustrations, and labeled news illustrations.
Other events receive a neutral fallback when no usable cover is available.

Global featured-event curation, sport tile visibility and artwork overrides,
site-wide editorial ordering, and an English subtitle have no approved public
homepage contract. These require a separate backend review with Phoom.
