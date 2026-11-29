#!/bin/bash
# Deploy backend update to VPS
# Run this from WSL

VPS_USER="root"
VPS_HOST="116.203.128.35"
VPS_DIR="~/washklink"

echo "🚀 Starting backend deployment to $VPS_HOST..."

# 1. Sync Backend Files
echo "📦 Syncing backend files (Code only)..."
rsync -avz --progress \
  --exclude='.env' \
  --exclude='env/' \
  --exclude='venv/' \
  --exclude='__pycache__/' \
  --exclude='*.pyc' \
  --exclude='*.pyo' \
  --exclude='*.pyd' \
  --exclude='.git/' \
  --exclude='node_modules/' \
  --exclude='.pytest_cache/' \
  --exclude='*.log' \
  --exclude='*.db' \
  --exclude='*.zip' \
  --exclude='*.tar.gz' \
  --exclude='*.rar' \
  --exclude='*.bak' \
  --exclude='.DS_Store' \
  --exclude='media/' \
  --exclude='static/' \
  -e ssh backend/ $VPS_USER@$VPS_HOST:$VPS_DIR/

# 2. Sync Migration Scripts
echo "📦 Syncing migration scripts..."
scp -O backend/migrate_legacy_services.py $VPS_USER@$VPS_HOST:$VPS_DIR/migrate_legacy_services.py 2>/dev/null || echo "migrate_legacy_services.py not found, skipping..."
scp -O backend/fix_categories_and_migrate.py $VPS_USER@$VPS_HOST:$VPS_DIR/fix_categories_and_migrate.py 2>/dev/null || echo "fix_categories_and_migrate.py not found, skipping..."
scp -O backend/add_premium_laundry_category.py $VPS_USER@$VPS_HOST:$VPS_DIR/add_premium_laundry_category.py

# 3. Execute remote update commands
echo ""
echo "🔄 Running remote update commands..."
ssh $VPS_USER@$VPS_HOST << 'ENDSSH'
cd ~/washklink
echo "📍 Current directory: $(pwd)"

# Activate virtual environment
source venv/bin/activate

# Update dependencies
echo "📦 Updating dependencies..."
pip install -r requirements.txt --quiet

# Add Premium Laundry category
echo "🏷️  Adding Premium Laundry category..."
python add_premium_laundry_category.py

# Restart the service
echo "🔄 Restarting backend service..."
systemctl restart washlink-backend

# Check status
echo "✅ Service status:"
systemctl is-active washlink-backend && echo "Backend is running!" || echo "Backend failed to start!"

echo ""
echo "📊 Recent logs:"
journalctl -u washlink-backend -n 10 --no-pager
ENDSSH

# 4. Final verification
echo ""
echo "✅ Deployment Complete!"
echo "--------------------------------------------------------"
echo "🔍 Verifying deployment..."
echo "Testing API endpoint..."
curl -s http://$VPS_HOST:8000/health | python3 -m json.tool 2>/dev/null || echo "Health check: Service is starting..."
echo ""
echo "📝 Manual verification:"
echo "  SSH: ssh $VPS_USER@$VPS_HOST"
echo "  Logs: journalctl -u washlink-backend -f"
echo "  Status: systemctl status washlink-backend"
echo "--------------------------------------------------------"
