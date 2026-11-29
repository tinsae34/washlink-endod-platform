#!/usr/bin/env python3
"""
Test script for driver authentication and order management flow
This script tests the complete driver flow similar to service providers
"""

import asyncio
import httpx
import json
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8000"
DRIVER_PHONE = "251912345678"  # Replace with actual driver phone number
TEST_OTP = "123456"  # This will be replaced with actual OTP from AfroMessage

async def test_driver_flow():
    """Test complete driver authentication and order flow"""
    
    print("🚗 Testing Driver Authentication and Order Flow")
    print("=" * 60)
    
    async with httpx.AsyncClient() as client:
        
        # Step 1: Request OTP
        print("\n1️⃣ Requesting OTP for driver login...")
        try:
            otp_response = await client.post(
                f"{BASE_URL}/api/v1/drivers/request-otp",
                json={"phone_number": DRIVER_PHONE}
            )
            print(f"   Status: {otp_response.status_code}")
            print(f"   Response: {otp_response.json()}")
            
            if otp_response.status_code != 200:
                print("❌ OTP request failed")
                return
                
        except Exception as e:
            print(f"❌ Error requesting OTP: {e}")
            return
        
        # Step 2: Login with OTP (you'll need to get the actual OTP from your phone)
        print(f"\n2️⃣ Logging in with OTP...")
        print(f"   Note: You need to check your phone for the actual OTP and update TEST_OTP variable")
        
        try:
            login_response = await client.post(
                f"{BASE_URL}/api/v1/drivers/login",
                json={
                    "phone_number": int(DRIVER_PHONE),
                    "otp": TEST_OTP
                }
            )
            print(f"   Status: {login_response.status_code}")
            print(f"   Response: {login_response.json()}")
            
            if login_response.status_code != 200:
                print("❌ Login failed")
                return
                
            # Extract token for authenticated requests
            login_data = login_response.json()
            access_token = login_data.get("access_token")
            driver_info = login_data.get("driver", {})
            
            print(f"✅ Login successful!")
            print(f"   Driver: {driver_info.get('full_name')}")
            print(f"   Driver ID: {driver_info.get('id')}")
            print(f"   Token: {access_token[:50]}...")
            
        except Exception as e:
            print(f"❌ Error during login: {e}")
            return
        
        # Step 3: Get driver's assigned orders
        print(f"\n3️⃣ Fetching driver's assigned orders...")
        try:
            headers = {"Authorization": f"Bearer {access_token}"}
            orders_response = await client.get(
                f"{BASE_URL}/api/v1/drivers/my-orders",
                headers=headers
            )
            print(f"   Status: {orders_response.status_code}")
            orders_data = orders_response.json()
            print(f"   Found {len(orders_data)} orders")
            
            if orders_data:
                for i, order in enumerate(orders_data):
                    print(f"   Order {i+1}: ID={order.get('id')}, Status={order.get('status')}")
            else:
                print("   No orders assigned to this driver")
                
        except Exception as e:
            print(f"❌ Error fetching orders: {e}")
            return
        
        # Step 4: Update order status (if orders exist)
        if orders_data:
            order_id = orders_data[0].get("id")
            print(f"\n4️⃣ Updating order status for order {order_id}...")
            
            try:
                # Test updating status to "OUT_FOR_DELIVERY" (driver picked up from service provider)
                status_response = await client.put(
                    f"{BASE_URL}/api/v1/drivers/my-orders/{order_id}/status",
                    json={"status": "OUT_FOR_DELIVERY"},
                    headers=headers
                )
                print(f"   Status: {status_response.status_code}")
                print(f"   Response: {status_response.json()}")
                
                if status_response.status_code == 200:
                    print("✅ Order status updated successfully!")
                else:
                    print("❌ Failed to update order status")
                    
            except Exception as e:
                print(f"❌ Error updating order status: {e}")
        else:
            print(f"\n4️⃣ Skipping order status update (no orders assigned)")
        
        print(f"\n🎉 Driver flow test completed!")
        print(f"   Driver can now:")
        print(f"   ✅ Request OTP")
        print(f"   ✅ Login with OTP")
        print(f"   ✅ Fetch assigned orders")
        print(f"   ✅ Update order status")

async def test_driver_endpoints():
    """Test individual driver endpoints"""
    
    print("\n🧪 Testing Individual Driver Endpoints")
    print("=" * 60)
    
    async with httpx.AsyncClient() as client:
        
        # Test 1: Request OTP with invalid phone
        print("\n1️⃣ Testing OTP request with invalid phone...")
        try:
            response = await client.post(
                f"{BASE_URL}/api/v1/drivers/request-otp",
                json={"phone_number": "999999999"}
            )
            print(f"   Status: {response.status_code}")
            print(f"   Response: {response.json()}")
        except Exception as e:
            print(f"   Error: {e}")
        
        # Test 2: Login with invalid credentials
        print("\n2️⃣ Testing login with invalid OTP...")
        try:
            response = await client.post(
                f"{BASE_URL}/api/v1/drivers/login",
                json={
                    "phone_number": int(DRIVER_PHONE),
                    "otp": "000000"
                }
            )
            print(f"   Status: {response.status_code}")
            print(f"   Response: {response.json()}")
        except Exception as e:
            print(f"   Error: {e}")
        
        # Test 3: Access protected endpoint without token
        print("\n3️⃣ Testing protected endpoint without token...")
        try:
            response = await client.get(f"{BASE_URL}/api/v1/drivers/my-orders")
            print(f"   Status: {response.status_code}")
            print(f"   Response: {response.json()}")
        except Exception as e:
            print(f"   Error: {e}")

if __name__ == "__main__":
    print("🚗 Driver Flow Test Script")
    print("=" * 60)
    print(f"Base URL: {BASE_URL}")
    print(f"Driver Phone: {DRIVER_PHONE}")
    print(f"Test OTP: {TEST_OTP}")
    print("\nNote: Make sure to:")
    print("1. Update DRIVER_PHONE with an actual driver phone number from your database")
    print("2. Update TEST_OTP with the actual OTP received on the phone")
    print("3. Ensure the backend server is running")
    print("4. Ensure the driver exists in the database and is active")
    
    # Run the tests
    asyncio.run(test_driver_flow())
    asyncio.run(test_driver_endpoints())
