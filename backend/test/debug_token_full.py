#!/usr/bin/env python3
"""
Debug JWT token payload with full token
"""

import requests
import json
import jwt

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251951521621"

def get_full_token():
    print("Getting full token...")
    
    # Step 1: Request OTP
    phone_int = int(TEST_PHONE.replace('251', ''))
    response = requests.post(
        f"{BASE_URL}/providers/request-otp",
        json={"phone_number": phone_int},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code != 200:
        print("❌ OTP request failed")
        return None
    
    # Step 2: Get OTP from user
    otp = input("Enter the 6-digit OTP you received: ").strip()
    
    if len(otp) != 6 or not otp.isdigit():
        print("❌ Invalid OTP format")
        return None
    
    # Step 3: Login
    response = requests.post(
        f"{BASE_URL}/providers/login",
        json={"phone_number": phone_int, "otp": otp},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        data = response.json()
        token = data.get('access_token')
        print(f"Full token: {token}")
        return token
    else:
        print("❌ Login failed")
        return None

def debug_token(token):
    print(f"\n🔍 Debugging token: {token[:50]}...")
    
    # Decode without verification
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
        print("\n✅ Token verification successful!")
        print("Verified payload:")
        print(json.dumps(verified, indent=2))
    except Exception as e:
        print(f"\n❌ Error verifying token: {e}")
        print(f"Secret key: {settings.SECRET_KEY}")
        print(f"Algorithm: {settings.ALGORITHM}")

if __name__ == "__main__":
    token = get_full_token()
    if token:
        debug_token(token)
