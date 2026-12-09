# Bercha Backend - Docker Deployment with Nginx

Complete Docker setup with Nginx reverse proxy for the Bercha backend.

## 🚀 Quick Start

### 1. Configure Environment
```bash
cp .env.production .env
# Edit .env with your production values
```

### 2. Test Locally
```bash
docker compose up -d
curl http://localhost:5000/
docker compose down
```

### 3. Deploy to VPS

**Windows:**
```powershell
$env:VPS_HOST = "your-vps-ip.com"
$env:DEPLOY_USER = "root"
.\deploy.ps1 deploy
```

**Linux/Mac:**
```bash
export VPS_HOST="your-vps-ip.com"
export DEPLOY_USER="root"
chmod +x deploy.sh
./deploy.sh deploy
```

---

## 📦 What's Included

### Services
- **Backend** (Node.js/Express) - Port 5000
- **MySQL 8.0** - Database (port 3306, internal only)
- **Nginx** - Reverse proxy (ports 80, 443) [optional]

### Docker Files
- `Dockerfile` - Optimized Node.js image
- `docker-compose.yml` - Full stack configuration
- `.dockerignore` - Build exclusions
- `nginx.conf` - Reverse proxy with SSL support

### Scripts
- `deploy.sh` - Linux/Mac deployment
- `deploy.ps1` - Windows deployment

### Configuration
- `.env.production` - Environment template
- `.env.example` - Example configuration

---

## ⚙️ Configuration

### Required Environment Variables

Edit `.env` and update these critical values:

```env
# JWT Secret (generate with node crypto)
JWT_SECRET=your-64-character-secret-key

# Database
MYSQL_PASSWORD=strong-database-password
MYSQL_ROOT_PASSWORD=strong-root-password

# Payment Gateway
CHAPA_SECRET_KEY=your-chapa-key
CHAPA_PUBLIC_KEY=your-chapa-public-key

# Optional
TELEGRAM_BOT_TOKEN=your-bot-token
```

### Generate JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 🏗️ Architecture

```
Internet
   ↓
Nginx :80, :443 (SSL/TLS)
   ↓
Backend :5000 (Node.js/Express)
   ↓
MySQL :3306 (internal)
```

---

## 🛠️ Common Commands

### Local Development
```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f backend

# Stop services
docker compose down
```

### Production with Nginx
```bash
# Start with Nginx
docker compose --profile production up -d

# Without Nginx (direct access)
docker compose up -d
```

### Deployment
```bash
# Deploy
./deploy.sh deploy

# Check status
./deploy.sh status

# View logs
./deploy.sh logs backend

# Backup database
./deploy.sh backup

# Restart
./deploy.sh restart
```

### Database Management
```bash
# Access MySQL shell
docker compose exec mysql mysql -u root -p

# Backup database
docker compose exec mysql mysqldump -u root -p bercha > backup.sql

# Restore database
docker compose exec -T mysql mysql -u root -p bercha < backup.sql
```

---

## 🔧 Nginx Configuration

### Development Mode
By default, Nginx is configured to proxy HTTP traffic without SSL. This is suitable for development or when SSL is handled by a load balancer.

### Production Mode with SSL

1. **Obtain SSL Certificate**
   ```bash
   # Using Let's Encrypt
   sudo certbot certonly --standalone -d bercha.yourdomain.com
   ```

2. **Place Certificates**
   ```bash
   mkdir ssl
   cp /etc/letsencrypt/live/bercha.yourdomain.com/fullchain.pem ssl/cert.pem
   cp /etc/letsencrypt/live/bercha.yourdomain.com/privkey.pem ssl/key.pem
   ```

3. **Update nginx.conf**
   Edit `nginx.conf` and update SSL certificate paths:
   ```nginx
   ssl_certificate /etc/nginx/ssl/cert.pem;
   ssl_certificate_key /etc/nginx/ssl/key.pem;
   ```

4. **Enable HTTPS Redirect**
   In `nginx.conf`, uncomment the HTTPS redirect in the HTTP server block.

5. **Restart Nginx**
   ```bash
   docker compose restart nginx
   ```

---

## 🔒 Security Best Practices

