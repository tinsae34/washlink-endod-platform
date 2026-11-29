"""
Report how premium providers link to service categories.

PremiumServiceProvider has NO category_ids field on the company document.
Categories are derived ONLY from embedded services[].subcategory_id -> ServiceSubcategory.category_id.

Usage (from backend/):
  python scripts/audit_premium_provider_category_links.py
"""
from __future__ import annotations

import asyncio
import os
import sys

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

load_dotenv()
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.config import settings
from models.mongo_models import PremiumServiceProvider, ServiceSubcategory


def _db_name_from_url(url: str) -> str:
    tail = (url or "").rstrip("/").split("/")[-1]
    if "?" in tail:
        tail = tail.split("?")[0]
    return tail or getattr(settings, "MONGODB_DB_NAME", None) or "washlink_db"


async def main() -> None:
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[_db_name_from_url(settings.MONGODB_URL)]
    await init_beanie(
        database=db,
        document_models=[PremiumServiceProvider, ServiceSubcategory],
    )

    subs = await ServiceSubcategory.find_all().to_list()
    sub_to_cat: dict[str, str] = {str(s.id): str(s.category_id) for s in subs}
    providers = await PremiumServiceProvider.find(
        PremiumServiceProvider.is_active == True
    ).to_list()

    no_services = 0
    services_but_no_sub = 0
    services_with_unknown_sub = 0
    providers_with_at_least_one_resolved = 0

    for p in providers:
        svcs = p.services or []
        if not svcs:
            no_services += 1
            continue

        resolved_any = False
        for s in svcs:
            if not s.is_active:
                continue
            if not s.subcategory_id:
                services_but_no_sub += 1
                continue
            sid = str(s.subcategory_id)
            if sid not in sub_to_cat:
                services_with_unknown_sub += 1
                continue
            resolved_any = True

        if resolved_any:
            providers_with_at_least_one_resolved += 1

    print("=== Premium provider <-> category link audit ===\n")
    print("Model note: PremiumServiceProvider has no `categories` field.")
    print("Linkage is: service.subcategory_id -> ServiceSubcategory -> category_id.\n")
    print(f"Active premium providers: {len(providers)}")
    print(f"  - with zero services: {no_services}")
    print(
        f"  - with at least 1 active service that resolves to a known subcategory: {providers_with_at_least_one_resolved}"
    )
    print("\nActive-service issues (counts are service rows, not providers):")
    print(f"  - active services missing subcategory_id: {services_but_no_sub}")
    print(f"  - active services with subcategory_id not found in DB: {services_with_unknown_sub}")
    print("\nTip: providers with empty services[] will return from /public but never from")
    print("nearby-services for a category until services are created with valid subcategory_id.")


if __name__ == "__main__":
    asyncio.run(main())
