#!/usr/bin/env python3
"""
Test script for Service Provider OTP flow
Run this to test if SP OTP sending and verification works
"""

import requests
import json
import time

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251951521621"  # Replace with your registered SP phone number

def test_sp_otp_flow():
    print("🧪 Testing Service Provider OTP Flow")
    print("=" * 50)
    
    # Step 1: Request OTP
    print(f"📱 Step 1: Requesting OTP for {TEST_PHONE}")
    try:
        # Convert to integer format (remove 251 prefix)
        phone_int = int(TEST_PHONE.replace('251', ''))
        response = requests.post(
            f"{BASE_URL}/providers/request-otp",
            json={"phone_number": phone_int},
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            print("✅ OTP request successful")
        else:
            print("❌ OTP request failed")
            return
            
    except Exception as e:
        print(f"❌ Error requesting OTP: {e}")
        return
    
    # Step 2: Wait for user to enter OTP
    print("\n⏳ Step 2: Please check your phone and enter the OTP")
    otp = input("Enter the 6-digit OTP you received: ").strip()
    
    if len(otp) != 6 or not otp.isdigit():
        print("❌ Invalid OTP format")
        return
    
    # Step 3: Login with OTP
    print(f"\n🔐 Step 3: Logging in with OTP {otp}")
    try:
        # Convert to integer format (remove 251 prefix)
        phone_int = int(TEST_PHONE.replace('251', ''))
        response = requests.post(
            f"{BASE_URL}/providers/login",
            json={
                "phone_number": phone_int,
                "otp": otp
            },
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('access_token')
            print("✅ Login successful!")
            print(f"🔑 Token: {token[:50]}...")
            
            # Step 4: Test getting orders
            print(f"\n📦 Step 4: Testing order fetch with token")
            try:
                orders_response = requests.get(
                    f"{BASE_URL}/orders/provider-orders",
                    headers={"Authorization": f"Bearer {token}"}
                )
                
                print(f"Orders Status: {orders_response.status_code}")
                print(f"Orders Response: {json.dumps(orders_response.json(), indent=2)}")
                
                if orders_response.status_code == 200:
                    print("✅ Order fetch successful!")
                else:
                    print("❌ Order fetch failed")
                    
            except Exception as e:
                print(f"❌ Error fetching orders: {e}")
                
        else:
            print("❌ Login failed")
            
    except Exception as e:
        print(f"❌ Error during login: {e}")

if __name__ == "__main__":
    test_sp_otp_flow()
