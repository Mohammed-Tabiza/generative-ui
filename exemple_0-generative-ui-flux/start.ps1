param(
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

$Root = $PSScriptRoot
$BackendDir = Join-Path $Root "backend"
$FrontendDir = Join-Path $Root "frontend"
$FrontendUrl = "http://127.0.0.1:5173"

if (-not (Test-Path (Join-Path $BackendDir "main.py"))) {
    throw "Backend introuvable: $BackendDir"
}

if (-not (Test-Path (Join-Path $FrontendDir "package.json"))) {
    throw "Frontend introuvable: $FrontendDir"
}

Write-Host "Demarrage du backend FastAPI sur http://localhost:8000"
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location -LiteralPath '$BackendDir'; uv run python main.py"
)

Write-Host "Demarrage du frontend Vite sur $FrontendUrl"
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location -LiteralPath '$FrontendDir'; npm run dev"
)

if (-not $NoBrowser) {
    Start-Sleep -Seconds 2
    Start-Process $FrontendUrl
}

Write-Host ""
Write-Host "Application lancee."
Write-Host "Frontend: $FrontendUrl"
Write-Host "Backend:  http://localhost:8000"
