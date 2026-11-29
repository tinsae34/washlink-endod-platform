#!/usr/bin/env python3
"""
Test script to verify the driver authentication fix.
This script tests the driver login and driver-orders endpoint.
"""

import requests
import json
import sys

# Configuration
BASE_URL = "http://localhost:8000"
DRIVER_PHONE = "0951521621"  # Use the phone from your logs
OTP_CODE = "987521"  # Use the OTP from your logs

def test_driver_login():
    """Test driver login endpoint"""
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
        
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {response.text}")
        
        if response.status_code == 200:
            print("Driver login successful!")
            return response.cookies.get('driver_session')
        else:
            print("Driver login failed!")
            return None
            
    except Exception as e:
        print(f"Error during login: {e}")
        return None

def test_driver_orders(session_cookie):
    """Test driver-orders endpoint with session cookie"""
    print("\nTesting driver-orders endpoint...")
    
    if not session_cookie:
        print("No session cookie available")
        return False
    
    print(f"   Using session cookie: {session_cookie}")
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/v1/drivers/driver-orders?skip=0&limit=100",
            cookies={'driver_session': session_cookie}
        )
        
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {response.text}")
        
        if response.status_code == 200:
            print("Driver-orders endpoint working!")
            return True
        else:
            print("Driver-orders endpoint failed!")
            return False
            
    except Exception as e:
        print(f"Error during driver-orders test: {e}")
        return False

def test_simple_endpoint():
    """Test simple endpoint without authentication"""
    print("\nTesting simple endpoint...")
    
    try:
        response = requests.get(f"{BASE_URL}/api/v1/drivers/test-simple")
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {response.text}")
        
        if response.status_code == 200:
            print("Simple endpoint working!")
            return True
        else:
            print("Simple endpoint failed!")
            return False
            
    except Exception as e:
        print(f"Error during simple test: {e}")
        return False

def main():
    """Main test function"""
    print("=" * 60)
    print("DRIVER AUTHENTICATION FIX TEST")
    print("=" * 60)
    
    # Test 1: Simple endpoint (no auth required)
    test_simple_endpoint()
    
    # Test 2: Driver login
    session_cookie = test_driver_login()
    
    # Test 3: Driver orders (with auth)
    if session_cookie:
        test_driver_orders(session_cookie)
    else:
        print("\nSkipping driver-orders test due to login failure")
    
    print("\n" + "=" * 60)
    print("TEST COMPLETED")
    print("=" * 60)

if __name__ == "__main__":
    main()
