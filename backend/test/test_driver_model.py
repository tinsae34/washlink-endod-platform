#!/usr/bin/env python3
"""
Test script to verify Driver model is working correctly
"""

import asyncio
from database import init_db
from models.mongo_models import Driver

async def test_driver_model():
    """Test if Driver model is working correctly"""
    
    print("Testing Driver model...")
    print("=" * 50)
    
    # Initialize database
    await init_db()
    
    phone_number = "0951521621"
    
    print(f"Testing with phone number: {phone_number}")
    print()
    
    try:
        # Test 1: Check if Driver class is properly set up
        print("Test 1: Checking Driver class setup...")
        print(f"   Driver class: {Driver}")
        print(f"   Driver collection name: {Driver.get_collection_name()}")
        
        # Test 2: Try to find driver by phone number
        print("\nTest 2: Finding driver by phone number...")
        driver = await Driver.find_one({"phone_number": phone_number})
        
        if driver:
            print(f"   SUCCESS: Driver found!")
            print(f"   Name: {driver.full_name}")
            print(f"   ID: {driver.id}")
            print(f"   Phone: {driver.phone_number}")
            print(f"   Active: {driver.is_active}")
        else:
            print("   ERROR: Driver not found!")
            
            # Test 3: Check if there are any drivers in the database
            print("\nTest 3: Checking all drivers in database...")
            all_drivers = await Driver.find_all().to_list()
            print(f"   Total drivers in database: {len(all_drivers)}")
            
            if all_drivers:
                print("   Drivers found:")
                for i, d in enumerate(all_drivers):
                    print(f"     {i+1}. {d.full_name} - {d.phone_number}")
            else:
                print("   No drivers found in database!")
                
            # Test 4: Try different phone number formats
            print("\nTest 4: Trying different phone formats...")
            formats_to_try = [
                phone_number,
                str(phone_number),
                "251" + phone_number.lstrip('0'),
                phone_number.lstrip('0')
            ]
            
            for test_format in formats_to_try:
                test_driver = await Driver.find_one({"phone_number": test_format})
                if test_driver:
                    print(f"     Found with format '{test_format}': {test_driver.full_name}")
                else:
                    print(f"     Not found with format '{test_format}'")
        
    except Exception as e:
        print(f"Error testing Driver model: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_driver_model())
