#!/usr/bin/env python3
"""
Test token verification directly
"""

import requests
import json
from core.security import verify_token, create_access_token
from datetime import timedelta

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251951521621"

def test_token_verification():
    print("🧪 Testing Token Verification")
    print("=" * 40)
    
    # Step 1: Get a valid token from login
    print("📱 Step 1: Getting valid token from login...")
    phone_int = int(TEST_PHONE.replace('251', ''))
    
    # Request OTP
    response = requests.post(
        f"{BASE_URL}/providers/request-otp",
        json={"phone_number": phone_int},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code != 200:
        print("❌ OTP request failed")
        return
    
    # Get OTP from user
    otp = input("Enter the 6-digit OTP you received: ").strip()
    
    if len(otp) != 6 or not otp.isdigit():
        print("❌ Invalid OTP format")
        return
    
    # Login to get token
    response = requests.post(
        f"{BASE_URL}/providers/login",
        json={"phone_number": phone_int, "otp": otp},
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code != 200:
        print("❌ Login failed")
        return
    
    login_data = response.json()
    token_from_login = login_data.get('access_token')
    provider_data = login_data.get('provider')
    
    print(f"✅ Got token from login: {token_from_login[:50]}...")
    print(f"✅ Provider data: {provider_data}")
    
    # Step 2: Test token verification directly
    print(f"\n🔍 Step 2: Testing token verification directly")
    
    print("Testing verify_token function...")
    payload = verify_token(token_from_login)
    print(f"Verification result: {payload}")
    
    if payload:
        print("✅ Token verification successful!")
        print(f"Provider ID: {payload.get('provider_id')}")
        print(f"Role: {payload.get('role')}")
        print(f"Is Active: {payload.get('is_active')}")
    else:
        print("❌ Token verification failed!")
    
    # Step 3: Create a new token manually and test
    print(f"\n🔧 Step 3: Creating a new token manually")
    
    if provider_data:
        new_payload = {
            "provider_id": str(provider_data.get('id')),
            "role": "service_provider",
            "is_active": provider_data.get('is_active', True)
        }
        
        new_token = create_access_token(new_payload, timedelta(days=180))
        print(f"✅ Created new token: {new_token[:50]}...")
        
        # Verify the new token
        new_payload_verified = verify_token(new_token)
        print(f"New token verification result: {new_payload_verified}")
        
        if new_payload_verified:
            print("✅ New token verification successful!")
        else:
            print("❌ New token verification failed!")
        
        # Test orders endpoint with new token
        print(f"\n📦 Step 4: Testing orders endpoint with new token")
        response = requests.get(
            f"{BASE_URL}/orders/provider-orders",
            headers={
                "Authorization": f"Bearer {new_token}",
                "Content-Type": "application/json"
            }
        )
        
        print(f"Orders Status with new token: {response.status_code}")
        print(f"Orders Response with new token: {response.text}")

if __name__ == "__main__":
    test_token_verification()
