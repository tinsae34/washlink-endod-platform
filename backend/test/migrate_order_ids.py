#!/usr/bin/env python3
"""
Migrate existing orders to use string IDs instead of ObjectId
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from core.config import settings

async def migrate_order_ids():
    print("🔄 Migrating order IDs from ObjectId to string...")
    
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = client[settings.MONGODB_DB_NAME]
    collection = database["orders"]
    
    # Find all orders with ObjectId provider_id or driver_id
    cursor = collection.find({
        "$or": [
            {"service_provider_id": {"$type": "objectId"}},
            {"driver_id": {"$type": "objectId"}}
        ]
    })
    
    count = 0
    async for order in cursor:
        update_data = {}
        
        # Convert service_provider_id if it's ObjectId
        if order.get("service_provider_id") and str(type(order["service_provider_id"])).find("ObjectId") != -1:
            update_data["service_provider_id"] = str(order["service_provider_id"])
            
        # Convert driver_id if it's ObjectId  
        if order.get("driver_id") and str(type(order["driver_id"])).find("ObjectId") != -1:
            update_data["driver_id"] = str(order["driver_id"])
        
        if update_data:
            await collection.update_one(
                {"_id": order["_id"]}, 
                {"$set": update_data}
            )
            print(f"✅ Updated order {order['_id']}: {update_data}")
            count += 1
    
    print(f"🎉 Migration complete! Updated {count} orders")
    client.close()

if __name__ == "__main__":
    asyncio.run(migrate_order_ids())
