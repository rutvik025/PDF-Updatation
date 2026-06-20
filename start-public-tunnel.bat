@echo off
title PDF Updates - Public Internet Sharing
echo ===================================================
echo   PDF Updates - Public Internet Sharing (Localtunnel)
echo ===================================================
echo.
echo Launching Express backend server...
start "PDF Updates Backend" cmd /c "cd backend && npm start"

echo.
echo ===================================================
echo  Starting Localtunnel secure public tunnel on port 5000...
echo  - Copy the URL generated below.
echo  - Open that URL on your mobile phone (cellular data / other networks).
echo  - Share that URL on LinkedIn or Email!
echo  - (Note: First time you open it, click "Click to Continue" on the security page).
echo ===================================================
echo.
npx localtunnel --port 5000
echo.
pause
