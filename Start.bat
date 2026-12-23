@echo off
setlocal
cd /d "%~dp0"
echo SmartFix AI - Local edition
if not exist "frontend\dist\index.html" (
 echo Extract the entire ZIP first.
 goto fail
)
if not exist ".venv\Scripts\python.exe" (
 python -m venv .venv
 if errorlevel 1 py -3 -m venv .venv
)
if not exist ".venv\Scripts\python.exe" goto fail
if not exist ".venv\installed.ok" (
 echo Installing packages in this project only. Internet is required on first use.
 ".venv\Scripts\python.exe" -m pip install -r requirements.txt
 if errorlevel 1 goto fail
 echo OK> ".venv\installed.ok"
)
set OPEN_BROWSER=1
echo Open http://127.0.0.1:8765 and keep this window open. Ctrl+C stops the server.
".venv\Scripts\python.exe" -m backend.main
if errorlevel 1 goto fail
exit /b 0
:fail
echo Startup failed. Check the message above and README.md.
pause
exit /b 1
