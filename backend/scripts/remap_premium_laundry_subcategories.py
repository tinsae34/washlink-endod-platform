import argparse
import asyncio
import os
import re
import sys
from typing import Optional

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

# Load .env and make backend imports work when run from scripts/
load_dotenv()
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.config import settings
from models.mongo_models import (
    PremiumServiceProvider,
    ServiceCategory,
    ServiceSubcategory,
)


def _db_name_from_url(url: str) -> str:
    tail = (url or "").rstrip("/").split("/")[-1]
    if not tail or "?" in tail:
        tail = tail.split("?")[0]
    return tail or settings.MONGODB_DB_NAME or "washlink_db"


def _norm(text: Optional[str]) -> str:
    return re.sub(r"\s+", " ", (text or "").strip().lower())


def _pick_target_subcategory(
    service_name: str,
    service_desc: str,
    premium_subs: dict[str, str],
) -> Optional[str]:
    """
    Map a service text to one Premium Laundry subcategory by keywords.
    Falls back to 'Luxury Fabric Care' if no keyword rule matches.
    """
    hay = f"{_norm(service_name)} {_norm(service_desc)}"

    if any(k in hay for k in ["stain", "spot", "mark removal", "whitening"]):
        return premium_subs.get("stain removal specialist")

    if any(k in hay for k in ["eco", "green", "organic", "biodegradable", "environment"]):
        return premium_subs.get("eco-friendly premium")

    if any(k in hay for k in ["express", "same day", "urgent", "quick", "fast", "2h", "3h", "4h"]):
        return premium_subs.get("express premium service")

    if any(k in hay for k in ["luxury", "silk", "designer", "delicate", "premium", "wool", "cashmere", "suit"]):
        return premium_subs.get("luxury fabric care")

    # Default bucket for ambiguous premium laundry services
    return premium_subs.get("luxury fabric care")


async def main(apply_changes: bool = False, company_contains: Optional[str] = None):
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[_db_name_from_url(settings.MONGODB_URL)]

    await init_beanie(
        database=db,
        document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory],
    )

    try:
        premium_cat = await ServiceCategory.find_one(
            ServiceCategory.name == "Premium Laundry",
            ServiceCategory.is_active == True,
        )
        laundry_cat = await ServiceCategory.find_one(
            ServiceCategory.name == "Laundry",
            ServiceCategory.is_active == True,
        )

        if not premium_cat:
            print("[ERROR] Active 'Premium Laundry' category not found.")
            return

        premium_sub_docs = await ServiceSubcategory.find(
            ServiceSubcategory.category_id == premium_cat.id,
            ServiceSubcategory.is_active == True,
        ).to_list()
        if not premium_sub_docs:
            print("[ERROR] Premium Laundry has no active subcategories.")
            return

        premium_subs_by_name = {_norm(s.name): str(s.id) for s in premium_sub_docs}
        laundry_sub_ids = set()
        if laundry_cat:
            laundry_sub_docs = await ServiceSubcategory.find(
                ServiceSubcategory.category_id == laundry_cat.id,
            ).to_list()
            laundry_sub_ids = {str(s.id) for s in laundry_sub_docs}

        providers = await PremiumServiceProvider.find(
            PremiumServiceProvider.is_active == True
        ).to_list()

        if company_contains:
            needle = _norm(company_contains)
            providers = [p for p in providers if needle in _norm(p.company_name)]

        total_candidates = 0
        total_changes = 0
        changed_providers = 0

        print(f"[INFO] Providers loaded: {len(providers)}")
        print(f"[INFO] Premium Laundry subcategories: {len(premium_sub_docs)}")
        print("[INFO] Dry run mode" if not apply_changes else "[INFO] APPLY mode")

        for provider in providers:
            provider_changed = False

            for svc in provider.services or []:
                if not getattr(svc, "is_active", False):
                    continue

                sid = str(svc.subcategory_id) if getattr(svc, "subcategory_id", None) else None
                service_type_text = str(getattr(svc, "service_type", "") or "").lower()
                service_name = svc.name or ""
                service_desc = svc.description or ""
                hay = f"{_norm(service_name)} {_norm(service_desc)} {service_type_text}"

                looks_premium_laundry = (
                    "premium laundry" in hay
                    or "luxury" in hay
                    or "stain" in hay
                    or "eco" in hay
                    or "express" in hay
                )

                should_move = False
                if sid and sid in laundry_sub_ids:
                    should_move = True
                elif sid is None and looks_premium_laundry:
                    should_move = True

                if not should_move:
                    continue

                total_candidates += 1
                target_sid = _pick_target_subcategory(service_name, service_desc, premium_subs_by_name)
                if not target_sid:
                    continue
                if sid == target_sid:
                    continue

                total_changes += 1
                provider_changed = True
                print(
                    f"[MAP] {provider.company_name} | '{service_name}' | {sid} -> {target_sid}"
                )

                if apply_changes:
                    svc.subcategory_id = target_sid

            if provider_changed:
                changed_providers += 1
                if apply_changes:
                    await provider.save()

        print("\n[SUMMARY]")
        print(f"- candidate services scanned: {total_candidates}")
        print(f"- service subcategory updates: {total_changes}")
        print(f"- providers affected: {changed_providers}")
        if not apply_changes:
            print("- no DB writes were made (dry run).")
            print("- run again with --apply to persist changes.")

    finally:
        client.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Remap legacy Laundry-linked premium services to Premium Laundry subcategories."
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Persist changes to DB (default is dry run).",
    )
    parser.add_argument(
        "--company-contains",
        type=str,
        default=None,
        help="Only process providers whose company_name contains this text.",
    )
    args = parser.parse_args()

    asyncio.run(main(apply_changes=args.apply, company_contains=args.company_contains))
