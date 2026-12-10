@echo off
rem Planetfall sims on your PC. Double-click, or run from a terminal with options, e.g.
rem   run_sims.bat --games 200 --hours 48 --brood 1.5
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this again. & pause & exit /b 1)
if not exist node_modules\playwright (
  echo First run: installing Playwright and its Chromium, a few minutes...
  call npm install || (pause & exit /b 1)
  call npx playwright install chromium || (pause & exit /b 1)
)
node sim.js %*
pause
