#!/bin/bash

# Mesaqa Backend - VPS Deployment Script
# Usage: ./deploy-backend-vps.sh [domain] [vps-ip] [ssh-user]

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🚀 Mesaqa Backend Deployment${NC}"
echo "============================="

# Configuration
DOMAIN=${1:-api.msaqa.com}
VPS_IP=${2:-}
SSH_USER=${3:-root}
APP_DIR="/var/www/backend"
VENV_DIR="$APP_DIR/venv"

# Check VPS IP
if [ -z "$VPS_IP" ]; then
    echo -e "${RED}❌ Error: VPS IP required${NC}"
    echo "Usage: ./deploy-backend-vps.sh [domain] [vps-ip] [ssh-user]"
    echo "Example: ./deploy-backend-vps.sh api.msaqa.com 192.168.1.100 ubuntu"
    exit 1
fi

echo -e "${YELLOW}📋 Configuration:${NC}"
echo "Domain: $DOMAIN"
echo "VPS IP: $VPS_IP"
echo "SSH User: $SSH_USER"
echo "App Directory: $APP_DIR"
echo ""

read -p "Continue? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# Create deployment package
echo -e "${GREEN}📦 Creating deployment package...${NC}"
tar -czf backend-deploy.tar.gz \
    --exclude='__pycache__' \
    --exclude='*.pyc' \
    --exclude='.env' \
    --exclude='venv' \
    --exclude='*.log' \
    .

# Upload to VPS
echo -e "${GREEN}📤 Uploading to VPS...${NC}"
ssh $SSH_USER@$VPS_IP "mkdir -p $APP_DIR"
scp backend-deploy.tar.gz $SSH_USER@$VPS_IP:$APP_DIR/

# Setup on VPS
echo -e "${GREEN}⚙️  Setting up on VPS...${NC}"
ssh $SSH_USER@$VPS_IP bash << EOF
set -e

cd $APP_DIR

echo "Extracting files..."
tar -xzf backend-deploy.tar.gz
rm backend-deploy.tar.gz

echo "Installing system dependencies..."
apt update
apt install -y python3 python3-pip python3-venv nginx certbot python3-certbot-nginx

# Install MongoDB if not exists
if ! command -v mongod &> /dev/null; then
    echo "Installing MongoDB..."
    wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | apt-key add -
    echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list
    apt update
    apt install -y mongodb-org
    systemctl start mongod
    systemctl enable mongod
fi

echo "Creating virtual environment..."
python3 -m venv $VENV_DIR
source $VENV_DIR/bin/activate

echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

echo "✅ Backend setup completed"
EOF

# Configure environment
echo -e "${GREEN}🔧 Configuring environment...${NC}"
ssh $SSH_USER@$VPS_IP bash << 'EOF'
cd $APP_DIR

# Create .env file
cat > .env << 'ENVFILE'
# MongoDB
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=mesaqa

# API Settings
PROJECT_NAME=Mesaqa API
VERSION=1.0.0
API_V1_STR=/api/v1

# CORS Origins
CORS_ORIGINS=["https://msaqa.washlinnk.com","https://mesaqa.washlinnk.com"]

# Security
SECRET_KEY=$(openssl rand -hex 32)
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Chapa Payment
CHAPA_SECRET_KEY=your_chapa_secret_key
CHAPA_PUBLIC_KEY=your_chapa_public_key

# Environment
ENV=production
ENVFILE

echo "✅ Environment configured"
EOF

# Configure Nginx
echo -e "${GREEN}🌐 Configuring Nginx...${NC}"
ssh $SSH_USER@$VPS_IP bash << NGINX_EOF
cat > /etc/nginx/sites-available/backend << 'NGINX_CONF'
server {
    listen 80;
    server_name $DOMAIN;
    
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX_CONF

ln -sf /etc/nginx/sites-available/backend /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
NGINX_EOF

# Create systemd service
echo -e "${GREEN}⚙️  Creating systemd service...${NC}"
ssh $SSH_USER@$VPS_IP bash << SERVICE_EOF
cat > /etc/systemd/system/mesaqa-backend.service << 'SERVICE'
[Unit]
Description=Mesaqa FastAPI Backend
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=$APP_DIR
Environment="PATH=$VENV_DIR/bin"
ExecStart=$VENV_DIR/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always

[Install]
WantedBy=multi-user.target
SERVICE

systemctl daemon-reload
systemctl enable mesaqa-backend
systemctl start mesaqa-backend
SERVICE_EOF

# Setup SSL
echo -e "${GREEN}🔒 Setting up SSL...${NC}"
read -p "Setup SSL certificate? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh $SSH_USER@$VPS_IP "certbot --nginx -d $DOMAIN --non-interactive --agree-tos --register-unsafely-without-email || echo 'SSL setup failed'"
fi

# Cleanup
rm -f backend-deploy.tar.gz

echo ""
echo -e "${GREEN}✅ Deployment completed!${NC}"
echo ""
echo "=============================="
echo -e "${GREEN}📱 Next Steps:${NC}"
echo "1. Update .env file on VPS with your Chapa keys"
echo "2. Test API: https://$DOMAIN/health"
echo "3. Update frontend to use: https://$DOMAIN/api/v1"
echo "4. Check logs: ssh $SSH_USER@$VPS_IP 'journalctl -u mesaqa-backend -f'"
echo ""
echo -e "${YELLOW}🔧 Useful Commands:${NC}"
echo "Check status: ssh $SSH_USER@$VPS_IP 'systemctl status mesaqa-backend'"
echo "Restart: ssh $SSH_USER@$VPS_IP 'systemctl restart mesaqa-backend'"
echo "View logs: ssh $SSH_USER@$VPS_IP 'journalctl -u mesaqa-backend -f'"
echo ""
echo -e "${GREEN}🎉 Backend deployed!${NC}"
