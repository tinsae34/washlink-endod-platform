# 🚀 WashLink Backend - Docker Deployment

## ⚡ Quick Start (3 Steps)

### 1️⃣ Configure Environment
```bash
cp .env.production .env
# Edit .env with your production values
```

### 2️⃣ Test Locally (Optional)
```bash
docker compose up -d
curl http://localhost:8000/health
docker compose down
```

### 3️⃣ Deploy to VPS

**Windows:**
```powershell
$env:VPS_HOST = "your-vps-ip.com"
.\deploy.ps1 deploy
```

**Linux/Mac:**
```bash
export VPS_HOST="your-vps-ip.com"
./deploy.sh deploy
```

---

## 📚 Documentation Guide

| I want to... | Read this file |
|--------------|----------------|
| **Deploy right now** | Use scripts above, then [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) |
| **Understand what's included** | [DEPLOYMENT_SUMMARY.md](DEPLOYMENT_SUMMARY.md) |
| **Learn Docker deployment** | [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md) |
| **Quick command reference** | [DOCKER_README.md](DOCKER_README.md) |
| **Know what each file does** | [DOCKER_FILES_OVERVIEW.md](DOCKER_FILES_OVERVIEW.md) |
| **Follow deployment steps** | [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) |

---

## 🛠️ Prerequisites

### On Your Machine
- Docker Desktop installed
- SSH access to VPS
- Text editor

### On VPS
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo apt install docker-compose-plugin -y
```

---

## 📋 Configuration Checklist

Before deploying, update these in `.env`:

- [ ] `MONGO_ROOT_PASSWORD` - Strong password
- [ ] `REDIS_PASSWORD` - Strong password
- [ ] `SECRET_KEY` - Generate: `openssl rand -hex 32`
- [ ] `DEFAULT_ADMIN_PASSWORD` - Strong password
- [ ] `AFRO_MESSAGE_API_KEY` - Your SMS API key
- [ ] `CHAPA_SECRET_KEY` - Your payment key
- [ ] `ALLOWED_ORIGINS` - Your frontend URL(s)
- [ ] `DEBUG=false` - For production

---

## 🎯 Deployment Commands

```bash
# Check if ready
./check-requirements.sh

# Deploy to VPS
./deploy.sh deploy

# Check status
./deploy.sh status

# View logs
./deploy.sh logs

# Backup database
./deploy.sh backup

# Restart services
./deploy.sh restart
```

---

## 📞 Need Help?

1. **Check requirements:** `./check-requirements.sh`
2. **Read deployment guide:** [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md)
3. **Follow checklist:** [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
4. **View logs:** `./deploy.sh logs`

---

## 🔧 Troubleshooting

**Services won't start?**
```bash
./deploy.sh logs backend
docker compose ps
```

**Can't connect to VPS?**
```bash
ssh user@your-vps-ip
# Check if SSH key is set up
```

**Environment issues?**
```bash
cat .env | grep SECRET_KEY
# Ensure all required variables are set
```

---

## ✅ Verify Deployment

```bash
# Health check
curl http://your-vps:8000/health

# Should return: {"status":"healthy"}

# API docs
# Visit: http://your-vps:8000/docs
```

---

## 📦 What's Included

- **Docker Configuration** - Multi-stage builds, optimized images
- **Full Stack** - MongoDB, Redis, Backend, Nginx (optional)
- **Deployment Scripts** - Automated deployment to VPS
- **Documentation** - Complete guides and references
- **Security** - Best practices, non-root containers
- **Monitoring** - Health checks, logging

---

## 🚦 Next Steps After Deployment

1. ✅ Verify all services running
2. ✅ Test API endpoints
3. ✅ Configure SSL/TLS (see [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md))
4. ✅ Set up backups
5. ✅ Share API URL with frontend team
6. ✅ Monitor logs regularly

---

## 🎓 Learning Path

**New to Docker?**
1. Start: [DEPLOYMENT_SUMMARY.md](DEPLOYMENT_SUMMARY.md) - Get overview
2. Learn: [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md) - Detailed guide
3. Practice: Use `docker-compose up -d` locally first
4. Deploy: Follow [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)

**Experienced with Docker?**
1. Quick read: [DOCKER_README.md](DOCKER_README.md)
2. Configure: `.env` file
3. Deploy: `./deploy.sh deploy`
4. Done! ✓

---

## 📊 Architecture

```
Internet
   ↓
Nginx (optional) :80, :443
   ↓
Backend (FastAPI) :8000
   ↓
   ├── MongoDB :27017
   └── Redis :6379
```

---

**Ready to deploy?** Run `./check-requirements.sh` first!

**Questions?** See [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md)

**Issues?** Check logs: `./deploy.sh logs`

---

Good luck with your deployment! 🚀
