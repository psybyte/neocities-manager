# Neocities Manager UI Launcher (PowerShell)
$pythonPath = "C:\Users\didac\AppData\Local\Programs\Python\Python312\python.exe"
$serverScript = Join-Path $PSScriptRoot "server.py"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Neocities Manager Web UI..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "The UI will open in your browser at:" -ForegroundColor Yellow
Write-Host "http://localhost:8080" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start server and open browser
Start-Process "http://localhost:8080"
& $pythonPath $serverScript
