# PowerShell deployment script for Windows
# Deploy backend update to VPS

$VPS_USER = "root"
$VPS_HOST = "162.35.45.135"
$VPS_PASS = "KsO3Y0oZn96aHD"
$VPS_DIR = "~/washklink"

# Helper: run SSH command with password via plink (PuTTY) or fallback to ssh
function Invoke-SSH {
    param([string]$Cmd)
    if (Get-Command plink -ErrorAction SilentlyContinue) {
        plink -ssh -batch -pw $VPS_PASS "$VPS_USER@$VPS_HOST" $Cmd
    } else {
        ssh "$VPS_USER@$VPS_HOST" $Cmd
    }
}

# Helper: scp with password via pscp (PuTTY) or fallback to scp
function Invoke-SCP {
    param([string]$Src, [string]$Dst)
    if (Get-Command pscp -ErrorAction SilentlyContinue) {
        pscp -pw $VPS_PASS -r $Src "${VPS_USER}@${VPS_HOST}:${Dst}"
    } else {
        scp -r $Src "${VPS_USER}@${VPS_HOST}:${Dst}"
    }
}

Write-Host "🚀 Starting backend deployment to $VPS_HOST..." -ForegroundColor Green

# Check if ssh is available
if (-not (Get-Command ssh -ErrorAction SilentlyContinue)) {
    Write-Host "❌ SSH not found. Please install OpenSSH or use WSL/Git Bash" -ForegroundColor Red
    exit 1
}

# Check if scp is available
if (-not (Get-Command scp -ErrorAction SilentlyContinue)) {
    Write-Host "❌ SCP not found. Please install OpenSSH or use WSL/Git Bash" -ForegroundColor Red
    exit 1
}

# 1. Sync Backend Files using SCP (since rsync may not be available on Windows)
Write-Host "📦 Syncing backend files..." -ForegroundColor Yellow

# Create a temporary archive
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$tempArchive = "backend_update_$timestamp.tar.gz"

Write-Host "Creating archive..." -ForegroundColor Gray
Invoke-SSH "cd $VPS_DIR; tar --exclude='.env' --exclude='venv' --exclude='__pycache__' --exclude='*.pyc' -czf /tmp/$tempArchive . 2>/dev/null || true"

# Upload new files
Write-Host "Uploading files..." -ForegroundColor Gray
Invoke-SCP "backend\*" $VPS_DIR

# 2. Upload migration scripts
Write-Host "📦 Uploading migration scripts..." -ForegroundColor Yellow
if (Test-Path "backend\add_premium_laundry_category.py") {
    Invoke-SCP "backend\add_premium_laundry_category.py" "$VPS_DIR/add_premium_laundry_category.py"
}

# 3. Execute remote commands
Write-Host ""
Write-Host "🔄 Running remote update commands..." -ForegroundColor Yellow

$remoteCommands = @"
cd ~/washklink;
echo '📍 Current directory: '`$(pwd);
source venv/bin/activate;
echo '📦 Updating dependencies...';
pip install -r requirements.txt --quiet;
echo '🏷️  Adding Premium Laundry category...';
python add_premium_laundry_category.py;
echo '🔄 Restarting backend (killing uvicorn)...';
pkill -f 'uvicorn main:app' || echo 'No uvicorn process found';
sleep 2;
echo '🚀 Starting uvicorn backend...';
nohup uvicorn main:app --host 0.0.0.0 --port 8000 > /tmp/washlink_backend.log 2>&1 &
sleep 3;
echo '✅ Backend status:';
ps aux | grep uvicorn | grep -v grep || echo 'Backend failed to start!';
echo '';
echo '📊 Recent logs:';
tail -20 /tmp/washlink_backend.log || echo 'No logs yet'
"@

Invoke-SSH $remoteCommands

# 4. Final verification
Write-Host ""
Write-Host "✅ Deployment Complete!" -ForegroundColor Green
Write-Host "--------------------------------------------------------"
Write-Host "🔍 Verifying deployment..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://${VPS_HOST}:8000/health" -UseBasicParsing -TimeoutSec 5
    Write-Host "Health check: " -NoNewline
    Write-Host "✅ OK" -ForegroundColor Green
    Write-Host $response.Content
} catch {
    Write-Host "Health check: Service is starting..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📝 Manual verification:" -ForegroundColor Cyan
Write-Host "  SSH: ssh $VPS_USER@$VPS_HOST"
Write-Host "  Logs: tail -f /tmp/washlink_backend.log"
Write-Host "  Status: ps aux | grep uvicorn"
Write-Host "--------------------------------------------------------"
