#!/bin/bash

# Configuration
REMOTE_HOST="116.203.128.35"
REMOTE_USER="root"

echo "Restarting backend service on ${REMOTE_HOST}..."

# Execute remote command via SSH to restart the service
# Assuming the service name is 'washlink-backend' based on previous scripts
ssh ${REMOTE_USER}@${REMOTE_HOST} "systemctl restart washlink-backend"

echo "Service restart command sent. Please verify if the API is now accessible."
