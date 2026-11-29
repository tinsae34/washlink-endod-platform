#!/usr/bin/env python3
"""
Script to decode and inspect the JWT token
"""

import asyncio
import httpx
import json
from jose import jwt
from core.config import settings

async def decode_token():
    """Decode and inspect the JWT token"""
    
    print("Decoding JWT token...")
    print("=" * 50)
    
    # First, get a fresh token
    print("Getting fresh token...")
    async with httpx.AsyncClient() as client:
        # Request OTP
        otp_response = await client.post(
            "http://localhost:8000/api/v1/drivers/request-otp",
            json={"phone_number": "0951521621"}
        )
        print(f"OTP request status: {otp_response.status_code}")
        
        # Login with a test OTP (this will fail, but we can see the token structure)
        login_response = await client.post(
            "http://localhost:8000/api/v1/drivers/login",
            json={"phone_number": "0951521621", "otp": "123456"}
        )
        print(f"Login status: {login_response.status_code}")
        print(f"Login response: {login_response.text}")
        
        if login_response.status_code == 200:
            data = login_response.json()
            token = data.get("access_token")
            
            print(f"\nToken: {token[:50]}...")
            
            # Decode the token
            try:
                payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
                print(f"\nDecoded payload:")
                print(json.dumps(payload, indent=2))
                
                # Check what fields are in the payload
                print(f"\nPayload fields:")
                for key, value in payload.items():
                    print(f"  {key}: {value} (type: {type(value)})")
                    
            except Exception as e:
                print(f"Error decoding token: {e}")

if __name__ == "__main__":
    asyncio.run(decode_token())
