# Telegram Mini App Deployment Guide

## Overview
This guide covers deploying the Mesaqa food delivery frontend as a Telegram Mini App to either VPS (Yegarahost) or cPanel hosting.

## Prerequisites

- Telegram Bot Token (from @BotFather)
- Domain name with SSL certificate (required for Telegram Mini Apps)
- VPS or cPanel access
- Node.js 18+ installed (for VPS)

---

## Option 1: Deploy to VPS (Yegarahost)

### Step 1: Prepare Your VPS

#### 1.1 Connect to VPS
```bash
ssh root@your-vps-ip
# or
ssh username@your-vps-ip
```

#### 1.2 Update System
```bash
sudo apt update && sudo apt upgrade -y
```

#### 1.3 Install Node.js (if not installed)
```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

#### 1.4 Install Nginx
```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

#### 1.5 Install Certbot for SSL
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### Step 2: Setup Domain and SSL

#### 2.1 Point Domain to VPS
- Go to your domain registrar (e.g., Namecheap, GoDaddy)
- Add an A record:
  - Host: `@` or `msaqa` (for subdomain)
  - Value: Your VPS IP address
  - TTL: Automatic or 300

#### 2.2 Get SSL Certificate
```bash
# Replace with your domain
sudo certbot --nginx -d msaqa.yourdomain.com

# Follow the prompts:
# - Enter email address
# - Agree to terms
# - Choose to redirect HTTP to HTTPS (option 2)
```

### Step 3: Deploy Application

#### 3.1 Create App Directory
```bash
sudo mkdir -p /var/www/msaqa
sudo chown -R $USER:$USER /var/www/msaqa
cd /var/www/msaqa
```

#### 3.2 Clone or Upload Your Code
```bash
# Option A: Using Git (if your code is in a repository)
git clone https://github.com/your-repo/msaqa-public.git .

# Option B: Upload via SCP from your local machine
# From your local terminal:
# scp -r "washlink-Endode/msaqa public"/* username@your-vps-ip:/var/www/msaqa/
```

#### 3.3 Install Dependencies and Build
```bash
cd /var/www/msaqa

# Install dependencies
npm install

# Create production environment file
cat > .env.production << EOF
VITE_API_BASE_URL=https://api.msaqa.com/api
VITE_UPLOADS_BASE_URL=https://api.msaqa.com
VITE_ENV=production
VITE_ENABLE_PWA=true
VITE_ENABLE_NOTIFICATIONS=true
EOF

# Build for production
npm run build
```

### Step 4: Configure Nginx

#### 4.1 Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/msaqa
```

#### 4.2 Add Configuration
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name msaqa.yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name msaqa.yourdomain.com;

    # SSL Configuration (managed by Certbot)
    ssl_certificate /etc/letsencrypt/live/msaqa.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/msaqa.yourdomain.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Root directory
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

    # Handle SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Proxy API requests (if needed)
    location /api/ {
        proxy_pass https://api.msaqa.com/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Service worker
    location = /sw.js {
        add_header Cache-Control "no-cache";
        expires 0;
    }

    # Manifest
    location = /manifest.json {
        add_header Cache-Control "no-cache";
        expires 0;
    }
}
```

#### 4.3 Enable Site and Restart Nginx
```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/msaqa /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 5: Setup Auto-Deploy Script (Optional)

#### 5.1 Create Deploy Script
```bash
nano /var/www/msaqa/deploy.sh
```

```bash
#!/bin/bash

echo "🚀 Starting deployment..."

# Navigate to app directory
cd /var/www/msaqa

# Pull latest code (if using Git)
echo "📥 Pulling latest code..."
git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build application
echo "🔨 Building application..."
npm run build

# Restart Nginx
echo "🔄 Restarting Nginx..."
sudo systemctl restart nginx

echo "✅ Deployment completed successfully!"
echo "🌐 Visit: https://msaqa.yourdomain.com"
```

#### 5.2 Make Script Executable
```bash
chmod +x /var/www/msaqa/deploy.sh
```

#### 5.3 Run Deployment
```bash
./deploy.sh
```

---

## Option 2: Deploy to cPanel

### Step 1: Prepare Your Build

#### 1.1 Build Locally
On your local machine:

```bash
cd "washlink-Endode/msaqa public"

# Install dependencies
npm install

# Create production environment file
cat > .env.production << EOF
VITE_API_BASE_URL=https://api.msaqa.com/api
VITE_UPLOADS_BASE_URL=https://api.msaqa.com
VITE_ENV=production
VITE_ENABLE_PWA=true
EOF

