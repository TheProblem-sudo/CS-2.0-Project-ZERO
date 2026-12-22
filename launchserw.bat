@echo off
title PROJECT ZERO - LAN SERVER
cd /d "%~dp0Serwer"
echo.
echo PROJECT ZERO LAN SERVER
echo -----------------------
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to host a PROJECT ZERO LAN server.
  echo.
  choice /C CN /N /M "Press C to download and install Node.js LTS, or N to cancel: "
  if errorlevel 2 (
    echo.
    echo Installation cancelled. No changes were made.
    pause
    exit /b 1
  )
  echo.
  echo Downloading the latest official Node.js LTS installer...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; try { $release = Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json'; $lts = $release | Where-Object { $_.lts } | Select-Object -First 1; if (-not $lts) { throw 'Could not find an LTS release.' }; $msi = Join-Path $env:TEMP ('node-' + $lts.version + '-x64.msi'); $url = 'https://nodejs.org/dist/' + $lts.version + '/node-' + $lts.version + '-x64.msi'; Write-Host ('Downloading ' + $url); Invoke-WebRequest -Uri $url -OutFile $msi; Write-Host 'Starting the official Node.js installer. Approve the Windows permission prompt if shown.'; $p = Start-Process -FilePath 'msiexec.exe' -ArgumentList @('/i', ('"' + $msi + '"'), '/passive', '/norestart') -Wait -PassThru; if ($p.ExitCode -ne 0) { throw ('Node.js installer exited with code ' + $p.ExitCode) }; Write-Host 'Node.js installation finished.' } catch { Write-Error $_; exit 1 }"
  if errorlevel 1 (
    echo.
    echo Could not download or install Node.js. Check your internet connection and try again.
    pause
    exit /b 1
  )
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
  where node >nul 2>nul
  if errorlevel 1 (
    echo.
    echo Node.js was installed, but this window cannot find node.exe yet.
    echo Close this window and run launchserw.bat again.
    pause
    exit /b 1
  )
)
echo Node.js:
node --version
echo.
node server.js
echo.
echo Server stopped.
pause
