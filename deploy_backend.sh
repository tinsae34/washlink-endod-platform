#!/bin/bash

# Configuration
REMOTE_HOST="116.203.128.35"
REMOTE_USER="root"
REMOTE_PATH="~/washklink"
EXCLUDE_FILE="rsync_exclude.txt"

echo "Syncing BACKEND ONLY to ${REMOTE_HOST}:${REMOTE_PATH}..."
echo "Excluding patterns from ${EXCLUDE_FILE}..."

# Ensure exclude file exists
if [ ! -f "$EXCLUDE_FILE" ]; then
    echo "Error: ${EXCLUDE_FILE} not found!"
    exit 1
fi

# Sync ./backend/ (contents) to ~/washklink/
# The trailing slash on source is CRITICAL to avoid creating /washklink/backend/
rsync -avzP --exclude-from="$EXCLUDE_FILE" ./backend/ "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_PATH}/"

echo "Backend sync complete!"
