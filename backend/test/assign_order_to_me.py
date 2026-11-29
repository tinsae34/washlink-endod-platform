#!/usr/bin/env python3
"""
Assign an unassigned order to your provider account
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import Order, ServiceProvider, User
from core.config import settings

async def assign_order_to_provider():
    print("🔧 Assigning order to your provider...")
    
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
    
    # Find an unassigned order
    unassigned_order = await Order.find_one({"service_provider_id": None})
    
    if not unassigned_order:
        print("❌ No unassigned orders found")
        client.close()
        return
    
    print(f"📦 Found unassigned order: ID={unassigned_order.id}, status={unassigned_order.status}")
    
    # Assign the order to your provider
    unassigned_order.service_provider_id = target_provider_id
    
    # Update the order in database
    await unassigned_order.save()
    
    print(f"✅ Order {unassigned_order.id} assigned to provider {target_provider_id}")
    
    # Verify the assignment
    assigned_order = await Order.get(unassigned_order.id)
    print(f"🔍 Verification: Order provider_id = {assigned_order.service_provider_id}")
    
    # Check how many orders you now have
    provider_orders = await Order.find({"service_provider_id": target_provider_id}).to_list()
    print(f"📋 Total orders now assigned to you: {len(provider_orders)}")
    
    client.close()
    print("\n🎉 Assignment complete! Now test the SP app orders page.")

if __name__ == "__main__":
    asyncio.run(assign_order_to_provider())
