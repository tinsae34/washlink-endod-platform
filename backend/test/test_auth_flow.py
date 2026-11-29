#!/usr/bin/env python3
"""
Test the complete authentication flow
"""

import asyncio
import httpx
from database import init_db
from models.mongo_models import Driver, PydanticObjectId
from core.security import verify_token

async def test_auth_flow():
    """Test the complete authentication flow"""
    
    print("Testing complete authentication flow...")
    print("=" * 50)
    
    # Initialize database
    await init_db()
    
    # Test token from successful login
    token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OGUzN2ZmM2E3YTdjY2ZmNjcyZjAyMjQiLCJkcml2ZXJfaWQiOiI2OGUzN2ZmM2E3YTdjY2ZmNjcyZjAyMjQiLCJyb2xlIjoiZHJpdmVyIiwiaXNfYWN0aXZlIjp0cnVlLCJleHAiOjE3NzUzMDY2NjcsImlhdCI6MTcyODM4OTUzOSwianRpIjoiNWMzMWE2OTYtYjNhNi00NWVkLTk3ZmUtYTk4ZGZmY2ZiYWJmIn0._0QVF8dLEkS0TQKEe8JHtXxqoe8D1YcrKG7mgEPviHI"
    
    print(f"Testing token: {token[:50]}...")
    
    # Step 1: Verify token
    print("\nStep 1: Verifying token...")
    try:
        payload = verify_token(token)
        print(f"Token verification result: {payload}")
        
        if not payload:
            print("Token verification failed!")
            return
            
        driver_id = payload.get("driver_id")
        print(f"Driver ID from token: {driver_id}")
        
    except Exception as e:
        print(f"Token verification error: {e}")
        return
    
    # Step 2: Look up driver
    print("\nStep 2: Looking up driver...")
    try:
        driver = await Driver.get(PydanticObjectId(driver_id))
        print(f"Driver found: {driver.full_name}")
        print(f"Driver active: {driver.is_active}")
        print("SUCCESS: Driver authentication should work!")
        
    except Exception as e:
        print(f"Driver lookup error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_auth_flow())
