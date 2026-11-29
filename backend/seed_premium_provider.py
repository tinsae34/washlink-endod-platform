"""
Seed script: Create a dummy premium service provider with known credentials.

Usage:
    python seed_premium_provider.py

Login credentials after running:
    Email:    demo@premiumwash.com
    Password: Demo@1234
"""
import asyncio
from dotenv import load_dotenv
load_dotenv()

from database import connect_to_mongo
from core.security import get_password_hash
from models.mongo_models import PremiumServiceProvider, ProviderStatus
from datetime import datetime, timedelta

EMAIL = "demo@premiumwash.com"
PASSWORD = "Demo@1234"

async def seed():
    await connect_to_mongo()

    # Check if already exists
    existing = await PremiumServiceProvider.find_one(
        {"contact_person_email": EMAIL}
    )
    if existing:
        print(f"Premium provider already exists (id={existing.id}). Skipping.")
        print(f"\n  Email:    {EMAIL}")
        print(f"  Password: {PASSWORD}")
        return

    provider = PremiumServiceProvider(
        company_name="Demo Premium Wash",
        trade_name="DPW",
        tax_id="TAX-DEMO-001",
        business_license_number="BL-DEMO-001",
        contact_person_name="Demo Manager",
        contact_person_phone="0900000000",
        contact_person_email=EMAIL,
        contact_person_role="Manager",
        company_phone="0900000001",
        company_email=EMAIL,
        website="https://demopremiumwash.com",
        hashed_password=get_password_hash(PASSWORD),
        address="Bole Road, Addis Ababa",
        city="Addis Ababa",
        sub_city="Bole",
        latitude=9.0054,
        longitude=38.7636,
        service_radius=20.0,
        washing_machines_count=5,
        has_industrial_machines=True,
        has_dryer=True,
        has_iron=True,
        has_dry_cleaning=True,
        has_express_service=True,
        max_daily_orders=200,
        employees_count=10,
        business_hours={
            "monday":    {"open": "08:00", "close": "20:00"},
            "tuesday":   {"open": "08:00", "close": "20:00"},
            "wednesday": {"open": "08:00", "close": "20:00"},
            "thursday":  {"open": "08:00", "close": "20:00"},
            "friday":    {"open": "08:00", "close": "20:00"},
            "saturday":  {"open": "09:00", "close": "18:00"},
            "sunday":    {"open": "10:00", "close": "16:00"},
        },
        description="Demo premium laundry service provider for testing.",
        status=ProviderStatus.ACTIVE,
        is_active=True,
        is_available=True,
        is_verified=True,
        subscription_status="active",
        subscription_expiry=datetime.utcnow() + timedelta(days=365),
        commission_rate=0.0,
        services=[],
    )

    await provider.insert()
    print(f"Premium provider created (id={provider.id}).")
    print(f"\n  Email:    {EMAIL}")
    print(f"  Password: {PASSWORD}")
    print(f"\nUse these at the admin login page (/api/v1/auth/admin/login).")

if __name__ == "__main__":
    asyncio.run(seed())
