#!/usr/bin/env python3
"""
Complete Driver Flow Test Script
Tests: OTP Request -> Login -> Get Orders -> Update Order Status
"""

import asyncio
import httpx
import json
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8000/api/v1"
PHONE_NUMBER = "0951521621"  # The driver phone number we know exists
TEST_OTP = "123456"  # We'll use a test OTP for now

class DriverFlowTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.phone_number = PHONE_NUMBER
        self.access_token = None
        self.driver_id = None
        
    async def test_otp_request(self):
        """Test 1: Request OTP"""
        print("Testing OTP Request...")
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/drivers/request-otp",
                    json={"phone_number": self.phone_number},
                    timeout=30.0
                )
                
                print(f"   Status Code: {response.status_code}")
                print(f"   Response: {response.text}")
                
                if response.status_code == 200:
                    print("   OTP request successful!")
                    return True
                else:
                    print(f"   OTP request failed: {response.text}")
                    return False
                    
            except Exception as e:
                print(f"   Error: {e}")
                return False
    
    async def test_login(self, otp_code):
        """Test 2: Login with OTP"""
        print(f"\nTesting Login with OTP: {otp_code}...")
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/drivers/login",
                    json={
                        "phone_number": self.phone_number,
                        "otp": otp_code
                    },
                    timeout=30.0
                )
                
                print(f"   Status Code: {response.status_code}")
                print(f"   Response: {response.text}")
                
                if response.status_code == 200:
                    data = response.json()
                    self.access_token = data.get("access_token")
                    self.driver_id = data.get("driver", {}).get("id")
                    print("   Login successful!")
                    print(f"   Access Token: {self.access_token[:50]}..." if self.access_token else "   No access token")
                    print(f"   Driver ID: {self.driver_id}")
                    return True
                else:
                    print(f"   Login failed: {response.text}")
                    return False
                    
            except Exception as e:
                print(f"   Error: {e}")
                return False
    
    async def test_get_orders(self):
        """Test 3: Get driver orders"""
        print(f"\nTesting Get Driver Orders...")
        
        if not self.access_token:
            print("   No access token available")
            return False
        
        async with httpx.AsyncClient() as client:
            try:
                headers = {"Authorization": f"Bearer {self.access_token}"}
                response = await client.get(
                    f"{self.base_url}/drivers/my-orders",
                    headers=headers,
                    timeout=30.0
                )
                
                print(f"   Status Code: {response.status_code}")
                print(f"   Response: {response.text}")
                
                if response.status_code == 200:
                    data = response.json()
                    orders = data.get("orders", [])
                    print(f"   Orders retrieved successfully!")
                    print(f"   Number of orders: {len(orders)}")
                    
                    if orders:
                        print("   Sample order:")
                        sample_order = orders[0]
                        print(f"     - Order ID: {sample_order.get('id')}")
                        print(f"     - Status: {sample_order.get('status')}")
                        print(f"     - Customer: {sample_order.get('customer_name', 'N/A')}")
                        return orders[0]  # Return first order for status update test
                    else:
                        print("   No orders found for this driver")
                        return None
                else:
                    print(f"   Get orders failed: {response.text}")
                    return False
                    
            except Exception as e:
                print(f"   Error: {e}")
                return False
    
    async def test_update_order_status(self, order_id, new_status="OUT_FOR_DELIVERY"):
        """Test 4: Update order status"""
        print(f"\nTesting Update Order Status...")
        print(f"   Order ID: {order_id}")
        print(f"   New Status: {new_status}")
        
        if not self.access_token:
            print("   No access token available")
            return False
        
        async with httpx.AsyncClient() as client:
            try:
                headers = {"Authorization": f"Bearer {self.access_token}"}
                response = await client.put(
                    f"{self.base_url}/drivers/my-orders/{order_id}/status",
                    json={"status": new_status},
                    headers=headers,
                    timeout=30.0
                )
                
                print(f"   Status Code: {response.status_code}")
                print(f"   Response: {response.text}")
                
                if response.status_code == 200:
                    print("   Order status updated successfully!")
                    return True
                else:
                    print(f"   Update order status failed: {response.text}")
                    return False
                    
            except Exception as e:
                print(f"   Error: {e}")
                return False
    
    async def test_driver_profile(self):
        """Test 5: Get driver profile"""
        print(f"\nTesting Get Driver Profile...")
        
        if not self.access_token:
            print("   No access token available")
            return False
        
        async with httpx.AsyncClient() as client:
            try:
                headers = {"Authorization": f"Bearer {self.access_token}"}
                response = await client.get(
                    f"{self.base_url}/drivers/me",
                    headers=headers,
                    timeout=30.0
                )
                
                print(f"   Status Code: {response.status_code}")
                print(f"   Response: {response.text}")
                
                if response.status_code == 200:
                    print("   Driver profile retrieved successfully!")
                    return True
                else:
                    print(f"   Get driver profile failed: {response.text}")
                    return False
                    
            except Exception as e:
                print(f"   Error: {e}")
                return False

async def main():
    """Run the complete driver flow test"""
    print("Starting Complete Driver Flow Test")
    print("=" * 50)
    print(f"Phone Number: {PHONE_NUMBER}")
    print(f"Base URL: {BASE_URL}")
    print("=" * 50)
    
    tester = DriverFlowTester()
    
    # Test 1: Request OTP
    otp_success = await tester.test_otp_request()
    if not otp_success:
        print("\nOTP request failed. Stopping tests.")
        return
    
    # Test 2: Login (using test OTP for now)
    print(f"\nUsing test OTP: {TEST_OTP}")
    print("   (In real scenario, you would use the OTP received via SMS)")
    
    login_success = await tester.test_login(TEST_OTP)
    if not login_success:
        print("\nLogin failed. Stopping tests.")
        return
    
    # Test 3: Get orders
    first_order = await tester.test_get_orders()
    
    # Test 4: Update order status (if we have an order)
    if first_order:
        order_id = first_order.get("id")
        if order_id:
            await tester.test_update_order_status(order_id)
        else:
            print("\nNo order ID found, skipping status update test")
    else:
        print("\nNo orders found, skipping status update test")
    
    # Test 5: Get driver profile
    await tester.test_driver_profile()
    
    print("\n" + "=" * 50)
    print("Driver Flow Test Complete!")
    print("=" * 50)

if __name__ == "__main__":
    asyncio.run(main())
