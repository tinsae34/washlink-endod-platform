# Backend Deployment Guide - Mesaqa API

## 📍 Backend Location

Your backend is located at:
```
C:\Dev\washlink-native\washlink-Endode\backend\
```

## 🎯 Choose Deployment Method

### Option 1: VPS Deployment (Recommended) ⭐

**Best for**: Production, scalability, full control

**Requirements**:
- VPS server (Ubuntu/Debian)
- SSH access
- Domain for API (e.g., `api.msaqa.com` or `mssaqa.api.washlinnk.com`)

**→ [Go to VPS Deployment](#vps-deployment)**

---

### Option 2: cPanel with Python App (If Supported)

**Best for**: Simple setup, same hosting as frontend

**Requirements**:
- cPanel with Python support
- Passenger or similar WSGI server

**→ [Go to cPanel Deployment](#cpanel-deployment)**

---

### Option 3: Cloud Platform (Easy Alternative)

**Best for**: Quick deployment, managed service

**Options**:
- Railway.app (Free tier)
- Render.com (Free tier)
- Python Anywhere (Free tier)

**→ [Go to Cloud Deployment](#cloud-deployment)**

---

## 🚀 VPS Deployment

### Prerequisites

1. **VPS Server**: Ubuntu 20.04 or 22.04
2. **SSH Access**: `ssh root@YOUR_VPS_IP`
3. **Domain**: Point DNS A record to VPS IP

### Quick Deploy (Automated)

From Git Bash or WSL on Windows:

```bash
cd C:/Dev/washlink-native/washlink-Endode/backend

# Make script executable
chmod +x deploy-backend-vps.sh

# Run deployment
./deploy-backend-vps.sh api.msaqa.com YOUR_VPS_IP root
```

### Manual VPS Deployment

If automated script doesn't work:

#### Step 1: Connect to VPS

```bash
ssh root@YOUR_VPS_IP
```

#### Step 2: Install Dependencies

```bash
# Update system
apt update && apt upgrade -y

# Install Python and pip
apt install python3 python3-pip python3-venv nginx -y

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list
apt update
apt install -y mongodb-org

# Start MongoDB
systemctl start mongod
systemctl enable mongod
```

#### Step 3: Upload Backend Code

From your Windows machine:

```bash
# Create directory on VPS
ssh root@YOUR_VPS_IP "mkdir -p /var/www/backend"

# Upload backend files
scp -r C:/Dev/washlink-native/washlink-Endode/backend/* root@YOUR_VPS_IP:/var/www/backend/
```

#### Step 4: Setup Python Environment

On VPS:

```bash
cd /var/www/backend

# Create virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

#### Step 5: Configure Environment

```bash
cd /var/www/backend

# Create .env file
nano .env
```

Add this content:

```env
# MongoDB
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=mesaqa

# API Settings
PROJECT_NAME=Mesaqa API
VERSION=1.0.0
API_V1_STR=/api/v1

# CORS - Allow your frontend domains
CORS_ORIGINS=["https://msaqa.washlinnk.com","https://mesaqa.washlinnk.com"]

# Security
SECRET_KEY=your-super-secret-key-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Chapa Payment
CHAPA_SECRET_KEY=your_chapa_secret_key_here
CHAPA_PUBLIC_KEY=your_chapa_public_key_here

# Environment
ENV=production
```

Save with `Ctrl+X`, then `Y`, then `Enter`.

#### Step 6: Configure Nginx

```bash
nano /etc/nginx/sites-available/backend
```

Add this:

```nginx
server {
    listen 80;
    server_name api.msaqa.com;  # or mssaqa.api.washlinnk.com
    
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:

```bash
ln -s /etc/nginx/sites-available/backend /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

#### Step 7: Create Systemd Service

```bash
nano /etc/systemd/system/mesaqa-backend.service
```

Add:

```ini
[Unit]
Description=Mesaqa FastAPI Backend
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/backend
Environment="PATH=/var/www/backend/venv/bin"
ExecStart=/var/www/backend/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always

[Install]
WantedBy=multi-user.target
```

Start the service:

```bash
systemctl daemon-reload
systemctl enable mesaqa-backend
systemctl start mesaqa-backend
systemctl status mesaqa-backend
```

#### Step 8: Setup SSL

```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d api.msaqa.com
```

#### Step 9: Test Backend

```bash
# Test locally on VPS
curl http://localhost:8000/health

# Test from outside
curl https://api.msaqa.com/health
```

---

## 🌐 cPanel Deployment

If your cPanel supports Python apps:

### Step 1: Check Python Support

1. Login to cPanel
2. Look for "Setup Python App" or "Python Selector"
3. If not available, use VPS or cloud option instead

### Step 2: Create Python App

1. Go to **Setup Python App**
2. Click **Create Application**
3. Settings:
   ```
   Python version: 3.9+
   Application root: backend
   Application URL: api.washlinnk.com or mssaqa.api.washlinnk.com
   Application startup file: main.py
   Application entry point: app
   ```

### Step 3: Upload Files

Upload backend files to the specified directory via File Manager or FTP.

### Step 4: Install Dependencies

In cPanel terminal or SSH:

```bash
cd ~/backend
source venv/bin/activate
pip install -r requirements.txt
```

### Step 5: Configure Environment

Create `.env` file with your settings.

### Step 6: Restart Application

In cPanel, restart the Python app.

---

## ☁️ Cloud Deployment

### Railway.app (Recommended for Quick Start)

1. **Go to**: https://railway.app/
2. **Sign up** with GitHub
3. **Click**: "New Project" → "Deploy from GitHub repo"
4. **Select**: Your backend repository
5. **Configure**:
   - Add MongoDB service (Railway provides it)
   - Add environment variables
6. **Deploy**: Railway will auto-deploy

### Render.com

1. Go to: https://render.com/
2. Sign up
3. Click "New" → "Web Service"
4. Connect GitHub repo
5. Configure:
   ```
   Build Command: pip install -r requirements.txt
   Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
6. Add environment variables
7. Add MongoDB (use MongoDB Atlas free tier)

---

## 🔧 Update Frontend to Use Backend

After backend is deployed:

### Step 1: Update Environment File

On your local machine:

```powershell
cd "C:\Dev\washlink-native\washlink-Endode\msaqa public"

# Edit or create .env.production
notepad .env.production
```

Add:

```env
VITE_API_BASE_URL=https://api.msaqa.com/api/v1
VITE_UPLOADS_BASE_URL=https://api.msaqa.com
```

(Replace with your actual backend URL)

### Step 2: Rebuild Frontend

```powershell
npm run build
```

### Step 3: Re-upload to cPanel

Upload the new `dist/*` files to `/home/washlius/msaqa.washlinnk.com/`

---

## ✅ Verification

### Test Backend Endpoints

```bash
# Health check
curl https://api.msaqa.com/health

# API documentation
# Visit: https://api.msaqa.com/docs

# Test categories endpoint
curl https://api.msaqa.com/api/v1/categories

# Test menu endpoint
curl https://api.msaqa.com/api/v1/menu
```

### Test from Frontend

1. Open: `https://msaqa.washlinnk.com`
2. Open browser console (F12)
3. Check Network tab
4. Navigate around the app
5. API calls should show status 200

---

## 🐛 Troubleshooting

### Backend not starting

```bash
# Check logs
journalctl -u mesaqa-backend -f

# Check if port 8000 is in use
netstat -tulpn | grep 8000

# Try running manually
cd /var/www/backend
source venv/bin/activate
uvicorn main:app --reload
```

### CORS Errors

Update backend `.env`:

```env
CORS_ORIGINS=["https://msaqa.washlinnk.com","http://localhost:3000"]
```

Then restart backend.

### MongoDB Connection Issues

```bash
# Check MongoDB is running
systemctl status mongod

# Start if not running
systemctl start mongod

# Check connection
mongo
```

---

## 📊 Monitoring

### Check Backend Status

```bash
systemctl status mesaqa-backend
```

### View Logs

```bash
journalctl -u mesaqa-backend -f
```

### Check API Performance

Visit: `https://api.msaqa.com/docs` for Swagger UI

---

## 🔄 Update Backend

```bash
# SSH to VPS
ssh root@YOUR_VPS_IP

# Navigate to backend
cd /var/www/backend

# Pull latest code (if using Git)
git pull

# Or upload new files via SCP

# Restart service
systemctl restart mesaqa-backend
```

---

## 📞 Need Help?

**Common Issues**:
- Port 8000 already in use: Change port in systemd service
- MongoDB not connecting: Check MONGODB_URL in .env
- CORS errors: Add frontend domain to CORS_ORIGINS
- 502 Bad Gateway: Backend not running, check systemd status

**Next Steps**:
1. Choose deployment method (VPS recommended)
2. Follow the steps above
3. Test backend endpoints
4. Update frontend configuration
5. Test full integration

---

**Ready to deploy? Start with VPS Deployment section above!** 🚀
