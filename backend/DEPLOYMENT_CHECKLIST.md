# 🚀 WashLink Backend - Deployment Checklist

Use this checklist to ensure a smooth deployment to your Yegara VPS.

---

## 📋 Pre-Deployment Checklist

### ✅ Local Setup

- [ ] **Docker installed** on your machine
  ```bash
  docker --version
  docker compose version
  ```

- [ ] **Environment file created**
  ```bash
  cp .env.production .env
  ```

- [ ] **Environment variables configured** in `.env`:
  - [ ] `MONGO_ROOT_PASSWORD` (strong password, 20+ chars)
  - [ ] `REDIS_PASSWORD` (strong password, 20+ chars)
  - [ ] `SECRET_KEY` (generate: `openssl rand -hex 32`)
  - [ ] `DEFAULT_ADMIN_PASSWORD` (strong password)
  - [ ] `AFRO_MESSAGE_API_KEY` (from AfroMessage dashboard)
  - [ ] `CHAPA_SECRET_KEY` (from Chapa dashboard)
  - [ ] `CHAPA_PUBLIC_KEY` (from Chapa dashboard)
  - [ ] `CHAPA_WEBHOOK_SECRET` (from Chapa dashboard)
  - [ ] `ALLOWED_ORIGINS` (your production frontend URLs)
  - [ ] `DEBUG=false` (for production)

- [ ] **Tested locally**
  ```bash
  docker compose up -d
  curl http://localhost:8000/health
  docker compose down
  ```

### ✅ VPS Setup

- [ ] **VPS Access**
  - [ ] SSH access configured
  - [ ] Root or sudo access available
  - [ ] VPS IP address noted: `___________________`

- [ ] **Docker installed on VPS**
  ```bash
  ssh user@vps
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  sudo apt install docker-compose-plugin -y
  ```

- [ ] **System resources checked**
  - [ ] At least 2GB RAM available
  - [ ] At least 10GB disk space available
  - [ ] CPU: 1+ cores

- [ ] **Firewall configured**
  ```bash
  sudo ufw allow 22/tcp    # SSH
  sudo ufw allow 80/tcp    # HTTP
  sudo ufw allow 443/tcp   # HTTPS
  sudo ufw allow 8000/tcp  # Backend (can be removed if using Nginx)
  sudo ufw enable
  ```

- [ ] **Deployment directory created**
  ```bash
  ssh user@vps "mkdir -p /opt/washlink/backend"
  ```

### ✅ Security

- [ ] **Passwords are strong**
  - [ ] All passwords are 20+ characters
  - [ ] Passwords include uppercase, lowercase, numbers, symbols
  - [ ] Different password for each service

- [ ] **Sensitive files protected**
  - [ ] `.env` file is NOT committed to git
  - [ ] `.env` added to `.gitignore`
  - [ ] Backup of `.env` stored securely (encrypted)

- [ ] **API keys valid**
  - [ ] AfroMessage API key tested
  - [ ] Chapa API keys tested
  - [ ] TeleBirr credentials verified (if using)

### ✅ Configuration

- [ ] **CORS origins set correctly**
  - [ ] Production frontend URL(s) listed
  - [ ] No `localhost` URLs in production
  - [ ] Format: `["https://domain.com","https://www.domain.com"]`

- [ ] **Admin account configured**
  - [ ] Email set: `___________________`
  - [ ] Phone set: `___________________`
  - [ ] Password set (strong)

- [ ] **Port configuration**
  - [ ] Backend port (default: 8000): `___________________`
  - [ ] MongoDB not exposed externally
  - [ ] Redis not exposed externally

---

## 🚀 Deployment Steps

### Step 1: Final Local Check

- [ ] **Code is up to date**
  ```bash
  git status
  git pull origin main
  ```

- [ ] **Environment file ready**
  ```bash
  cat .env | grep -E "PASSWORD|SECRET_KEY|API_KEY" | wc -l
  # Should show several lines (all your keys)
  ```

