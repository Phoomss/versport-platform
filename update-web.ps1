# Rebuild the web image from this checkout and update only the web service.
$ErrorActionPreference = 'Stop'

Push-Location -LiteralPath $PSScriptRoot
try {
    docker compose up -d --build --no-deps --wait --wait-timeout 120 web
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose could not update the web service (exit $LASTEXITCODE)."
    }

    docker compose ps web
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose could not report the web service status (exit $LASTEXITCODE)."
    }
}
finally {
    Pop-Location
}
