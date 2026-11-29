# Run this once from the website folder to download and self-host the hero videos
# PowerShell: Right-click → Run with PowerShell

$outputDir = "$PSScriptRoot\public\videos"
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$videos = @(
    @{
        url  = "https://cdn.pixabay.com/video/2020/07/13/44884-440308182_large.mp4"
        file = "hero-laundry-machine.mp4"
    },
    @{
        url  = "https://cdn.pixabay.com/video/2021/09/24/89492-619299590_large.mp4"
        file = "hero-clothes-fold.mp4"
    },
    @{
        url  = "https://cdn.pixabay.com/video/2020/04/08/35789-406816480_large.mp4"
        file = "hero-home-cleaning.mp4"
    },
    @{
        url  = "https://cdn.pixabay.com/video/2019/11/14/28988-373226720_large.mp4"
        file = "hero-car-wash.mp4"
    }
)

foreach ($v in $videos) {
    $dest = Join-Path $outputDir $v.file
    if (Test-Path $dest) {
        Write-Host "Already exists: $($v.file)" -ForegroundColor Yellow
    } else {
        Write-Host "Downloading $($v.file)..." -ForegroundColor Cyan
        Invoke-WebRequest -Uri $v.url -OutFile $dest -UseBasicParsing
        Write-Host "Done: $($v.file)" -ForegroundColor Green
    }
}

Write-Host "`nAll videos saved to: $outputDir" -ForegroundColor Green
