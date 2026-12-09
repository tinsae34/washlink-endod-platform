# Deployment Flowchart - Mesaqa Telegram Mini App

## 🎯 Choose Your Path

```
┌─────────────────────────────────────┐
│   Where do you want to deploy?     │
└─────────────────────────────────────┘
              │
              ├─────────────┬─────────────┐
              │             │             │
              ▼             ▼             ▼
        ┌─────────┐   ┌─────────┐   ┌─────────┐
        │   VPS   │   │  cPanel │   │  Manual │
        │ (Linux) │   │(Windows)│   │ Upload  │
        └─────────┘   └─────────┘   └─────────┘
              │             │             │
              ▼             ▼             ▼
        [Path A]      [Path B]      [Path C]
```

---

## Path A: VPS Deployment (Automated) 🚀

### Prerequisites
```
✓ Ubuntu/Debian VPS
✓ SSH access
✓ Domain name
✓ Root/sudo access
```

### Step-by-Step Flow

```
1. Local Machine
   │
   ├─► Build Application
   │   └─► npm install && npm run build
   │
   ├─► Run Deployment Script
   │   └─► ./deploy-vps.sh domain VPS_IP user
   │
   └─► Script Handles:
       ├─► Upload files
       ├─► Install dependencies
       ├─► Configure Nginx
       ├─► Setup SSL (Certbot)
       └─► Restart services

2. VPS Server
   │
   ├─► Receives files at /var/www/msaqa/
   │
   ├─► Nginx Configuration
   │   ├─► HTTP → HTTPS redirect
   │   ├─► SPA routing (try_files)
   │   ├─► Security headers
   │   └─► Asset caching
   │
   └─► SSL Certificate
       └─► Let's Encrypt via Certbot

3. Domain
   │
   ├─► DNS A Record → VPS IP
   │
   └─► SSL Verification
       └─► HTTPS://domain.com ✓

4. Telegram Bot
   │
   ├─► @BotFather
   │
   └─► Set Menu Button
       └─► URL: https://domain.com

5. Testing
   │
   ├─► Browser Test
   │   └─► https://domain.com
   │
   └─► Telegram Test
       └─► Open bot → Click menu
```

### Commands
```bash
# 1. Make script executable
chmod +x deploy-vps.sh

# 2. Run deployment
./deploy-vps.sh msaqa.yourdomain.com 192.168.1.100 root

# 3. Verify
curl -I https://msaqa.yourdomain.com
```

---

## Path B: cPanel Deployment (Semi-Automated) 🌐

### Prerequisites
```
✓ cPanel hosting account
✓ FTP credentials
✓ Domain configured
✓ PowerShell (Windows)
```

### Step-by-Step Flow

```
1. Local Machine
   │
   ├─► Build Application
   │   └─► npm install && npm run build
   │
   ├─► Run PowerShell Script
   │   └─► .\deploy-cpanel.ps1
   │
   ├─► Enter FTP Credentials
   │   ├─► Host: ftp.domain.com
   │   ├─► Username: cpanel_user
   │   └─► Password: ********
   │
   └─► Script Actions:
       ├─► Build app
       ├─► Create .htaccess
       ├─► Create zip package
       └─► Upload via FTP

2. cPanel Server
   │
   ├─► File Manager
   │   └─► Navigate to public_html/msaqa/
   │
   ├─► Extract Uploaded Zip
   │   └─► Right-click → Extract
   │
   └─► Verify Files
       ├─► index.html
       ├─► .htaccess
       └─► assets/

3. SSL Setup
   │
   ├─► cPanel Dashboard
   │
   └─► SSL/TLS Status
       └─► Run AutoSSL ✓

4. Telegram Bot
   │
   ├─► @BotFather
   │
   └─► Set Menu Button
       └─► URL: https://domain.com

5. Testing
   │
   ├─► Browser Test
   │   └─► https://domain.com
   │
   └─► Telegram Test
       └─► Open bot → Click menu
```

### Commands
```powershell
# 1. Run deployment script
.\deploy-cpanel.ps1

# 2. Enter credentials when prompted

# 3. Login to cPanel and extract files
```

---

## Path C: Manual Deployment 📤

### Prerequisites
```
✓ Any hosting (VPS/cPanel/Shared)
✓ FTP/File Manager access
✓ Domain with SSL
```

### Step-by-Step Flow

