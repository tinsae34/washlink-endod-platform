#!/usr/bin/env python3
"""
Test direct authentication - bypass FastAPI and test get_current_driver directly
"""

import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from api.deps import get_current_driver
from core.security import verify_token

async def test_direct_auth():
    print("=" * 60)
    print("DIRECT AUTHENTICATION TEST")
    print("=" * 60)
    
    # Get a token first
    import requests
    print("\n1. Getting token...")
    login_response = requests.post(
        "http://localhost:8000/api/v1/drivers/login",
        json={"phone_number": "0951521621", "otp": "331306"}
    )
    
    if login_response.status_code != 200:
        print(f"ERROR: Login failed: {login_response.text}")
        return
    
    token = login_response.json()["access_token"]
    print(f"Token: {token[:50]}...")
    
    # Test token verification directly
    print("\n2. Testing token verification...")
    try:
        payload = verify_token(token)
        print(f"Payload: {payload}")
        
        if payload:
            driver_id = payload.get("driver_id")
            print(f"Driver ID: {driver_id}")
            print(f"Driver ID type: {type(driver_id)}")
        else:
            print("ERROR: Token verification failed")
            return
    except Exception as e:
        print(f"ERROR: Token verification error: {e}")
        return
    
    # Test get_current_driver directly
    print("\n3. Testing get_current_driver...")
    try:
        # Create a mock request object
        class MockRequest:
            def __init__(self, token):
                self.headers = {"Authorization": f"Bearer {token}"}
                self.cookies = {}
                self.url = "http://localhost:8000/api/v1/drivers/my-orders"
                self.method = "GET"
        
        mock_request = MockRequest(token)
        driver = await get_current_driver(mock_request)
        print(f"SUCCESS: Driver found: {driver.full_name}")
        print(f"Driver ID: {driver.id}")
        print(f"Driver active: {driver.is_active}")
        
    except Exception as e:
        print(f"ERROR: get_current_driver failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_direct_auth())
