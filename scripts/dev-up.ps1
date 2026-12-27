param([switch]$Rebuild)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$env:SEED_ON_START = 'false'
$env:NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real'
$env:DOCKER_CORS_ORIGINS = 'http://localhost,http://localhost:3001,http://localhost:3003'
$files = @('--env-file', '.env', '-f', 'infra/docker-compose.yml', '-f', 'scripts/docker-compose.local.yml')
if (!(Test-Path .env) -or !(Test-Path scripts/docker-compose.local.yml)) { throw 'Local .env or Compose override is missing' }
$config = (docker compose @files config --format json | Out-String) | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'Compose configuration failed' }
if ($config.name -ne 'versport' -or $config.volumes.postgres_data.name -ne 'versport-local_postgres_dev_data' -or $config.volumes.minio_data.name -ne 'versport-dev_minio_dev_data' -or $config.services.migrate.environment.SEED_ON_START -cne 'false') { throw 'Unexpected database, storage or seed configuration' }
foreach ($volume in 'versport-local_postgres_dev_data','versport-dev_minio_dev_data','versport-dev_redis_dev_data') {
  docker volume inspect $volume *> $null
  if ($LASTEXITCODE -ne 0) { throw "Required volume missing: $volume" }
  $containers = @(docker ps --filter "volume=$volume" --format '{{.Names}}')
  foreach ($container in $containers) {
    if ($container -notin @('versport-postgres-1','versport-minio-1','versport-redis-1')) { throw "Volume $volume is in use by $container" }
  }
}
$currentVolume = docker inspect versport-postgres-1 --format '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Name}}{{end}}{{end}}' 2>$null
if ($currentVolume -ne 'versport-local_postgres_dev_data') {
  docker compose @files stop
  if ($LASTEXITCODE -ne 0) { throw 'Could not stop existing stack' }
}
docker compose @files up -d postgres
if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL failed to start' }
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  docker exec versport-postgres-1 sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"' *> $null
  if ($LASTEXITCODE -eq 0) { $ready = $true; break }
  Start-Sleep -Seconds 2
}
if (!$ready) { throw 'PostgreSQL did not become ready' }
$clusterId = 'SELECT system_identifier FROM pg_control_system();' | docker exec -i versport-postgres-1 sh -c 'psql -X -At -U $POSTGRES_USER -d $POSTGRES_DB'
if ($LASTEXITCODE -ne 0 -or ($clusterId | Out-String).Trim() -ne '7720913240562716706') { throw 'Unexpected PostgreSQL cluster ID' }
$upArgs = @('up','-d')
if ($Rebuild) { $upArgs += '--build' }
docker compose @files @upArgs
if ($LASTEXITCODE -ne 0) { throw 'Compose startup failed' }
docker compose @files ps -a
