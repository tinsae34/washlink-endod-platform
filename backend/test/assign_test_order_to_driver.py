#!/usr/bin/env python3
"""
Script to assign a test order to the driver for testing purposes
"""

import asyncio
from database import init_db
from models.mongo_models import Driver, Order, OrderStatus, User
from datetime import datetime, timezone

async def assign_test_order_to_driver():
    """Assign a test order to the driver"""
    
    print("Creating and assigning test order to driver...")
    
    # Initialize database connection
    await init_db()
    
    # Find the driver
    driver = await Driver.find_one({"phone_number": "0951521621"})
    if not driver:
        print("Driver not found with phone number 0951521621")
        return None
    
    print(f"Found driver: {driver.full_name} (ID: {driver.id})")
    
    # Find a customer (or create one if needed)
    customer = await User.find_one({"role": "customer"})
    if not customer:
        print("No customer found in database")
        return None
    
    print(f"Found customer: {customer.full_name} (ID: {customer.id})")
    
    # Check if driver already has orders
    existing_orders = await Order.find({"driver_id": driver.id}).to_list()
    print(f"Driver currently has {len(existing_orders)} orders")
    
    if existing_orders:
        print("Driver already has orders assigned")
        for order in existing_orders:
            print(f"   - Order {order.id}: {order.status}")
        return existing_orders[0]
    
    # Create a test order
    test_order_data = {
        "customer_id": customer.id,
        "driver_id": driver.id,
        "service_type": "WASH_AND_FOLD",
        "status": OrderStatus.ASSIGNED,
        "pickup_address": "Test Pickup Address, Addis Ababa",
        "delivery_address": "Test Delivery Address, Addis Ababa",
        "pickup_date": datetime.now(timezone.utc),
        "delivery_date": datetime.now(timezone.utc),
        "total_amount": 150.0,
        "items": [
            {
                "name": "Test Item",
                "quantity": 1,
                "price": 150.0
            }
        ],
        "notes": "Test order for driver app testing",
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }
    
    try:
        new_order = Order(**test_order_data)
        await new_order.insert()
        
        print("Test order created and assigned to driver!")
        print(f"   Order ID: {new_order.id}")
        print(f"   Status: {new_order.status}")
        print(f"   Customer: {customer.full_name}")
        print(f"   Driver: {driver.full_name}")
        print(f"   Amount: {new_order.total_amount}")
        
        return new_order
        
    except Exception as e:
        print(f"Error creating order: {e}")
        return None

if __name__ == "__main__":
    asyncio.run(assign_test_order_to_driver())
