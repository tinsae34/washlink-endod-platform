#!/bin/bash

# ===================================
# WashLink Backend - Quick Start
# ===================================
# This script helps you get started quickly

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}"
echo "╔════════════════════════════════════════╗"
echo "║   WashLink Backend - Quick Start       ║"
echo "╚════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Error: Docker is not installed!${NC}"
    echo "Please install Docker first: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is available
if ! docker compose version &> /dev/null; then
    echo -e "${RED}Error: Docker Compose is not available!${NC}"
    echo "Please install Docker Compose plugin"
    exit 1
fi

echo -e "${GREEN}✓ Docker is installed${NC}"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file from template...${NC}"
    
    if [ -f ".env.production" ]; then
        cp .env.production .env
        echo -e "${GREEN}✓ .env file created${NC}"
        echo ""
        echo -e "${YELLOW}⚠️  IMPORTANT: Edit .env file and update the following:${NC}"
        echo "   - MONGO_ROOT_PASSWORD"
        echo "   - REDIS_PASSWORD"
        echo "   - SECRET_KEY (generate with: openssl rand -hex 32)"
        echo "   - DEFAULT_ADMIN_PASSWORD"
        echo "   - AFRO_MESSAGE_API_KEY"
        echo "   - CHAPA_SECRET_KEY"
        echo "   - ALLOWED_ORIGINS"
        echo ""
        
        read -p "Press Enter after you've updated the .env file..."
    else
        echo -e "${RED}Error: .env.production template not found!${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ .env file exists${NC}"
fi

echo ""
echo -e "${BLUE}What would you like to do?${NC}"
echo "1) Start services (local testing)"
echo "2) Build Docker image only"
echo "3) View configuration"
echo "4) Deploy to VPS"
echo "5) Exit"
echo ""
read -p "Select an option: " choice

case $choice in
    1)
        echo ""
        echo -e "${BLUE}Starting services...${NC}"
        docker compose up -d --build
        echo ""
        echo -e "${GREEN}✓ Services started!${NC}"
        echo ""
        echo "Service status:"
        docker compose ps
        echo ""
        echo "View logs: docker compose logs -f"
        echo "Stop services: docker compose down"
        echo "Health check: curl http://localhost:8000/health"
        echo "API docs: http://localhost:8000/docs"
        ;;
    
    2)
        echo ""
        echo -e "${BLUE}Building Docker image...${NC}"
        docker build -t washlink-backend:latest .
        echo ""
        echo -e "${GREEN}✓ Docker image built successfully${NC}"
        echo ""
        docker images | grep washlink-backend
        ;;
    
    3)
        echo ""
        echo -e "${BLUE}Current configuration:${NC}"
        echo ""
        docker compose config
        ;;
    
    4)
        echo ""
        echo -e "${BLUE}Deploying to VPS...${NC}"
        echo ""
        
        if [ ! -f "deploy.sh" ]; then
            echo -e "${RED}Error: deploy.sh not found!${NC}"
            exit 1
        fi
        
        # Check if VPS_HOST is set
        if [ -z "$VPS_HOST" ]; then
            read -p "Enter your VPS IP or domain: " vps_host
            export VPS_HOST="$vps_host"
        fi
        
        if [ -z "$DEPLOY_USER" ]; then
            read -p "Enter SSH user (default: root): " deploy_user
            export DEPLOY_USER="${deploy_user:-root}"
        fi
        
        chmod +x deploy.sh
        ./deploy.sh deploy
        ;;
    
    5)
        echo "Goodbye!"
        exit 0
        ;;
    
    *)
        echo -e "${RED}Invalid option${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}Done!${NC}"
