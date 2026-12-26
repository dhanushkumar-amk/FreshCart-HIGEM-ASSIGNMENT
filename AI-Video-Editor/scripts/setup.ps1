$ErrorActionPreference = "Stop"
Write-Host "Setting up AI-Video-Editor workspace..." -ForegroundColor Cyan
if (-not (Test-Path ".venv")) {
  python -m venv .venv
}
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm install
powershell -ExecutionPolicy Bypass -File scripts/check_environment.ps1
