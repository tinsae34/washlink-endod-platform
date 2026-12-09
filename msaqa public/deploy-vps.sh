#!/bin/bash

# Mesaqa Telegram Mini App - VPS Deployment Script
# Usage: ./deploy-vps.sh [domain] [vps-ip] [ssh-user]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DOMAIN=${1:-msaqa.yourdomain.com}
VPS_IP=${2:-}
SSH_USER=${3:-root}
APP_DIR="/var/www/msaqa"
NGINX_AVAILABLE="/etc/nginx/sites-available/msaqa"
NGINX_ENABLED="/etc/nginx/sites-enabled/msaqa"

echo -e "${GREEN}🚀 Mesaqa Telegram Mini App Deployment${NC}"
echo "=================================="
echo ""

# Check if VPS IP is provided
if [ -z "$VPS_IP" ]; then
    echo -e "${RED}❌ Error: VPS IP address is required${NC}"
    echo "Usage: ./deploy-vps.sh [domain] [vps-ip] [ssh-user]"
    echo "Example: ./deploy-vps.sh msaqa.example.com 192.168.1.100 ubuntu"
    exit 1
fi

echo -e "${YELLOW}📋 Configuration:${NC}"
echo "Domain: $DOMAIN"
echo "VPS IP: $VPS_IP"
echo "SSH User: $SSH_USER"
echo "App Directory: $APP_DIR"
echo ""

read -p "Continue with deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 1
fi

# Step 1: Build application locally
echo ""
echo -e "${GREEN}📦 Step 1: Building application locally...${NC}"
npm install
npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}❌ Build failed: dist folder not found${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build completed successfully${NC}"

# Step 2: Create deployment package
echo ""
echo -e "${GREEN}📦 Step 2: Creating deployment package...${NC}"
tar -czf msaqa-deploy.tar.gz dist/ public/

echo -e "${GREEN}✅ Package created: msaqa-deploy.tar.gz${NC}"

# Step 3: Upload to VPS
echo ""
echo -e "${GREEN}📤 Step 3: Uploading to VPS...${NC}"

# Create directory on VPS
ssh $SSH_USER@$VPS_IP "mkdir -p $APP_DIR"

# Upload package
scp msaqa-deploy.tar.gz $SSH_USER@$VPS_IP:$APP_DIR/

echo -e "${GREEN}✅ Files uploaded successfully${NC}"

# Step 4: Setup on VPS
echo ""
echo -e "${GREEN}⚙️  Step 4: Setting up application on VPS...${NC}"

ssh $SSH_USER@$VPS_IP bash << EOF
set -e

echo "Extracting files..."
cd $APP_DIR
tar -xzf msaqa-deploy.tar.gz
rm msaqa-deploy.tar.gz

echo "Setting permissions..."
chown -R www-data:www-data $APP_DIR

echo "✅ Application setup completed"
EOF

echo -e "${GREEN}✅ VPS setup completed${NC}"

# Step 5: Configure Nginx
echo ""
echo -e "${GREEN}🔧 Step 5: Configuring Nginx...${NC}"

# Create Nginx config
ssh $SSH_USER@$VPS_IP bash << 'EOF'
cat > /tmp/msaqa-nginx.conf << 'NGINX_CONF'
server {
    listen 80;
    listen [::]:80;
    server_name DOMAIN_PLACEHOLDER;
    
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name DOMAIN_PLACEHOLDER;

    # SSL will be configured by Certbot
    
    root /var/www/msaqa/dist;
    index index.html;

    # Security headers for Telegram Mini App
    add_header X-Frame-Options "ALLOW-FROM https://web.telegram.org" always;
    add_header Content-Security-Policy "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location = /sw.js {
        add_header Cache-Control "no-cache";
        expires 0;
    }

    location = /manifest.json {
        add_header Cache-Control "no-cache";
        expires 0;
    }
}
NGINX_CONF
EOF

# Replace domain placeholder
ssh $SSH_USER@$VPS_IP "sed -i 's/DOMAIN_PLACEHOLDER/$DOMAIN/g' /tmp/msaqa-nginx.conf"

# Move to nginx sites-available
ssh $SSH_USER@$VPS_IP "sudo mv /tmp/msaqa-nginx.conf $NGINX_AVAILABLE"

# Enable site
ssh $SSH_USER@$VPS_IP "sudo ln -sf $NGINX_AVAILABLE $NGINX_ENABLED"

# Test nginx configuration
echo "Testing Nginx configuration..."
ssh $SSH_USER@$VPS_IP "sudo nginx -t"

echo -e "${GREEN}✅ Nginx configured successfully${NC}"

# Step 6: Setup SSL with Certbot
echo ""
echo -e "${GREEN}🔒 Step 6: Setting up SSL certificate...${NC}"
echo -e "${YELLOW}Note: Make sure your domain ($DOMAIN) points to $VPS_IP${NC}"
echo ""

read -p "Has DNS been configured? Continue with SSL setup? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh $SSH_USER@$VPS_IP "sudo certbot --nginx -d $DOMAIN --non-interactive --agree-tos --register-unsafely-without-email || echo 'SSL setup failed. You may need to configure manually.'"
else
    echo -e "${YELLOW}⚠️  SSL setup skipped. Run this manually later:${NC}"
    echo "sudo certbot --nginx -d $DOMAIN"
fi

# Step 7: Restart Nginx
echo ""
echo -e "${GREEN}🔄 Step 7: Restarting Nginx...${NC}"
ssh $SSH_USER@$VPS_IP "sudo systemctl restart nginx"

echo -e "${GREEN}✅ Nginx restarted${NC}"

# Cleanup
echo ""
echo -e "${GREEN}🧹 Cleaning up...${NC}"
rm -f msaqa-deploy.tar.gz

echo ""
echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo ""
echo "=================================="
echo -e "${GREEN}📱 Next Steps:${NC}"
echo "1. Verify your app at: https://$DOMAIN"
echo "2. Configure your Telegram bot:"
echo "   - Go to @BotFather"
echo "   - Set Menu Button URL to: https://$DOMAIN"
echo "3. Test the Mini App in Telegram"
echo ""
echo -e "${YELLOW}📝 Useful Commands:${NC}"
echo "Check Nginx status: ssh $SSH_USER@$VPS_IP 'sudo systemctl status nginx'"
echo "View Nginx logs: ssh $SSH_USER@$VPS_IP 'sudo tail -f /var/log/nginx/error.log'"
echo "Restart Nginx: ssh $SSH_USER@$VPS_IP 'sudo systemctl restart nginx'"
echo ""
echo -e "${GREEN}🎉 Happy deploying!${NC}"
