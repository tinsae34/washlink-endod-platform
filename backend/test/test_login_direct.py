#!/usr/bin/env python3
"""
Direct test of the login endpoint logic
"""

import asyncio
from database import init_db
from models.mongo_models import Driver
from services.auth_service import verify_otp as verify_otp_afromessage

async def test_login_logic():
    """Test the login logic directly"""
    
    print("Testing login logic directly...")
    print("=" * 50)
    
    # Initialize database
    await init_db()
    
    # Test data
    phone_number = "0951521621"
    otp_code = "123456"  # We'll use a test OTP
    
    print(f"Phone Number: {phone_number}")
    print(f"OTP Code: {otp_code}")
    print()
    
    try:
        # Step 1: Format phone number for OTP verification
        print("Step 1: Formatting phone number...")
        formatted_phone = str(phone_number)
        if not formatted_phone.startswith('251'):
            formatted_phone = '251' + formatted_phone.lstrip('0')
        
        print(f"   Original: {phone_number}")
        print(f"   Formatted: {formatted_phone}")
        
        # Step 2: Verify OTP (this will fail with test OTP, but that's OK)
        print("\nStep 2: Verifying OTP...")
        try:
            is_verified = await verify_otp_afromessage(formatted_phone, str(otp_code))
            print(f"   OTP verification result: {is_verified}")
        except Exception as e:
            print(f"   OTP verification error: {e}")
            is_verified = False
        
        # Step 3: Look up driver (this should work regardless of OTP)
        print("\nStep 3: Looking up driver...")
        original_phone = str(phone_number)
        print(f"   Looking for phone: '{original_phone}'")
        
        driver = await Driver.find_one({"phone_number": original_phone})
        if driver:
            print(f"   Driver found: {driver.full_name}")
            print(f"   Driver ID: {driver.id}")
            print(f"   Is Active: {driver.is_active}")
            print("   SUCCESS: Driver lookup works!")
        else:
            print("   ERROR: Driver not found!")
            print("   This is the problem!")
            
            # Let's try different formats
            print("\n   Trying different phone formats...")
            formats_to_try = [
                phone_number,
                str(phone_number),
                formatted_phone,
                formatted_phone.lstrip('251'),
                "0" + formatted_phone.lstrip('251')
            ]
            
            for test_format in formats_to_try:
                test_driver = await Driver.find_one({"phone_number": test_format})
                if test_driver:
                    print(f"     Found with format '{test_format}': {test_driver.full_name}")
                else:
                    print(f"     Not found with format '{test_format}'")
        
    except Exception as e:
        print(f"Error in login logic: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_login_logic())
