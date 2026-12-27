$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$env:SEED_ON_START = 'false'
docker compose --env-file .env -f infra/docker-compose.yml -f scripts/docker-compose.local.yml ps -a
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
docker compose --env-file .env -f infra/docker-compose.yml -f scripts/docker-compose.local.yml run --rm --no-deps migrate node packages/database/node_modules/prisma/build/index.js migrate status --schema=packages/database/prisma/schema.prisma
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
curl.exe -fsS http://localhost:4000/health
