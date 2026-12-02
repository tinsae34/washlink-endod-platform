# ===================================
# WashLink Backend Deployment Script (PowerShell)
# ===================================

param(
    [Parameter(Position=0)]
    [ValidateSet('deploy', 'status', 'logs', 'restart', 'stop', 'backup', 'build', 'menu')]
    [string]$Command = 'menu',
    
    [Parameter(Position=1)]
    [string]$Service = 'backend'
)

# Configuration
$DEPLOY_USER = if ($env:DEPLOY_USER) { $env:DEPLOY_USER } else { "root" }
$VPS_HOST = if ($env:VPS_HOST) { $env:VPS_HOST } else { "your-vps-ip-or-domain" }
$DEPLOY_PATH = if ($env:DEPLOY_PATH) { $env:DEPLOY_PATH } else { "/opt/washlink/backend" }
$PROJECT_NAME = "washlink-backend"

# Functions
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Check if .env exists
function Test-EnvFile {
    if (-not (Test-Path ".env")) {
        Write-Error ".env file not found!"
        Write-Info "Please create .env file from .env.production template"
        exit 1
    }
    Write-Success ".env file found"
}

# Build Docker image locally
function Build-Local {
    Write-Info "Building Docker image locally..."
    docker build -t "${PROJECT_NAME}:latest" .
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Docker image built successfully"
    } else {
        Write-Error "Docker build failed"
        exit 1
    }
}

# Deploy to VPS
function Deploy-ToVPS {
    Write-Info "Deploying to VPS: $VPS_HOST"
    
    # Create deployment directory on VPS
    Write-Info "Creating deployment directory..."
    ssh "$DEPLOY_USER@$VPS_HOST" "mkdir -p $DEPLOY_PATH"
    
    # Copy files to VPS using rsync or scp
    Write-Info "Copying files to VPS..."
    
    # Using rsync (requires rsync on Windows, e.g., via Git Bash or WSL)
    if (Get-Command rsync -ErrorAction SilentlyContinue) {
        rsync -avz --delete `
            --exclude '.git' `
            --exclude '__pycache__' `
            --exclude '*.pyc' `
            --exclude 'venv' `
            --exclude 'env' `
            --exclude '*.db' `
            --exclude 'test_*.py' `
            --exclude 'debug_*.py' `
            --exclude 'seed_*.py' `
            --exclude '*.log' `
            ./ "$DEPLOY_USER@${VPS_HOST}:$DEPLOY_PATH/"
    } else {
        # Fallback to scp (less efficient)
        Write-Warning "rsync not found, using scp (slower)..."
        scp -r * "$DEPLOY_USER@${VPS_HOST}:$DEPLOY_PATH/"
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Files copied successfully"
    } else {
        Write-Error "File copy failed"
        exit 1
    }
    
    # Deploy on VPS
    Write-Info "Starting deployment on VPS..."
    $deployScript = @"
set -e
cd $DEPLOY_PATH

# Stop existing containers
echo 'Stopping existing containers...'
docker compose down || true

# Build and start services
echo 'Building and starting services...'
docker compose up -d --build

# Show status
echo 'Checking service status...'
docker compose ps

# Show logs
echo 'Recent logs:'
docker compose logs --tail=50
"@
    
    $deployScript | ssh "$DEPLOY_USER@$VPS_HOST" bash
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Deployment completed!"
        Write-Info "Access your API at: http://${VPS_HOST}:8000/health"
    } else {
        Write-Error "Deployment failed"
        exit 1
    }
}

# Check deployment status
function Get-Status {
    Write-Info "Checking deployment status on $VPS_HOST..."
    $statusScript = @"
cd $DEPLOY_PATH
docker compose ps
docker compose logs --tail=20
"@
    $statusScript | ssh "$DEPLOY_USER@$VPS_HOST" bash
}

# View logs
function Get-Logs {
    param([string]$ServiceName = 'backend')
    Write-Info "Viewing logs from $VPS_HOST..."
    ssh "$DEPLOY_USER@$VPS_HOST" "cd $DEPLOY_PATH && docker compose logs -f $ServiceName"
}

# Restart services
function Restart-Services {
    Write-Info "Restarting services on $VPS_HOST..."
    ssh "$DEPLOY_USER@$VPS_HOST" "cd $DEPLOY_PATH && docker compose restart"
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Services restarted"
    }
}

# Stop services
function Stop-Services {
    Write-Warning "Stopping services on $VPS_HOST..."
    $confirm = Read-Host "Are you sure you want to stop all services? (yes/no)"
    if ($confirm -eq "yes") {
        ssh "$DEPLOY_USER@$VPS_HOST" "cd $DEPLOY_PATH && docker compose down"
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Services stopped"
        }
    }
}

# Backup database
function Backup-Database {
    Write-Info "Creating database backup on $VPS_HOST..."
    $backupName = "washlink_backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    $backupScript = @"
cd $DEPLOY_PATH
mkdir -p backups
docker compose exec -T mongodb mongodump --archive --gzip > backups/${backupName}.gz
echo "Backup saved to: backups/${backupName}.gz"
"@
    $backupScript | ssh "$DEPLOY_USER@$VPS_HOST" bash
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database backup completed"
    }
}

# Main menu
function Show-Menu {
    Write-Host ""
    Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║   WashLink Backend Deployment Tool    ║" -ForegroundColor Green
    Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "1) Deploy to VPS"
    Write-Host "2) Check Status"
    Write-Host "3) View Logs"
    Write-Host "4) Restart Services"
    Write-Host "5) Stop Services"
    Write-Host "6) Backup Database"
    Write-Host "7) Build Locally (testing)"
    Write-Host "8) Exit"
    Write-Host ""
    
    $choice = Read-Host "Select an option"
    
    switch ($choice) {
        "1" {
            Test-EnvFile
            Deploy-ToVPS
        }
        "2" {
            Get-Status
        }
        "3" {
            $service = Read-Host "Service name (default: backend)"
            if ([string]::IsNullOrWhiteSpace($service)) { $service = "backend" }
            Get-Logs -ServiceName $service
        }
        "4" {
            Restart-Services
        }
        "5" {
            Stop-Services
        }
        "6" {
            Backup-Database
        }
        "7" {
            Test-EnvFile
            Build-Local
        }
        "8" {
            Write-Info "Goodbye!"
            exit 0
        }
        default {
            Write-Error "Invalid option"
        }
    }
    
    Show-Menu
}

# Main execution
switch ($Command) {
    'deploy' {
        Test-EnvFile
        Deploy-ToVPS
    }
    'status' {
        Get-Status
    }
    'logs' {
        Get-Logs -ServiceName $Service
    }
    'restart' {
        Restart-Services
    }
    'stop' {
        Stop-Services
    }
    'backup' {
        Backup-Database
    }
    'build' {
        Test-EnvFile
        Build-Local
    }
    'menu' {
        Show-Menu
    }
}
