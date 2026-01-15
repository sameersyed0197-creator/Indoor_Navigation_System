@echo off
echo ========================================
echo   BLIND NAVIGATION SYSTEM - SETUP
echo ========================================
echo.

echo Step 1: Installing Python dependencies...
cd backend
pip install -r requirements.txt

echo.
echo ========================================
echo   INSTALLATION COMPLETE!
echo ========================================
echo.
echo To start the system:
echo 1. Run: python backend\app.py
echo 2. Open: frontend\index.html in browser
echo.
echo Backend will run on: http://localhost:5000
echo.
pause
