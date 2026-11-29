#!/usr/bin/env python3
"""
Debug the login endpoint step by step
"""

import asyncio
import httpx
from database import init_db
from models.mongo_models import Driver
from services.auth_service import verify_otp as verify_otp_afromessage

async def debug_login_endpoint():
    """Debug the login endpoint logic step by step"""
    
    print("Debugging login endpoint logic...")
    print("=" * 50)
    
    # Initialize database
    await init_db()
    
    phone_number = "0951521621"
    otp_code = "604642"
    
    print(f"Phone Number: {phone_number}")
    print(f"OTP Code: {otp_code}")
    print()
    
    try:
        # Step 1: Format phone number for OTP verification
        print("Step 1: Formatting phone number for OTP verification...")
        formatted_phone = str(phone_number)
        if not formatted_phone.startswith('251'):
            formatted_phone = '251' + formatted_phone.lstrip('0')
        
        print(f"   Original phone: {phone_number}")
        print(f"   Formatted phone: {formatted_phone}")
        
        # Step 2: Verify OTP
        print("\nStep 2: Verifying OTP...")
        try:
            is_verified = await verify_otp_afromessage(formatted_phone, str(otp_code))
            print(f"   OTP verification result: {is_verified}")
            
            if not is_verified:
                print("   ❌ OTP verification failed!")
                print("   This means the login would fail at OTP verification step")
                return
            else:
                print("   ✅ OTP verification successful!")
                
        except Exception as e:
            print(f"   ❌ OTP verification error: {e}")
            return
        
        # Step 3: Look up driver (this is where the issue might be)
        print("\nStep 3: Looking up driver in database...")
        original_phone = str(phone_number)
        print(f"   Looking for driver with phone: '{original_phone}'")
        
        try:
            driver = await Driver.find_one({"phone_number": original_phone})
            if driver:
                print(f"   ✅ Driver found: {driver.full_name}")
                print(f"   Driver ID: {driver.id}")
                print(f"   Is Active: {driver.is_active}")
                print("   ✅ Driver lookup successful!")
            else:
                print("   ❌ Driver not found!")
                print("   This is the problem - driver lookup is failing")
                
                # Let's check what's in the database
                print("\n   Checking all drivers in database...")
                all_drivers = await Driver.find_all().to_list()
                print(f"   Total drivers: {len(all_drivers)}")
                
                for i, d in enumerate(all_drivers):
                    print(f"     {i+1}. {d.full_name} - '{d.phone_number}'")
                    
        except Exception as e:
            print(f"   ❌ Driver lookup error: {e}")
            return
        
        # Step 4: Test JWT token creation
        print("\nStep 4: Testing JWT token creation...")
        try:
            from core.security import create_access_token
            from datetime import timedelta
            
            token_data = {
                "driver_id": str(driver.id),
                "role": "driver",
                "is_active": driver.is_active
            }
            
            access_token = create_access_token(
                data=token_data,
                expires_delta=timedelta(days=180)  # 6 months
            )
            
            print(f"   ✅ JWT token created successfully!")
            print(f"   Token length: {len(access_token)}")
            
        except Exception as e:
            print(f"   ❌ JWT token creation error: {e}")
            return
        
        print("\n" + "=" * 50)
        print("✅ All steps successful! Login should work!")
        print("=" * 50)
        
    except Exception as e:
        print(f"❌ Error in login logic: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug_login_endpoint())
