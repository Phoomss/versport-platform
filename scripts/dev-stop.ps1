$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$env:SEED_ON_START = 'false'
docker compose --env-file .env -f infra/docker-compose.yml -f scripts/docker-compose.local.yml stop
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
