@echo off
echo ==========================================
echo      FARMSHARE - START SERVER
echo ==========================================
echo.

cd /d C:\Users\ogaso\Desktop\farmshare

:: Create venv if missing
if not exist "venv" (
    echo [1/5] Creating virtual environment...
    python -m venv venv
)

:: Activate venv
echo [2/5] Activating virtual environment...
call venv\Scripts\activate.bat

:: Install deps
echo [3/5] Installing dependencies...
pip install -q django djangorestframework djangorestframework-simplejwt django-cors-headers django-filter python-dotenv

:: Fix settings to SQLite (one-time)
echo [4/5] Checking database config...
powershell -Command "(Get-Content backend\farmshare_project\settings.py) -replace 'django.db.backends.oracle', 'django.db.backends.sqlite3' -replace \"'NAME': os.getenv\('ORACLE_NAME', 'ORCLPDB1'\)\", \"'NAME': BASE_DIR / 'db.sqlite3'\" | Set-Content backend\farmshare_project\settings.py"

:: Run Django
echo [5/5] Starting server...
echo.
echo ==========================================
echo  API:     http://127.0.0.1:8000/api/
echo  Admin:   http://127.0.0.1:8000/admin/
echo ==========================================
echo.

cd backend
python manage.py makemigrations farmshare
python manage.py migrate
python manage.py runserver

pause