- [ ] **Scripts are executable**
  ```bash
  chmod +x deploy.sh quick-start.sh
  ```

### Step 2: Deploy

- [ ] **Set deployment variables**
  
  **Windows (PowerShell):**
  ```powershell
  $env:VPS_HOST = "your-vps-ip.com"
  $env:DEPLOY_USER = "root"
  ```
  
  **Linux/Mac:**
  ```bash
  export VPS_HOST="your-vps-ip.com"
  export DEPLOY_USER="root"
  ```

- [ ] **Run deployment**
  
  **Windows:**
  ```powershell
  .\deploy.ps1 deploy
  ```
  
  **Linux/Mac:**
  ```bash
  ./deploy.sh deploy
  ```

- [ ] **Deployment completed without errors**

### Step 3: Verify Deployment

- [ ] **Check service status**
  ```bash
  ./deploy.sh status
  # Or manually:
  ssh user@vps "cd /opt/washlink/backend && docker compose ps"
  ```

- [ ] **All services are running**
  - [ ] `washlink-mongodb` - Up
  - [ ] `washlink-redis` - Up
  - [ ] `washlink-backend` - Up

- [ ] **Health check passes**
  ```bash
  curl http://your-vps-ip:8000/health
  # Should return: {"status":"healthy"}
  ```

- [ ] **API docs accessible**
  - [ ] Visit: `http://your-vps-ip:8000/docs`
  - [ ] Swagger UI loads correctly

### Step 4: Test Functionality

- [ ] **Database connection working**
  ```bash
  ssh user@vps "cd /opt/washlink/backend && docker compose exec mongodb mongosh -u admin -p yourpassword --eval 'db.adminCommand(\"ping\")'"
  ```

- [ ] **Redis connection working**
  ```bash
  ssh user@vps "cd /opt/washlink/backend && docker compose exec redis redis-cli -a yourpassword ping"
  ```

- [ ] **Test API endpoints**
  - [ ] Health: `GET /health`
  - [ ] Docs: `GET /docs`
  - [ ] Admin login (if applicable)

### Step 5: Monitor

- [ ] **Check logs for errors**
  ```bash
  ./deploy.sh logs backend
  ```

- [ ] **No critical errors in logs**

- [ ] **Resource usage reasonable**
  ```bash
  ssh user@vps "docker stats --no-stream"
  ```

---

## 🔒 Post-Deployment Security

### Immediate Actions

- [ ] **Change default admin password**
  - [ ] Log in as admin
  - [ ] Change password through API/admin panel

- [ ] **Verify firewall**
  ```bash
  ssh user@vps "sudo ufw status"
  ```

- [ ] **Check exposed ports**
  ```bash
  ssh user@vps "sudo netstat -tulpn | grep LISTEN"
  ```

### SSL/TLS Setup (Recommended)

- [ ] **Domain configured**
  - [ ] Domain points to VPS IP
  - [ ] DNS propagated (check with `nslookup yourdomain.com`)

- [ ] **SSL certificate obtained**
  - Option 1: Let's Encrypt (free)
    ```bash
    sudo apt install certbot
    sudo certbot certonly --standalone -d yourdomain.com
    ```
  - Option 2: Commercial certificate
  - Option 3: Cloudflare (free)

- [ ] **Nginx configured with SSL**
  - [ ] Edit `nginx.conf` with certificate paths
  - [ ] Enable Nginx service: `docker compose --profile production up -d`
  - [ ] Test HTTPS: `https://yourdomain.com/health`

### Backup Setup

- [ ] **Database backup configured**
  ```bash
  ./deploy.sh backup
  ```

- [ ] **Backup stored securely**
  - [ ] Off-server location
  - [ ] Encrypted if sensitive

- [ ] **Backup schedule created**
  - [ ] Daily backups (recommended)
  - [ ] Automated via cron job

---

## 📊 Monitoring Setup

