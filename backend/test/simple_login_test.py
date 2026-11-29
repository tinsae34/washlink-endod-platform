#!/usr/bin/env python3
"""
Simple test of login logic without Unicode characters
"""

import asyncio
from database import init_db
from models.mongo_models import Driver

async def simple_login_test():
    """Simple test of login logic"""
    
    print("Simple login test...")
    print("=" * 50)
    
    # Initialize database
    await init_db()
    
    phone_number = "0951521621"
    
    print(f"Phone Number: {phone_number}")
    print()
    
    # Test driver lookup
    print("Testing driver lookup...")
    original_phone = str(phone_number)
    print(f"Looking for driver with phone: '{original_phone}'")
    
    try:
        driver = await Driver.find_one({"phone_number": original_phone})
        if driver:
            print(f"SUCCESS: Driver found!")
            print(f"Name: {driver.full_name}")
            print(f"ID: {driver.id}")
            print(f"Phone: {driver.phone_number}")
            print(f"Active: {driver.is_active}")
        else:
            print("ERROR: Driver not found!")
            
            # Check all drivers
            print("\nAll drivers in database:")
            all_drivers = await Driver.find_all().to_list()
            for i, d in enumerate(all_drivers):
                print(f"  {i+1}. {d.full_name} - '{d.phone_number}'")
                
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(simple_login_test())