# Build for production
npm run build
```

This creates a `dist` folder with your production files.

### Step 2: Setup Domain in cPanel

#### 2.1 Add Domain/Subdomain
1. Login to cPanel
2. Go to **Domains** or **Subdomains**
3. Add your domain: `msaqa.yourdomain.com`
4. Set document root to: `public_html/msaqa`

#### 2.2 Setup SSL Certificate
1. Go to **SSL/TLS Status** in cPanel
2. Find your domain
3. Click "Run AutoSSL" or install Let's Encrypt

### Step 3: Upload Files

#### 3.1 Using File Manager
1. Go to **File Manager** in cPanel
2. Navigate to `public_html/msaqa`
3. Upload all files from your `dist` folder
4. Extract if you uploaded as a zip file

#### 3.2 Using FTP
```bash
# Install FTP client (FileZilla recommended)
# Connect to your cPanel FTP:
# Host: ftp.yourdomain.com
# Username: your_cpanel_username
# Password: your_cpanel_password
# Port: 21

# Upload all files from dist/ folder to public_html/msaqa/
```

#### 3.3 Using Terminal (if SSH access available)
```bash
# From your local machine
scp -r dist/* username@cpanel-server:/home/username/public_html/msaqa/
```

### Step 4: Configure .htaccess for SPA

Create `.htaccess` file in `public_html/msaqa/`:

```apache
# .htaccess for React SPA in cPanel

# Enable Rewrite Engine
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    # Security Headers for Telegram Mini App
    Header set X-Frame-Options "ALLOW-FROM https://web.telegram.org"
    Header set Content-Security-Policy "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org"
    Header set X-Content-Type-Options "nosniff"
    Header set X-XSS-Protection "1; mode=block"

    # Force HTTPS
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

    # Handle SPA routing
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</IfModule>

# Cache static assets
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType application/font-woff "access plus 1 year"
    ExpiresByType application/font-woff2 "access plus 1 year"
</IfModule>

# Gzip Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json
</IfModule>

# Prevent directory browsing
Options -Indexes

# Protect sensitive files
<FilesMatch "\.(env|json|config|md)$">
    Order allow,deny
    Deny from all
</FilesMatch>
```

### Step 5: Verify File Structure

Your cPanel directory should look like:
```
public_html/msaqa/
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
├── index.html
├── manifest.json
├── sw.js
├── .htaccess
└── ...
```

---

## Step 6: Configure Telegram Bot

### 6.1 Create/Setup Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` or use existing bot
3. Set bot name and username
4. Save your bot token

### 6.2 Set Mini App URL

```bash
# Talk to @BotFather
/mybots

# Select your bot
# Choose "Bot Settings" → "Menu Button" → "Configure menu button"

# Set Web App URL:
https://msaqa.yourdomain.com
```

### 6.3 Alternative: Set via API

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setChatMenuButton" \
  -H "Content-Type: application/json" \
  -d '{
    "menu_button": {
      "type": "web_app",
      "text": "Order Food",
      "web_app": {
        "url": "https://msaqa.yourdomain.com"
      }
    }
  }'
```

### 6.4 Test Web App URL

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage" \
  -H "Content-Type: application/json" \
  -d '{
    "chat_id": "YOUR_CHAT_ID",
    "text": "Open our food delivery app!",
    "reply_markup": {
      "inline_keyboard": [[
        {
          "text": "🍕 Order Now",
          "web_app": {
            "url": "https://msaqa.yourdomain.com"
          }
        }
      ]]
    }
  }'
```

---

## Step 7: Update Telegram Integration Code

Ensure your `src/services/telegramAuth.js` is properly configured:

```javascript
// src/services/telegramAuth.js
class TelegramAuth {
  constructor() {
    this.tg = window.Telegram?.WebApp;
  }

  configureTelegramApp() {
    if (this.tg) {
      // Expand the web app
      this.tg.expand();
      
      // Set header color
      this.tg.setHeaderColor('#f97316'); // Orange color
      
      // Set background color
      this.tg.setBackgroundColor('#ffffff');
      
      // Enable closing confirmation
      this.tg.enableClosingConfirmation();
      
      // Ready
      this.tg.ready();
      
      console.log('✅ Telegram WebApp configured');
    }
  }

  isFromTelegramApp() {
    return !!this.tg;
  }

  getTelegramUser() {
    if (!this.tg) return null;
    
    const user = this.tg.initDataUnsafe?.user;
    return user || null;
  }

  // Show main button
  showMainButton(text, onClick) {
    if (this.tg?.MainButton) {
      this.tg.MainButton.setText(text);
      this.tg.MainButton.onClick(onClick);
      this.tg.MainButton.show();
    }
  }

  // Hide main button
  hideMainButton() {
    if (this.tg?.MainButton) {
      this.tg.MainButton.hide();
    }
  }

  // Show back button
  showBackButton(onClick) {
    if (this.tg?.BackButton) {
      this.tg.BackButton.onClick(onClick);
      this.tg.BackButton.show();
    }
  }

  // Close web app
  close() {
    if (this.tg) {
      this.tg.close();
    }
  }

  // Open link
  openLink(url) {
    if (this.tg) {
      this.tg.openLink(url);
    }
  }

  // Open telegram link
  openTelegramLink(url) {
    if (this.tg) {
      this.tg.openTelegramLink(url);
    }
  }

  // Show popup
  showPopup(params) {
    if (this.tg) {
      this.tg.showPopup(params);
    }
  }

  // Show alert
  showAlert(message) {
    if (this.tg) {
      this.tg.showAlert(message);
    } else {
      alert(message);
    }
  }

  // Show confirm
  showConfirm(message, callback) {
    if (this.tg) {
      this.tg.showConfirm(message, callback);
    } else {
      const result = confirm(message);
      callback(result);
    }
  }
}

export default new TelegramAuth();
```

---

## Step 8: Testing

### 8.1 Test Web Access
```bash
# Visit your domain in browser
https://msaqa.yourdomain.com

# Check console for errors
# Verify assets load correctly
```

### 8.2 Test in Telegram

1. Open your bot in Telegram
2. Click the menu button
3. The Mini App should load
4. Test all features:
   - Menu browsing
   - Cart functionality
   - Checkout process
   - Order tracking

### 8.3 Debug Issues

If the Mini App doesn't load:

1. **Check SSL Certificate**
   ```bash
   # VPS
   sudo certbot certificates
   
   # cPanel
   # Check SSL/TLS Status in cPanel
   ```

2. **Check Nginx Logs (VPS)**
   ```bash
   sudo tail -f /var/log/nginx/error.log
   ```

3. **Check Browser Console**
   - Open Developer Tools
   - Look for CSP or frame errors

4. **Verify Headers**
   ```bash
   curl -I https://msaqa.yourdomain.com
   ```

---

## Step 9: Maintenance & Updates

### For VPS

```bash
# Update application
cd /var/www/msaqa
git pull
npm install
npm run build
sudo systemctl restart nginx
```

### For cPanel

1. Build locally: `npm run build`
2. Upload new files via FTP/File Manager
3. Clear browser cache
4. Test changes

---

## Security Checklist

- ✅ HTTPS enabled with valid SSL certificate
- ✅ Proper CSP headers configured
- ✅ X-Frame-Options set for Telegram
- ✅ Environment variables not exposed
- ✅ API endpoints secured with authentication
- ✅ Rate limiting enabled on backend
- ✅ Regular security updates

---

## Performance Optimization

### Enable Cloudflare (Optional)

1. Add site to Cloudflare
2. Update nameservers at registrar
3. Enable:
   - Auto Minify (JS, CSS, HTML)
   - Brotli compression
   - Rocket Loader
   - Caching rules

### Monitor Performance

```bash
# Check page speed
# Visit: https://pagespeed.web.dev/

# Test your URL:
https://msaqa.yourdomain.com
```

---

## Troubleshooting

### Issue: "NET::ERR_CERT_AUTHORITY_INVALID"
**Solution**: SSL certificate issue
```bash
# VPS: Renew certificate
sudo certbot renew

# cPanel: Check AutoSSL status
```

### Issue: "Refused to display in a frame"
**Solution**: Check X-Frame-Options header
```nginx
# Should be:
add_header X-Frame-Options "ALLOW-FROM https://web.telegram.org";
```

### Issue: "404 on page refresh"
**Solution**: SPA routing not configured
- VPS: Check Nginx `try_files` directive
- cPanel: Verify `.htaccess` RewriteRule

### Issue: Assets not loading
**Solution**: Check base path in build
```javascript
// vite.config.js
export default defineConfig({
  base: '/', // Ensure this is correct
});
```

---

## Support & Resources

- Telegram Mini Apps Docs: https://core.telegram.org/bots/webapps
- Nginx Docs: https://nginx.org/en/docs/
- Let's Encrypt: https://letsencrypt.org/
- Vite Build Guide: https://vitejs.dev/guide/build.html

---

## Quick Reference Commands

```bash
# VPS: Check Nginx status
sudo systemctl status nginx

# VPS: View logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# VPS: Restart services
sudo systemctl restart nginx

# VPS: Check SSL expiry
sudo certbot certificates

# Test endpoint
curl -I https://msaqa.yourdomain.com

# Check DNS
nslookup msaqa.yourdomain.com
```

Done! Your Telegram Mini App is now deployed and ready to serve customers. 🎉
