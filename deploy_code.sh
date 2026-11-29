#!/bin/bash

# Configuration
REMOTE_HOST="116.203.128.35"
REMOTE_USER="root"
REMOTE_PATH="/washklink"
EXCLUDE_FILE="rsync_exclude.txt"

echo "Syncing code to ${REMOTE_HOST}:${REMOTE_PATH}..."
echo "Excluding patterns from ${EXCLUDE_FILE}..."

# Ensure exclude file exists
if [ ! -f "$EXCLUDE_FILE" ]; then
    echo "Error: ${EXCLUDE_FILE} not found!"
    exit 1
fi

# Run rsync
# -a: archive mode (recursive, preserves permissions/times)
# -v: verbose
# -z: compress
# -P: partial/progress
# --delete: delete extraneous files from dest dirs (optional, safer to omit if unsure)
# We omit --delete to affect only updated files, unless user wants a mirror.
# User said "sync this to... not all just code", implying update.
# I'll include --delete-excluded so excluded files don't clutter, but not --delete generally to be safe?
# Actually "rsync this ... to ..." usually implies mirror or update. I'll stick to safe update without delete.

rsync -avzP --exclude-from="$EXCLUDE_FILE" ./ "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_PATH}"

echo "Sync complete!"
