@echo off
echo ========================================
echo Mesaqa Ethiopian Theme - Quick Test
echo ========================================
echo.

echo Checking files...
echo.

if exist "src\data\testFoods.js" (
    echo [OK] Test foods file exists
) else (
    echo [ERROR] Test foods file missing!
)

if exist "src\pages\Home-Ethiopian.jsx" (
    echo [OK] Home-Ethiopian.jsx exists
) else (
    echo [ERROR] Home-Ethiopian.jsx missing!
)

if exist "src\pages\Menu-Ethiopian.jsx" (
    echo [OK] Menu-Ethiopian.jsx exists
) else (
    echo [ERROR] Menu-Ethiopian.jsx missing!
)

if exist "src\pages\Cart-Ethiopian.jsx" (
    echo [OK] Cart-Ethiopian.jsx exists
) else (
    echo [ERROR] Cart-Ethiopian.jsx missing!
)

if exist "src\pages\Checkout.jsx" (
    echo [OK] Checkout.jsx exists
) else (
    echo [ERROR] Checkout.jsx missing!
)

if exist "src\components\Layout-Ethiopian.jsx" (
    echo [OK] Layout-Ethiopian.jsx exists
) else (
    echo [ERROR] Layout-Ethiopian.jsx missing!
)

echo.
echo ========================================
echo Applying Ethiopian theme...
echo ========================================
echo.

copy "src\components\Layout-Ethiopian.jsx" "src\components\Layout.jsx" >nul 2>&1
copy "src\pages\Home-Ethiopian.jsx" "src\pages\Home.jsx" >nul 2>&1
copy "src\pages\Menu-Ethiopian.jsx" "src\pages\Menu.jsx" >nul 2>&1
copy "src\pages\Cart-Ethiopian.jsx" "src\pages\Cart.jsx" >nul 2>&1

echo Ethiopian theme files copied!
echo.
echo ========================================
echo Installation Status
echo ========================================
echo.

if exist "node_modules" (
    echo [OK] node_modules exists
    echo.
    echo Ready to run!
    echo.
    echo To start dev server:
    echo   npm run dev
    echo.
    echo To build for production:
    echo   npm run build
) else (
    echo [WARNING] node_modules not found
    echo Please run: npm install
)

echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Run: npm run dev
echo 2. Open: http://localhost:5173
echo 3. Test: Browse menu, add to cart, checkout
echo.
echo For deployment guide, see:
echo   INTEGRATION_COMPLETE.md
echo.
pause
