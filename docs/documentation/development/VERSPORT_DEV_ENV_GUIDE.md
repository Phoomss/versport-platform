# VERSPORT Development Environment

## Docker ในเครื่อง ENV-03

รันจาก root ด้วย PowerShell สคริปต์ใช้ `scripts/docker-compose.local.yml` ผูก PostgreSQL และ MinIO กับ volumes ของ ENV-03 ตรวจ cluster ID ก่อนเริ่มระบบ และปิด seed อัตโนมัติ

```powershell
Set-Location D:\versport-platform
git status --short
git fetch origin --prune
git switch dev/frontend
git pull --ff-only origin dev/frontend
git merge origin/develop

powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev-up.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev-status.ps1
```

หลังตรวจ SQL ของ migration ที่ค้างแล้ว `dev-up.ps1` จะรัน migration deployment ผ่าน Compose เมื่อ source เปลี่ยน ใช้ `dev-up.ps1 -Rebuild` เพื่อ rebuild โดยตรวจว่า `apps/web/build` ไม่มี artifacts จาก host ที่อาจถูกคัดลอกเข้า Docker build context

เปิด frontend Real Mode ใน terminal แยกด้วย `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev-web.ps1` เว็บใช้พอร์ต 3001 ส่วนเว็บ Docker ใช้พอร์ต 3003 และ API ใช้พอร์ต 4000

รัน seed เฉพาะเมื่อจำเป็น หลังยืนยันฐาน local และตรวจข้อมูลเดิม

```powershell
$env:SEED_ON_START = 'false'
docker compose --env-file .env -f infra/docker-compose.yml -f scripts/docker-compose.local.yml run --rm --no-deps migrate node packages/database/dist/seed/prisma/seed.js
```

หยุด stack ด้วย `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev-stop.ps1` ข้อมูลอยู่ใน volumes เดิม

## A. ตั้งค่าครั้งแรก

ใช้ Windows PowerShell, Node.js 24, pnpm 11.1.1 และ Docker Desktop พร้อม Compose V2 ขึ้นไป เครื่องที่ตรวจสอบใช้ Node.js 24.8.0 และ PostgreSQL 16 ใน Docker

**จำเป็น** จาก root ของ repository

```powershell
Set-Location D:\versport-platform
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
pnpm.cmd install --frozen-lockfile
```

ตั้งค่า `.env` ตาม template โดยเก็บค่ารหัสผ่านและ secret ไว้ในเครื่อง ให้ `DATABASE_URL` ใช้บัญชีแอปและ `DATABASE_MIGRATION_URL` ใช้บัญชีสำหรับ migration ทั้งคู่ต้องชี้ไปยังฐานข้อมูล development เดียวกัน ตรวจพอร์ตจริงก่อนใช้งาน Compose ค่าเริ่มต้นคือ 5432 ส่วนเครื่องที่ตรวจสอบครั้งนี้ใช้ PostgreSQL container `versport-local-postgres-1` ที่พอร์ต 5433 และใช้ Redis, MinIO และ Mailpit จาก Compose project `versport-dev`

**จำเป็นเมื่อ infrastructure ยังไม่ทำงาน** เปิด Docker Desktop แล้วใช้คำสั่งต่อไปนี้กับ Compose project ที่เก็บข้อมูลของงานจริงในเครื่อง

```powershell
docker compose -f infra/docker-compose.dev.yml ps -a
pnpm.cmd infra:up
```

Compose สำหรับ development มี PostgreSQL, Redis, MinIO และ Mailpit สคริปต์ใน `infra/postgres/init` ทำงานเมื่อ PostgreSQL สร้าง data directory ครั้งแรก ส่วน `minio-init` สร้าง bucket และนโยบาย public read ของ public bucket ตรวจว่า job จบด้วย exit code 0

## B. เริ่มงานประจำวัน

**จำเป็นก่อนซิงก์** ตรวจว่า working tree สะอาด ถ้ามีงานค้างหรือ conflict ให้หยุดก่อน switch, pull หรือ merge

```powershell
git status --short
git fetch origin --prune
git switch dev/frontend
git pull --ff-only origin dev/frontend
git merge origin/develop
```

