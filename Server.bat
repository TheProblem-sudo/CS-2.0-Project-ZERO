@echo off
setlocal
title PROJECT ZERO SERVER
set "LAUNCHER=%TEMP%\PZServerLauncher.ps1"
set "LAUNCHER_URL=https://raw.githubusercontent.com/TheProblem-sudo/CS-2.0-Project-ZERO/main/Serwer/launcher.ps1"

echo.
echo ==============================================
echo          PROJECT ZERO SERVER
echo ==============================================
echo.
echo Downloading the latest server launcher...
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; Invoke-WebRequest -UseBasicParsing -Uri '%LAUNCHER_URL%' -OutFile '%LAUNCHER%'"
if errorlevel 1 (
  echo.
  echo ERROR: Could not download the launcher.
  echo Check your internet connection and try again.
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%LAUNCHER%"
if errorlevel 1 (
  echo.
  echo The server launcher stopped with an error.
  pause
)
endlocal
