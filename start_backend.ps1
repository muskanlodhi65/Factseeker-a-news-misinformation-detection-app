# FactSeeker Backend Launcher
# Activates the Python venv and starts the FastAPI server on port 8000.
# Run from the repo root: .\start_backend.ps1

$ErrorActionPreference = "Stop"

$AgentsDir = Join-Path $PSScriptRoot "FactSeeker AI Agents"
$VenvPython = Join-Path $AgentsDir "venv\Scripts\python.exe"
$VenvUvicorn = Join-Path $AgentsDir "venv\Scripts\uvicorn.exe"

if (-not (Test-Path $VenvPython)) {
    Write-Error "Virtual environment not found at '$AgentsDir\venv'. Please create it first with: python -m venv venv"
    exit 1
}

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  FactSeeker AI Backend — FastAPI + Uvicorn" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host " Python : $VenvPython" -ForegroundColor Gray
Write-Host " Working directory : $AgentsDir" -ForegroundColor Gray
Write-Host " API URL : http://localhost:8000" -ForegroundColor Green
Write-Host " Docs URL: http://localhost:8000/docs" -ForegroundColor Green
Write-Host ""
Write-Host "Starting uvicorn server..." -ForegroundColor Yellow

# Change into the agents directory so that relative imports (src.*) resolve correctly
Set-Location $AgentsDir

& $VenvUvicorn src.api:app --host 0.0.0.0 --port 8000 --reload
