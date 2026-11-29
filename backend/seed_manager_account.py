"""
Seed script: Create a manager staff account for Washlink GCS.

Usage (run from the backend/ directory):
    python seed_manager_account.py

Login credentials after running:
    Employee ID: WL-MGR-001
    Email:       yididya@washlinnk.com
    Phone:       0911123456
    Password:    Manager@2026
"""

import asyncio
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

from database import connect_to_mongo
from core.security import get_password_hash
from models.mongo_models import Staff, StaffRole, StaffStatus, EmploymentType, ShiftType

# ─── Manager Details ──────────────────────────────────────────────────────────
EMPLOYEE_ID = "WL-MGR-001"
FIRST_NAME  = "Washlink"
LAST_NAME   = "Manager"
EMAIL       = "yididya@washlink.com"
PHONE       = "0911123456"
PASSWORD    = "Manager@2026"

async def seed():
    await connect_to_mongo()

    # Check if already exists by employee_id
    existing = await Staff.find_one({"employee_id": EMPLOYEE_ID})
    if existing:
        print(f"Manager account already exists (employee_id={EMPLOYEE_ID}). Skipping.")
        print(f"\n  Employee ID: {EMPLOYEE_ID}")
        print(f"  Email:       {EMAIL}")
        print(f"  Phone:       {PHONE}")
        print(f"  Password:    {PASSWORD}")
        return

    manager = Staff(
        # Personal Info
        first_name=FIRST_NAME,
        last_name=LAST_NAME,
        email=EMAIL,
        phone_number=PHONE,
        address="Bole Road, Addis Ababa",
        city="Addis Ababa",
        
        # Employment Details
        employee_id=EMPLOYEE_ID,
        staff_role=StaffRole.GENERAL_MANAGER,
        employment_type=EmploymentType.FULL_TIME,
        shift=ShiftType.FLEXIBLE,
        status=StaffStatus.ACTIVE,
        hire_date=datetime.utcnow(),
        
        # Auth - enable login
        hashed_password=get_password_hash(PASSWORD),
        can_login=True,
        
        # Salary & Compensation
        salary={"monthly": 0},  # Placeholder
        currency="ETB",
        
        # Leave Balances
        annual_leave_balance=20.0,
        sick_leave_balance=10.0,
    )

    await manager.insert()
    print(f"Manager account created successfully!")
    print(f"\n  Employee ID: {EMPLOYEE_ID}")
    print(f"  Name:        {FIRST_NAME} {LAST_NAME}")
    print(f"  Email:       {EMAIL}")
    print(f"  Phone:       {PHONE}")
    print(f"  Role:        General Manager")
    print(f"  Password:    {PASSWORD}")
    print(f"\nUse these credentials to log into the admin panel.")

if __name__ == "__main__":
    asyncio.run(seed())
