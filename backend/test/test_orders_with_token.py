#!/usr/bin/env python3
"""
Test orders endpoint with a valid token
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251951521621"

def test_orders_with_token():
    print("🧪 Testing Orders Endpoint with Valid Token")
    print("=" * 50)
    
    # Step 1: Get a valid token
    print("📱 Step 1: Getting valid token...")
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
    
    token = response.json().get('access_token')
    print(f"✅ Got token: {token[:50]}...")
    
    # Step 2: Test orders endpoint with different header formats
    print(f"\n📦 Step 2: Testing orders endpoint with token")
    
    # Test 1: Bearer token in Authorization header
    print("\n🔍 Test 1: Bearer token in Authorization header")
    response = requests.get(
        f"{BASE_URL}/orders/provider-orders",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
    )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
    
    # Test 2: Token in cookie
    print("\n🔍 Test 2: Token in cookie")
    response = requests.get(
        f"{BASE_URL}/orders/provider-orders",
        headers={"Content-Type": "application/json"},
        cookies={"access_token": token}
    )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
    
    # Test 3: Token directly in Authorization header (no Bearer)
    print("\n🔍 Test 3: Token directly in Authorization header")
    response = requests.get(
        f"{BASE_URL}/orders/provider-orders",
        headers={
            "Authorization": token,
            "Content-Type": "application/json"
        }
    )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")

if __name__ == "__main__":
    test_orders_with_token()
