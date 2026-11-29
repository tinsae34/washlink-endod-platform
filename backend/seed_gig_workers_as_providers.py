"""
Bulk seed script: Register all gig workers from 'All Gigs Reported.xlsx'
as ServiceProviders in the WashLink database.

Usage (run from the backend/ directory):
    python seed_gig_workers_as_providers.py

Default password for all seeded accounts: WashLink@2024
Each provider can later reset their password via OTP.
"""

import asyncio
import openpyxl
import os
import sys
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

from database import connect_to_mongo
from core.security import get_password_hash
from models.mongo_models import ServiceProvider, ProviderStatus

# ─── Config ────────────────────────────────────────────────────────────────────
EXCEL_PATH = Path(__file__).parent.parent / "All Gigs Reported.xlsx"
DEFAULT_PASSWORD = "WashLink@2024"

# Column indices (0-based) in the data rows (row 2 onward in the sheet)
COL_FIRST_NAME  = 0
COL_FATHER_NAME = 1
COL_GRAND_NAME  = 2
COL_PHONE       = 3
COL_SEX         = 4
COL_REGION      = 5
COL_CITY        = 6

# ─── Helpers ───────────────────────────────────────────────────────────────────
def normalize_phone(raw) -> str:
    """Convert numeric phone like 901513428.0  →  '0901513428'"""
    if raw is None:
        return ""
    s = str(raw).strip().split(".")[0]  # remove .0
    if s.startswith("9") and len(s) == 9:
        return "0" + s
    if s.startswith("09") and len(s) == 10:
        return s
    if s.startswith("+251"):
        return "0" + s[4:]
    return s

def make_email(first: str, phone: str, idx: int) -> str:
    """Generate a placeholder email since the sheet has none."""
    slug = (first or "provider").lower().replace(" ", "")
    return f"{slug}_{idx}@washlink-gig.com"

def clean(val) -> str:
    if val is None:
        return ""
    return str(val).strip()

# ─── Main ──────────────────────────────────────────────────────────────────────
async def seed():
    await connect_to_mongo()

    if not EXCEL_PATH.exists():
        print(f"ERROR: Excel file not found at {EXCEL_PATH}")
        sys.exit(1)

    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active

    # Row 2 is the real header, data starts from row 3
    rows = list(ws.iter_rows(min_row=3, values_only=True))
    total = len(rows)
    print(f"Found {total} rows in Excel. Starting import...\n")

    created = 0
    skipped = 0
    errors  = 0

    for idx, row in enumerate(rows, start=1):
        first_name  = clean(row[COL_FIRST_NAME])
        father_name = clean(row[COL_FATHER_NAME])
        last_name   = clean(row[COL_GRAND_NAME])
        raw_phone   = row[COL_PHONE]
        city        = clean(row[COL_CITY])
        region      = clean(row[COL_REGION])

        if not first_name:
            skipped += 1
            continue

        phone = normalize_phone(raw_phone)
        if not phone or len(phone) < 9:
            print(f"  [{idx}/{total}] SKIP  '{first_name}' — invalid phone: {raw_phone!r}")
            skipped += 1
            continue

        email = make_email(first_name, phone, idx)
        address = f"{city}, {region}".strip(", ") or "Addis Ababa"

        # Skip if already registered by phone
        existing = await ServiceProvider.find_one({"phone_number": int(phone)})
        if existing:
            print(f"  [{idx}/{total}] EXISTS '{first_name} {father_name}' ({phone})")
            skipped += 1
            continue

        try:
            provider = ServiceProvider(
                first_name=first_name,
                middle_name=father_name or "N/A",
                last_name=last_name or "N/A",
                phone_number=int(phone),
                email=email,
                hashed_password=get_password_hash(DEFAULT_PASSWORD),
                address=address,
                status=ProviderStatus.OFFLINE,
                is_active=True,
                is_available=False,
            )
            await provider.insert()
            created += 1
            print(f"  [{idx}/{total}] OK    '{first_name} {father_name}' ({phone})")
        except Exception as e:
            errors += 1
            print(f"  [{idx}/{total}] ERROR '{first_name} {father_name}' ({phone}): {e}")

    print(f"\n{'='*50}")
    print(f"Import complete.")
    print(f"  Created : {created}")
    print(f"  Skipped : {skipped}")
    print(f"  Errors  : {errors}")
    print(f"\nDefault password for all new accounts: {DEFAULT_PASSWORD}")
    print("Providers can log in via OTP (phone-based) or reset password through admin.")

if __name__ == "__main__":
    asyncio.run(seed())
