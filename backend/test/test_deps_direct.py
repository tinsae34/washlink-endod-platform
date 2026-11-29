#!/usr/bin/env python3
"""
Direct test of the get_current_driver function to verify it works.
"""

import asyncio
import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import Request
from api.deps import get_current_driver
from models.mongo_models import Driver

async def test_get_current_driver():
    """Test the get_current_driver function directly"""
    print("Testing get_current_driver function directly...")
    
    # Create a mock request with the driver_session cookie
    class MockRequest:
        def __init__(self, cookies):
            self.cookies = cookies
            self.url = "http://localhost:8000/api/v1/drivers/driver-orders"
    
    # Test with the session cookie from our previous test
    session_cookie = "driver_68e37ff3a7a7ccff672f0224_1760191575"
    
    mock_request = MockRequest({'driver_session': session_cookie})
    
    try:
        print(f"Testing with session cookie: {session_cookie}")
        driver = await get_current_driver(mock_request)
        print(f"Success! Driver found: {driver.full_name} (ID: {driver.id})")
        return True
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False

async def main():
    print("=" * 60)
    print("DIRECT TEST OF get_current_driver FUNCTION")
    print("=" * 60)
    
    # Import database initialization
    from database import init_db
    await init_db()
    print("Database initialized")
    
    # Test the function
    success = await test_get_current_driver()
    
    if success:
        print("\n✅ get_current_driver function is working correctly!")
    else:
        print("\n❌ get_current_driver function has issues!")
    
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(main())

