$ErrorActionPreference = "Continue"
Write-Host "=== AI Video Editing Workspace Diagnostic ===" -ForegroundColor Cyan

function Check-Tool($name, $cmd) {
  try {
    $out = Invoke-Expression $cmd 2>$null | Select-Object -First 1
    if ($out) {
      Write-Host "[OK] $name : $out" -ForegroundColor Green
      return $true
    }
  } catch {}
  Write-Host "[MISSING] $name" -ForegroundColor Red
  return $false
}

Check-Tool "Node.js" "node -v" | Out-Null
Check-Tool "npm" "npm -v" | Out-Null
Check-Tool "Git" "git --version" | Out-Null
Check-Tool "Python" "python --version" | Out-Null
Check-Tool "FFmpeg" "ffmpeg -version" | Out-Null
Check-Tool "FFprobe" "ffprobe -version" | Out-Null
Check-Tool "NVIDIA GPU" "nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader" | Out-Null

$venvPy = Join-Path $PSScriptRoot "..\.venv\Scripts\python.exe"
if (Test-Path $venvPy) {
  Write-Host "[OK] Python venv found: $venvPy" -ForegroundColor Green
  & $venvPy -c "
pkgs = ['faster_whisper','scenedetect','cv2','moviepy','PIL','numpy','librosa','soundfile','pytest']
for p in pkgs:
    try:
        __import__(p)
        print(f'[OK] python package: {p}')
    except Exception as e:
        print(f'[MISSING] python package: {p} ({e})')
"
} else {
  Write-Host "[MISSING] Python venv (.venv)" -ForegroundColor Red
}

$remotionCli = Join-Path $PSScriptRoot "..\node_modules\.bin\remotion.cmd"
if (Test-Path $remotionCli) {
  Write-Host "[OK] Remotion CLI installed" -ForegroundColor Green
} else {
  Write-Host "[MISSING] Remotion CLI (run npm install)" -ForegroundColor Red
}

$skillCount = (Get-ChildItem -Path (Join-Path $PSScriptRoot "..\.agent\skills") -Directory -ErrorAction SilentlyContinue).Count
Write-Host "[INFO] Workspace skills found: $skillCount" -ForegroundColor Cyan
