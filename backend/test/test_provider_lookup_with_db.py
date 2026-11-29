#!/usr/bin/env python3
"""
Test provider lookup with proper database initialization
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import ServiceProvider, Order, User
from core.config import settings

async def test_provider_lookup_with_db():
    print("🧪 Testing Provider Lookup with DB")
    print("=" * 40)
    
    try:
        # Initialize database connection
        print("Initializing database connection...")
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        database = client[settings.MONGODB_DB_NAME]
        
        # Initialize Beanie
        print("Initializing Beanie...")
        await init_beanie(
            database=database,
            document_models=[
                User,
                Order,
                ServiceProvider,
            ]
        )
        print("✅ Database initialized successfully")
        
        # The provider ID from the token
        provider_id = "68d2776cd0f0ef2b9d387f94"
        
        print(f"Looking up provider: {provider_id}")
        
        provider = await ServiceProvider.get(provider_id)
        if provider:
            print("✅ Provider found!")
            print(f"ID: {provider.id}")
            print(f"Name: {provider.full_name}")
            print(f"Phone: {provider.phone_number}")
            print(f"Is Active: {provider.is_active}")
            print(f"Status: {provider.status}")
            print(f"Is Verified: {provider.is_verified}")
        else:
            print("❌ Provider not found!")
            
        # Also try to list all providers to see what's available
        print(f"\n📋 Listing all service providers...")
        all_providers = await ServiceProvider.find_all().to_list()
        print(f"Total providers: {len(all_providers)}")
        for p in all_providers[:5]:  # Show first 5
            print(f"  - {p.id}: {p.full_name} ({p.phone_number})")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_provider_lookup_with_db())