### Logging

- [ ] **Log rotation configured**
  ```bash
  ssh user@vps "docker logs washlink-backend --tail=100"
  ```

- [ ] **Log aggregation setup** (optional)
  - Tools: ELK Stack, Grafana Loki, CloudWatch

### Alerts

- [ ] **Health check monitoring** (optional)
  - UptimeRobot
  - Pingdom
  - Custom script with alerts

- [ ] **Resource monitoring** (optional)
  - `docker stats`
  - htop
  - Prometheus + Grafana

### Maintenance

- [ ] **Update schedule planned**
  - [ ] Security updates: Weekly/Monthly
  - [ ] Dependency updates: Monthly
  - [ ] Docker image updates: Monthly

---

## 🧪 Testing Checklist

### API Testing

- [ ] **Authentication endpoints**
  - [ ] User registration
  - [ ] User login
  - [ ] OTP verification

- [ ] **Core functionality**
  - [ ] Service provider endpoints
  - [ ] Order creation
  - [ ] Payment processing

- [ ] **Admin endpoints**
  - [ ] Admin login
  - [ ] User management
  - [ ] Service management

### Integration Testing

- [ ] **SMS integration** (AfroMessage)
  - [ ] OTP sending works
  - [ ] SMS delivery confirmed

- [ ] **Payment integration** (Chapa)
  - [ ] Test transaction
  - [ ] Webhook working

- [ ] **Frontend integration**
  - [ ] CORS working
  - [ ] API calls successful
  - [ ] WebSocket connections (if used)

---

## 📱 Documentation

- [ ] **API documentation shared**
  - [ ] Swagger/OpenAPI URL shared with team
  - [ ] Postman collection created (optional)

- [ ] **Credentials documented**
  - [ ] Admin credentials stored securely
  - [ ] Database credentials backed up
  - [ ] API keys documented

- [ ] **Deployment notes written**
  - [ ] Any custom configurations noted
  - [ ] Issues encountered documented
  - [ ] Solutions recorded

---

## ✅ Final Verification

- [ ] **System is stable**
  - [ ] Running for 30+ minutes without crashes
  - [ ] No memory leaks observed
  - [ ] CPU usage reasonable

- [ ] **All services responding**
  - [ ] Backend API
  - [ ] Database queries
  - [ ] Redis caching

- [ ] **External integrations working**
  - [ ] SMS sending
  - [ ] Payment processing
  - [ ] Any third-party APIs

- [ ] **Team notified**
  - [ ] Frontend team has API URLs
  - [ ] Mobile team has API URLs
  - [ ] Admin team has access credentials

---

## 🎉 Deployment Complete!

If all items are checked, your deployment is successful! 

### Quick Reference

**Deployment Commands:**
```bash
./deploy.sh deploy    # Deploy updates
./deploy.sh status    # Check status
./deploy.sh logs      # View logs
./deploy.sh restart   # Restart services
./deploy.sh backup    # Backup database
```

**Access Points:**
- Health: `http://your-vps:8000/health`
- Docs: `http://your-vps:8000/docs`
- API: `http://your-vps:8000/api/v1/`

**Support:**
- Full guide: [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md)
- Quick ref: [DOCKER_README.md](DOCKER_README.md)

---

## 📞 Troubleshooting

If you encounter issues:

1. **Check logs:**
   ```bash
   ./deploy.sh logs backend
   ```

2. **Verify services:**
   ```bash
   ./deploy.sh status
   ```

3. **Review guide:**
   - [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md) - Section: Troubleshooting

4. **Common fixes:**
   - Restart services: `./deploy.sh restart`
   - Check .env file: `cat .env`
   - Check firewall: `sudo ufw status`
   - Check resources: `docker stats`

---

**Date Deployed:** `___________________`

**Deployed By:** `___________________`

**VPS IP:** `___________________`

**Notes:**
```
_______________________________________________
_______________________________________________
_______________________________________________
```
