# Optimized PowerShell Deployment Script for Backend using WSL
# Uploads backend files directly to VPS at 116.203.128.35

$VPS_IP = "116.203.128.35"
$VPS_USER = "root"  # Change this to your VPS username
$VPS_PATH = "/var/www/backend"  # Change this to your desired deployment path

Write-Host "Starting deployment to VPS: $VPS_IP using WSL"

# Convert Windows paths to WSL paths
$WSL_BACKEND_PATH = wsl wslpath -a "c:/Users/kalu4/Videos/mesaqa/backend"

# Create deployment directory and setup SSH connection
Write-Host "Creating deployment directory on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "mkdir -p $VPS_PATH"

# Create a temporary archive to reduce SSH connections
Write-Host "Creating temporary archive..."
wsl cd "$WSL_BACKEND_PATH" && tar --exclude=node_modules --exclude=.git --exclude=.qodo --exclude="*.zip" --exclude="backend.tar.gz" -czf /tmp/backend-deploy.tar.gz .

# Upload the archive in one command
Write-Host "Uploading archive to VPS..."
wsl scp /tmp/backend-deploy.tar.gz "${VPS_USER}@${VPS_IP}:/tmp/"

# Extract and setup on VPS (all in one SSH session)
Write-Host "Extracting files and setting up on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "
cd $VPS_PATH && 
tar -xzf /tmp/backend-deploy.tar.gz && 
rm /tmp/backend-deploy.tar.gz
"

# Install Node.js and PM2 if not installed
Write-Host "Installing Node.js and PM2 on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && 
    sudo apt-get install -y nodejs
fi && 
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
fi
"

# Install dependencies and start server
Write-Host "Installing dependencies and starting server..."
wsl ssh ${VPS_USER}@${VPS_IP} "
cd $VPS_PATH && 
npm install --production && 
pm2 delete backend 2>/dev/null || true && 
pm2 start index.js --name backend
"

# Clean up temporary archive
wsl rm -f /tmp/backend-deploy.tar.gz

Write-Host "Deployment completed successfully!"
Write-Host "Your backend is now running on: http://$VPS_IP:5000"
