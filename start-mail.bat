@echo off
cd /d "%~dp0"
start "mailpit" cmd /k "services\ats\.venv\Scripts\python.exe db.py run mailpit"
services\ats\.venv\Scripts\python.exe db.py wait mailpit
if errorlevel 1 pause & exit /b 1
start "notification" /D "%~dp0services\notification" cmd /k ".venv\Scripts\python -m uvicorn app.main:app --port 8016"