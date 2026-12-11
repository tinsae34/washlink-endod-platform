# Apply Ethiopian Theme to Mesaqa App
# This script replaces the modern theme with traditional Ethiopian design

Write-Host "🇪🇹 Applying Ethiopian Theme to Mesaqa App" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

$projectRoot = $PSScriptRoot

# Check if Ethiopian files exist
if (-not (Test-Path "$projectRoot\src\components\Layout-Ethiopian.jsx")) {
    Write-Host "❌ Error: Layout-Ethiopian.jsx not found!" -ForegroundColor Red
    Write-Host "Please ensure all Ethiopian theme files are present." -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path "$projectRoot\src\pages\Home-Ethiopian.jsx")) {
    Write-Host "❌ Error: Home-Ethiopian.jsx not found!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "$projectRoot\src\pages\Menu-Ethiopian.jsx")) {
    Write-Host "❌ Error: Menu-Ethiopian.jsx not found!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "$projectRoot\src\pages\Cart-Ethiopian.jsx")) {
    Write-Host "❌ Error: Cart-Ethiopian.jsx not found!" -ForegroundColor Red
    exit 1
}

Write-Host "📋 Step 1: Backing up current files..." -ForegroundColor Cyan

# Backup current files
try {
    Copy-Item "$projectRoot\src\components\Layout.jsx" "$projectRoot\src\components\Layout-Modern.jsx.bak" -Force -ErrorAction SilentlyContinue
    Copy-Item "$projectRoot\src\pages\Home.jsx" "$projectRoot\src\pages\Home-Modern.jsx.bak" -Force -ErrorAction SilentlyContinue
    Copy-Item "$projectRoot\src\pages\Menu.jsx" "$projectRoot\src\pages\Menu-Modern.jsx.bak" -Force -ErrorAction SilentlyContinue
    Copy-Item "$projectRoot\src\pages\Cart.jsx" "$projectRoot\src\pages\Cart-Modern.jsx.bak" -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Backup completed" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Warning: Could not create backup (files may not exist yet)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎨 Step 2: Applying Ethiopian theme..." -ForegroundColor Cyan

# Apply Ethiopian theme
try {
    Copy-Item "$projectRoot\src\components\Layout-Ethiopian.jsx" "$projectRoot\src\components\Layout.jsx" -Force
    Copy-Item "$projectRoot\src\pages\Home-Ethiopian.jsx" "$projectRoot\src\pages\Home.jsx" -Force
    Copy-Item "$projectRoot\src\pages\Menu-Ethiopian.jsx" "$projectRoot\src\pages\Menu.jsx" -Force
    Copy-Item "$projectRoot\src\pages\Cart-Ethiopian.jsx" "$projectRoot\src\pages\Cart.jsx" -Force
    Write-Host "✅ Ethiopian theme applied successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error applying theme: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Step 3: Building application..." -ForegroundColor Cyan

try {
    npm run build
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Build completed successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Build failed. Please check for errors above." -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Build error: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "✨ Ethiopian Theme Applied Successfully! 🇪🇹" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Your app now features:" -ForegroundColor Cyan
Write-Host "   • Traditional Ethiopian orange color (#E85D30)" -ForegroundColor White
Write-Host "   • Circular food images (like your flyer)" -ForegroundColor White
Write-Host "   • Warm cream background (#FDF8F3)" -ForegroundColor White
Write-Host "   • Bilingual text (Amharic + English)" -ForegroundColor White
Write-Host "   • Decorative Ethiopian patterns" -ForegroundColor White
Write-Host "   • 8 Test Ethiopian dishes integrated" -ForegroundColor White
Write-Host "   • Complete checkout system" -ForegroundColor White
Write-Host ""
Write-Host "📋 Test Foods Included:" -ForegroundColor Yellow
Write-Host "   1. አገልግል (Agelgel) - 350 ብር" -ForegroundColor Gray
Write-Host "   2. ክትፎ (Kitfo) - 400 ብር" -ForegroundColor Gray
Write-Host "   3. ሽሮ (Shiro) - 100 ብር" -ForegroundColor Gray
Write-Host "   4. በያይነት (Beyaynet) - 120 ብር" -ForegroundColor Gray
Write-Host "   5. ፓስታ (Pasta) - 150 ብር" -ForegroundColor Gray
Write-Host "   6. ፍርፍር (Firfir) - 100 ብር" -ForegroundColor Gray
Write-Host "   7. ምስር (Misir) - 120 ብር" -ForegroundColor Gray
Write-Host "   8. ዶሮ ወጥ (Doro Wet) - 350 ብር" -ForegroundColor Gray
Write-Host ""
Write-Host "🚀 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Test locally: npm run dev" -ForegroundColor White
Write-Host "   2. Deploy to cPanel:" -ForegroundColor White
Write-Host "      • Upload dist/* files to /home/washlius/msaqa.washlinnk.com/" -ForegroundColor Gray
Write-Host "   3. Visit: https://msaqa.washlinnk.com" -ForegroundColor White
Write-Host "   4. Test in Telegram Mini App" -ForegroundColor White
Write-Host ""
Write-Host "💡 To revert to modern theme:" -ForegroundColor Cyan
Write-Host "   .\restore-modern-theme.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "🎉 Enjoy your authentic Ethiopian-themed app!" -ForegroundColor Green
