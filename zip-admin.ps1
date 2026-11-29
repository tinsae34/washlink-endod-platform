$src = 'c:\Users\kalu4\Music\washlink master last\admin-panel'
$dest = 'c:\Users\kalu4\Music\washlink master last\admin-panel-source.zip'

$items = Get-ChildItem -Path $src | Where-Object {
    $_.Name -notin @('node_modules', '.git') -and $_.Extension -ne '.zip'
}

Compress-Archive -Path $items.FullName -DestinationPath $dest -Force
Write-Host "Done! Created: $dest"
