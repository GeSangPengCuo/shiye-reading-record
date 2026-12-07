@echo off
cd /d %~dp0
echo Running backend smoke tests...
echo Make sure start-backend.bat is already running.
node test-api.js
pause
