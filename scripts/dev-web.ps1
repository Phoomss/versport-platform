$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$env:NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real'
$env:VERSPORT_API_INTERNAL_ORIGIN = 'http://127.0.0.1:4000'
$env:VERSPORT_NEXT_DIST_DIR = 'build/real-dev'
pnpm.cmd --filter @versport/web exec next dev -p 3001
exit $LASTEXITCODE
