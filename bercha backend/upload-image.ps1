# PowerShell Script to upload bercha-product.jpg to VPS
$VPS_IP = "116.203.128.35"
$VPS_USER = "root"
$VPS_PATH = "/var/www/bercha-backend"
$LOCAL_IMAGE_PATH = "c:/Users/kalu4/Music/bercha/backend/uploads/menu/bercha-product.jpg"
$REMOTE_UPLOAD_DIR = "/var/www/bercha-backend/uploads/menu"

Write-Host "Uploading bercha-product.jpg to VPS..."

# Convert local path to WSL path
$WSL_IMAGE_PATH = wsl wslpath -a $LOCAL_IMAGE_PATH

# Create remote directory if it doesn't exist
Write-Host "Creating remote directory..."
wsl ssh ${VPS_USER}@${VPS_IP} "mkdir -p ${REMOTE_UPLOAD_DIR}"

# Upload the image using rsync
Write-Host "Uploading image file..."
wsl rsync -avz -e ssh "${WSL_IMAGE_PATH}" "${VPS_USER}@${VPS_IP}:${REMOTE_UPLOAD_DIR}/"

Write-Host "Image uploaded successfully!"
Write-Host "Image will be available at: https://api.bercha.msaqa.com/uploads/menu/bercha-product.jpg"
