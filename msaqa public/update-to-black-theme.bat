@echo off
echo ========================================
echo Updating Mesaqa to Black Background
echo ========================================
echo.

REM Update CSS
powershell -Command "(Get-Content src\index.css) -replace 'background-color: #FDF8F3', 'background-color: #000000' -replace 'background-color: #1a1a1a', 'background-color: #000000' | Set-Content src\index.css"

echo [OK] CSS updated to black background
echo.

REM Apply theme
copy "src\components\Layout-Ethiopian.jsx" "src\components\Layout.jsx" >nul 2>&1
copy "src\pages\Home-Ethiopian.jsx.new" "src\pages\Home.jsx" >nul 2>&1
if not exist "src\pages\Home-Ethiopian.jsx.new" (
    copy "src\pages\Home-Ethiopian.jsx" "src\pages\Home.jsx" >nul 2>&1
)
copy "src\pages\Menu-Ethiopian.jsx" "src\pages\Menu.jsx" >nul 2>&1
copy "src\pages\Cart-Ethiopian.jsx" "src\pages\Cart.jsx" >nul 2>&1

echo [OK] Ethiopian theme files applied
echo.

echo ========================================
echo Black theme ready!
echo ========================================
echo.
echo Changes made:
echo   - Background: Black (#000000)
echo   - Cards: Dark zinc (#18181b)
echo   - Text: White with orange accents
echo   - Ethiopian orange color preserved
echo.
echo Next step: npm run dev
echo.
pause
