# Upload only .env to VPS backend path

$VPS_IP = "116.203.128.35"
$VPS_USER = "root"
$VPS_PATH = "/var/www/backend"

if (-not (Test-Path ".env")) {
    Write-Error ".env file not found in current directory."
    exit 1
}

Write-Host "Uploading .env to ${VPS_USER}@${VPS_IP}:${VPS_PATH}/.env ..."
ssh ${VPS_USER}@${VPS_IP} "mkdir -p $VPS_PATH"
scp ".env" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/.env"

if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to upload .env."
    exit 1
}

Write-Host ".env uploaded successfully."
Write-Host "Restarting PM2 process: backend ..."
ssh ${VPS_USER}@${VPS_IP} "pm2 restart backend"

if ($LASTEXITCODE -ne 0) {
    Write-Error ".env uploaded, but PM2 restart failed."
    exit 1
}

Write-Host "Done. .env uploaded and backend restarted."
