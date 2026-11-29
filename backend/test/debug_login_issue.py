#!/usr/bin/env python3
"""
Debug script to check login issue step by step
"""

import asyncio
from database import init_db
from models.mongo_models import Driver
from services.auth_service import verify_otp as verify_otp_afromessage

async def debug_login_issue():
    """Debug the login issue step by step"""
    
    print("Debugging driver login issue...")
    print("=" * 50)
    
    # Initialize database
    await init_db()
    
    phone_number = "0951521621"
    otp_code = "573393"
    
    print(f"Phone Number: {phone_number}")
    print(f"OTP Code: {otp_code}")
    print()
    
    # Step 1: Check if driver exists in database
    print("Step 1: Checking if driver exists in database...")
    driver = await Driver.find_one({"phone_number": phone_number})
    if driver:
        print(f"   Driver found: {driver.full_name}")
        print(f"   Driver ID: {driver.id}")
        print(f"   Is Active: {driver.is_active}")
        print(f"   Phone in DB: '{driver.phone_number}'")
    else:
        print("   Driver NOT found in database!")
        return
    
    # Step 2: Check phone number formatting for OTP verification
    print("\nStep 2: Checking phone number formatting...")
    formatted_phone = str(phone_number)
    if not formatted_phone.startswith('251'):
        formatted_phone = '251' + formatted_phone.lstrip('0')
    
    print(f"   Original phone: {phone_number}")
    print(f"   Formatted phone: {formatted_phone}")
    
    # Step 3: Test OTP verification
    print("\nStep 3: Testing OTP verification...")
    try:
        is_verified = await verify_otp_afromessage(formatted_phone, str(otp_code))
        print(f"   OTP verification result: {is_verified}")
        
        if is_verified:
            print("   OTP verification successful!")
        else:
            print("   OTP verification failed!")
            print("   This could be because:")
            print("   - OTP has expired")
            print("   - OTP was sent to different phone number")
            print("   - OTP is incorrect")
            
    except Exception as e:
        print(f"   OTP verification error: {e}")
    
    # Step 4: Test driver lookup with different formats
    print("\nStep 4: Testing driver lookup with different phone formats...")
    formats_to_test = [
        phone_number,
        str(phone_number),
        formatted_phone,
        formatted_phone.lstrip('251'),
        "0" + formatted_phone.lstrip('251')
    ]
    
    for test_format in formats_to_test:
        test_driver = await Driver.find_one({"phone_number": test_format})
        if test_driver:
            print(f"   Found with format '{test_format}': {test_driver.full_name}")
        else:
            print(f"   Not found with format '{test_format}'")

if __name__ == "__main__":
    asyncio.run(debug_login_issue())
