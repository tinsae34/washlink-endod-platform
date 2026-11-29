#!/usr/bin/env python3
"""
Migrate string IDs back to ObjectIds for consistency with model
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from core.config import settings

async def migrate_back_to_objectids():
    print("🔄 Converting string IDs back to ObjectIds...")
    
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = client[settings.MONGODB_DB_NAME]
    collection = database["orders"]
    
    # Find all orders with string provider_id or driver_id
    cursor = collection.find({
        "$or": [
            {"service_provider_id": {"$type": "string"}},
            {"driver_id": {"$type": "string"}}
        ]
    })
    
    count = 0
    async for order in cursor:
        update_data = {}
        
        # Convert service_provider_id if it's string
        if order.get("service_provider_id") and isinstance(order["service_provider_id"], str):
            try:
                update_data["service_provider_id"] = ObjectId(order["service_provider_id"])
            except Exception as e:
                print(f"⚠️ Could not convert provider_id {order['service_provider_id']}: {e}")
                continue
                
        # Convert driver_id if it's string  
        if order.get("driver_id") and isinstance(order["driver_id"], str):
            try:
                update_data["driver_id"] = ObjectId(order["driver_id"])
            except Exception as e:
                print(f"⚠️ Could not convert driver_id {order['driver_id']}: {e}")
                continue
        
        if update_data:
            await collection.update_one(
                {"_id": order["_id"]}, 
                {"$set": update_data}
            )
            print(f"✅ Updated order {order['_id']}: {update_data}")
            count += 1
    
    print(f"🎉 Migration complete! Updated {count} orders back to ObjectIds")
    client.close()

if __name__ == "__main__":
    asyncio.run(migrate_back_to_objectids())
