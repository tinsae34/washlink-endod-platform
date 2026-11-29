#!/usr/bin/env python3
"""
Script to create a test driver for testing the driver app
"""

import asyncio
from database import init_db
from models.mongo_models import Driver, DriverStatus, VehicleType
from datetime import datetime, timezone

async def create_test_driver():
    """Create a test driver with the specified phone number"""
    
    print("Creating test driver...")
    
    # Initialize database connection
    await init_db()
    
    # Check if driver already exists
    existing_driver = await Driver.find_one({"phone_number": "0951521621"})
    if existing_driver:
        print(f"Driver with phone number 0951521621 already exists:")
        print(f"  Name: {existing_driver.full_name}")
        print(f"  ID: {existing_driver.id}")
        print(f"  Status: {existing_driver.status}")
        print(f"  Active: {existing_driver.is_active}")
        return existing_driver
    
    # Create new driver
    driver_data = {
        "first_name": "Test",
        "last_name": "Driver",
        "email": "testdriver@example.com",
        "phone_number": "0951521621",
        "vehicle_type": VehicleType.MOTORCYCLE,
        "vehicle_plate": "TEST123",
        "status": DriverStatus.AVAILABLE,
        "is_active": True,
        "is_verified": True,
        "rating": 0.0,
        "total_deliveries": 0,
        "successful_deliveries": 0,
        "average_delivery_time": 30.0,
        "service_radius": 15.0,
        "date_joined": datetime.now(timezone.utc),
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
        "last_active": datetime.now(timezone.utc)
    }
    
    try:
        new_driver = Driver(**driver_data)
        await new_driver.insert()
        
        print("✅ Test driver created successfully!")
        print(f"  Name: {new_driver.full_name}")
        print(f"  Phone: {new_driver.phone_number}")
        print(f"  ID: {new_driver.id}")
        print(f"  Status: {new_driver.status}")
        print(f"  Active: {new_driver.is_active}")
        
        return new_driver
        
    except Exception as e:
        print(f"❌ Error creating driver: {e}")
        return None

if __name__ == "__main__":
    asyncio.run(create_test_driver())
