"""
Quick test script for driver authentication flow
"""
import asyncio
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import Driver, Order, User
from core.config import settings

async def test_driver_flow():
    """Test driver authentication and order retrieval"""
    
    print("=" * 60)
    print("DRIVER FLOW TEST")
    print("=" * 60)
    
    # Initialize database
    print("\n1. Connecting to MongoDB...")
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        await init_beanie(
            database=client[settings.MONGODB_DB_NAME],
            document_models=[Driver, Order, User]
        )
        print("   SUCCESS: Connected to MongoDB")
    except Exception as e:
        print(f"   ERROR: Failed to connect to MongoDB: {e}")
        return
    
    # Check if test driver exists
    print("\n2. Looking for test driver...")
    try:
        driver = await Driver.find_one({"phone_number": "0951521621"})
        if driver:
            print(f"   SUCCESS: Found driver: {driver.full_name}")
            print(f"   - ID: {driver.id}")
            print(f"   - Phone: {driver.phone_number}")
            print(f"   - Status: {driver.status}")
            print(f"   - Active: {driver.is_active}")
        else:
            print("   WARNING: No driver found with phone 0951521621")
            print("   Run: python create_test_driver.py")
            return
    except Exception as e:
        print(f"   ERROR: Failed to find driver: {e}")
        return
    
    # Check for assigned orders
    print("\n3. Checking for assigned orders...")
    try:
        orders = await Order.find({"driver_id": driver.id}).to_list()
        print(f"   Found {len(orders)} order(s) assigned to driver")
        for i, order in enumerate(orders, 1):
            print(f"   Order {i}:")
            print(f"     - ID: {order.id}")
            print(f"     - Status: {order.status}")
            print(f"     - User ID: {order.user_id}")
    except Exception as e:
        print(f"   ERROR: Failed to get orders: {e}")
        return
    
    # Test token creation
    print("\n4. Testing driver token creation...")
    try:
        from core.security import create_driver_access_token
        from datetime import timedelta
        
        payload = {
            "sub": str(driver.id),
            "driver_id": str(driver.id),
            "role": "driver",
            "is_active": driver.is_active
        }
        
        token = create_driver_access_token(payload, timedelta(days=180))
        print(f"   SUCCESS: Token created")
        print(f"   - Token preview: {token[:50]}...")
    except Exception as e:
        print(f"   ERROR: Failed to create token: {e}")
        import traceback
        traceback.print_exc()
        return
    
    # Test token verification
    print("\n5. Testing driver token verification...")
    try:
        from core.security import verify_driver_token
        
        payload = verify_driver_token(token)
        if payload:
            print(f"   SUCCESS: Token verified")
            print(f"   - Payload: {payload}")
        else:
            print(f"   ERROR: Token verification failed")
    except Exception as e:
        print(f"   ERROR: Failed to verify token: {e}")
        import traceback
        traceback.print_exc()
        return
    
    print("\n" + "=" * 60)
    print("TEST COMPLETE - ALL CHECKS PASSED!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Start backend: python main.py")
    print("2. Test login endpoint with phone: 0951521621")
    print("3. Use returned token to call /api/v1/drivers/driver-orders")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(test_driver_flow())