**ตามเงื่อนไข** รัน `pnpm.cmd install --frozen-lockfile` เมื่อ lockfile เปลี่ยนหรือยังไม่มี dependencies ใช้ขั้นตอน C เมื่อ schema เปลี่ยน

**จำเป็นสำหรับ Real Mode** สร้าง shared package และ database package ก่อนเปิด API และ worker

```powershell
pnpm.cmd --filter @versport/shared build
pnpm.cmd --filter @versport/database build
```

เปิด PowerShell แยกกันจาก root แล้วรันหนึ่งคำสั่งต่อหน้าต่าง

```powershell
$env:CORS_ORIGINS = 'http://localhost:3000,http://localhost:3001'
$env:APP_BASE_URL = 'http://localhost:3001'
pnpm.cmd --filter @versport/api dev
```

เปิด worker จาก PowerShell อีกหน้าต่าง

```powershell
pnpm.cmd --filter @versport/worker dev
```

ให้ origin ตรงกับ URL ที่เปิดเว็บ เพื่อให้การ refresh session ผ่าน CSRF origin check

เปิดเว็บ Real Mode ในอีกหน้าต่าง ตัวอย่างนี้ใช้ 3001 และ output แยก เพราะเว็บ Mock เดิมใช้ 3000

```powershell
$env:NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real'
$env:VERSPORT_API_INTERNAL_ORIGIN = 'http://127.0.0.1:4000'
$env:VERSPORT_NEXT_DIST_DIR = 'build/real-dev'
pnpm.cmd --filter @versport/web exec next dev -p 3001
```

Next.js อาจเพิ่ม path ของ generated types ลงใน `apps/web/tsconfig.json` ให้ตรวจ diff ก่อน commit

```powershell
curl.exe -fsS http://127.0.0.1:4000/health
curl.exe -fsS http://127.0.0.1:4000/api/v1/public/events
curl.exe -fsS http://127.0.0.1:4000/api/v1/public/e/versport-demo
curl.exe -fsS -o NUL http://127.0.0.1:9000/minio/health/live
```

เว็บอยู่ที่ http://localhost:3001 และหน้างานอยู่ที่ http://localhost:3001/e/versport-demo เข้า login ที่ `/login` และพื้นที่ส่วนตัวที่ `/me/workspaces` กับ `/me/account` ใช้ role ที่ได้รับเพื่อเข้าหน้า `/e/versport-demo/team-manager`, `/e/versport-demo/manage` หรือ `/e/versport-demo/scorekeeper` ตัว worker ใช้ log การ startup เพื่อตรวจสอบ เพราะไม่มี HTTP endpoint เปิด MinIO Console ที่ http://localhost:9001 และ Mailpit ที่ http://localhost:8025

## C. หลัง backend schema เปลี่ยน

**จำเป็น** ยืนยันว่า URL ทั้งสองชี้ไปยัง Docker PostgreSQL ในเครื่องและตรงกับ volume ที่ต้องการ โดยตรวจโดยไม่พิมพ์ connection string ใช้ Prisma CLI ที่ติดตั้งอยู่ใน workspace เพราะสคริปต์ wrapper บน Windows เครื่องนี้พบ `spawn prisma ENOENT`

```powershell
$schemaPath = 'packages/database/prisma/schema.prisma'
node --env-file=.env packages/database/node_modules/prisma/build/index.js migrate status --schema $schemaPath
node --env-file=.env packages/database/node_modules/prisma/build/index.js migrate diff --from-schema-datasource $schemaPath --to-schema-datamodel $schemaPath --script
```

**ตามเงื่อนไข** อ่าน SQL ของ migration ที่ค้างก่อน ถ้าพบ failed migration, drift นอกเหนือจาก migration ที่ค้าง หรือคำสั่งที่ลบข้อมูล ให้หยุดตรวจสอบก่อน เมื่อผ่านแล้วจึง deploy และตรวจซ้ำ

```powershell
node --env-file=.env packages/database/node_modules/prisma/build/index.js migrate deploy --schema $schemaPath
node --env-file=.env packages/database/node_modules/prisma/build/index.js migrate status --schema $schemaPath
node --env-file=.env packages/database/node_modules/prisma/build/index.js migrate diff --from-schema-datasource $schemaPath --to-schema-datamodel $schemaPath --exit-code
node --env-file=.env packages/database/node_modules/prisma/build/index.js generate --schema $schemaPath
pnpm.cmd --filter @versport/database build
```

