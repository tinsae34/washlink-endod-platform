#!/usr/bin/env python3
"""
Script to check phone number format in database
"""

import asyncio
from database import init_db
from models.mongo_models import Driver

async def check_phone_format():
    await init_db()
    driver = await Driver.find_one({'phone_number': '0951521621'})
    if driver:
        print(f'Driver found: {driver.full_name}')
        print(f'Phone number in DB: "{driver.phone_number}"')
        print(f'Phone number type: {type(driver.phone_number)}')
        print(f'Phone number length: {len(driver.phone_number)}')
        
        # Also check with different formats
        print('\nTrying different phone number formats:')
        formats_to_try = ['0951521621', '951521621', '251951521621', '+251951521621']
        for phone_format in formats_to_try:
            driver_check = await Driver.find_one({'phone_number': phone_format})
            if driver_check:
                print(f'  Found with format "{phone_format}": {driver_check.full_name}')
            else:
                print(f'  Not found with format "{phone_format}"')
    else:
        print('Driver not found with phone number 0951521621')

if __name__ == "__main__":
    asyncio.run(check_phone_format())
