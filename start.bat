@echo off
echo ========================================================
echo        Starting VeriDoc Unified Application
echo        Frontend + Backend at http://localhost:8000
echo ========================================================

cd /d "%~dp0frontend"
if not exist "dist" (
    echo Building frontend static assets...
    call npm run build
)

cd /d "%~dp0backend"
echo Launching VeriDoc Server on http://localhost:8000...
start "" http://localhost:8000

if exist "venv\Scripts\python.exe" (
    venv\Scripts\python.exe main.py
) else (
    python main.py
)
pause
