#!/usr/bin/env python3
"""
Script to create a test customer for testing purposes
"""

import asyncio
from database import init_db
from models.mongo_models import User, UserRole
from datetime import datetime, timezone

async def create_test_customer():
    """Create a test customer"""
    
    print("Creating test customer...")
    
    # Initialize database connection
    await init_db()
    
    # Check if customer already exists
    existing_customer = await User.find_one({"phone_number": "0912345678"})
    if existing_customer:
        print(f"Customer already exists: {existing_customer.full_name} (ID: {existing_customer.id})")
        return existing_customer
    
    # Create new customer
    customer_data = {
        "first_name": "Test",
        "last_name": "Customer",
        "email": "testcustomer@example.com",
        "phone_number": "0912345678",
        "role": UserRole.CUSTOMER,
        "is_active": True,
        "is_verified": True,
        "date_joined": datetime.now(timezone.utc),
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }
    
    try:
        new_customer = User(**customer_data)
        await new_customer.insert()
        
        print("Test customer created successfully!")
        print(f"   Name: {new_customer.full_name}")
        print(f"   Phone: {new_customer.phone_number}")
        print(f"   ID: {new_customer.id}")
        print(f"   Role: {new_customer.role}")
        
        return new_customer
        
    except Exception as e:
        print(f"Error creating customer: {e}")
        return None

if __name__ == "__main__":
    asyncio.run(create_test_customer())
