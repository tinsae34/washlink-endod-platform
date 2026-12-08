# WashLink Backend - Docker Setup

Quick reference guide for Docker deployment.

## 🚀 Quick Start

### Local Testing

```bash
# 1. Create .env file
cp .env.production .env
# Edit .env with your configuration

# 2. Start services
docker compose up -d

# 3. Check health
curl http://localhost:8000/health

# 4. View logs
docker compose logs -f

# 5. Stop services
docker compose down
```

### Deploy to VPS

```bash
# Using deployment script (recommended)
export VPS_HOST="your-vps-ip.com"
export DEPLOY_USER="root"
./deploy.sh deploy

# Or using PowerShell on Windows
$env:VPS_HOST = "your-vps-ip.com"
.\deploy.ps1 deploy
```

## 📁 Files Overview

| File | Purpose |
|------|---------|
| `Dockerfile` | Docker image configuration (multi-stage build) |
| `docker-compose.yml` | Full stack with MongoDB, Redis, Backend, Nginx |
| `docker-compose.prod.yml` | Production stack without Nginx |
| `.dockerignore` | Files to exclude from Docker build |
| `.env.production` | Environment variables template |
| `nginx.conf` | Nginx reverse proxy configuration |
| `deploy.sh` | Linux/Mac deployment script |
| `deploy.ps1` | Windows PowerShell deployment script |
| `quick-start.sh` | Interactive setup script |
| `DOCKER_DEPLOYMENT_GUIDE.md` | Comprehensive deployment guide |

## 🔧 Services

### MongoDB (Port 27017)
- Database: `washlink`
- Username: Set in `.env` as `MONGO_ROOT_USERNAME`
- Password: Set in `.env` as `MONGO_ROOT_PASSWORD`

### Redis (Port 6379)
- Used for caching and sessions
- Password: Set in `.env` as `REDIS_PASSWORD`

### Backend (Port 8000)
- FastAPI application
- Health check: `/health`
- API docs: `/docs`
- OpenAPI spec: `/openapi.json`

### Nginx (Ports 80, 443) - Optional
- Reverse proxy
- SSL/TLS termination
- Rate limiting
- Static file serving

## 📝 Environment Configuration

Required variables in `.env`:

```env
# Database
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=your-strong-password

# Redis
REDIS_PASSWORD=your-redis-password

# JWT
SECRET_KEY=generate-with-openssl-rand-hex-32

# Admin
DEFAULT_ADMIN_PASSWORD=your-admin-password

# APIs
AFRO_MESSAGE_API_KEY=your-sms-api-key
CHAPA_SECRET_KEY=your-payment-key

# CORS
ALLOWED_ORIGINS=["https://yourdomain.com"]
```

## 🛠️ Common Commands

### Start/Stop
```bash
docker compose up -d        # Start all services
docker compose down         # Stop all services
docker compose restart      # Restart all services
```

### Logs
```bash
docker compose logs -f           # All logs (follow)
docker compose logs -f backend   # Backend logs only
docker compose logs --tail=100   # Last 100 lines
```

### Status
```bash
docker compose ps          # Service status
docker stats              # Resource usage
```

### Database
```bash
# Backup
docker compose exec mongodb mongodump --archive --gzip > backup.gz

# Restore
docker compose exec -T mongodb mongorestore --archive --gzip < backup.gz

# Access MongoDB shell
docker compose exec mongodb mongosh -u admin -p yourpassword
```

### Maintenance
```bash
# Rebuild after code changes
docker compose up -d --build

# Update images
docker compose pull
docker compose up -d

# Clean up
docker system prune -a
```

## 🔍 Troubleshooting

### Services won't start
```bash
docker compose logs backend
docker compose ps
```

### Database connection issues
```bash
docker compose logs mongodb
docker compose exec backend ping mongodb
```

### Permission issues
```bash
sudo chown -R 1000:1000 uploads/
```

### Port conflicts
```bash
# Change ports in .env
BACKEND_PORT=8001
MONGO_PORT=27018
```

## 🔒 Security Checklist

- [ ] Strong passwords in `.env`
- [ ] `.env` not committed to git
- [ ] Firewall configured (allow only 80, 443, 22)
- [ ] SSL/TLS enabled with Nginx
- [ ] Regular database backups
- [ ] Keep Docker images updated
- [ ] Non-root user in containers ✓ (already configured)

## 📊 Monitoring

### Health Checks
```bash
# Backend health
curl http://localhost:8000/health

# MongoDB health
docker compose exec mongodb mongosh --eval "db.adminCommand('ping')"

# Redis health
docker compose exec redis redis-cli ping
```

### Resource Usage
```bash
docker stats
df -h
free -h
```

## 🎯 Production Deployment

For detailed production deployment guide, see [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md)

### Pre-deployment Checklist

- [ ] Update all credentials in `.env`
- [ ] Configure CORS origins
- [ ] Set DEBUG=false
- [ ] Configure SSL certificates
- [ ] Test locally first
- [ ] Backup existing data
- [ ] Plan for zero-downtime deployment

### Deployment Steps

1. **Prepare VPS**
   ```bash
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo apt install docker-compose-plugin -y
   ```

2. **Deploy**
   ```bash
   ./deploy.sh deploy
   ```

3. **Verify**
   ```bash
   ./deploy.sh status
   curl http://your-vps:8000/health
   ```

4. **Monitor**
   ```bash
   ./deploy.sh logs
   ```

## 📞 Support

- Full guide: [DOCKER_DEPLOYMENT_GUIDE.md](DOCKER_DEPLOYMENT_GUIDE.md)
- Docker docs: https://docs.docker.com/
- FastAPI docs: https://fastapi.tiangolo.com/

## 📌 Quick Reference

```bash
# Local development
docker compose up -d
docker compose logs -f
docker compose down

# Deployment
./deploy.sh deploy
./deploy.sh status
./deploy.sh logs
./deploy.sh backup

# Maintenance
docker compose restart
docker compose pull && docker compose up -d
docker system prune -a
```

---

**Need help?** Check the [full deployment guide](DOCKER_DEPLOYMENT_GUIDE.md) for detailed instructions.
