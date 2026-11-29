#!/usr/bin/env python3
"""
Test authentication with proper database initialization
"""

import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

async def test_atlas_auth():
    print("=" * 60)
    print("ATLAS AUTHENTICATION TEST")
    print("=" * 60)
    
    # Initialize database first
    print("\n1. Initializing database...")
    try:
        from database import init_db
        await init_db()
        print("   Database initialized successfully")
    except Exception as e:
        print(f"   ERROR: Database initialization failed: {e}")
        return
    
    # Get a token
    print("\n2. Getting token...")
    import requests
    login_response = requests.post(
        "http://localhost:8000/api/v1/drivers/login",
        json={"phone_number": "0951521621", "otp": "331306"}
    )
    
    if login_response.status_code != 200:
        print(f"   ERROR: Login failed: {login_response.text}")
        return
    
    token = login_response.json()["access_token"]
    print(f"   Token: {token[:50]}...")
    
    # Test get_current_driver with proper database
    print("\n3. Testing get_current_driver...")
    try:
        from api.deps import get_current_driver
        
        # Create a mock request object
        class MockRequest:
            def __init__(self, token):
                self.headers = {"Authorization": f"Bearer {token}"}
                self.cookies = {}
                self.url = "http://localhost:8000/api/v1/drivers/my-orders"
                self.method = "GET"
        
        mock_request = MockRequest(token)
        driver = await get_current_driver(mock_request)
        print(f"   SUCCESS: Driver found: {driver.full_name}")
        print(f"   Driver ID: {driver.id}")
        print(f"   Driver active: {driver.is_active}")
        
    except Exception as e:
        print(f"   ERROR: get_current_driver failed: {e}")
        import traceback
        traceback.print_exc()
    
    # Test the actual endpoint
    print("\n4. Testing actual endpoint...")
    try:
        headers = {"Authorization": f"Bearer {token}"}
        orders_response = requests.get(
            "http://localhost:8000/api/v1/drivers/my-orders",
            headers=headers
        )
        print(f"   Orders Response: {orders_response.status_code}")
        print(f"   Orders Data: {orders_response.text}")
        
    except Exception as e:
        print(f"   ERROR: Endpoint test failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_atlas_auth())
