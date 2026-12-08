#!/bin/bash

# ===================================
# WashLink Backend - Requirements Check
# ===================================
# This script verifies all prerequisites are met

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔════════════════════════════════════════╗"
echo "║   WashLink Requirements Check          ║"
echo "╚════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

ERRORS=0
WARNINGS=0

# Check Docker
echo -n "Checking Docker... "
if command -v docker &> /dev/null; then
    VERSION=$(docker --version)
    echo -e "${GREEN}✓${NC} $VERSION"
else
    echo -e "${RED}✗ NOT FOUND${NC}"
    echo "   Install from: https://docs.docker.com/get-docker/"
    ERRORS=$((ERRORS + 1))
fi

# Check Docker Compose
echo -n "Checking Docker Compose... "
if docker compose version &> /dev/null; then
    VERSION=$(docker compose version)
    echo -e "${GREEN}✓${NC} $VERSION"
else
    echo -e "${RED}✗ NOT FOUND${NC}"
    echo "   Install Docker Compose plugin"
    ERRORS=$((ERRORS + 1))
fi

# Check if Docker is running
echo -n "Checking Docker daemon... "
if docker info &> /dev/null; then
    echo -e "${GREEN}✓${NC} Running"
else
    echo -e "${RED}✗ NOT RUNNING${NC}"
    echo "   Start Docker Desktop or Docker daemon"
    ERRORS=$((ERRORS + 1))
fi

# Check .env file
echo -n "Checking .env file... "
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} Found"
    
    # Check critical variables
    echo ""
    echo "Checking environment variables:"
    
    source .env 2>/dev/null
    
    check_var() {
        local var_name=$1
        local var_value=${!var_name}
        local is_critical=$2
        
        echo -n "  $var_name... "
        if [ -z "$var_value" ] || [ "$var_value" == "changeme"* ] || [ "$var_value" == "your-"* ]; then
            if [ "$is_critical" == "critical" ]; then
                echo -e "${RED}✗ NOT SET${NC}"
                ERRORS=$((ERRORS + 1))
            else
                echo -e "${YELLOW}⚠ NOT SET${NC}"
                WARNINGS=$((WARNINGS + 1))
            fi
        else
            echo -e "${GREEN}✓${NC}"
        fi
    }
    
    check_var "MONGO_ROOT_PASSWORD" "critical"
    check_var "REDIS_PASSWORD" "critical"
    check_var "SECRET_KEY" "critical"
    check_var "DEFAULT_ADMIN_PASSWORD" "critical"
    check_var "AFRO_MESSAGE_API_KEY" "warning"
    check_var "CHAPA_SECRET_KEY" "warning"
    check_var "ALLOWED_ORIGINS" "critical"
    
else
    echo -e "${RED}✗ NOT FOUND${NC}"
    echo "   Run: cp .env.production .env"
    ERRORS=$((ERRORS + 1))
fi

# Check port availability
echo ""
echo "Checking port availability:"

check_port() {
    local port=$1
    echo -n "  Port $port... "
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠ IN USE${NC}"
        WARNINGS=$((WARNINGS + 1))
    else
        echo -e "${GREEN}✓ Available${NC}"
    fi
}

check_port 8000
check_port 27017
check_port 6379

# Check disk space
echo ""
echo -n "Checking disk space... "
AVAILABLE=$(df -BG . | tail -1 | awk '{print $4}' | sed 's/G//')
if [ "$AVAILABLE" -gt 10 ]; then
    echo -e "${GREEN}✓${NC} ${AVAILABLE}GB available"
else
    echo -e "${YELLOW}⚠${NC} Only ${AVAILABLE}GB available (10GB+ recommended)"
    WARNINGS=$((WARNINGS + 1))
fi

# Check if on VPS
echo ""
echo -n "Checking VPS access... "
if [ ! -z "$VPS_HOST" ]; then
    echo -e "${GREEN}✓${NC} VPS_HOST set to: $VPS_HOST"
    
    echo -n "  Testing SSH connection... "
    if ssh -o ConnectTimeout=5 ${DEPLOY_USER:-root}@$VPS_HOST "echo ok" &>/dev/null; then
        echo -e "${GREEN}✓${NC} Connected"
    else
        echo -e "${RED}✗ FAILED${NC}"
        echo "   Check SSH access to $VPS_HOST"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${YELLOW}⚠${NC} Not set (required for deployment)"
    echo "   Set with: export VPS_HOST=your-vps-ip.com"
    WARNINGS=$((WARNINGS + 1))
fi

# Summary
echo ""
echo "════════════════════════════════════════"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "You're ready to deploy:"
    echo "  Local: docker compose up -d"
    echo "  VPS:   ./deploy.sh deploy"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ $WARNINGS warning(s) found${NC}"
    echo ""
    echo "You can proceed, but consider fixing warnings for production."
    exit 0
else
    echo -e "${RED}✗ $ERRORS error(s) found${NC}"
    if [ $WARNINGS -gt 0 ]; then
        echo -e "${YELLOW}⚠ $WARNINGS warning(s) found${NC}"
    fi
    echo ""
    echo "Please fix errors before deploying."
    exit 1
fi
