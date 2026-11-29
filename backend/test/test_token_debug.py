#!/usr/bin/env python3
"""
Test token debugging - verify what's in the JWT token
"""

import requests
import json
import base64

def test_token_debug():
    print("=" * 60)
    print("TOKEN DEBUGGING TEST")
    print("=" * 60)
    
    # Step 1: Get OTP
    print("\n1. Requesting OTP...")
    otp_response = requests.post(
        "http://localhost:8000/api/v1/drivers/request-otp",
        json={"phone_number": "0951521621"}
    )
    print(f"   OTP Response: {otp_response.status_code}")
    print(f"   OTP Data: {otp_response.json()}")
    
    # Step 2: Login with OTP
    print("\n2. Logging in with OTP...")
    login_response = requests.post(
        "http://localhost:8000/api/v1/drivers/login",
        json={"phone_number": "0951521621", "otp": "331306"}
    )
    print(f"   Login Response: {login_response.status_code}")
    
    if login_response.status_code == 200:
        login_data = login_response.json()
        token = login_data.get("access_token")
        print(f"   Token: {token[:50]}...")
        
        # Step 3: Decode JWT token (without verification for debugging)
        print("\n3. Decoding JWT token...")
        try:
            # Split the token
            parts = token.split('.')
            if len(parts) == 3:
                # Decode header
                header = base64.urlsafe_b64decode(parts[0] + '==').decode('utf-8')
                print(f"   Header: {json.loads(header)}")
                
                # Decode payload
                payload = base64.urlsafe_b64decode(parts[1] + '==').decode('utf-8')
                payload_data = json.loads(payload)
                print(f"   Payload: {payload_data}")
                
                # Check for driver_id
                driver_id = payload_data.get("driver_id")
                print(f"   Driver ID in token: {driver_id}")
                print(f"   Driver ID type: {type(driver_id)}")
                
            else:
                print("   ERROR: Invalid JWT format")
        except Exception as e:
            print(f"   ERROR: Error decoding token: {e}")
        
        # Step 4: Test orders endpoint
        print("\n4. Testing orders endpoint...")
        headers = {"Authorization": f"Bearer {token}"}
        orders_response = requests.get(
            "http://localhost:8000/api/v1/drivers/my-orders",
            headers=headers
        )
        print(f"   Orders Response: {orders_response.status_code}")
        print(f"   Orders Data: {orders_response.text}")
        
    else:
        print(f"   ERROR: Login failed: {login_response.text}")

if __name__ == "__main__":
    test_token_debug()
