#!/usr/bin/env python3
"""
Complete test for Service Provider flow
Tests: OTP request -> Login -> Get orders
"""

import requests
import json
import time

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251912345678"  # Replace with your registered SP phone number

def test_complete_sp_flow():
    print("🧪 Testing Complete Service Provider Flow")
    print("=" * 60)
    
    # Step 1: Request OTP
    print(f"📱 Step 1: Requesting OTP for {TEST_PHONE}")
    try:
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
            provider = data.get('provider')
            print("✅ Login successful!")
            print(f"🔑 Token: {token[:50]}...")
            print(f"👤 Provider: {provider.get('full_name') if provider else 'Unknown'}")
            
            # Step 4: Test getting orders
            print(f"\n📦 Step 4: Testing order fetch with token")
            try:
                orders_response = requests.get(
                    f"{BASE_URL}/orders/provider-orders",
                    headers={"Authorization": f"Bearer {token}"}
                )
                
                print(f"Orders Status: {orders_response.status_code}")
                orders_data = orders_response.json()
                print(f"Orders Response: {json.dumps(orders_data, indent=2)}")
                
                if orders_response.status_code == 200:
                    print("✅ Order fetch successful!")
                    if isinstance(orders_data, list):
                        print(f"📋 Found {len(orders_data)} orders")
                    else:
                        print(f"📋 Orders data: {orders_data}")
                else:
                    print("❌ Order fetch failed")
                    
            except Exception as e:
                print(f"❌ Error fetching orders: {e}")
                
        else:
            print("❌ Login failed")
            
    except Exception as e:
        print(f"❌ Error during login: {e}")

if __name__ == "__main__":
    test_complete_sp_flow()
