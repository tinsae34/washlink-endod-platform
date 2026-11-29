#!/usr/bin/env python3
"""
Test token validation directly
"""

import asyncio
import httpx
from core.security import verify_token

async def test_token_validation():
    """Test token validation directly"""
    
    print("Testing token validation...")
    print("=" * 50)
    
    # Use the token from the successful login
    token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OGUzN2ZmM2E3YTdjY2ZmNjcyZjAyMjQiLCJkcml2ZXJfaWQiOiI2OGUzN2ZmM2E3YTdjY2ZmNjcyZjAyMjQiLCJyb2xlIjoiZHJpdmVyIiwiaXNfYWN0aXZlIjp0cnVlLCJleHAiOjE4MTI5NTU5MzksImlhdCI6MTcyODM4OTUzOSwianRpIjoiNWMzMWE2OTYtYjNhNi00NWVkLTk3ZmUtYTk4ZGZmY2ZiYWJmIn0._0QVF8dLEkS0TQKEe8JHtXxqoe8D1YcrKG7mgEPviHI"
    
    print(f"Testing token: {token[:50]}...")
    
    # Test token verification
    try:
        payload = verify_token(token)
        print(f"Token verification result: {payload}")
        
        if payload:
            print("Token is valid!")
            print(f"Driver ID: {payload.get('driver_id')}")
            print(f"Role: {payload.get('role')}")
            print(f"Is Active: {payload.get('is_active')}")
        else:
            print("Token verification failed!")
            
    except Exception as e:
        print(f"Error verifying token: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_token_validation())
