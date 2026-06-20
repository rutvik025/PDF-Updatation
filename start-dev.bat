@echo off
title PDF Updates Launcher
echo ===================================================
echo             PDF Updates Launcher
echo ===================================================
echo.
echo Launching Express backend server...
start "PDF Updates Backend" cmd /c "cd backend && npm start"

echo Launching Vite frontend server...
start "PDF Updates Frontend" cmd /c "cd frontend && npm run dev"

echo.
echo ===================================================
echo  Services started!
echo  - Frontend UI: http://localhost:5173
echo  - Backend API: http://localhost:5000
echo ===================================================
echo.
pause
