# Agent Box Setup Script
# Run this to set up everything for the first time

Write-Host "🤖 Agent Box Setup" -ForegroundColor Cyan
Write-Host "==================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js..." -NoNewline
try {
  $nodeVersion = node --version
  Write-Host " $nodeVersion ✓" -ForegroundColor Green
} catch {
  Write-Host " NOT FOUND" -ForegroundColor Red
  Write-Host "Install Node.js from https://nodejs.org/" -ForegroundColor Yellow
  exit 1
}

# Check if Python is installed
Write-Host "Checking Python..." -NoNewline
$pythonPath = "C:\Users\bysf1\AppData\Local\Programs\Python\Python312\python.exe"
if (Test-Path $pythonPath) {
  $pythonVersion = & $pythonPath --version
  Write-Host " $pythonVersion ✓" -ForegroundColor Green
} else {
  Write-Host " NOT FOUND" -ForegroundColor Red
  Write-Host "Install Python 3.12 from https://python.org/" -ForegroundColor Yellow
  exit 1
}

# Check if openwakeword is installed
Write-Host "Checking OpenWakeWord..." -NoNewline
$checkOww = & $pythonPath -c "import openwakeword; print('ok')" 2>$null
if ($checkOww -eq "ok") {
  Write-Host " Installed ✓" -ForegroundColor Green
} else {
  Write-Host " Installing..." -ForegroundColor Cyan
  & $pythonPath -m pip install openwakeword sounddevice --quiet
  Write-Host " OpenWakeWord installed ✓" -ForegroundColor Green
}

# Check if ffmpeg is installed
Write-Host "Checking ffmpeg..." -NoNewline
try {
  $ffmpegVersion = ffmpeg -version 2>$null | Select-Object -First 1
  if ($ffmpegVersion) {
    Write-Host " Installed ✓" -ForegroundColor Green
  } else {
    throw "Not found"
  }
} catch {
  Write-Host " NOT FOUND" -ForegroundColor Yellow
  Write-Host ""
  Write-Host "Install ffmpeg via chocolatey:" -ForegroundColor Cyan
  Write-Host "  choco install ffmpeg" -ForegroundColor Gray
  Write-Host "Or download from https://ffmpeg.org/download.html" -ForegroundColor Gray
}

# Check if .env exists
Write-Host "Checking .env file..." -NoNewline
if (Test-Path ".env") {
  Write-Host " Found ✓" -ForegroundColor Green
} else {
  Write-Host " Creating from .env.example..." -ForegroundColor Cyan
  Copy-Item ".env.example" ".env"
}

# Check Groq API key
Write-Host "Checking Groq API key..." -NoNewline
$groqKey = Get-Content ".env" | Select-String "GROQ_API_KEY"
if ($groqKey -match "gsk_") {
  Write-Host " Configured ✓" -ForegroundColor Green
} else {
  Write-Host " MISSING" -ForegroundColor Red
  Write-Host "Edit .env and add your GROQ_API_KEY" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================" -ForegroundColor Cyan
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Wake word: ""Hey Jarvis""" -ForegroundColor Cyan
Write-Host "To change it, edit src/wakeword_detect.py" -ForegroundColor Gray
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Install ffmpeg if missing (for audio recording)"
Write-Host "2. Run: npm start"
Write-Host ""
Write-Host "Say ""Hey Jarvis"" to wake up your agent!" -ForegroundColor Green
