# WashLink Backend - Docker Deployment Guide

This guide covers deploying the WashLink backend to your Yegara VPS using Docker and Docker Compose.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Configuration](#configuration)
4. [Deployment](#deployment)
5. [Monitoring & Maintenance](#monitoring--maintenance)
6. [Troubleshooting](#troubleshooting)
7. [Security Best Practices](#security-best-practices)

---

## 🔧 Prerequisites

### On Your Local Machine

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- Git
- SSH access to your VPS
- Text editor

### On Your Yegara VPS

SSH into your VPS and install Docker:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose-plugin -y

# Add your user to docker group (optional, to run without sudo)
sudo usermod -aG docker $USER

# Verify installation
docker --version
docker compose version
```

---

## 🚀 Quick Start

### 1. Configure Environment Variables

Copy the production environment template:

```bash
cp .env.production .env
```

Edit `.env` and fill in your production values:

```bash
nano .env
```

**Important fields to update:**
- `MONGO_ROOT_PASSWORD` - Set a strong password
- `REDIS_PASSWORD` - Set a strong password
- `SECRET_KEY` - Generate with: `openssl rand -hex 32`
- `DEFAULT_ADMIN_PASSWORD` - Set a strong admin password
- `AFRO_MESSAGE_API_KEY` - Your SMS API key
- `CHAPA_SECRET_KEY` - Your Chapa payment key
- `ALLOWED_ORIGINS` - Your frontend domain(s)

### 2. Test Locally (Optional but Recommended)

Before deploying to VPS, test locally:

```bash
# Start services
docker compose up -d

# Check logs
docker compose logs -f

# Test health endpoint
curl http://localhost:8000/health

# Stop services
docker compose down
```

### 3. Deploy to VPS

#### Option A: Using Deployment Script (Recommended)

**On Windows (PowerShell):**
```powershell
# Set VPS details
$env:VPS_HOST = "your-vps-ip-or-domain.com"
$env:DEPLOY_USER = "root"  # or your SSH user

# Run deployment script
.\deploy.ps1 deploy
```

**On Linux/Mac/Git Bash:**
```bash
# Set VPS details
export VPS_HOST="your-vps-ip-or-domain.com"
export DEPLOY_USER="root"  # or your SSH user

# Make script executable
chmod +x deploy.sh

# Run deployment script
./deploy.sh deploy
```

#### Option B: Manual Deployment

```bash
# 1. Copy files to VPS
rsync -avz --delete \
  --exclude '.git' \
  --exclude '__pycache__' \
  --exclude '*.pyc' \
  --exclude 'venv' \
  ./ user@your-vps:/opt/washlink/backend/

# 2. SSH into VPS
ssh user@your-vps

# 3. Navigate to deployment directory
cd /opt/washlink/backend

# 4. Start services
docker compose up -d --build

# 5. Check status
docker compose ps
docker compose logs -f
```

---

## ⚙️ Configuration

### Environment Variables

The `.env` file contains all configuration. Key sections:

#### Database
```env
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=your-secure-password
MONGODB_URL=mongodb://admin:password@mongodb:27017/washlink?authSource=admin
```

#### JWT Authentication
```env
SECRET_KEY=your-32-char-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

#### Payment Gateways
```env
CHAPA_SECRET_KEY=your-chapa-key
TELEBIRR_APP_ID=your-telebirr-id
```

#### CORS (Important!)
```env
ALLOWED_ORIGINS=["https://yourdomain.com","https://www.yourdomain.com"]
```

### Docker Compose Services

The setup includes:

1. **MongoDB** - Main database (port 27017)
2. **Redis** - Caching/sessions (port 6379)
3. **Backend** - FastAPI application (port 8000)
4. **Nginx** - Reverse proxy (ports 80/443) [Optional]

### Using Nginx (Production)

To enable Nginx reverse proxy:

```bash
# Start with nginx profile
docker compose --profile production up -d

# Or add to your docker-compose command
```

Configure SSL certificates:
1. Place your SSL certificates in `./ssl/` directory
2. Update `nginx.conf` with correct certificate paths
3. Restart nginx: `docker compose restart nginx`

---

## 🚢 Deployment

### Initial Deployment

```bash
# 1. Ensure .env is configured
# 2. Run deployment
./deploy.sh deploy  # or .\deploy.ps1 deploy on Windows

# 3. Verify deployment
./deploy.sh status

# 4. Check logs
./deploy.sh logs backend
```

### Update Deployment

```bash
# Pull latest changes
git pull origin main

# Deploy updates
./deploy.sh deploy

# Or manually
docker compose down
docker compose up -d --build
```

### Rollback

```bash
# Stop current version
docker compose down

# Checkout previous version
git checkout <previous-commit>

# Redeploy
docker compose up -d --build
```

---

## 📊 Monitoring & Maintenance

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f mongodb
docker compose logs -f redis

# Last 100 lines
docker compose logs --tail=100 backend
```

### Check Service Status

```bash
# Service status
docker compose ps

# Resource usage
docker stats

# Health check
curl http://your-vps:8000/health
```

### Database Backup

**Using deployment script:**
```bash
./deploy.sh backup
```

**Manual backup:**
```bash
# Create backup
docker compose exec mongodb mongodump --archive --gzip > backup_$(date +%Y%m%d).gz

# Restore backup
docker compose exec -T mongodb mongorestore --archive --gzip < backup_20240101.gz
```

### Database Access

```bash
# Access MongoDB shell
docker compose exec mongodb mongosh -u admin -p your-password

# Common commands:
show dbs
use washlink
show collections
db.users.find().pretty()
```

### Restart Services

```bash
# Restart all services
docker compose restart

# Restart specific service
docker compose restart backend

# Using deployment script
./deploy.sh restart
```

### Update Environment Variables

```bash
# 1. Edit .env file
nano .env

# 2. Recreate containers with new env
docker compose up -d --force-recreate backend

# No need to rebuild image for env changes
```

---

## 🔍 Troubleshooting

### Service Won't Start

```bash
# Check logs for errors
docker compose logs backend

# Check service status
docker compose ps

# Verify configuration
docker compose config

# Check if ports are available
netstat -tulpn | grep 8000
```

### Database Connection Issues

```bash
# Check MongoDB is running
docker compose ps mongodb

# Check MongoDB logs
docker compose logs mongodb

# Test connection
docker compose exec backend python -c "
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
async def test():
    client = AsyncIOMotorClient('mongodb://admin:password@mongodb:27017')
    print(await client.server_info())
asyncio.run(test())
"
```

### Permission Issues

```bash
# Fix ownership
sudo chown -R appuser:appuser /app/uploads

# Check file permissions
ls -la

# If needed, run as root temporarily (not recommended)
docker compose down
docker compose up -d
```

### High Memory Usage

```bash
# Check resource usage
docker stats

# Limit resources in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 1G
        reservations:
          memory: 512M
```

### Container Keeps Restarting

```bash
# Check logs for crash reason
docker compose logs --tail=100 backend

# Check health status
docker compose ps

# Try running interactively
docker compose run --rm backend bash
```

---

## 🔒 Security Best Practices

### 1. Environment Variables
- **Never commit `.env` to version control**
- Use strong passwords (20+ characters)
- Rotate secrets regularly
- Use separate keys for dev/prod

### 2. Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# Block direct database access
sudo ufw deny 27017/tcp
sudo ufw deny 6379/tcp
```

### 3. SSL/TLS
- Use Let's Encrypt for free SSL certificates
- Enable HTTPS only in production
- Configure Nginx with strong SSL settings

### 4. Database Security
- Use strong MongoDB passwords
- Enable MongoDB authentication
- Regular backups
- Limit network exposure

### 5. Docker Security
- Run containers as non-root user (already configured)
- Keep images updated
- Scan for vulnerabilities: `docker scan washlink-backend`
- Use secrets management for sensitive data

### 6. Application Security
- Keep dependencies updated
- Enable rate limiting (configured in nginx.conf)
- Monitor logs for suspicious activity
- Implement proper authentication

---

## 📱 Quick Reference Commands

### Deployment Script Commands

```bash
./deploy.sh deploy    # Deploy to VPS
./deploy.sh status    # Check status
./deploy.sh logs      # View logs
./deploy.sh restart   # Restart services
./deploy.sh stop      # Stop services
./deploy.sh backup    # Backup database
./deploy.sh build     # Build locally
```

### Docker Compose Commands

```bash
docker compose up -d              # Start services
docker compose down               # Stop services
docker compose ps                 # List services
docker compose logs -f            # View logs
docker compose restart            # Restart all
docker compose exec backend bash  # Access container
docker compose pull               # Update images
```

### Useful Checks

```bash
# API health
curl http://your-vps:8000/health

# API docs
curl http://your-vps:8000/docs

# Container stats
docker stats

# Disk usage
docker system df
df -h

# Clean up
docker system prune -a
```

---

## 🎯 Next Steps

After successful deployment:

1. ✅ Test all API endpoints
2. ✅ Configure domain and SSL
3. ✅ Set up monitoring (optional: Prometheus, Grafana)
4. ✅ Configure automated backups
5. ✅ Set up log aggregation
6. ✅ Document API for frontend team
7. ✅ Load testing

---

## 📞 Support

For issues or questions:
- Check logs: `docker compose logs -f`
- Review this guide
- Check Docker documentation
- Contact your team's DevOps engineer

---

## 📝 Notes

- Default backend port: **8000**
- MongoDB port: **27017** (internal only)
- Redis port: **6379** (internal only)
- Nginx ports: **80** (HTTP), **443** (HTTPS)

**Important:** Always test changes locally before deploying to production!

---

Generated for WashLink Backend v2.0.0
