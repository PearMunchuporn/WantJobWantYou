@echo off
cd /d "%~dp0"
start "database" cmd /k "services\ats\.venv\Scripts\python.exe db.py run mysql redis minio"
services\ats\.venv\Scripts\python.exe db.py wait mysql redis minio
if errorlevel 1 pause & exit /b 1
start "auth" /D "%~dp0services\auth" cmd /k ".venv\Scripts\python -m uvicorn app.main:app --port 8012"
start "profile" /D "%~dp0services\profile" cmd /k ".venv\Scripts\python -m uvicorn app.main:app --port 8013"
start "job" /D "%~dp0services\job" cmd /k ".venv\Scripts\python -m uvicorn app.main:app --port 8014"
start "application" /D "%~dp0services\application" cmd /k ".venv\Scripts\python -m uvicorn app.main:app --port 8015"
start "website" /D "%~dp0frontend" cmd /k "npm run dev"
