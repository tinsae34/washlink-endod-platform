# Bercha Backend VPS Deployment Guide

## VPS: 116.203.128.35
## Domain: api.bercha.msaqa.com

---

## Step 1: SSH into VPS

```bash
ssh root@116.203.128.35
```

---

## Step 2: Install Dependencies

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PM2 for process management
npm install -g pm2

# Install Nginx
apt install -y nginx
```

---

## Step 3: Create Backend Directory

```bash
mkdir -p /var/www/bercha-backend
cd /var/www/bercha-backend
```

---

## Step 4: Upload Files from Local

On your **local machine**, run:

```bash
# From the bercha folder
scp -r backend/* root@116.203.128.35:/var/www/bercha-backend/
```

Or use Git:

```bash
# On VPS - clone your repo
git clone YOUR_REPO_URL /var/www/bercha-backend
```

---

## Step 5: Configure Environment

```bash
cd /var/www/bercha-backend

# Create .env file
nano .env
```

Add your environment variables:

```env
PORT=5000
MONGODB_URI=mongodb+srv://YOUR_MONGODB_URI
JWT_SECRET=your-secret-key
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
BASE_URL=https://api.bercha.msaqa.com
CHAPA_SECRET_KEY=your-chapa-key
```

---

## Step 6: Install Node Modules

```bash
npm install
```

---

## Step 7: Start with PM2

```bash
pm2 start index.js --name bercha-backend
pm2 save
pm2 startup
```

---

## Step 8: Configure Nginx

```bash
nano /etc/nginx/sites-available/bercha-api
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name api.bercha.msaqa.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Serve uploaded files
    location /uploads {
        alias /var/www/bercha-backend/uploads;
    }
}
```

Enable the site:

```bash
ln -s /etc/nginx/sites-available/bercha-api /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

---

## Step 9: SSL Certificate (Let's Encrypt)

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d api.bercha.msaqa.com
```

---

## Step 10: DNS Configuration

Point `api.bercha.msaqa.com` to your VPS IP:

```
Type: A
Name: api
Value: 116.203.128.35
TTL: 300
```

---

## Useful PM2 Commands

```bash
pm2 logs bercha-backend    # View logs
pm2 restart bercha-backend # Restart
pm2 status                 # Check status
pm2 monit                  # Monitor
```

---

## Verify Deployment

```bash
curl https://api.bercha.msaqa.com/
# Should return: "Bercha Backend API"
```
