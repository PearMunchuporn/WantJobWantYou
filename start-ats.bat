@echo off
cd /d "%~dp0"
start "mongo" cmd /k "services\ats\.venv\Scripts\python.exe db.py run mongo"
services\ats\.venv\Scripts\python.exe db.py wait mongo
if errorlevel 1 pause & exit /b 1
start "ats" /D "%~dp0services\ats" cmd /k ".venv\Scripts\python -m uvicorn app.main:app --port 8011"