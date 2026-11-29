#!/bin/bash
# Sync bulk messaging feature files to VPS
# Copy and paste these commands into WSL

cd "/mnt/c/Users/kalu4/Music/washlink master last/backend"

echo "📦 Syncing bulk_message.py schema..."
rsync -avz --progress \
  --exclude='.env' --exclude='env/' --exclude='venv/' --exclude='__pycache__/' \
  --exclude='*.pyc' --exclude='*.pyo' --exclude='*.pyd' --exclude='.git/' \
  --exclude='*.zip' --exclude='node_modules/' --exclude='dist/' --exclude='build/' \
  --exclude='*.egg-info/' --exclude='.pytest_cache/' --exclude='*.log' \
  --exclude='*.db' --exclude='.DS_Store' --exclude='newupdate*.zip' \
  --exclude='__pycache__.zip' \
  -e ssh schemas/bulk_message.py root@116.203.128.35:~/washklink/schemas/

echo ""
echo "📦 Syncing bulk_messages.py endpoint..."
rsync -avz --progress \
  --exclude='.env' --exclude='env/' --exclude='venv/' --exclude='__pycache__/' \
  --exclude='*.pyc' --exclude='*.pyo' --exclude='*.pyd' --exclude='.git/' \
  --exclude='*.zip' --exclude='node_modules/' --exclude='dist/' --exclude='build/' \
  --exclude='*.egg-info/' --exclude='.pytest_cache/' --exclude='*.log' \
  --exclude='*.db' --exclude='.DS_Store' --exclude='newupdate*.zip' \
  --exclude='__pycache__.zip' \
  -e ssh api/v1/endpoints/bulk_messages.py root@116.203.128.35:~/washklink/api/v1/endpoints/

echo ""
echo "📦 Syncing routers.py (updated)..."
rsync -avz --progress \
  --exclude='.env' --exclude='env/' --exclude='venv/' --exclude='__pycache__/' \
  --exclude='*.pyc' --exclude='*.pyo' --exclude='*.pyd' --exclude='.git/' \
  --exclude='*.zip' --exclude='node_modules/' --exclude='dist/' --exclude='build/' \
  --exclude='*.egg-info/' --exclude='.pytest_cache/' --exclude='*.log' \
  --exclude='*.db' --exclude='.DS_Store' --exclude='newupdate*.zip' \
  --exclude='__pycache__.zip' \
  -e ssh api/v1/routers.py root@116.203.128.35:~/washklink/api/v1/

echo ""
echo "✅ Backend files synced successfully!"

