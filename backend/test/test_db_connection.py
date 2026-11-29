#!/usr/bin/env python3
"""
Test database connection directly
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from core.config import settings
import traceback

async def test_db_connection():
    print("🧪 Testing Database Connection")
    print("=" * 40)
    
    print(f"MongoDB URL: {settings.MONGODB_URL}")
    print(f"Database Name: {settings.MONGODB_DB_NAME}")
    
    try:
        # Test basic connection
        print("Testing basic connection...")
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        
        # Test if we can access the database
        print("Testing database access...")
        database = client[settings.MONGODB_DB_NAME]
        
        # Test a simple operation
        print("Testing simple operation...")
        collections = await database.list_collection_names()
        print(f"✅ Connected successfully!")
        print(f"Collections: {collections}")
        
        # Close connection
        client.close()
        
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        print(f"Exception type: {type(e)}")
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_db_connection())
