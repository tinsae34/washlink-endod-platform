#!/usr/bin/env python3
"""
Check orders in database and their provider assignments
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import Order, ServiceProvider, User
from core.config import settings

async def check_orders():
    print("🔍 Checking orders in database...")
    
    # Initialize database connection
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = client[settings.MONGODB_DB_NAME]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[User, Order, ServiceProvider]
    )
    
    # Your provider ID
    target_provider_id = "68d2776cd0f0ef2b9d387f94"
    
    print(f"Target provider ID: {target_provider_id}")
    
    # Get all orders
    all_orders = await Order.find_all().to_list()
    print(f"\n📦 Total orders in database: {len(all_orders)}")
    
    # Check orders assigned to your provider
    provider_orders = await Order.find({"service_provider_id": target_provider_id}).to_list()
    print(f"📋 Orders assigned to your provider: {len(provider_orders)}")
    
    # Show all orders with provider assignments
    print(f"\n🗂️ All orders and their provider assignments:")
    for i, order in enumerate(all_orders[:10]):  # Show first 10
        provider_id = order.service_provider_id if hasattr(order, 'service_provider_id') else 'None'
        print(f"  Order {i+1}: ID={order.id}, provider_id={provider_id}, status={order.status}")
        
        if str(provider_id) == target_provider_id:
            print(f"    ✅ This order is assigned to you!")
    
    # Check if any orders have no provider assigned
    unassigned_orders = await Order.find({"service_provider_id": None}).to_list()
    print(f"\n🔓 Unassigned orders: {len(unassigned_orders)}")
    
    if unassigned_orders:
        print("Unassigned orders:")
        for i, order in enumerate(unassigned_orders[:5]):  # Show first 5
            print(f"  Order {i+1}: ID={order.id}, status={order.status}")
    
    # Check service providers
    all_providers = await ServiceProvider.find_all().to_list()
    print(f"\n👥 Total service providers: {len(all_providers)}")
    
    target_provider = await ServiceProvider.get(target_provider_id)
    if target_provider:
        print(f"✅ Your provider found: {target_provider.full_name}")
    else:
        print(f"❌ Your provider not found!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_orders())
