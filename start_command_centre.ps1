# Launch the F1 Race Engineering Command Centre (React + Starlette API)
Set-Location $PSScriptRoot
if (-not (Test-Path "frontend\dist\index.html")) {
    Write-Host "Building React frontend..." -ForegroundColor Cyan
    Push-Location frontend
    npm run build
    Pop-Location
}
Write-Host "Starting F1 Race Engineering Command Centre at http://localhost:8000" -ForegroundColor Green
.\venv\Scripts\python.exe api/server.py
