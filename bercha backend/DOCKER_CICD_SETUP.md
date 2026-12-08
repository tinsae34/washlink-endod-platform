# Bercha Backend — Docker & CI/CD Setup (Yegara Host VPS)

## 1. One-Time Yegara VPS Setup

SSH into your Yegara Host VPS and install Docker + Docker Compose (Ubuntu/Debian):

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg rsync
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
```

Create the app directory and your production `.env` file on the VPS (never commit `.env` to Git):

```bash
sudo mkdir -p /opt/bercha-backend/uploads
sudo chown -R $USER:$USER /opt/bercha-backend
nano /opt/bercha-backend/.env
```

Copy the keys from `.env.example` and fill in your real production values (`MYSQL_HOST=mysql`, `MYSQL_PORT=3306`, `JWT_SECRET`, `TELEGRAM_BOT_TOKEN`, `CHAPA_*`, etc.).

## 2. Nginx Reverse Proxy (Optional, Recommended for HTTPS)

Point your API domain to `127.0.0.1:5000` in Nginx (e.g. `/etc/nginx/sites-available/bercha-api`):

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then enable SSL with Certbot:

```bash
sudo certbot --nginx -d api.yourdomain.com
```

## 3. GitHub Actions CI/CD Secrets

In your GitHub repository (**Settings → Secrets and variables → Actions**), add:

| Secret | Value |
|---|---|
| `VPS_HOST` | Your Yegara VPS IP or domain |
| `VPS_USER` | SSH username (e.g. `root` or deploy user) |
| `VPS_PORT` | SSH port (usually `22`) |
| `VPS_SSH_KEY` | Private SSH key authorized on the VPS (`~/.ssh/authorized_keys`) |

## 4. Deploy

Push any change inside `bercha backend/` to `main` or `master` (or run **Deploy Bercha Backend to Yegara VPS** manually from the GitHub **Actions** tab).
