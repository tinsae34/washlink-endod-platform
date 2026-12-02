#!/bin/bash

# ===================================
# WashLink Backend Deployment Script
# ===================================
# This script deploys the WashLink backend to Yegara VPS

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DEPLOY_USER="${DEPLOY_USER:-root}"
VPS_HOST="${VPS_HOST:-your-vps-ip-or-domain}"
DEPLOY_PATH="${DEPLOY_PATH:-/opt/washlink/backend}"
PROJECT_NAME="washlink-backend"

# Functions
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if .env exists
check_env_file() {
    if [ ! -f ".env" ]; then
        print_error ".env file not found!"
        print_info "Please create .env file from .env.production template"
        exit 1
    fi
    print_success ".env file found"
}

# Build Docker image locally (optional)
build_local() {
    print_info "Building Docker image locally..."
    docker build -t ${PROJECT_NAME}:latest .
    print_success "Docker image built successfully"
}

# Deploy to VPS
deploy_to_vps() {
    print_info "Deploying to VPS: ${VPS_HOST}"
    
    # Create deployment directory on VPS
    print_info "Creating deployment directory..."
    ssh ${DEPLOY_USER}@${VPS_HOST} "mkdir -p ${DEPLOY_PATH}"
    
    # Copy files to VPS
    print_info "Copying files to VPS..."
    rsync -avz --delete \
        --exclude '.git' \
        --exclude '__pycache__' \
        --exclude '*.pyc' \
        --exclude 'venv' \
        --exclude 'env' \
        --exclude '*.db' \
        --exclude 'test_*.py' \
        --exclude 'debug_*.py' \
        --exclude 'seed_*.py' \
        --exclude '*.log' \
        ./ ${DEPLOY_USER}@${VPS_HOST}:${DEPLOY_PATH}/
    
    print_success "Files copied successfully"
    
    # Deploy on VPS
    print_info "Starting deployment on VPS..."
    ssh ${DEPLOY_USER}@${VPS_HOST} << EOF
        set -e
        cd ${DEPLOY_PATH}
        
        # Stop existing containers
        echo "Stopping existing containers..."
        docker compose down || true
        
        # Build and start services
        echo "Building and starting services..."
        docker compose up -d --build
        
        # Show status
        echo "Checking service status..."
        docker compose ps
        
        # Show logs
        echo "Recent logs:"
        docker compose logs --tail=50
EOF
    
    print_success "Deployment completed!"
    print_info "Access your API at: http://${VPS_HOST}:8000/health"
}

# Check deployment status
check_status() {
    print_info "Checking deployment status on ${VPS_HOST}..."
    ssh ${DEPLOY_USER}@${VPS_HOST} << EOF
        cd ${DEPLOY_PATH}
        docker compose ps
        docker compose logs --tail=20
EOF
}

# View logs
view_logs() {
    print_info "Viewing logs from ${VPS_HOST}..."
    ssh ${DEPLOY_USER}@${VPS_HOST} "cd ${DEPLOY_PATH} && docker compose logs -f ${1:-backend}"
}

# Restart services
restart_services() {
    print_info "Restarting services on ${VPS_HOST}..."
    ssh ${DEPLOY_USER}@${VPS_HOST} "cd ${DEPLOY_PATH} && docker compose restart"
    print_success "Services restarted"
}

# Stop services
stop_services() {
    print_warning "Stopping services on ${VPS_HOST}..."
    ssh ${DEPLOY_USER}@${VPS_HOST} "cd ${DEPLOY_PATH} && docker compose down"
    print_success "Services stopped"
}

# Backup database
backup_database() {
    print_info "Creating database backup on ${VPS_HOST}..."
    BACKUP_NAME="washlink_backup_$(date +%Y%m%d_%H%M%S)"
    ssh ${DEPLOY_USER}@${VPS_HOST} << EOF
        cd ${DEPLOY_PATH}
        mkdir -p backups
        docker compose exec -T mongodb mongodump --archive --gzip > backups/${BACKUP_NAME}.gz
        echo "Backup saved to: backups/${BACKUP_NAME}.gz"
EOF
    print_success "Database backup completed"
}

# Main menu
show_menu() {
    echo ""
    echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   WashLink Backend Deployment Tool    ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
    echo ""
    echo "1) Deploy to VPS"
    echo "2) Check Status"
    echo "3) View Logs"
    echo "4) Restart Services"
    echo "5) Stop Services"
    echo "6) Backup Database"
    echo "7) Build Locally (testing)"
    echo "8) Exit"
    echo ""
    read -p "Select an option: " choice
    
    case $choice in
        1)
            check_env_file
            deploy_to_vps
            ;;
        2)
            check_status
            ;;
        3)
            read -p "Service name (default: backend): " service
            view_logs "$service"
            ;;
        4)
            restart_services
            ;;
        5)
            read -p "Are you sure you want to stop all services? (yes/no): " confirm
            if [ "$confirm" == "yes" ]; then
                stop_services
            fi
            ;;
        6)
            backup_database
            ;;
        7)
            check_env_file
            build_local
            ;;
        8)
            print_info "Goodbye!"
            exit 0
            ;;
        *)
            print_error "Invalid option"
            ;;
    esac
    
    show_menu
}

# Check if running with arguments
if [ $# -eq 0 ]; then
    show_menu
else
    case $1 in
        deploy)
            check_env_file
            deploy_to_vps
            ;;
        status)
            check_status
            ;;
        logs)
            view_logs "$2"
            ;;
        restart)
            restart_services
            ;;
        stop)
            stop_services
            ;;
        backup)
            backup_database
            ;;
        build)
            check_env_file
            build_local
            ;;
        *)
            print_error "Unknown command: $1"
            echo "Usage: $0 [deploy|status|logs|restart|stop|backup|build]"
            exit 1
            ;;
    esac
fi
