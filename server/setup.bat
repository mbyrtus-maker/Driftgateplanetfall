@echo off
rem One-time setup: installs Playwright and the headless Chromium it drives.
cd /d "%~dp0"
call npm install
call npx playwright install chromium
echo.
echo Setup done. Copy config.example.json to config.json, set your galaxy code, then run start-server.bat.
pause
