#!/usr/bin/env python3
"""
Full test for driver authentication and driver-orders endpoint
"""

import asyncio
import httpx
from database import init_db
from models.mongo_models import Driver, PydanticObjectId
from main import app  # Your FastAPI app

# Replace these with actual test driver credentials
TEST_DRIVER_PHONE = "0951521621"
TEST_DRIVER_OTP = "987521"  # OTP used in your login flow

async def main():
    print("=" * 50)
    print("🚗 DRIVER AUTHENTICATION FULL TEST")
    print("=" * 50)

    # Initialize DB
    await init_db()
    print("✅ Database initialized")

    # Step 1: Driver login
    async with httpx.AsyncClient( base_url="http://localhost:8000") as client:
        login_data = {
            "phone_number": TEST_DRIVER_PHONE,
            "otp": TEST_DRIVER_OTP
        }

        print("\n🔑 Testing driver login...")
        login_resp = await client.post("/api/v1/drivers/login", json=login_data)
        print("Login Status Code:", login_resp.status_code)
        print("Login Response:", login_resp.text)

        if login_resp.status_code != 200:
            print("❌ Driver login failed, cannot continue.")
            return

        # Extract session cookie
        cookies = login_resp.cookies
        driver_session = cookies.get("driver_session")
        print("Session cookie:", driver_session)

        # Step 2: Test driver-orders endpoint with cookie
        print("\n📦 Testing /driver-orders endpoint...")
        headers = {"Content-Type": "application/json"}
        orders_resp = await client.get(
            "/api/v1/drivers/driver-orders",
            headers=headers,
            cookies={"driver_session": driver_session}
        )

        print("Orders Status Code:", orders_resp.status_code)
        print("Orders Response:", orders_resp.text)

    # Step 3: Optional direct DB test
    print("\n🗄️ Direct DB test for driver by ID...")
    driver_id = "68e37ff3a7a7ccff672f0224"
    driver = await Driver.get(PydanticObjectId(driver_id))
    if driver:
        print(f"Driver found: {driver.full_name}, active={driver.is_active}")
    else:
        print("Driver not found in DB")

    print("=" * 50)
    print("✅ TEST COMPLETED")
    print("=" * 50)

if __name__ == "__main__":
    asyncio.run(main())
