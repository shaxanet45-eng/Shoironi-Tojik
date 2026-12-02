@echo off
chcp 65001 >nul
title Shoironi Tojik
cd /d "%~dp0shoironai"

rem Find Node.js (PATH first, then the default install folder)
set "NODE=node"
where node >nul 2>nul || set "NODE=C:\Program Files\nodejs\node.exe"
if not "%NODE%"=="node" if not exist "%NODE%" (
  echo Node.js is not installed. Get it from https://nodejs.org
  pause
  exit /b 1
)

rem Already running? Just open the browser.
netstat -ano | findstr /r /c:":3000 .*LISTENING" >nul
if not errorlevel 1 (
  start "" http://localhost:3000
  exit /b 0
)

rem Open the browser once the server has had a moment to start
start "" /b cmd /c "timeout /t 5 /nobreak >nul & start "" http://localhost:3000"

echo Starting Shoironi Tojik... (close this window to stop it)
"%NODE%" server.js
pause
