# PowerShell Deployment Script using rsync (WSL)
$VPS_IP = "116.203.128.35"
$VPS_USER = "root"
$VPS_PATH = "/var/www/bercha-backend"

Write-Host "Deploying to ${VPS_USER}@${VPS_IP}:${VPS_PATH}"

# Hardcode path to ensure correctness
$WSL_SOURCE_PATH = wsl wslpath -a "c:/Users/kalu4/Music/bercha/backend"

# 1. Sync files using rsync
# -a: archive mode (preserves permissions, times, etc.)
# -v: verbose
# -z: compress
# --delete: delete files on destination that aren't in source (optional, maybe too dangerous if uploads are there? Let's skip --delete for safety unless sure)
# checking DEPLOYMENT.md, uploads are in /uploads. If I use --delete, and uploads is in the same dir, I might delete them if I don't exclude them.
# Better to EXCLUDE uploads from the sync to avoid deleting prod data if I use --delete.
# But for now, safe mode: no --delete. Just update code.

Write-Host "Syncing files..."
wsl rsync -avz --exclude 'node_modules' --exclude '.git' --exclude '.env' --exclude 'uploads' -e ssh "${WSL_SOURCE_PATH}/" "${VPS_USER}@${VPS_IP}:${VPS_PATH}/"

# 2. Install dependencies (only if package.json changed, but running it is safe)
Write-Host "Installing dependencies on VPS..."
wsl ssh ${VPS_USER}@${VPS_IP} "cd $VPS_PATH && npm install --production"

# 3. Restart Application
Write-Host "Restarting application..."
wsl ssh ${VPS_USER}@${VPS_IP} "pm2 restart bercha-backend || (cd $VPS_PATH && pm2 start index.js --name bercha-backend)"

Write-Host "Deployment Complete!"