### Before Deployment
- [ ] Update all passwords in `.env`
- [ ] Generate strong JWT secret (64+ characters)
- [ ] Set up SSL/TLS certificates
- [ ] Configure firewall on VPS
- [ ] Never commit `.env` to git

### On VPS
```bash
# Configure firewall
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# Block direct database access
sudo ufw deny 3306/tcp
```

### Regular Maintenance
- Keep Docker images updated
- Regular database backups
- Monitor logs for suspicious activity
- Rotate secrets periodically

---

## 📊 Monitoring

### Health Checks
```bash
# Backend health
curl http://your-vps:5000/

# Check all services
docker compose ps

# Resource usage
docker stats
```

### Logs
```bash
# Backend logs
docker compose logs -f backend

# MySQL logs
docker compose logs -f mysql

# Nginx logs (if using)
docker compose logs -f nginx

# All logs
docker compose logs -f
```

---

## 🐛 Troubleshooting

### Services won't start
```bash
# Check logs
docker compose logs backend

# Check status
docker compose ps

# Verify configuration
docker compose config
```

### Database connection issues
```bash
# Test MySQL connection
docker compose exec mysql mysql -u root -p

# Check MySQL logs
docker compose logs mysql

# Verify environment variables
docker compose exec backend env | grep MYSQL
```

### Port conflicts
```bash
# Change backend port in .env
BACKEND_PORT=5001

# Restart services
docker compose down
docker compose up -d
```

### Nginx issues
```bash
# Test Nginx configuration
docker compose exec nginx nginx -t

# Reload Nginx
docker compose exec nginx nginx -s reload

# Check Nginx logs
docker compose logs nginx
```

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] `.env` configured with production values
- [ ] Strong passwords set
- [ ] JWT secret generated
- [ ] Payment keys configured
- [ ] Tested locally

### VPS Setup
- [ ] Docker installed
- [ ] SSH access configured
- [ ] Firewall configured
- [ ] SSL certificates ready (if using HTTPS)

### Post-Deployment
- [ ] All services running
- [ ] Health check passes
- [ ] Database accessible
- [ ] API endpoints working
- [ ] SSL configured (if using)
- [ ] Backups configured

---

## 🎯 API Endpoints

After deployment, your API will be available at:

- **Root:** `http://your-vps:5000/`
- **Users:** `http://your-vps:5000/api/users`
- **Menu:** `http://your-vps:5000/api/menu`
- **Orders:** `http://your-vps:5000/api/orders`
- **Admin:** `http://your-vps:5000/api/admin`

With Nginx (production):
- **HTTPS:** `https://bercha.yourdomain.com/api/*`

---

## 🔄 Updates and Maintenance

### Deploy Updates
```bash
# After code changes
git pull
./deploy.sh deploy
```

### Database Backup Schedule
```bash
# Add to crontab for daily backups
0 2 * * * cd /opt/bercha/backend && docker compose exec -T mysql mysqldump -u root -p$MYSQL_ROOT_PASSWORD bercha | gzip > backups/daily_$(date +\%Y\%m\%d).sql.gz
```

### Update Docker Images
```bash
docker compose pull
docker compose up -d --build
```

---

## 📞 Support

### Documentation
- Docker: https://docs.docker.com/
- Node.js: https://nodejs.org/docs/
- Nginx: https://nginx.org/en/docs/
- MySQL: https://dev.mysql.com/doc/

### Common Issues
- Check logs first: `docker compose logs -f`
- Verify environment variables
- Ensure ports are not in use
- Check firewall settings

---

## ✅ Quick Reference

```bash
# Deployment
./deploy.sh deploy          # Deploy to VPS
./deploy.sh status          # Check status
./deploy.sh logs            # View logs
./deploy.sh backup          # Backup database
./deploy.sh restart         # Restart services

# Local Testing
docker compose up -d        # Start services
docker compose down         # Stop services
docker compose ps           # Service status
docker compose logs -f      # View logs

# Database
docker compose exec mysql mysql -u root -p     # MySQL shell
./deploy.sh backup                              # Backup DB
```

---

**Ready to deploy?** Start with step 1: Configure your `.env` file!

Good luck! 🚀
