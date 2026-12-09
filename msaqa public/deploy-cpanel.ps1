# Mesaqa Telegram Mini App - cPanel Deployment Script (PowerShell)
# Usage: .\deploy-cpanel.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$FtpHost = "ftp.yourdomain.com",
    
    [Parameter(Mandatory=$false)]
    [string]$FtpUser = "",
    
    [Parameter(Mandatory=$false)]
    [string]$FtpPassword = "",
    
    [Parameter(Mandatory=$false)]
    [string]$RemotePath = "/public_html/msaqa"
)

Write-Host "🚀 Mesaqa Telegram Mini App - cPanel Deployment" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green
Write-Host ""

# Get FTP credentials if not provided
if ([string]::IsNullOrEmpty($FtpUser)) {
    $FtpUser = Read-Host "Enter FTP Username"
}

if ([string]::IsNullOrEmpty($FtpPassword)) {
    $SecurePassword = Read-Host "Enter FTP Password" -AsSecureString
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecurePassword)
    $FtpPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
}

Write-Host ""
Write-Host "📋 Configuration:" -ForegroundColor Yellow
Write-Host "FTP Host: $FtpHost"
Write-Host "FTP User: $FtpUser"
Write-Host "Remote Path: $RemotePath"
Write-Host ""

$continue = Read-Host "Continue with deployment? (y/N)"
if ($continue -ne "y" -and $continue -ne "Y") {
    Write-Host "Deployment cancelled." -ForegroundColor Yellow
    exit
}

# Step 1: Build application
Write-Host ""
Write-Host "📦 Step 1: Building application..." -ForegroundColor Green

try {
    npm install
    npm run build
    
    if (-not (Test-Path "dist")) {
        Write-Host "❌ Build failed: dist folder not found" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✅ Build completed successfully" -ForegroundColor Green
}
catch {
    Write-Host "❌ Build failed: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Create .htaccess file
Write-Host ""
Write-Host "📝 Step 2: Creating .htaccess file..." -ForegroundColor Green

$htaccessContent = @"
# .htaccess for React SPA in cPanel

# Enable Rewrite Engine
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    # Security Headers for Telegram Mini App
    Header set X-Frame-Options "ALLOW-FROM https://web.telegram.org"
    Header set Content-Security-Policy "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org"
    Header set X-Content-Type-Options "nosniff"
    Header set X-XSS-Protection "1; mode=block"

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
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType application/font-woff "access plus 1 year"
    ExpiresByType application/font-woff2 "access plus 1 year"
</IfModule>

# Gzip Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json
</IfModule>

# Prevent directory browsing
Options -Indexes

# Protect sensitive files
<FilesMatch "\.(env|json|config|md)$">
    Order allow,deny
    Deny from all
</FilesMatch>
"@

Set-Content -Path "dist/.htaccess" -Value $htaccessContent
Write-Host "✅ .htaccess created" -ForegroundColor Green

# Step 3: Create deployment package
Write-Host ""
Write-Host "📦 Step 3: Creating deployment package..." -ForegroundColor Green

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$zipFile = "msaqa-deploy-$timestamp.zip"

try {
    Compress-Archive -Path "dist\*" -DestinationPath $zipFile -Force
    Write-Host "✅ Package created: $zipFile" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to create package: $_" -ForegroundColor Red
    exit 1
}

# Step 4: Upload via FTP
Write-Host ""
Write-Host "📤 Step 4: Uploading to cPanel via FTP..." -ForegroundColor Green
Write-Host "⚠️  This may take a few minutes depending on your connection..." -ForegroundColor Yellow

try {
    # Function to upload file via FTP
    function Upload-FtpFile {
        param($LocalFile, $RemoteFile)
        
        $ftpUri = "ftp://$FtpHost$RemoteFile"
        $ftpRequest = [System.Net.FtpWebRequest]::Create($ftpUri)
        $ftpRequest.Method = [System.Net.WebRequestMethods+Ftp]::UploadFile
        $ftpRequest.Credentials = New-Object System.Net.NetworkCredential($FtpUser, $FtpPassword)
        $ftpRequest.UseBinary = $true
        $ftpRequest.UsePassive = $true
        
        $fileContent = [System.IO.File]::ReadAllBytes($LocalFile)
        $ftpRequest.ContentLength = $fileContent.Length
        
        $requestStream = $ftpRequest.GetRequestStream()
        $requestStream.Write($fileContent, 0, $fileContent.Length)
        $requestStream.Close()
        
        $response = $ftpRequest.GetResponse()
        $response.Close()
    }
    
    # Upload zip file
    Write-Host "Uploading deployment package..." -ForegroundColor Cyan
    Upload-FtpFile -LocalFile $zipFile -RemoteFile "$RemotePath/$zipFile"
    
    Write-Host "✅ Files uploaded successfully" -ForegroundColor Green
}
catch {
    Write-Host "❌ FTP upload failed: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Alternative: Manual Upload Steps" -ForegroundColor Yellow
    Write-Host "1. Use FileZilla or another FTP client" -ForegroundColor Cyan
    Write-Host "2. Connect to: $FtpHost" -ForegroundColor Cyan
    Write-Host "3. Navigate to: $RemotePath" -ForegroundColor Cyan
    Write-Host "4. Upload the contents of the 'dist' folder" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Or use cPanel File Manager:" -ForegroundColor Yellow
    Write-Host "1. Login to cPanel" -ForegroundColor Cyan
    Write-Host "2. Go to File Manager" -ForegroundColor Cyan
    Write-Host "3. Navigate to: $RemotePath" -ForegroundColor Cyan
    Write-Host "4. Upload $zipFile and extract it" -ForegroundColor Cyan
    exit 1
}

# Cleanup
Write-Host ""
Write-Host "🧹 Cleaning up..." -ForegroundColor Green
# Keep the zip file for manual upload if needed
Write-Host "ℹ️  Deployment package saved: $zipFile" -ForegroundColor Cyan

Write-Host ""
Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "📱 Next Steps:" -ForegroundColor Green
Write-Host ""
Write-Host "1. Extract the uploaded zip file in cPanel File Manager" -ForegroundColor Cyan
Write-Host "   - Login to cPanel > File Manager" -ForegroundColor Gray
Write-Host "   - Navigate to $RemotePath" -ForegroundColor Gray
Write-Host "   - Right-click $zipFile > Extract" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Verify SSL Certificate:" -ForegroundColor Cyan
Write-Host "   - Go to cPanel > SSL/TLS Status" -ForegroundColor Gray
Write-Host "   - Ensure SSL is active for your domain" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Test your app:" -ForegroundColor Cyan
Write-Host "   - Visit: https://$($FtpHost.Replace('ftp.', ''))/msaqa" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Configure Telegram Bot:" -ForegroundColor Cyan
Write-Host "   - Go to @BotFather in Telegram" -ForegroundColor Gray
Write-Host "   - /mybots > Select bot > Menu Button" -ForegroundColor Gray
Write-Host "   - Set URL to your domain" -ForegroundColor Gray
Write-Host ""
Write-Host "5. Test in Telegram Mini App" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎉 Happy deploying!" -ForegroundColor Green
Write-Host ""
