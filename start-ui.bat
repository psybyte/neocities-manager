@echo off
REM Neocities Manager UI Launcher
echo ========================================
echo Starting Neocities Manager Web UI...
echo ========================================
echo.
echo The UI will open in your browser at:
echo http://localhost:8080
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Start the server
C:\Users\didac\AppData\Local\Programs\Python\Python312\python.exe "%~dp0server.py"

pause
