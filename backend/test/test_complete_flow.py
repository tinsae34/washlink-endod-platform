#!/usr/bin/env python3
"""
Complete test for the SP flow - OTP to Orders
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251951521621"  # Your working phone number

def test_complete_flow():
    print("🧪 Testing Complete SP Flow: OTP → Login → Orders")
    print("=" * 60)
    
    # Step 1: Request OTP
    print(f"📱 Step 1: Requesting OTP for {TEST_PHONE}")
    phone_int = int(TEST_PHONE.replace('251', ''))
    response = requests.post(
        f"{BASE_URL}/providers/request-otp",
        json={"phone_number": phone_int},
        headers={"Content-Type": "application/json"}
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print("✅ OTP request successful")
    else:
        print("❌ OTP request failed")
        return
    
    # Step 2: Get OTP from user
    print("\n⏳ Step 2: Please check your phone and enter the OTP")
    otp = input("Enter the 6-digit OTP you received: ").strip()
    
    if len(otp) != 6 or not otp.isdigit():
        print("❌ Invalid OTP format")
        return
    
    # Step 3: Login
    print(f"\n🔐 Step 3: Logging in with OTP {otp}")
    response = requests.post(
        f"{BASE_URL}/providers/login",
        json={"phone_number": phone_int, "otp": otp},
        headers={"Content-Type": "application/json"}
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        token = data.get('access_token')
        print("✅ Login successful!")
        print(f"🔑 Token: {token[:50]}...")
        
        # Step 4: Test orders endpoint
        print(f"\n📦 Step 4: Testing orders endpoint")
        orders_response = requests.get(
            f"{BASE_URL}/orders/provider-orders",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        
        print(f"Orders Status: {orders_response.status_code}")
        if orders_response.status_code == 200:
            orders_data = orders_response.json()
            print("✅ Orders fetch successful!")
            print(f"Orders: {json.dumps(orders_data, indent=2)}")
        else:
            print("❌ Orders fetch failed")
            print(f"Error: {orders_response.text}")
    else:
        print("❌ Login failed")
        print(f"Error: {response.text}")

if __name__ == "__main__":
    test_complete_flow()
