@echo off
echo ========================================
echo   Mesaqa Store APK Builder
echo ========================================
echo.

echo Checking EAS CLI installation...
call eas --version >nul 2>&1
if errorlevel 1 (
    echo EAS CLI not found. Installing...
    call npm install -g eas-cli
    if errorlevel 1 (
        echo Failed to install EAS CLI
        echo Please run: npm install -g eas-cli
        pause
        exit /b 1
    )
) else (
    echo EAS CLI is installed
)

echo.
echo Checking login status...
call eas whoami >nul 2>&1
if errorlevel 1 (
    echo Not logged in. Please login to Expo...
    call eas login
    if errorlevel 1 (
        echo Login failed
        pause
        exit /b 1
    )
) else (
    echo Already logged in
)

echo.
echo ========================================
echo   Starting APK Build
echo ========================================
echo.
echo This will take 15-20 minutes...
echo You can close this window and check status at:
echo https://expo.dev/accounts/[your-account]/projects/mesaqa-shop-stock/builds
echo.

call eas build --platform android --profile production

if errorlevel 1 (
    echo.
    echo ========================================
    echo   Build Failed
    echo ========================================
    echo Please check the error message above
    pause
    exit /b 1
) else (
    echo.
    echo ========================================
    echo   Build Started Successfully!
    echo ========================================
    echo.
    echo The build is running in the cloud.
    echo You will receive a download link when it completes.
    echo.
    echo Check build status at:
    echo https://expo.dev
    echo.
)

pause
