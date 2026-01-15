@echo off
echo ========================================
echo   TESTING MOBILE SETUP
echo ========================================
echo.

echo Step 1: Testing if backend is running...
curl http://localhost:5000/health
echo.

echo Step 2: Testing tunnel URL...
curl https://zlx30n8l-5000.inc1.devtunnels.ms/health
echo.

echo ========================================
echo If you see {"status":"ok"} above, it works!
echo If not, follow these steps:
echo.
echo 1. Make sure backend is running:
echo    python backend\app.py
echo.
echo 2. In VS Code, check Ports tab:
echo    - Port 5000 should be listed
echo    - Right-click -> Port Visibility -> Public
echo.
echo 3. Copy the new tunnel URL and update script.js
echo ========================================
pause
