#!/usr/bin/env python3
"""
Test admin panel assignment endpoint directly
"""

import asyncio
import requests
import json

async def test_admin_assignment():
    base_url = "http://localhost:8000/api/v1"
    
    print("🧪 Testing admin panel assignment...")
    
    # First, login as admin to get cookie
    login_data = {
        "email": "admin@washlink.com", 
        "password": "admin123"
    }
    
    session = requests.Session()
    login_response = session.post(f"{base_url}/auth/admin/login", json=login_data)
    print(f"Login: {login_response.status_code}")
    
    if login_response.status_code != 200:
        print("❌ Admin login failed")
        return
    
    # Get all orders
    orders_response = session.get(f"{base_url}/orders")
    print(f"Get orders: {orders_response.status_code}")
    
    if orders_response.status_code != 200:
        print("❌ Failed to get orders")
        return
    
    orders = orders_response.json()
    
    # Find a pending order
    pending_orders = [o for o in orders if o.get('status') == 'pending']
    if not pending_orders:
        print("❌ No pending orders found")
        return
    
    order_to_assign = pending_orders[0]
    print(f"📦 Found pending order: {order_to_assign['id']}")
    
    # Now assign it
    assignment_data = {
        "provider_id": "68d2776cd0f0ef2b9d387f94",
        "driver_id": "68bb90f18fc00c4ae366c6b9"  # Valid driver ID
    }
    
    assign_response = session.put(
        f"{base_url}/orders/{order_to_assign['id']}/assign", 
        json=assignment_data
    )
    
    print(f"Assignment response: {assign_response.status_code}")
    if assign_response.status_code == 200:
        print("✅ Assignment successful!")
        print(f"Response: {assign_response.json()}")
    else:
        print(f"❌ Assignment failed: {assign_response.text}")

if __name__ == "__main__":
    asyncio.run(test_admin_assignment())
