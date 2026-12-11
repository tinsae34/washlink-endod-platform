# Restore Modern Dark Theme
# This script restores the previous modern theme

Write-Host "🔄 Restoring Modern Theme" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = $PSScriptRoot

# Check if backup files exist
if (-not (Test-Path "$projectRoot\src\components\Layout-Modern.jsx.bak")) {
    Write-Host "❌ Error: No backup found!" -ForegroundColor Red
    Write-Host "Cannot restore modern theme without backup files." -ForegroundColor Yellow
    exit 1
}

Write-Host "📋 Restoring from backup..." -ForegroundColor Cyan

try {
    Copy-Item "$projectRoot\src\components\Layout-Modern.jsx.bak" "$projectRoot\src\components\Layout.jsx" -Force
    Copy-Item "$projectRoot\src\pages\Home-Modern.jsx.bak" "$projectRoot\src\pages\Home.jsx" -Force
    Write-Host "✅ Modern theme restored" -ForegroundColor Green
} catch {
    Write-Host "❌ Error restoring theme: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Rebuilding application..." -ForegroundColor Cyan

npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Modern theme restored successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🚀 Deploy the new build to see changes." -ForegroundColor Cyan
} else {
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}
