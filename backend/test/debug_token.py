#!/usr/bin/env python3
"""
Debug JWT token payload
"""

import jwt
import json

# The token from the test
token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJwcm92aWRlc..."

# Decode without verification to see the payload
try:
    decoded = jwt.decode(token, options={"verify_signature": False})
    print("Token payload:")
    print(json.dumps(decoded, indent=2))
except Exception as e:
    print(f"Error decoding token: {e}")

# Try to verify with the secret
from core.config import settings
try:
    verified = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    print("\nVerified payload:")
    print(json.dumps(verified, indent=2))
except Exception as e:
    print(f"\nError verifying token: {e}")
    print(f"Secret key: {settings.SECRET_KEY}")
    print(f"Algorithm: {settings.ALGORITHM}")
