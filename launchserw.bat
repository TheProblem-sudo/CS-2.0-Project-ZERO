@echo off
title PROJECT ZERO - LAN SERVER
cd /d "%~dp0Serwer"
echo.
echo PROJECT ZERO LAN SERVER
echo -----------------------
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed.
  echo Install the LTS version from https://nodejs.org/
  echo Then run launchserw.bat again.
  pause
  exit /b 1
)
node server.js
echo.
echo Server stopped.
pause
