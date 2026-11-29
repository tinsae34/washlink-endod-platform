$base = 'c:\Users\kalu4\Music\washlink master last'

$jobs = @(
    @{ name = 'backend';         exclude = @('node_modules', '.git', 'venv', 'env', '__pycache__', '*.zip') },
    @{ name = 'driver';          exclude = @('node_modules', '.git', '*.zip') },
    @{ name = 'native';          exclude = @('node_modules', '.git', '.expo', 'dist', '*.zip') },
    @{ name = 'serviceprovider'; exclude = @('node_modules', '.git', '*.zip') },
    @{ name = 'website';         exclude = @('node_modules', '.git', '*.zip') }
)

foreach ($job in $jobs) {
    $src  = Join-Path $base $job.name
    $dest = Join-Path $base ($job.name + '-source.zip')

    Write-Host "Zipping $($job.name)..."

    $items = Get-ChildItem -Path $src | Where-Object {
        $exclude = $false
        foreach ($pattern in $job.exclude) {
            if ($_.Name -like $pattern) { $exclude = $true; break }
        }
        -not $exclude
    }

    if ($items) {
        Compress-Archive -Path $items.FullName -DestinationPath $dest -Force
        $sizeMB = [math]::Round((Get-Item $dest).Length / 1MB, 2)
        Write-Host "  Done -> $dest ($sizeMB MB)"
    } else {
        Write-Host "  No items found in $src"
    }
}

Write-Host ""
Write-Host "All zips complete!"