## D. หลัง seed data เปลี่ยน

### DEV-02 School Sports fixture

`school-sports-2569` adds one fictional school event with four teams, four
sports, seven divisions, four venues, 64 athletes, 28 entries, 28 matches,
12 placements, and two announcements. Three divisions use round robin, two
use knockout, and two use timed ranking. The fixture includes 14 completed,
one live, and 13 scheduled matches.

This seed is opt-in and development-only. The normal seed continues to
populate `versport-demo`. The School Sports path creates the new event and its
rows in one tenant-scoped transaction, then skips an already initialized
event. Reruns preserve edits and intentional deletions. It requires the
existing local demo users `eventadmin`, `scorekeeper`, and `teammanager`.
The latter manages Red. The school-only `schoolmanager` account manages Blue
and Green. Supply its password through the local environment as
`SEED_SCHOOL_STAFF_PASSWORD` (at least 12 characters). Keep it out of source
control and logs. A rerun does not change account passwords.

Before writing, inspect the running API's database host and its PostgreSQL
container and volume. Set `DATABASE_URL` to the verified local database owner
connection. Set `SEED_SCHOOL_EXPECTED_CLUSTER_ID` from the target database's
`pg_control_system().system_identifier` and `SEED_SCHOOL_EXPECTED_DEMO_ID` from
the running API's `GET /api/v1/public/e/versport-demo`. Compare that event ID
with the database before running the seed. The seed enforces both identifiers.
The existing local S3 settings provide the endpoint and public asset URL.
Upload the fixture assets to the existing MinIO public bucket before inserting
the event. The upload uses the existing event key layout and preserves existing
objects at those keys.

```powershell
$env:SEED_SCHOOL_SPORTS = 'true'
node --env-file=.env --import ./packages/database/node_modules/tsx/dist/loader.mjs packages/database/scripts/upload-school-sports-assets.ts
node --env-file=.env --import ./packages/database/node_modules/tsx/dist/loader.mjs packages/database/prisma/seed.ts
Remove-Item Env:SEED_SCHOOL_SPORTS
```

If the host PostgreSQL port resolves to a different server, use the existing
local migrate image on the running API's Docker network. Compile the seed
into a temporary directory with the same TypeScript options as
`apps/api/Dockerfile`, bind it read-only to `/app/packages/database/dist/seed`,
and run `node packages/database/dist/seed/prisma/seed.js`. Pass the same
opt-in and verification variables, set `NODE_ENV=development` explicitly,
and use the verified container database URL. If the public S3 URL is
host-only, set `SEED_SCHOOL_ASSET_CHECK_BASE` to the matching internal public
bucket URL. Browser-facing URLs still use `S3_PUBLIC_BASE_URL`.

Real Mode reads PostgreSQL through the running API. Mock Mode uses the
generated snapshot, with local artwork and existing Mock credentials.
Use `event-admin`, `school-scorekeeper`, `team-manager`, or `school-manager` for the
respective Mock roles. Regenerate after changing the canonical seed inputs:

```powershell
node --import ./packages/database/node_modules/tsx/dist/loader.mjs packages/database/scripts/generate-school-sports-mock.ts
```

