#!/usr/bin/env python3
"""
Test the endpoint directly
"""

import asyncio
import httpx

async def test_endpoint_direct():
    """Test the endpoint directly"""
    
    print("Testing endpoint directly...")
    print("=" * 50)
    
    # Get a fresh token
    async with httpx.AsyncClient() as client:
        # Login
        login_response = await client.post(
            "http://localhost:8000/api/v1/drivers/login",
            json={"phone_number": "0951521621", "otp": "849038"}
        )
        
        print(f"Login status: {login_response.status_code}")
        if login_response.status_code == 200:
            data = login_response.json()
            token = data.get("access_token")
            print(f"Token: {token[:50]}...")
            
            # Test the endpoint
            headers = {"Authorization": f"Bearer {token}"}
            orders_response = await client.get(
                "http://localhost:8000/api/v1/drivers/my-orders",
                headers=headers
            )
            
            print(f"Orders endpoint status: {orders_response.status_code}")
            print(f"Orders response: {orders_response.text}")
            
        else:
            print(f"Login failed: {login_response.text}")

if __name__ == "__main__":
    asyncio.run(test_endpoint_direct())
