# PowerShell Deployment Script for Backend
# Uploads backend files directly to VPS at 116.203.128.35

$VPS_IP = "116.203.128.35"
$VPS_USER = "root"  # Change this to your VPS username
$VPS_PATH = "/var/www/backend"  # Change this to your desired deployment path

Write-Host "Starting deployment to VPS: $VPS_IP"

# Read deployment URL/port from local .env (fallbacks keep script usable)
$PORT = "5000"
$BACKEND_API_URL = "http://${VPS_IP}:$PORT"
if (Test-Path ".env") {
    $envLines = Get-Content ".env"
    $portLine = $envLines | Where-Object { $_ -match '^PORT=' } | Select-Object -First 1
    $urlLine = $envLines | Where-Object { $_ -match '^BACKEND_API_URL=' } | Select-Object -First 1

    if ($portLine) {
        $PORT = ($portLine -split '=', 2)[1]
    }
    if ($urlLine) {
        $BACKEND_API_URL = ($urlLine -split '=', 2)[1]
    } else {
        $BACKEND_API_URL = "http://${VPS_IP}:$PORT"
    }
}

# Create deployment directory on VPS
Write-Host "Creating deployment directory on VPS..."
ssh $VPS_USER@$VPS_IP "mkdir -p $VPS_PATH"

# Upload backend files (excluding node_modules and other unnecessary files)
Write-Host "Uploading backend files..."

# Core files
scp package.json "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp package-lock.json "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp index.js "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp .env "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp config.example.js "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp README.md "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp sampleData.js "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp seedShops.js "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp test-chapa.js "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp telegramBot.js "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"

# Upload directories
scp -r controllers/ "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp -r models/ "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp -r routes/ "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp -r service/ "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
scp -r uploads/ "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"

Write-Host "Installing dependencies on VPS..."
ssh $VPS_USER@$VPS_IP "cd $VPS_PATH && npm install --production"

Write-Host "Setting up PM2 process manager..."
ssh $VPS_USER@$VPS_IP "cd $VPS_PATH && pm2 delete backend 2>/dev/null || true && pm2 start index.js --name backend"

Write-Host "Deployment completed successfully!"
Write-Host "Your backend is now running on: $BACKEND_API_URL"