```
1. Build Locally
   │
   ├─► Terminal/PowerShell
   │   ├─► cd "washlink-Endode/msaqa public"
   │   ├─► npm install
   │   └─► npm run build
   │
   └─► dist/ folder created ✓

2. Create .htaccess (cPanel) or nginx.conf (VPS)
   │
   ├─► cPanel: .htaccess
   │   ├─► Rewrite rules
   │   ├─► Security headers
   │   └─► Cache headers
   │
   └─► VPS: /etc/nginx/sites-available/msaqa
       ├─► Server blocks
       ├─► Location blocks
       └─► SSL configuration

3. Upload Files
   │
   ├─── FTP Client (FileZilla)
   │    ├─► Connect to server
   │    ├─► Navigate to web root
   │    └─► Upload dist/* files
   │
   ├─── cPanel File Manager
   │    ├─► Navigate to public_html/
   │    ├─► Upload files
   │    └─► Set permissions (644 files, 755 dirs)
   │
   └─── SCP (Linux/Mac)
        └─► scp -r dist/* user@server:/var/www/

4. Configure Web Server
   │
   ├─► cPanel
   │   └─► Files already configured via .htaccess
   │
   └─► VPS (Nginx)
       ├─► sudo nginx -t
       └─► sudo systemctl restart nginx

5. Setup SSL
   │
   ├─► cPanel
   │   └─► SSL/TLS Status → AutoSSL
   │
   └─► VPS
       └─► sudo certbot --nginx -d domain.com

6. Telegram Bot
   │
   └─► @BotFather → Menu Button → URL

7. Test
   │
   ├─► Browser → https://domain.com
   │
   └─► Telegram → Bot → Menu Button
```

---

## Post-Deployment Verification Checklist ✅

```
Website Access
├─► [ ] https://domain.com loads
├─► [ ] No SSL warnings
├─► [ ] All pages accessible
└─► [ ] Assets load (images, CSS, JS)

Functionality
├─► [ ] Can browse menu
├─► [ ] Can add to cart
├─► [ ] Can view cart
├─► [ ] Can proceed to checkout
└─► [ ] API calls work

Telegram Integration
├─► [ ] Bot menu button appears
├─► [ ] Mini App opens
├─► [ ] User data loads
├─► [ ] Can complete order
└─► [ ] Payment works

Performance
├─► [ ] Page loads < 3 seconds
├─► [ ] No console errors
├─► [ ] Mobile responsive
└─► [ ] PWA installable

Security
├─► [ ] HTTPS enforced
├─► [ ] CSP headers present
├─► [ ] X-Frame-Options set
└─► [ ] No sensitive data exposed
```

---

## Troubleshooting Decision Tree 🔍

```
Problem: Site Not Loading
│
├─► Check DNS
│   ├─► nslookup domain.com
│   └─► Wait up to 24 hours for propagation
│
├─► Check SSL
│   ├─► https://www.sslshopper.com/ssl-checker.html
│   └─► Renew if expired
│
└─► Check Server
    ├─► VPS: sudo systemctl status nginx
    └─► cPanel: Check Error Log

Problem: 404 on Refresh
│
├─► cPanel
│   └─► Check .htaccess exists and is correct
│
└─► VPS
    └─► Check Nginx try_files directive

Problem: Telegram Won't Open Mini App
│
├─► Check HTTPS
│   └─► Must be valid SSL
│
├─► Check Headers
│   └─► X-Frame-Options must allow Telegram
│
└─► Check Bot Configuration
    └─► Verify URL in @BotFather

Problem: Assets Not Loading
│
├─► Check File Permissions
│   └─► 644 for files, 755 for directories
│
├─► Check Path
│   └─► Verify base URL in config
│
└─► Check CORS
    └─► Backend must allow frontend domain
```

---

## Update/Redeploy Flow 🔄

```
Make Changes → Build → Deploy → Test

For VPS:
  ./deploy-vps.sh domain VPS_IP user

For cPanel:
  .\deploy-cpanel.ps1

For Manual:
  npm run build
  Upload dist/* to server
  Clear browser cache
  Test changes
```

---

## Monitoring After Deployment 📊

```
Daily
├─► Check site is up
├─► Monitor error logs
└─► Check SSL expiry

Weekly
├─► Review performance metrics
├─► Check user feedback
└─► Update if needed

Monthly
├─► Security updates
├─► Dependency updates
└─► Feature enhancements
```

---

## Quick Reference URLs 🔗

```
Local Development:    http://localhost:3000
Production:           https://msaqa.yourdomain.com
API Backend:          https://api.msaqa.com
Bot Configuration:    https://t.me/BotFather
SSL Checker:          https://www.sslshopper.com/ssl-checker.html
Page Speed:           https://pagespeed.web.dev/
```

---

## Need Help? 🆘

```
Issue Type          → Where to Look
─────────────────────────────────────
Build Errors        → package.json, node version
Deployment          → DEPLOYMENT_TELEGRAM_MINIAPP.md
Features            → IMPROVEMENTS_PLAN.md
Components          → IMPROVEMENTS_SUMMARY.md
Testing             → TESTING_GUIDE.md
Quick Start         → QUICK_DEPLOY.md
```

---

**Remember:** Always test in staging/development before deploying to production! 🎯
