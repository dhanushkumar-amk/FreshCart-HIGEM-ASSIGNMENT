param(
  [Parameter(Mandatory=$true)][string]$Composition,
  [Parameter(Mandatory=$true)][string]$Output,
  [int]$Crf = 20,
  [int]$Fps = 0,
  [string]$Codec = "h264"
)

$ErrorActionPreference = "Stop"
$outDir = Split-Path -Parent $Output
if ($outDir -and -not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Force -Path $outDir | Out-Null
}

$argsList = @("remotion", "render", $Composition, $Output, "--codec=$Codec", "--crf=$Crf", "--overwrite")
if ($Fps -gt 0) {
  $argsList += "--fps=$Fps"
}

Write-Host "Rendering $Composition -> $Output ..." -ForegroundColor Cyan
& npx @argsList
if ($LASTEXITCODE -ne 0) {
  throw "Remotion render failed with exit code $LASTEXITCODE"
}

if (-not (Test-Path $Output)) {
  throw "Expected output file not found: $Output"
}

$venvPy = Join-Path $PSScriptRoot "..\.venv\Scripts\python.exe"
if (Test-Path $venvPy) {
  & $venvPy (Join-Path $PSScriptRoot "validate_video.py") $Output
} else {
  $size = (Get-Item $Output).Length
  Write-Host "Rendered $Output ($size bytes)" -ForegroundColor Green
}
