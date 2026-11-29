#!/bin/bash
# Sync bulk messaging feature files to VPS
# Usage: Update USERNAME and REMOTE_PATH variables below, then run: bash sync_bulk_messages.sh

# Configuration - UPDATE THESE VALUES
VPS_IP="116.203.128.35"
USERNAME="root"  # UPDATE: Your VPS SSH username
REMOTE_BACKEND_PATH="/var/www/washlink-backend"  # UPDATE: Path to backend on VPS
REMOTE_ADMIN_PATH="/var/www/washlink-admin"  # UPDATE: Path to admin-panel on VPS (if different)

# Local paths (Windows -> WSL conversion)
LOCAL_PROJECT_PATH="/mnt/c/Users/kalu4/Music/washlink master last"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Syncing bulk messaging feature files to VPS...${NC}"
echo ""

# Backend files to sync
echo -e "${YELLOW}📦 Syncing backend files...${NC}"

# New schema file
rsync -avz --progress \
  "$LOCAL_PROJECT_PATH/backend/schemas/bulk_message.py" \
  $USERNAME@$VPS_IP:$REMOTE_BACKEND_PATH/schemas/

# New endpoint file
rsync -avz --progress \
  "$LOCAL_PROJECT_PATH/backend/api/v1/endpoints/bulk_messages.py" \
  $USERNAME@$VPS_IP:$REMOTE_BACKEND_PATH/api/v1/endpoints/

# Modified router file
rsync -avz --progress \
  "$LOCAL_PROJECT_PATH/backend/api/v1/routers.py" \
  $USERNAME@$VPS_IP:$REMOTE_BACKEND_PATH/api/v1/

echo -e "${GREEN}✅ Backend files synced!${NC}"
echo ""

# Admin panel files to sync (if needed)
read -p "Do you want to sync admin-panel files? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  echo -e "${YELLOW}📦 Syncing admin-panel files...${NC}"
  
  # Modified API service
  rsync -avz --progress \
    "$LOCAL_PROJECT_PATH/admin-panel/src/services/api.ts" \
    $USERNAME@$VPS_IP:$REMOTE_ADMIN_PATH/src/services/
  
  # New BulkMessages page
  rsync -avz --progress \
    "$LOCAL_PROJECT_PATH/admin-panel/src/pages/BulkMessages.tsx" \
    $USERNAME@$VPS_IP:$REMOTE_ADMIN_PATH/src/pages/
  
  # Modified App.tsx
  rsync -avz --progress \
    "$LOCAL_PROJECT_PATH/admin-panel/src/App.tsx" \
    $USERNAME@$VPS_IP:$REMOTE_ADMIN_PATH/src/
  
  # Modified Layout.tsx
  rsync -avz --progress \
    "$LOCAL_PROJECT_PATH/admin-panel/src/components/Layout.tsx" \
    $USERNAME@$VPS_IP:$REMOTE_ADMIN_PATH/src/components/
  
  echo -e "${GREEN}✅ Admin-panel files synced!${NC}"
else
  echo -e "${YELLOW}⏭️  Skipping admin-panel sync${NC}"
fi

echo ""
echo -e "${GREEN}✨ Sync complete!${NC}"
echo -e "${YELLOW}💡 Note: You may need to restart your backend service on the VPS${NC}"

