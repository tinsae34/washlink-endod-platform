# Deploy Bercha Backend with Sales Panel to VPS
# VPS: 116.203.128.35 | Path: /var/www/bercha-backend

$VPS_IP = "116.203.128.35"
$VPS_USER = "root"
$VPS_PATH = "/var/www/bercha-backend"

Write-Host "Deploying Bercha Backend (with Sales Panel)..." -ForegroundColor Cyan

# Sync backend files (exclude node_modules, uploads, .env)
wsl rsync -avz --progress `
  --exclude 'node_modules/' `
  --exclude 'uploads/' `
  --exclude '.env' `
  --exclude '.git/' `
  --exclude '*.tar.gz' `
  --exclude '*.zip' `
  ./ "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"

if ($LASTEXITCODE -eq 0) {
  Write-Host "Files uploaded successfully." -ForegroundColor Green

  # Install deps, create payment-files dir, restart PM2
  $remoteCmd = @"
cd $VPS_PATH
npm install --production
mkdir -p uploads/payment-files
pm2 restart bercha-backend || pm2 start index.js --name bercha-backend
pm2 save
echo 'Deployment complete'
"@

  wsl ssh "${VPS_USER}@${VPS_IP}" $remoteCmd
  Write-Host "Backend restarted via PM2." -ForegroundColor Green
} else {
  Write-Host "rsync failed. Check VPS connection." -ForegroundColor Red
}
