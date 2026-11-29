#!/usr/bin/env python3
"""
Script to assign an order to a driver for testing purposes
This helps test the driver order flow
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime, timezone
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def assign_order_to_driver():
    """Assign an order to a driver for testing"""
    
    print("🚗 Assigning Order to Driver for Testing")
    print("=" * 50)
    
    # Database connection
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    DATABASE_NAME = os.getenv("DATABASE_NAME", "washlink")
    
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DATABASE_NAME]
    
    try:
        # Get collections
        orders_collection = db.orders
        drivers_collection = db.drivers
        service_providers_collection = db.service_providers
        
        # Find a driver
        print("1️⃣ Finding available drivers...")
        drivers = await drivers_collection.find({"is_active": True}).to_list(10)
        
        if not drivers:
            print("❌ No active drivers found")
            return
        
        driver = drivers[0]
        print(f"   Found driver: {driver['first_name']} {driver['last_name']} (ID: {driver['_id']})")
        
        # Find a service provider
        print("\n2️⃣ Finding available service providers...")
        providers = await service_providers_collection.find({"is_active": True}).to_list(10)
        
        if not providers:
            print("❌ No active service providers found")
            return
        
        provider = providers[0]
        print(f"   Found provider: {provider['full_name']} (ID: {provider['_id']})")
        
        # Find an order to assign
        print("\n3️⃣ Finding orders to assign...")
        orders = await orders_collection.find({
            "status": {"$in": ["pending", "assigned"]},
            "service_provider_id": None,
            "driver_id": None
        }).to_list(10)
        
        if not orders:
            print("❌ No unassigned orders found")
            return
        
        order = orders[0]
        print(f"   Found order: {order['_id']} (Status: {order['status']})")
        
        # Assign the order
        print("\n4️⃣ Assigning order to driver and service provider...")
        
        update_result = await orders_collection.update_one(
            {"_id": order["_id"]},
            {
                "$set": {
                    "service_provider_id": provider["_id"],
                    "driver_id": driver["_id"],
                    "status": "assigned",
                    "assigned_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )
        
        if update_result.modified_count > 0:
            print("✅ Order assigned successfully!")
            print(f"   Order ID: {order['_id']}")
            print(f"   Service Provider: {provider['full_name']}")
            print(f"   Driver: {driver['first_name']} {driver['last_name']}")
            print(f"   Status: assigned")
            
            # Update driver status to busy
            await drivers_collection.update_one(
                {"_id": driver["_id"]},
                {"$set": {"status": "busy", "current_order_id": order["_id"]}}
            )
            print(f"   Driver status updated to: busy")
            
        else:
            print("❌ Failed to assign order")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        client.close()
        print("\n🎉 Assignment complete! Now test the driver app orders page.")

if __name__ == "__main__":
    asyncio.run(assign_order_to_driver())
