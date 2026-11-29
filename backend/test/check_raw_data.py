#!/usr/bin/env python3
"""
Check raw database data to see if orders are still there
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from core.config import settings

async def check_raw_data():
    print('🔍 Checking raw database data...')
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = client[settings.MONGODB_DB_NAME]
    collection = database['orders']
    
    # Count total orders
    total_count = await collection.count_documents({})
    print(f'📊 Total orders in database: {total_count}')
    
    # Check assigned orders
    assigned_count = await collection.count_documents({'service_provider_id': {'$ne': None}})
    print(f'📋 Assigned orders: {assigned_count}')
    
    # Check orders for your provider  
    your_orders = await collection.count_documents({'service_provider_id': '68d2776cd0f0ef2b9d387f94'})
    print(f'🎯 Your provider orders: {your_orders}')
    
    # Show a few example orders
    cursor = collection.find({'service_provider_id': '68d2776cd0f0ef2b9d387f94'}).limit(3)
    print('📋 Sample orders:')
    async for order in cursor:
        print(f'   Order {order["_id"]}: status={order.get("status")}, provider={order.get("service_provider_id")}')
    
    # Check if there are any validation issues
    try:
        from beanie import init_beanie
        from models.mongo_models import Order, ServiceProvider, User
        await init_beanie(database=database, document_models=[User, Order, ServiceProvider])
        
        orders = await Order.find({'service_provider_id': '68d2776cd0f0ef2b9d387f94'}).to_list()
        print(f'✅ Beanie query works: Found {len(orders)} orders')
        
    except Exception as e:
        print(f'❌ Beanie query failed: {e}')
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_raw_data())
