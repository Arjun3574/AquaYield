@echo off
title AquaYield System Launcher
color 0B

echo ========================================================
echo       💧 Starting AquaYield Smart Irrigation System
echo ========================================================
echo.

:: Start the Python Backend in a new window
echo [~] Booting up FastAPI Backend Server (Port 8000)...
start "AquaYield Backend API" cmd /k "cd backend && if exist venv\Scripts\activate (call venv\Scripts\activate) && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

:: Start the Node Frontend in a new window
echo [~] Booting up Frontend Web Service (Port 3000)...
start "AquaYield Frontend Dashboard" cmd /k "npx -y serve ./frontend -l 3000"

echo.
echo [!] Servers are starting up... Please wait 5 seconds...
timeout /t 5 >nul

echo [~] Launching Dashboard in your default Web Browser...
start "" "http://localhost:3000"

echo ========================================================
echo   ✅ All systems initialized! Close this window safely.
echo ========================================================
pause
