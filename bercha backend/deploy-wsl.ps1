# PowerShell Deployment Script for Backend using WSL
# Uploads backend files directly to VPS at 116.203.128.35

$VPS_IP = "116.203.128.35"
$VPS_USER = "root"  # Change this to your VPS username
$VPS_PATH = "/var/www/backend"  # Change this to your desired deployment path

Write-Host "Starting deployment to VPS: $VPS_IP using WSL"

# Convert Windows paths to WSL paths
$WSL_BACKEND_PATH = wsl wslpath -a "c:/Users/kalu4/Videos/mesaqa/backend"

# Create deployment directory on VPS
Write-Host "Creating deployment directory on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "mkdir -p $VPS_PATH"

# Upload backend files using WSL (excluding node_modules and other unnecessary files)
Write-Host "Uploading backend files..."

# Core files
wsl scp "$WSL_BACKEND_PATH/package.json" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/package-lock.json" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/index.js" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/.env" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/config.example.js" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/README.md" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/sampleData.js" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/seedShops.js" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/test-chapa.js" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp "$WSL_BACKEND_PATH/telegramBot.js" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"

# Upload directories
wsl scp -r "$WSL_BACKEND_PATH/controllers/" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp -r "$WSL_BACKEND_PATH/models/" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp -r "$WSL_BACKEND_PATH/routes/" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp -r "$WSL_BACKEND_PATH/service/" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"
wsl scp -r "$WSL_BACKEND_PATH/uploads/" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"

Write-Host "Installing Node.js and PM2 on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs"
wsl ssh ${VPS_USER}@${VPS_IP} "npm install -g pm2"

Write-Host "Installing dependencies on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "cd $VPS_PATH && npm install --production"

Write-Host "Setting up PM2 process manager..."
wsl ssh ${VPS_USER}@${VPS_IP} "cd $VPS_PATH && pm2 delete backend 2>/dev/null || true && pm2 start index.js --name backend"

Write-Host "Deployment completed successfully!"
Write-Host "Your backend is now running on: http://$VPS_IP:5000"
