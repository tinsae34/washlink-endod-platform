"""
Seed script: Create a User account with MANAGER role for admin panel access.

Usage (run from the backend/ directory):
    python seed_manager_user_account.py

Login credentials after running:
    Email:    yididya@washlink.com
    Password: Manager@2026
"""

import asyncio
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

from database import connect_to_mongo
from core.security import get_password_hash
from models.mongo_models import User, UserRole

# ─── Manager Details ──────────────────────────────────────────────────────────
EMAIL       = "yididya@washlink.com"
PHONE       = "0911123456"
PASSWORD    = "Manager@2026"
FULL_NAME   = "Washlink Manager"

async def seed():
    await connect_to_mongo()

    # Delete existing Staff account if exists
    from models.mongo_models import Staff
    existing_staff = await Staff.find_one({"email": EMAIL})
    if existing_staff:
        await existing_staff.delete()
        print(f"Deleted existing Staff account with email {EMAIL}")

    # Check if User already exists by email
    existing = await User.find_one({"email": EMAIL})
    if existing:
        print(f"Manager User account already exists (email={EMAIL}). Skipping.")
        print(f"\n  Email:    {EMAIL}")
        print(f"  Phone:    {PHONE}")
        print(f"  Password: {PASSWORD}")
        return

    manager = User(
        full_name=FULL_NAME,
        phone_number=PHONE,
        email=EMAIL,
        hashed_password=get_password_hash(PASSWORD),
        role=UserRole.MANAGER,
        is_active=True,
    )

    await manager.insert()
    print(f"Manager User account created successfully!")
    print(f"\n  Name:     {FULL_NAME}")
    print(f"  Email:    {EMAIL}")
    print(f"  Phone:    {PHONE}")
    print(f"  Role:     Manager")
    print(f"  Password: {PASSWORD}")
    print(f"\nUse these credentials to log into the admin panel at /auth/admin/login")

if __name__ == "__main__":
    asyncio.run(seed())
