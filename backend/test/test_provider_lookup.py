#!/usr/bin/env python3
"""
Test provider lookup directly
"""

import asyncio
from models.mongo_models import ServiceProvider

async def test_provider_lookup():
    print("🧪 Testing Provider Lookup")
    print("=" * 30)
    
    # The provider ID from the token
    provider_id = "68d2776cd0f0ef2b9d387f94"
    
    print(f"Looking up provider: {provider_id}")
    
    try:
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
    except Exception as e:
        print(f"❌ Error looking up provider: {e}")

if __name__ == "__main__":
    asyncio.run(test_provider_lookup())
