#!/usr/bin/env python3
"""
Debug script to test driver authentication step by step.
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:8000"
DRIVER_PHONE = "0951521621"
OTP_CODE = "987521"

def test_driver_login():
    """Test driver login and get session cookie"""
    print("Testing driver login...")
    
    login_data = {
        "phone_number": DRIVER_PHONE,
        "otp": OTP_CODE
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/v1/drivers/login",
            json=login_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Login Status: {response.status_code}")
        print(f"Login Response: {response.text}")
        
        if response.status_code == 200:
            session_cookie = response.cookies.get('driver_session')
            print(f"Session Cookie: {session_cookie}")
            return session_cookie
        else:
            print("Login failed!")
            return None
            
    except Exception as e:
        print(f"Login error: {e}")
        return None

def test_driver_orders_with_debug(session_cookie):
    """Test driver-orders with detailed debugging"""
    print(f"\nTesting driver-orders with cookie: {session_cookie}")
    
    if not session_cookie:
        print("No session cookie!")
        return
    
    try:
        # Test with detailed headers
        headers = {
            'Content-Type': 'application/json',
            'User-Agent': 'TestClient/1.0'
        }
        
        cookies = {'driver_session': session_cookie}
        
        print(f"Request URL: {BASE_URL}/api/v1/drivers/driver-orders")
        print(f"Request cookies: {cookies}")
        print(f"Request headers: {headers}")
        
        response = requests.get(
            f"{BASE_URL}/api/v1/drivers/driver-orders?skip=0&limit=100",
            cookies=cookies,
            headers=headers
        )
        
        print(f"Response Status: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        print(f"Response Text: {response.text}")
        
        # Also test the test-driver-auth endpoint
        print(f"\nTesting test-driver-auth endpoint...")
        test_response = requests.get(
            f"{BASE_URL}/api/v1/drivers/test-driver-auth",
            cookies=cookies,
            headers=headers
        )
        
        print(f"Test Auth Status: {test_response.status_code}")
        print(f"Test Auth Response: {test_response.text}")
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

def main():
    print("=" * 60)
    print("DRIVER AUTHENTICATION DEBUG")
    print("=" * 60)
    
    # Step 1: Login
    session_cookie = test_driver_login()
    
    if session_cookie:
        # Step 2: Test driver-orders
        test_driver_orders_with_debug(session_cookie)
    else:
        print("Cannot proceed without session cookie")

if __name__ == "__main__":
    main()

