# Quick Deployment Guide - Mesaqa Telegram Mini App

Choose your hosting platform and follow the steps below:

## 🚀 Option 1: VPS (Yegarahost) - Automated

### Prerequisites
- VPS with Ubuntu/Debian
- SSH access
- Domain name pointing to VPS

### Steps

1. **Make script executable** (Linux/Mac only)
   ```bash
   chmod +x deploy-vps.sh
   ```

2. **Run deployment**
   ```bash
   ./deploy-vps.sh msaqa.yourdomain.com YOUR_VPS_IP root
   ```
   
   Replace:
   - `msaqa.yourdomain.com` with your actual domain
   - `YOUR_VPS_IP` with your VPS IP address
   - `root` with your SSH username (if different)

3. **Follow the prompts**
   - Script will build your app
   - Upload to VPS
   - Configure Nginx
   - Setup SSL certificate

---

## 🌐 Option 2: cPanel - Automated

### Prerequisites
- cPanel hosting account
- FTP access
- Domain/subdomain configured in cPanel

### Steps

1. **Run PowerShell script**
   ```powershell
   .\deploy-cpanel.ps1
   ```

2. **Enter FTP credentials when prompted**
   - FTP Host (e.g., ftp.yourdomain.com)
   - FTP Username
   - FTP Password

3. **After upload:**
   - Login to cPanel
   - Go to File Manager
   - Navigate to `public_html/msaqa`
   - Extract the uploaded zip file
   - Verify `.htaccess` file exists

---

## 📱 Option 3: Manual cPanel Deployment

### Step 1: Build Locally

```bash
# Install dependencies
npm install

# Build for production
npm run build
```

### Step 2: Upload to cPanel

**Method A: File Manager**
1. Login to cPanel
2. Open File Manager
3. Navigate to `public_html/msaqa` (create if doesn't exist)
4. Upload all files from `dist` folder
5. Create `.htaccess` file (see below)

**Method B: FTP Client (FileZilla)**
1. Connect to your cPanel FTP
   - Host: `ftp.yourdomain.com`
   - Username: Your cPanel username
   - Password: Your cPanel password
   - Port: 21
2. Navigate to `public_html/msaqa`
3. Upload all files from `dist` folder

### Step 3: Create .htaccess

Create a file named `.htaccess` in `public_html/msaqa/` with this content:

```apache
# Enable Rewrite Engine
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    # Security Headers for Telegram Mini App
    Header set X-Frame-Options "ALLOW-FROM https://web.telegram.org"
    Header set Content-Security-Policy "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org"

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
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
</IfModule>

Options -Indexes
```

### Step 4: Setup SSL

1. In cPanel, go to **SSL/TLS Status**
2. Find your domain
3. Click "Run AutoSSL"
4. Wait for SSL to be installed

---

## 🔧 Configure Telegram Bot

### Step 1: Set Menu Button

1. Open Telegram
2. Search for `@BotFather`
3. Send `/mybots`
4. Select your bot
5. Click **Menu Button**
6. Click **Configure menu button**
7. Enter:
   - Button text: `Order Food` or `🍕 Menu`
   - Web App URL: `https://msaqa.yourdomain.com`

### Step 2: Test

1. Open your bot in Telegram
2. Click the menu button
3. Your Mini App should load!

---

## ✅ Verification Checklist

After deployment, verify:

- [ ] Website loads at `https://yourdomain.com`
- [ ] SSL certificate is valid (no warnings)
- [ ] All pages work (refresh doesn't give 404)
- [ ] Images and assets load correctly
- [ ] API calls work (check browser console)
- [ ] Mini App opens in Telegram
- [ ] User can browse menu
- [ ] Cart functionality works
- [ ] Checkout process works

---

## 🐛 Troubleshooting

### Website shows 404 on refresh
**Solution**: Check `.htaccess` file exists and has correct rewrite rules

### SSL certificate error
**Solution**: 
- **cPanel**: Go to SSL/TLS Status and run AutoSSL
- **VPS**: Run `sudo certbot --nginx -d yourdomain.com`

### Assets not loading
**Solution**: Check if files are in correct directory and permissions are set:
```bash
# VPS only
sudo chown -R www-data:www-data /var/www/msaqa
```

### "Refused to display in a frame"
**Solution**: Check X-Frame-Options header in `.htaccess` or Nginx config

### Mini App doesn't open in Telegram
**Checklist**:
1. HTTPS must be enabled
2. Domain must have valid SSL certificate
3. X-Frame-Options header must allow Telegram
4. Bot menu button URL must be correct

---

## 📞 Get Help

If you encounter issues:

1. Check browser console for errors (F12)
2. Check server logs:
   - **VPS**: `sudo tail -f /var/log/nginx/error.log`
   - **cPanel**: Check Error Log in cPanel
3. Verify DNS settings: `nslookup yourdomain.com`
4. Test SSL: `curl -I https://yourdomain.com`

---

## 🔄 Updating Your App

### After making changes:

**VPS:**
```bash
./deploy-vps.sh msaqa.yourdomain.com YOUR_VPS_IP root
```

**cPanel:**
```powershell
.\deploy-cpanel.ps1
```

Or rebuild and upload manually:
```bash
npm run build
# Upload dist/* files to cPanel
```

---

## 📚 Additional Resources

- Full deployment guide: `DEPLOYMENT_TELEGRAM_MINIAPP.md`
- Telegram Mini Apps docs: https://core.telegram.org/bots/webapps
- Improvements plan: `IMPROVEMENTS_PLAN.md`

---

## 🎉 You're Done!

Your Mesaqa Telegram Mini App is now live and ready to serve customers!

**Next steps:**
1. Share your bot with users
2. Monitor orders and performance
3. Gather user feedback
4. Implement additional features from IMPROVEMENTS_PLAN.md

Happy ordering! 🍕🚀
