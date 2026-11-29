#!/usr/bin/env python3
"""
Debug why orders are not being found
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import Order, ServiceProvider, User
from core.config import settings

async def debug_orders():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = client[settings.MONGODB_DB_NAME]
    await init_beanie(database=database, document_models=[User, Order, ServiceProvider])
    
    provider_id = '68d2776cd0f0ef2b9d387f94'
    
    # Check all orders with any provider assigned
    all_assigned = await Order.find({'service_provider_id': {'$ne': None}}).to_list()
    print(f'All assigned orders: {len(all_assigned)}')
    
    for order in all_assigned:
        print(f'  Order: {order.id}, provider_id: "{order.service_provider_id}" (type: {type(order.service_provider_id)})')
        print(f'    Matches target? {order.service_provider_id == provider_id}')
    
    # Check the specific order we just assigned
    try:
        specific_order = await Order.get('68d39f0091aeca809acad72f')
        print(f'\nSpecific order: {specific_order.id}')
        print(f'  Provider ID: "{specific_order.service_provider_id}"')
        print(f'  Target ID: "{provider_id}"')
        print(f'  Equal? {specific_order.service_provider_id == provider_id}')
    except Exception as e:
        print(f'Error getting specific order: {e}')
    
    # Try direct string query
    string_orders = await Order.find({'service_provider_id': provider_id}).to_list()
    print(f'\nDirect string query found: {len(string_orders)} orders')
    
    client.close()

if __name__ == "__main__":
    asyncio.run(debug_orders())