- Real event on [port 3001](http://localhost:3001/e/school-sports-2569).
- Mock event on [port 3000](http://localhost:3000/e/school-sports-2569).

### Existing university fixture

**ตามเงื่อนไข** ใช้ seed เฉพาะเมื่อยืนยันฐานข้อมูล local และยืนยันว่า slug `versport-demo` กับบัญชีของ seed เป็นข้อมูลสาธิตหรือยังไม่มีอยู่ Seed เพิ่มข้อมูลตามคีย์เดิม และอัปเดต QR placeholder ของนักกีฬาสาธิตรุ่นเก่า ตรวจเงื่อนไขของ seed ก่อนรันบนฐานที่มีข้อมูลจริง Seed นี้ไม่ต้องใช้ object storage และไม่ต้องรันทุกวัน

```powershell
node --env-file=.env --import ./packages/database/node_modules/tsx/dist/loader.mjs packages/database/prisma/seed.ts
```

ข้อมูล Real Mode คือ **กีฬาสาธิต Versport ประจำปี 2569** (`versport-demo`) ของมหาวิทยาลัยราชภัฏนครปฐม บัญชีที่ seed รองรับคือ `superadmin`, `eventadmin`, `teammanager` (ทีม RED) และ `scorekeeper` หากตั้ง `SEED_ADMIN_PASSWORD` และ `SEED_STAFF_PASSWORD` ให้เก็บไว้ในเครื่อง ค่าที่ตั้งมีผลต่อบัญชีที่เพิ่งสร้าง การรันซ้ำไม่เปลี่ยนรหัสผ่านบัญชีเดิม

## E. หลัง Docker configuration เปลี่ยน

**ตามเงื่อนไข** ใช้ `pnpm.cmd infra:up` เพื่อให้ Compose อัปเดตเฉพาะ infrastructure ที่ configuration เปลี่ยน สำหรับ workflow ที่รัน API และ worker บน host ให้ restart watch process หลังเปลี่ยน environment โดยไม่ต้อง build Docker image ใหม่

Compose profile `app` ใช้สำหรับจำลอง production และมี job `migrate` ที่ผูกกับ PostgreSQL ของ Compose project โปรไฟล์นี้ deploy migration และเปิด seed โดยค่าเริ่มต้น ตรวจฐานข้อมูลและตั้ง `SEED_ON_START=false` ถ้าไม่ได้ตั้งใจ seed โปรไฟล์นี้ใช้พอร์ตเว็บ/API ร่วมกับ host workflow และไม่ได้ใช้ในการตรวจครั้งนี้

**ปิดงาน** กด Ctrl+C ในหน้าต่างเว็บ, API และ worker หากต้องการหยุด infrastructure จาก Compose ให้ใช้ `docker compose -f infra/docker-compose.dev.yml stop` ข้อมูลจะอยู่ใน named volumes ของ project เดิม เก็บ PostgreSQL และ MinIO volumes ไว้ และตรวจ project name กับ port mapping ก่อนสตาร์ตครั้งถัดไป

## F. พัฒนา frontend แบบ Mock

**ตามเงื่อนไข** ใช้ PowerShell ใหม่และรันจาก root

```powershell
$env:NEXT_PUBLIC_VERSPORT_TRANSPORT = 'mock'
pnpm.cmd dev:web
```

ถ้าพอร์ต 3000 ถูกใช้งาน ใช้ PowerShell ที่ตั้ง Mock Mode แล้วเปิด instance แยกแบบที่ตรวจสอบครั้งนี้

```powershell
$env:VERSPORT_NEXT_DIST_DIR = 'build/mock-dev'
pnpm.cmd --filter @versport/web exec next dev -p 3002
```

เว็บ Mock ตามค่าเริ่มต้นเปิดที่ http://localhost:3000 และตัวอย่าง instance แยกเปิดที่ http://localhost:3002 ข้อมูล NPRU Sport Games ที่ `/e/npru-games` มาจาก fixture ของ frontend ส่วน `versport-demo` ใช้ข้อมูล PostgreSQL ผ่าน API ใน Real Mode หาก Real Mode โหลดข้อมูลไม่ได้ ให้ตรวจ `/health`, พอร์ต API และ slug ที่ API ส่งกลับก่อน หากเจอ syntax error ที่บรรทัด `export interface` ให้ตรวจ merge markers ในไฟล์ตามที่ compiler ระบุ

## ขอบเขตที่ตรวจสอบ

Real Mode เปิดไดเรกทอรีและหน้างานจาก PostgreSQL ผ่าน API รวมถึงตรวจ login, หน้า Event Admin และรายการงานของ Scorekeeper แบบอ่านข้อมูล หน้า Team Manager ใน Real Mode ปัจจุบันเปิดหน้าธีมแบบอ่านอย่างเดียว ส่วน Team Workspace ที่แสดงกีฬาและทีมยังอยู่ใน Mock Mode การตรวจครั้งนี้ไม่ได้ส่งผลการแข่งขันหรือแก้ข้อมูลผ่านหน้าจอ
