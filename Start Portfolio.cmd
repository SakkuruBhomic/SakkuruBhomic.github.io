@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 18 or newer, then run this launcher again.
  pause
  exit /b 1
)
node.exe server.cjs --open
if errorlevel 1 pause
