@echo off
rem Starts the Driftgate galaxy server. First time only: run setup.bat.
cd /d "%~dp0"
node server.js %*
pause
