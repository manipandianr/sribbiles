$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dbPath = Join-Path $root ".mongodb-data"
if (!(Test-Path $dbPath)) { New-Item -ItemType Directory -Path $dbPath | Out-Null }

Write-Host "Starting SCRIBBILES services..." -ForegroundColor Green

$mongod = "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe"
if (Test-Path $mongod) {
  Start-Process -FilePath $mongod -ArgumentList "--dbpath `"$dbPath`" --port 27017" -WindowStyle Minimized
  Start-Sleep -Seconds 2
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$root\backend`"; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$root\frontend`"; npm run dev"

Write-Host "Storefront: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Backend API: http://localhost:5000/api/health" -ForegroundColor Cyan
Write-Host "Admin Login: http://localhost:5173/admin/login" -ForegroundColor Yellow
