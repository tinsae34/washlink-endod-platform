#!/usr/bin/env python3
"""
Test script to verify SP login response format
This helps debug what data is being returned to the SP app
"""

import requests
import json
import time

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
TEST_PHONE = "251912345678"  # Replace with your registered SP phone number

def test_sp_login_response():
    print("🧪 Testing Service Provider Login Response Format")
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
    
    # Step 3: Login with OTP and analyze response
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
            
            # Analyze the response structure
            print("\n📊 Response Analysis:")
            print(f"✅ Has 'message': {'message' in data}")
            print(f"✅ Has 'access_token': {'access_token' in data}")
            print(f"✅ Has 'token_type': {'token_type' in data}")
            print(f"✅ Has 'provider': {'provider' in data}")
            
            if 'provider' in data:
                provider = data['provider']
                print(f"\n👤 Provider Data Analysis:")
                print(f"✅ Has 'id': {'id' in provider}")
                print(f"✅ Has 'full_name': {'full_name' in provider}")
                print(f"✅ Has 'email': {'email' in provider}")
                print(f"✅ Has 'phone_number': {'phone_number' in provider}")
                print(f"✅ Has 'status': {'status' in provider}")
                print(f"✅ Has 'is_verified': {'is_verified' in provider}")
                
                print(f"\n📋 Provider Details:")
                print(f"   ID: {provider.get('id', 'N/A')}")
                print(f"   Name: {provider.get('full_name', 'N/A')}")
                print(f"   Email: {provider.get('email', 'N/A')}")
                print(f"   Phone: {provider.get('phone_number', 'N/A')}")
                print(f"   Status: {provider.get('status', 'N/A')}")
                print(f"   Verified: {provider.get('is_verified', 'N/A')}")
            
            token = data.get('access_token')
            if token:
                print(f"\n🔑 Token Analysis:")
                print(f"   Token length: {len(token)}")
                print(f"   Token preview: {token[:50]}...")
                
        else:
            print("❌ Login failed")
            
    except Exception as e:
        print(f"❌ Error during login: {e}")

if __name__ == "__main__":
    test_sp_login_response()
